import test from 'node:test'
import assert from 'node:assert/strict'
import {
  buildParcelDismissalSchedules,
  evaluateAfterClassParcels,
  formatParcelNotification,
  mergeParsedParcels,
  parseParcelText,
  redactParcelHint,
  SAMPLE_PARCEL_SMS
} from '../src/lib/parcels.ts'
import { resolveDormCoordinate } from '../src/campus-map.ts'
import { buildNativePushSchedules, DEFAULT_NATIVE_PUSH_PREFS } from '../src/android/lib/native-push.ts'
import type { CourseTable } from '../src/types.ts'
import type { Sess } from '../src/adapters.ts'

test('parseParcelText: 多条快递短信自动识别品牌、提取多取件码并按开元驿站分组且脱敏手机号', () => {
  const items = parseParcelText(SAMPLE_PARCEL_SMS, 'kaiyuan', '2026-12-25T10:00:00.000Z')
  assert.equal(items.length, 4)

  const cainiaoCodes = items.filter((i) => i.brand === 'cainiao').map((i) => i.code)
  assert.deepEqual(cainiaoCodes, ['12-3-4088', '12-3-4089'])
  assert.ok(items.filter((i) => i.brand === 'cainiao').every((i) => i.poiId === 'poi-express-qianyuan-street'))

  const sf = items.find((i) => i.brand === 'sf')
  assert.ok(sf)
  assert.equal(sf.code, 'SF6829')
  assert.equal(sf.poiId, 'poi-express-jingyuan11')

  const jitu = items.find((i) => i.brand === 'jitu')
  assert.ok(jitu)
  assert.equal(jitu.code, '6-2-1095')
  assert.equal(jitu.poiId, 'poi-express-jiayuan')

  // 确认手机号 13800138000 绝不会出现在取件码或地址提示中
  for (const item of items) {
    assert.ok(!item.code.includes('13800138000'))
    assert.ok(!(item.locationHint || '').includes('13800138000'))
  }
})

test('parseParcelText: 排除日期、时间、手机尾号与超长运单号等误判', () => {
  const noisy =
    '【顺丰速运】2026-12-25 14:30 运单号 123456789012 已到河科大西苑49号院，尾号 8899，联系电话 13912345678，请凭取件码 A3-12-09 领取。'
  const items = parseParcelText(noisy, 'kaiyuan')
  assert.equal(items.length, 1)
  assert.equal(items[0].code, 'A3-12-09')
  assert.equal(items[0].campusId, 'xiyuan')
  assert.equal(items[0].poiId, 'poi-xiyuan-express-49')
  assert.equal(redactParcelHint('联系 13912345678 或 400-811-1111 取件'), '联系 或 取件')
})

test('mergeParsedParcels: 同一驿站相同待取件码自动去重，已取记录不阻塞重新录入', () => {
  const first = parseParcelText('【菜鸟驿站】河科大乾园商业街，取件码 12-3-4088', 'kaiyuan')
  const second = parseParcelText('【菜鸟驿站】河科大乾园商业街，取件码 12-3-4088、12-3-4090', 'kaiyuan')
  const merged = mergeParsedParcels(first, second)
  assert.equal(merged.added.length, 1)
  assert.equal(merged.added[0].code, '12-3-4090')
  assert.equal(merged.next.length, 2)
})

test('evaluateAfterClassParcels: 结合下课教学楼与宿舍判断顺路驿站，并在靠近时置顶附近驿站', () => {
  const items = parseParcelText(SAMPLE_PARCEL_SMS, 'kaiyuan')
  const dorm = resolveDormCoordinate({ campusId: 'kaiyuan', dormText: '乾园5号楼' })
  const todaySessions: Sess[] = [
    {
      id: 'c1',
      name: '大学物理',
      room: '公教2-301',
      teacher: '王老师',
      day: 5,
      start: 3,
      end: 4,
      weeks: '1-16',
      no: 'PHY101',
      cat: 'req',
      kind: 'course',
      conflictIds: []
    }
  ]
  // 11:30 正在上第 3-4 节（11:50 下课）
  const inClassMs = new Date(2026, 11, 25, 11, 30, 0).getTime()
  const plan = evaluateAfterClassParcels({
    parcels: items,
    campusId: 'kaiyuan',
    todaySessions,
    dormOrigin: dorm,
    nowMs: inClassMs
  })

  assert.equal(plan.pendingCount, 4)
  assert.equal(plan.groups.length, 3)
  assert.ok(plan.dismissal)
  assert.equal(plan.dismissal.courseName, '大学物理')
  assert.equal(plan.dismissal.phase, 'in_class')
  assert.ok(plan.primaryGroup)
  assert.equal(plan.primaryGroup.poiId, 'poi-express-qianyuan-street')
  assert.equal(plan.primaryGroup.isOnTheWay, true)

  // 当实时 GPS 位于嘉园12号楼快递点门口时，应立即将嘉园驿站标记为 nearbyGroup 并排第一
  const jiayuanGroup = plan.groups.find((g) => g.poiId === 'poi-express-jiayuan')!
  assert.ok(jiayuanGroup.poi)
  const nearPlan = evaluateAfterClassParcels({
    parcels: items,
    campusId: 'kaiyuan',
    todaySessions,
    dormOrigin: dorm,
    userLocation: jiayuanGroup.poi.center,
    nowMs: inClassMs
  })
  assert.ok(nearPlan.nearbyGroup)
  assert.equal(nearPlan.nearbyGroup.poiId, 'poi-express-jiayuan')
  assert.equal(nearPlan.primaryGroup?.poiId, 'poi-express-jiayuan')

  const note = formatParcelNotification(nearPlan.primaryGroup!, nearPlan.dismissal, dorm.name)
  assert.ok(note.title.includes('嘉园快递点'))
  assert.ok(note.body.includes('极兔：6-2-1095'))
})

test('buildParcelDismissalSchedules & buildNativePushSchedules: 下课前 3 分钟生成 haust_parcel 常驻置顶通知', () => {
  const items = parseParcelText(SAMPLE_PARCEL_SMS, 'kaiyuan')
  const dorm = resolveDormCoordinate({ campusId: 'kaiyuan', dormText: '乾园5号楼' })
  // 2026-12-25 是周五 (day=5)
  const nowMs = new Date(2026, 11, 25, 9, 0, 0).getTime()
  const table: CourseTable = {
    term: '2026-2027-1',
    courses: [
      {
        name: '高等数学A',
        teacher: '李老师',
        no: 'MATH101',
        slots: [
          { weekday: 5, periods: [3, 4], weeks: '1-18', room: '公教2-205' }
        ]
      }
    ],
    labs: [],
    practice: []
  }

  const parcelOnly = buildParcelDismissalSchedules({
    parcels: items,
    prefs: { autoAfterClassNotify: true, leadMinutesBeforeEnd: 3 },
    table,
    currentWeek: 12,
    campusId: 'kaiyuan',
    dormOrigin: dorm,
    nowMs
  })
  assert.equal(parcelOnly.length, 1)
  assert.equal(parcelOnly[0].ongoing, true)
  assert.ok(parcelOnly[0].body.includes('12-3-4088'))
  assert.ok(parcelOnly[0].body.includes('高等数学A'))

  const allSchedules = buildNativePushSchedules(
    {
      table,
      currentWeek: 12,
      exams: [],
      chaoxingDash: null,
      dormElectricity: null,
      airconElectricity: null,
      parcels: items,
      parcelPrefs: { autoAfterClassNotify: true, leadMinutesBeforeEnd: 3 },
      campusId: 'kaiyuan',
      dormOrigin: dorm
    },
    DEFAULT_NATIVE_PUSH_PREFS,
    nowMs
  )
  const parcelPush = allSchedules.find((s) => s.channel === 'haust_parcel')
  assert.ok(parcelPush)
  assert.equal(parcelPush.route, 'parcels')
  assert.equal(parcelPush.ongoing, true)

  // 开启全局推送时同样正常共存
  const enabledSchedules = buildNativePushSchedules(
    {
      table,
      currentWeek: 12,
      exams: [],
      chaoxingDash: null,
      dormElectricity: null,
      airconElectricity: null,
      parcels: items,
      parcelPrefs: { autoAfterClassNotify: true, leadMinutesBeforeEnd: 3 },
      campusId: 'kaiyuan',
      dormOrigin: dorm
    },
    { ...DEFAULT_NATIVE_PUSH_PREFS, enabled: true },
    nowMs
  )
  assert.ok(enabledSchedules.some((s) => s.channel === 'haust_parcel' && s.ongoing === true))
})
