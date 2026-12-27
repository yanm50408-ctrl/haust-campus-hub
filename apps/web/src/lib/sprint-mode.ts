import { normalizeCourseName } from './exam-resource-match.ts'
import type { Exam } from '../types'

export const SPRINT_MODE_PREF_KEY = 'haust-sprint-mode-pref'
export type SprintModePref = 'auto' | 'on' | 'off'

export const SPRINT_AUTO_WINDOW_DAYS = 7
const DAY_MS = 86_400_000
const HOUR_MS = 3_600_000

export function readSprintModePref(): SprintModePref {
  try {
    const v = localStorage.getItem(SPRINT_MODE_PREF_KEY)
    // 默认展示完整常规首页，避免考前自动隐藏 8 宫格、课表与电表让用户以为功能消失；仅用户主动点击开启时进入突击模式
    return v === 'on' ? 'on' : 'off'
  } catch {
    return 'off'
  }
}

export function writeSprintModePref(pref: SprintModePref): SprintModePref {
  try {
    localStorage.setItem(SPRINT_MODE_PREF_KEY, pref)
  } catch {
    /* ignore storage errors */
  }
  return pref
}

/**
 * 解析单场考试的本地起止时间戳。
 * - 支持 `09:00-11:00`、`09:00~11:00`、`09:00–11:00`、`09:00—11:00`
 * - 仅有开始时间时默认考试时长 2 小时
 * - 仅有日期无时刻时默认 08:30 开始、当日 23:59 结束
 */
export function parseExamWindow(ex: Exam): { startMs: number; endMs: number } | null {
  const dateMatch = String(ex.date || '').trim().match(/^(\d{4})-(\d{1,2})-(\d{1,2})/)
  if (!dateMatch) return null
  const year = Number(dateMatch[1])
  const month = Number(dateMatch[2]) - 1
  const day = Number(dateMatch[3])

  const timeRaw = String(ex.time || '').normalize('NFKC').trim()
  const rangeMatch = timeRaw.match(/(\d{1,2}):(\d{2})\s*[-~–—至]\s*(\d{1,2}):(\d{2})/)
  if (rangeMatch) {
    const startMs = new Date(year, month, day, Number(rangeMatch[1]), Number(rangeMatch[2]), 0, 0).getTime()
    let endMs = new Date(year, month, day, Number(rangeMatch[3]), Number(rangeMatch[4]), 0, 0).getTime()
    if (endMs <= startMs) endMs = startMs + 2 * HOUR_MS
    return { startMs, endMs }
  }

  const singleMatch = timeRaw.match(/(\d{1,2}):(\d{2})/)
  if (singleMatch) {
    const startMs = new Date(year, month, day, Number(singleMatch[1]), Number(singleMatch[2]), 0, 0).getTime()
    return { startMs, endMs: startMs + 2 * HOUR_MS }
  }

  const startMs = new Date(year, month, day, 8, 30, 0, 0).getTime()
  const endMs = new Date(year, month, day, 23, 59, 59, 999).getTime()
  return { startMs, endMs }
}

/** 清洗考试课程名以精准跳转河科汇资料库检索（去掉分册/括号/罗马数字/学期标记）。 */
export function cleanCourseNameForSearch(rawName: string): string {
  const normalized = normalizeCourseName(rawName)
  if (normalized) return normalized
  return String(rawName || '').trim()
}

export type SprintExamEntry = {
  exam: Exam
  startMs: number
  endMs: number
  inProgress: boolean
  daysLeft: number
  hoursLeft: number
  isToday: boolean
  searchQuery: string
}

export type SprintModeState = {
  /** 突击模式是否处于生效状态 */
  active: boolean
  /** 是否命中自动触发条件（首场未结束考试距今 ≤ 7 天） */
  autoTriggered: boolean
  /** 用户当前偏好：auto / on / off */
  pref: SprintModePref
  /** 当前置顶的下一场（或正在进行的）考试；每场考试结束时间一到自动切下一科 */
  nextExam: SprintExamEntry | null
  /** 所有尚未结束的考试（按开考时间升序） */
  remainingExams: SprintExamEntry[]
  /** 已考完场次 */
  completedCount: number
  /** 含有效日期的考试总场次 */
  totalCount: number
}

function isSameLocalDay(aMs: number, bMs: number): boolean {
  const a = new Date(aMs)
  const b = new Date(bMs)
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate()
}

/**
 * 计算期末突击模式状态：
 * 1. 按每场考试的结束时间（endMs）过滤已考完科目，结束即自动切下一科；
 * 2. 首场未结束考试距今 ≤ 7 天（含当天与考试中）时自动触发；
 * 3. 支持手动开关（pref='on' 强制开启，pref='off' 手动关闭，pref='auto' 跟随自动规则）。
 */
export function evaluateSprintMode(
  exams: Exam[],
  pref: SprintModePref = 'auto',
  nowMs = Date.now()
): SprintModeState {
  const parsed: Array<{ exam: Exam; startMs: number; endMs: number }> = []
  for (const exam of exams) {
    const win = parseExamWindow(exam)
    if (win) parsed.push({ exam, ...win })
  }
  parsed.sort((a, b) => a.startMs - b.startMs || a.endMs - b.endMs)

  const remainingExams: SprintExamEntry[] = []
  let completedCount = 0

  for (const item of parsed) {
    if (item.endMs <= nowMs) {
      completedCount += 1
      continue
    }
    const inProgress = nowMs >= item.startMs && nowMs < item.endMs
    const diffMs = Math.max(0, item.startMs - nowMs)
    const today = isSameLocalDay(item.startMs, nowMs)
    const daysLeft = inProgress || today ? 0 : Math.ceil(diffMs / DAY_MS)
    const hoursLeft = inProgress ? 0 : Math.ceil(diffMs / HOUR_MS)
    remainingExams.push({
      exam: item.exam,
      startMs: item.startMs,
      endMs: item.endMs,
      inProgress,
      daysLeft,
      hoursLeft,
      isToday: today,
      searchQuery: cleanCourseNameForSearch(item.exam.name)
    })
  }

  const nextExam = remainingExams[0] ?? null
  const autoTriggered = Boolean(
    nextExam && (nextExam.inProgress || nextExam.startMs - nowMs <= SPRINT_AUTO_WINDOW_DAYS * DAY_MS)
  )

  const active = pref === 'on' ? true : pref === 'off' ? false : autoTriggered

  return {
    active,
    autoTriggered,
    pref,
    nextExam,
    remainingExams,
    completedCount,
    totalCount: parsed.length
  }
}
