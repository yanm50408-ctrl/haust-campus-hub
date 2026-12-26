import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import {
  KAIYUAN_DORM_COORDINATES,
  XIYUAN_DORM_COORDINATES,
  findNearestStudyBuildings,
  isCoordInCampus,
  resolveDormCoordinate
} from '../src/campus-map.ts'
import {
  cleanCourseNameForSearch,
  evaluateSprintMode,
  parseExamWindow
} from '../src/lib/sprint-mode.ts'
import { isHeroFireworksSeason, isNewYear2027Window } from '../src/lib/newyear2027.ts'
import { buildTermReport, formatTermReportText } from '../src/lib/term-report.ts'
import { isTermReportAutoWindow, type UsageStatsSnapshot } from '../src/lib/usage-stats.ts'
import { buildDemoBundle, buildDemoChaoxingDashboard } from '../src/demoData.ts'
import type { Exam } from '../src/types'

test('all Kaiyuan (45) and Xiyuan (12) dorm buildings have valid coordinates inside campus bounds', () => {
  assert.equal(Object.keys(KAIYUAN_DORM_COORDINATES).length, 45)
  assert.equal(Object.keys(XIYUAN_DORM_COORDINATES).length, 12)

  for (let i = 1; i <= 17; i++) {
    const coord = KAIYUAN_DORM_COORDINATES[`嘉园${i}号楼`]
    assert.ok(coord && isCoordInCampus(coord, 'kaiyuan', 0.005), `Missing/out-of-bounds 嘉园${i}号楼`)
  }
  for (let i = 1; i <= 16; i++) {
    const coord = KAIYUAN_DORM_COORDINATES[`菁园${i}号楼`]
    assert.ok(coord && isCoordInCampus(coord, 'kaiyuan', 0.005), `Missing/out-of-bounds 菁园${i}号楼`)
  }
  for (let i = 1; i <= 10; i++) {
    const coord = KAIYUAN_DORM_COORDINATES[`乾园${i}号楼`]
    assert.ok(coord && isCoordInCampus(coord, 'kaiyuan', 0.005), `Missing/out-of-bounds 乾园${i}号楼`)
  }
  for (let i = 1; i <= 12; i++) {
    const coord = XIYUAN_DORM_COORDINATES[`${i}号公寓楼`]
    assert.ok(coord && isCoordInCampus(coord, 'xiyuan', 0.005), `Missing/out-of-bounds 西苑${i}号公寓楼`)
  }
})

test('resolveDormCoordinate handles aliases and findNearestStudyBuildings returns top 2 walkable study halls', () => {
  const qianyuan = resolveDormCoordinate({ campusId: 'kaiyuan', dormText: '乾元/乾元8号楼/302' })
  assert.equal(qianyuan.name, '乾园8号楼')
  assert.equal(qianyuan.exact, true)

  const xiyuan12 = resolveDormCoordinate({ campusId: 'xiyuan', dormText: '西苑北院12号公寓508' })
  assert.equal(xiyuan12.name, '西苑12号公寓楼')
  assert.equal(xiyuan12.exact, true)

  const kaiyuanSpots = findNearestStudyBuildings(qianyuan.center, 'kaiyuan', 2)
  assert.equal(kaiyuanSpots.length, 2)
  assert.ok(kaiyuanSpots[0].distanceMeters <= kaiyuanSpots[1].distanceMeters)
  assert.ok(kaiyuanSpots[0].walkMinutes >= 1 && kaiyuanSpots[0].walkMinutes <= 15)

  const xiyuanSpots = findNearestStudyBuildings(xiyuan12.center, 'xiyuan', 2)
  assert.equal(xiyuanSpots.length, 2)
  assert.ok(xiyuanSpots[0].distanceMeters <= xiyuanSpots[1].distanceMeters)
  assert.ok(xiyuanSpots[0].walkMinutes >= 1 && xiyuanSpots[0].walkMinutes <= 10)
})

test('sprint mode triggers <= 7 days, switches to next subject right after exam end time, and honors manual toggle', () => {
  const exams: Exam[] = [
    { batch: '期末', code: 'C1', name: '高等数学（上）', type: '闭卷', date: '2026-12-30', time: '09:00-11:00', room: '开元公教2-101', seat: '05', status: '正常', note: '' },
    { batch: '期末', code: 'C2', name: '大学物理(二)A', type: '闭卷', date: '2027-01-02', time: '14:30-16:30', room: '开元公教3-305', seat: '18', status: '正常', note: '' }
  ]

  const tenDaysBefore = new Date(2026, 11, 20, 9, 0, 0).getTime()
  const earlyAuto = evaluateSprintMode(exams, 'auto', tenDaysBefore)
  assert.equal(earlyAuto.autoTriggered, false)
  assert.equal(earlyAuto.active, false)
  const earlyManualOn = evaluateSprintMode(exams, 'on', tenDaysBefore)
  assert.equal(earlyManualOn.active, true)

  const sixDaysBefore = new Date(2026, 11, 24, 9, 0, 0).getTime()
  const weekAuto = evaluateSprintMode(exams, 'auto', sixDaysBefore)
  assert.equal(weekAuto.autoTriggered, true)
  assert.equal(weekAuto.active, true)
  assert.equal(weekAuto.nextExam?.exam.name, '高等数学（上）')
  assert.equal(weekAuto.nextExam?.searchQuery, '高等数学')
  const weekManualOff = evaluateSprintMode(exams, 'off', sixDaysBefore)
  assert.equal(weekManualOff.active, false)

  const duringExam1 = new Date(2026, 11, 30, 10, 30, 0).getTime()
  const liveState = evaluateSprintMode(exams, 'auto', duringExam1)
  assert.equal(liveState.nextExam?.exam.code, 'C1')
  assert.equal(liveState.nextExam?.inProgress, true)
  assert.equal(liveState.completedCount, 0)

  const afterExam1 = new Date(2026, 11, 30, 11, 1, 0).getTime()
  const nextState = evaluateSprintMode(exams, 'auto', afterExam1)
  assert.equal(nextState.completedCount, 1)
  assert.equal(nextState.nextExam?.exam.code, 'C2')
  assert.equal(nextState.nextExam?.searchQuery, '大学物理')

  const win = parseExamWindow(exams[0])
  assert.ok(win && win.endMs - win.startMs === 2 * 3_600_000)
  assert.equal(cleanCourseNameForSearch('高等数学（上）'), '高等数学')
  assert.equal(cleanCourseNameForSearch('机械设计基础【重修】'), '机械设计基础')
})

test('hero fireworks holiday season and term mini-report builder compute accurate local summaries', () => {
  assert.equal(isHeroFireworksSeason(new Date(2026, 11, 25, 10, 0)), true)
  assert.equal(isHeroFireworksSeason(new Date(2026, 11, 31, 23, 59)), true)
  assert.equal(isHeroFireworksSeason(new Date(2027, 0, 1, 0, 1)), true)
  assert.equal(isHeroFireworksSeason(new Date(2027, 5, 15, 12, 0)), false)
  assert.equal(isNewYear2027Window(new Date(2026, 11, 26, 15, 0)), true)
  assert.equal(isNewYear2027Window(new Date(2027, 0, 5, 23, 0)), true)
  assert.equal(isNewYear2027Window(new Date(2027, 4, 1, 12, 0)), false)

  assert.equal(isTermReportAutoWindow(new Date(2026, 11, 26, 15, 0)), true)
  assert.equal(isTermReportAutoWindow(new Date(2027, 0, 10, 12, 0)), true)
  assert.equal(isTermReportAutoWindow(new Date(2027, 4, 1, 12, 0)), false)

  const demo = buildDemoBundle()
  const cx = buildDemoChaoxingDashboard()
  const mockUsage: UsageStatsSnapshot = {
    openCount: 28,
    firstOpenDay: '2026-09-01',
    activeDays: ['2026-09-01', '2026-12-25', '2026-12-26'],
    featureCounts: { schedule: 16, hekehui: 11, chaoxing: 9, map: 5, parcels: 3 },
    materialDownloadCount: 7,
    materialPreviewCount: 12,
    recentMaterials: [{ title: '高等数学期末冲刺真题', fileType: 'PDF', action: 'download', at: '2026-12-26' }],
    ddlRescuedCount: 4,
    parcelsPickedCount: 6,
    aiAskedCount: 8
  }
  const report = buildTermReport({
    studentName: demo.status.studentName,
    campusId: 'kaiyuan',
    currentWeek: 12,
    table: demo.table,
    exams: demo.exams,
    chaoxingDash: cx,
    notices: demo.notices,
    readNoticeIds: ['jwc:demo-jwc-1'],
    favoriteResourcesCount: 3,
    dormLabel: '嘉园6号楼',
    usageStats: mockUsage
  })
  assert.equal(report.courseCount, 4)
  assert.equal(report.totalCredits, 14.5)
  assert.equal(report.examTotal, 3)
  assert.equal(report.readNoticesCount, 1)
  assert.equal(report.favoriteResourcesCount, 3)
  assert.equal(report.openCount, 28)
  assert.equal(report.activeDaysCount, 3)
  assert.equal(report.materialDownloadCount, 7)
  assert.equal(report.topFeatures[0]?.key, 'schedule')
  assert.equal(report.topFeatures[1]?.key, 'hekehui')
  assert.ok(report.newYearLines.length >= 3)
  const shareText = formatTermReportText(report)
  assert.ok(shareText.includes('学期年度报告') && shareText.includes('28 次') && shareText.includes('下载 7 次'))
})

test('HeroFireworks directly reuses Codex original newyear-2027-fireworks engine and shell types', () => {
  const heroSrc = readFileSync(new URL('../src/components/HeroFireworks.tsx', import.meta.url), 'utf8')
  const engineSrc = readFileSync(new URL('../src/components/newyear-2027-fireworks.ts', import.meta.url), 'utf8')
  assert.ok(heroSrc.includes("from './newyear-2027-fireworks'"), 'HeroFireworks must import createFireworks from newyear-2027-fireworks')
  assert.ok(heroSrc.includes('createFireworks('), 'HeroFireworks must invoke createFireworks')
  assert.ok(heroSrc.includes("'heart'") && heroSrc.includes("'willow'") && heroSrc.includes("'star'") && heroSrc.includes("'pistil'"), 'HeroFireworks must schedule Codex signature shell types')
  assert.ok(heroSrc.includes('hero-fireworks-sky') && heroSrc.includes('hero-fireworks-fg'), 'HeroFireworks must mount both sky and foreground atmosphere canvases')
  assert.ok(engineSrc.includes('burstShell') && engineSrc.includes('launchRocket'), 'Engine must expose burstShell and launchRocket')
})
