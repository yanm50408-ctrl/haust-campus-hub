import { CAMPUS_SHORT_LABEL, type MapCampusId } from '../campus-map.ts'
import { evaluateSprintMode } from './sprint-mode.ts'
import type { ChaoxingDashboard, CourseTable, Exam, NoticeItem } from '../types'

export type TermReportData = {
  termTitle: string
  studentLabel: string
  campusLabel: string
  currentWeek: number
  courseCount: number
  totalCredits: number
  totalHours: number
  weeklyClassSlots: number
  weekdayLoad: [number, number, number, number, number, number, number]
  busiestDayLabel: string
  topVenue: string
  examTotal: number
  examCompleted: number
  examRemaining: number
  nextExamName: string | null
  nextExamDays: number | null
  chaoxingSubmitted: number
  chaoxingTodo: number
  readNoticesCount: number
  favoriteResourcesCount: number
  dormLabel: string
  personaTitle: string
  personaSubtitle: string
  newYearWish: string
}

const WEEKDAY_NAMES = ['周一', '周二', '周三', '周四', '周五', '周六', '周日']

function extractVenueName(room: string): string {
  const s = String(room || '').trim()
  if (!s) return ''
  const clean = s.replace(/[-－—]\d.*$/, '').replace(/\d{3,}$/, '').trim()
  return clean || s
}

export function buildTermReport(input: {
  studentName?: string | null
  campusId: MapCampusId
  currentWeek: number
  table: CourseTable | null
  exams: Exam[]
  chaoxingDash: ChaoxingDashboard | null
  notices: NoticeItem[]
  readNoticeIds: string[]
  favoriteResourcesCount: number
  dormLabel?: string
  nowMs?: number
}): TermReportData {
  const courses = input.table?.courses || []
  const courseCount = courses.length
  let totalCredits = 0
  let totalHours = 0
  let weeklyClassSlots = 0
  const weekdayLoad: [number, number, number, number, number, number, number] = [0, 0, 0, 0, 0, 0, 0]
  const venueCounts = new Map<string, number>()

  for (const c of courses) {
    const cr = Number(c.credits)
    if (Number.isFinite(cr) && cr > 0) totalCredits += cr
    const hr = Number(c.hours)
    if (Number.isFinite(hr) && hr > 0) totalHours += hr
    for (const slot of c.slots || []) {
      const periods = Array.isArray(slot.periods) ? slot.periods.length : 0
      const wd = Number(slot.weekday)
      if (wd >= 1 && wd <= 7) {
        weekdayLoad[wd - 1] += Math.max(1, Math.ceil(periods / 2))
      }
      weeklyClassSlots += Math.max(1, periods)
      const venue = extractVenueName(slot.room || '')
      if (venue) venueCounts.set(venue, (venueCounts.get(venue) || 0) + 1)
    }
  }

  let busiestIdx = 0
  for (let i = 1; i < 7; i++) {
    if (weekdayLoad[i] > weekdayLoad[busiestIdx]) busiestIdx = i
  }
  const busiestDayLabel = weekdayLoad[busiestIdx] > 0 ? `${WEEKDAY_NAMES[busiestIdx]}最满` : '弹性排课'

  let topVenue = `${CAMPUS_SHORT_LABEL[input.campusId]}教学楼`
  let topVenueCount = 0
  for (const [venue, count] of venueCounts.entries()) {
    if (count > topVenueCount) {
      topVenue = venue
      topVenueCount = count
    }
  }

  const sprint = evaluateSprintMode(input.exams, 'auto', input.nowMs)
  const works = input.chaoxingDash?.works || []
  const cxExams = input.chaoxingDash?.exams || []
  const chaoxingSubmitted =
    works.filter((w) => !w.uncommitted).length + cxExams.filter((e) => e.finished).length
  const chaoxingTodo =
    works.filter((w) => w.uncommitted).length + cxExams.filter((e) => !e.finished && !e.expired).length

  const readSet = new Set(input.readNoticeIds)
  const readNoticesCount = input.notices.filter((n) => readSet.has(`${n.source}:${n.id}`)).length

  let personaTitle = '踏实河科人'
  let personaSubtitle = '步履不停，把每一周都过得井井有条。'
  if (sprint.autoTriggered && sprint.remainingExams.length > 0) {
    personaTitle = '考前突击选手'
    personaSubtitle = `距离下一场考试仅剩 ${sprint.nextExam?.daysLeft ?? 0} 天，稳住节奏就是胜利。`
  } else if (totalCredits >= 18 || weeklyClassSlots >= 24) {
    personaTitle = '满课铁人'
    personaSubtitle = `${totalCredits.toFixed(1).replace(/\.0$/, '')} 学分高能拉满，常驻 ${topVenue}。`
  } else if (input.favoriteResourcesCount >= 3 || chaoxingSubmitted >= 5) {
    personaTitle = '高效学霸流'
    personaSubtitle = '资料在手、作业清零，把每一节自习都用在刀刃上。'
  }

  const campusLabel = `${CAMPUS_SHORT_LABEL[input.campusId]}校区`
  return {
    termTitle: input.table?.term || '2026–2027 学期',
    studentLabel: input.studentName || '河科同学',
    campusLabel,
    currentWeek: input.currentWeek,
    courseCount,
    totalCredits: Number(totalCredits.toFixed(1)),
    totalHours: Math.round(totalHours),
    weeklyClassSlots,
    weekdayLoad,
    busiestDayLabel,
    topVenue,
    examTotal: sprint.totalCount,
    examCompleted: sprint.completedCount,
    examRemaining: sprint.remainingExams.length,
    nextExamName: sprint.nextExam?.exam.name ?? null,
    nextExamDays: sprint.nextExam?.daysLeft ?? null,
    chaoxingSubmitted,
    chaoxingTodo,
    readNoticesCount,
    favoriteResourcesCount: input.favoriteResourcesCount,
    dormLabel: input.dormLabel || `${campusLabel}宿舍`,
    personaTitle,
    personaSubtitle,
    newYearWish: '2027 新岁启封 · 期末逢考必过，高绩点稳稳拿下 ✨'
  }
}

export function formatTermReportText(r: TermReportData): string {
  const lines = [
    `✨ 河科大 ${r.termTitle} · 我的学期小报告`,
    `校区：${r.campusLabel} · 第 ${r.currentWeek} 周 · 称号「${r.personaTitle}」`,
    `课表：共 ${r.courseCount} 门课 / ${r.totalCredits} 学分 / ${r.totalHours} 学时（${r.busiestDayLabel}，常驻 ${r.topVenue}）`,
    `考期：已排 ${r.examTotal} 场，已考 ${r.examCompleted} 场，待考 ${r.examRemaining} 场${r.nextExamName ? `（下一场：${r.nextExamName}，${r.nextExamDays === 0 ? '今天开考' : `剩 ${r.nextExamDays} 天`}）` : ''}`,
    `学习通：已完成 ${r.chaoxingSubmitted} 项，待办 ${r.chaoxingTodo} 项 · 收藏资料 ${r.favoriteResourcesCount} 份`,
    r.newYearWish
  ]
  return lines.join('\n')
}
