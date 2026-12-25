import test from 'node:test'
import assert from 'node:assert/strict'
import {
  buildDdlStrongAlertSchedules,
  DDL_SNOOZE_MS,
  evaluateChaoxingDdl,
  formatDdlAlertNotification,
  formatDdlCountdown,
  resolveDdlDeadlineMs
} from '../src/lib/chaoxing-ddl.ts'
import { buildNativePushSchedules, DEFAULT_NATIVE_PUSH_PREFS } from '../src/android/lib/native-push.ts'
import type { ChaoxingDashboard } from '../src/types.ts'

test('resolveDdlDeadlineMs: 相对剩余时间锚定 fetchedAt 精确递减，同时支持绝对截止窗口', () => {
  const fetchedAt = new Date(2026, 11, 27, 20, 0, 0).getTime() // 周日 20:00
  const now = new Date(2026, 11, 27, 21, 30, 0).getTime() // 1.5 小时后（21:30）
  const dl = resolveDdlDeadlineMs('剩余3小时30分钟', fetchedAt, now)
  assert.equal(dl, new Date(2026, 11, 27, 23, 30, 0).getTime())
  // 此时距截止仅剩 2 小时（不是静态的 3.5 小时）
  assert.equal(dl! - now, 2 * 3600_000)

  const winDl = resolveDdlDeadlineMs('2026-12-27 09:00 至 2026-12-27 23:59', fetchedAt, now)
  assert.equal(winDl, new Date(2026, 11, 27, 23, 59, 0).getTime())
})

test('evaluateChaoxingDdl: 按 3h 紧急 / 24h 预警 / 72h 近期分级，过滤已忽略课程与已手动交作业并识别周日晚抢救', () => {
  // 2026-12-27 周日 22:30（专治周日晚上十一点忘交作业场景）
  const sundayNight = new Date(2026, 11, 27, 22, 30, 0).getTime()
  const dash: ChaoxingDashboard = {
    loggedIn: true,
    fetchedAt: new Date(sundayNight).toISOString(),
    works: [
      {
        workId: 'w1',
        courseId: 'c-math',
        clazzId: 'cl1',
        course: '高等数学',
        title: '第六章定积分作业',
        leftTime: '剩余1小时29分钟',
        status: '待提交',
        uncommitted: true,
        url: 'https://mooc1-api.chaoxing.com/work/1'
      },
      {
        workId: 'w2',
        courseId: 'c-eng',
        clazzId: 'cl2',
        course: '大学英语',
        title: 'Unit 5 Writing',
        leftTime: '剩余18小时',
        status: '待提交',
        uncommitted: true,
        url: 'https://mooc1-api.chaoxing.com/work/2'
      },
      {
        workId: 'w-ignored',
        courseId: 'c-pe',
        clazzId: 'cl3',
        course: '体育选修',
        title: '理论作业',
        leftTime: '剩余30分钟',
        status: '待提交',
        uncommitted: true,
        url: 'https://mooc1-api.chaoxing.com/work/3'
      },
      {
        workId: 'w-far',
        courseId: 'c-math',
        clazzId: 'cl1',
        course: '高等数学',
        title: '期末大作业',
        leftTime: '剩余6天',
        status: '待提交',
        uncommitted: true,
        url: 'https://mooc1-api.chaoxing.com/work/4'
      }
    ],
    exams: [
      {
        examId: 'e1',
        courseId: 'c-code',
        classId: 'cl4',
        course: '程序设计基础',
        title: '第 7 章章节测验',
        timeLeft: '剩余45分钟',
        status: '进行中',
        finished: false,
        expired: false,
        url: 'https://mooc1-api.chaoxing.com/exam/1'
      }
    ]
  }

  const plan = evaluateChaoxingDdl({
    dashboard: dash,
    ignoredCourses: ['体育选修'],
    manualDone: {},
    nowMs: sundayNight
  })

  assert.equal(plan.items.length, 3)
  assert.equal(plan.criticalItems.length, 2)
  assert.equal(plan.primary?.title, '第 7 章章节测验')
  assert.equal(plan.primary?.kindLabel, '章节测验')
  assert.equal(plan.primary?.severity, 'critical')
  assert.equal(plan.isLateNightRescue, true)
  assert.equal(plan.rescueTag, '周日晚 3h 抢救')
  assert.equal(plan.items[2].severity, 'soon')

  // 手动标记「第 7 章章节测验」已交后，自动切换下一紧急项「第六章定积分作业」
  const afterDone = evaluateChaoxingDdl({
    dashboard: dash,
    ignoredCourses: ['体育选修'],
    manualDone: { [plan.primary!.key]: sundayNight },
    nowMs: sundayNight
  })
  assert.equal(afterDone.items.length, 2)
  assert.equal(afterDone.primary?.title, '第六章定积分作业')

  // 延后 30 分钟后，activeCriticalItems 排除该延后项但列表仍保留
  const afterSnooze = evaluateChaoxingDdl({
    dashboard: dash,
    ignoredCourses: ['体育选修'],
    snoozedUntil: { [plan.primary!.key]: sundayNight + DDL_SNOOZE_MS },
    nowMs: sundayNight
  })
  assert.equal(afterSnooze.criticalItems.length, 2)
  assert.equal(afterSnooze.activeCriticalItems.length, 1)
  assert.equal(afterSnooze.activeCriticalItems[0].title, '第六章定积分作业')
})

test('formatDdlCountdown & formatDdlAlertNotification: ≤3h 精确到秒且生成清晰强提醒文案', () => {
  const cd45 = formatDdlCountdown(45 * 60_000 + 8_000)
  assert.equal(cd45.precise, true)
  assert.equal(cd45.clock, '45:08')

  const cd2h = formatDdlCountdown(2 * 3600_000 + 15 * 60_000 + 5_000)
  assert.equal(cd2h.precise, true)
  assert.equal(cd2h.clock, '02:15:05')

  const cd7h = formatDdlCountdown(7 * 3600_000 + 30 * 60_000)
  assert.equal(cd7h.precise, false)
  assert.equal(cd7h.clock, '7小时30分')

  const now = new Date(2026, 11, 27, 22, 0, 0).getTime()
  const note = formatDdlAlertNotification([
    {
      key: 'exam:c1:e1',
      kind: 'exam',
      kindLabel: '章节测验',
      title: '数组与指针单元测验',
      course: '程序设计基础',
      url: 'https://mooc1-api.chaoxing.com/exam/1',
      deadlineAtMs: now + 45 * 60_000,
      remainingMs: 45 * 60_000,
      severity: 'critical',
      deadlineLabel: '今晚 22:45 截止',
      snoozed: false
    }
  ])
  assert.ok(note.title.includes('DDL 抢救'))
  assert.ok(note.body.includes('章节测验') && note.body.includes('数组与指针单元测验'))
})

test('buildDdlStrongAlertSchedules & buildNativePushSchedules: 为临近 3 小时与 1 小时生成 haust_ddl 常驻强提醒', () => {
  const now = new Date(2026, 11, 27, 14, 0, 0).getTime()
  const dash: ChaoxingDashboard = {
    loggedIn: true,
    fetchedAt: new Date(now).toISOString(),
    works: [
      {
        workId: 'w-sun',
        courseId: 'c1',
        clazzId: 'cl1',
        course: '高等数学',
        title: '周日晚截止微积分作业',
        leftTime: '剩余9小时59分钟',
        status: '待提交',
        uncommitted: true,
        url: 'https://mooc1-api.chaoxing.com/work/sun'
      }
    ],
    exams: []
  }

  const ddlOnly = buildDdlStrongAlertSchedules({
    dashboard: dash,
    prefs: { strongAlert3h: true, snoozedUntil: {} },
    nowMs: now
  })
  assert.equal(ddlOnly.length, 2)
  assert.ok(ddlOnly.every((x) => x.ongoing === true))
  assert.ok(ddlOnly.some((x) => x.title.includes('剩 3 小时')))
  assert.ok(ddlOnly.some((x) => x.title.includes('最后 1 小时')))

  // 显式传入 ddlAlertPrefs.strongAlert3h=true 时即使总推送开关关闭也生成 haust_ddl
  const pushWithDdl = buildNativePushSchedules(
    {
      table: null,
      currentWeek: 17,
      exams: [],
      chaoxingDash: dash,
      dormElectricity: null,
      airconElectricity: null,
      ddlAlertPrefs: { strongAlert3h: true, snoozedUntil: {} }
    },
    DEFAULT_NATIVE_PUSH_PREFS,
    now
  )
  const ddlPushItems = pushWithDdl.filter((p) => p.channel === 'haust_ddl')
  assert.equal(ddlPushItems.length, 2)
  assert.ok(ddlPushItems.every((p) => p.route === 'dashboard' && p.ongoing === true))
})
