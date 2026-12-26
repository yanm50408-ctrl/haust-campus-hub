import { ALL_CALIBRATED_CHARGER_CENTERS, detectCampusAtLocation, detectCampusFromText, type MapCampusId } from '../campus-map.ts'
import { resolveStationCoord } from '../android/lib/charge-core.ts'
import type { chargerView } from '../adapters'

export const CAMPUS_KEY = 'haust-map-campus'
export const STUDENT_NOTICE_FILTER_KEY = 'haust-notices-student-only'
export const ALIPAY_SCAN = 'alipays://platformapi/startapp?appId=10000007'
/** 美的 U净 支付宝官方小程序直达协议（免去通用扫一扫后再次二次扫码的割裂体验） */
export const UJING_ALIPAY_APP = 'alipays://platformapi/startapp?appId=2021002174638299&page=pages%2Fhome%2Fhome'
export const ALLOWED_ALIPAY_URLS = [ALIPAY_SCAN, UJING_ALIPAY_APP] as const
export type ScanService = 'U净' | '胖哒生活'

export function isAllowedAlipayUrl(url: string | undefined): boolean {
  return Boolean(url && (ALLOWED_ALIPAY_URLS as readonly string[]).includes(url))
}

export function resolveScanServiceUrl(service: ScanService): string {
  return service === 'U净' ? UJING_ALIPAY_APP : ALIPAY_SCAN
}

/** U净与胖哒生活仅覆盖西苑校区，开元校区不展示这两个扫码入口。 */
export function hasCampusScanShortcuts(campus: MapCampusId) {
  return campus === 'xiyuan'
}

export const CAMPUS_LANDMARKS: Record<MapCampusId, {
  shortName: string
  fullLabel: string
  landmark: string
  zones: string
  mapSubtitle: string
}> = {
  kaiyuan: {
    shortName: '开元',
    fullLabel: '开元校区',
    landmark: '开元图书馆',
    zones: '嘉园 · 菁园 · 乾园 · 德园',
    mapSubtitle: '3D 楼栋导航 · 快递点、浴池与充电站'
  },
  xiyuan: {
    shortName: '西苑',
    fullLabel: '西苑校区',
    landmark: '西苑 1 号楼',
    zones: '1 号楼 · 南院 · 北院 · 天桥',
    mapSubtitle: '南北院 3D 地图 · 菜鸟驿站与西苑澡堂'
  }
}

export function readCampus(): MapCampusId | null {
  try {
    const saved = localStorage.getItem(CAMPUS_KEY)
    return saved === 'kaiyuan' || saved === 'xiyuan' ? saved : null
  } catch {
    return null
  }
}

/** 默认开启：自动过滤教职工、人事、招标采购与科研申报类通知，仅保留学生相关与公共校园通知。 */
export function readStudentNoticeFilter(): boolean {
  try {
    const saved = localStorage.getItem(STUDENT_NOTICE_FILTER_KEY)
    return saved === '0' ? false : true
  } catch {
    return true
  }
}

export function writeStudentNoticeFilter(enabled: boolean): boolean {
  try {
    localStorage.setItem(STUDENT_NOTICE_FILTER_KEY, enabled ? '1' : '0')
  } catch {
    /* ignore storage errors */
  }
  return enabled
}

// 明确面向教职工、行政人事、招标采购或科研基金申报的通知（默认自动屏蔽）
const FACULTY_HARD_EXCLUDE_RE =
  /教职工|教工|职称|岗位聘任|岗聘|聘期考核|年度考核|绩效工资|薪酬|工资调整|公积金|人事处|人事代理|高层次人才|人才引进|博士后|公开招聘(?:专任)?(?:教师|辅导员|工作人员|博士)|辅导员选聘|班主任考核|青年教师|专任教师|骨干教师|新进教师|教学名师|教师发展|师德师风|教师教学竞赛|教师技能|教师培训|教代会|工会|女职工|离退休|老干部|干部任免|干部考察|任前公示|处级干部|科级干部|民主生活会|党政联席|巡察|巡视|招标|中标|评标|废标|流标|竞争性磋商|竞争性谈判|询价公告|询价采购|单一来源|政府采购|采购公告|采购项目|比选公告|竞价公告|成交公告|维修改造工程|工程施工|工程监理|公务用车|资产清查|国有资产|固定资产|报废资产|财务报销|预算申报|国家自然科学基金|国家社科基金|科研项目申报|横向课题|科研奖励|教学成果奖|教改项目|一流课程申报|硕导遴选|博导遴选|导师遴选|监考教师/

// 明确点名学生主体或学生高频事务（即使同句提及教师/招聘也应保留）
const STUDENT_EXPLICIT_OVERRIDE_RE =
  /学生评教|全体学生|各位同学|同学们|在校生|学生选课|学生宿舍|校园招聘|双选会|(?:本科生|研究生|硕士生|博士生)(?!导师)/

// 弱教工/行政关键词：未同时出现学生/公共校园事务关键词时屏蔽
const FACULTY_SOFT_EXCLUDE_RE =
  /教师|师资|教授|人事|采购|竞价|课题申报|基金申报|教学团队|教研室|科技处|财务处/

const STUDENT_GENERAL_RE =
  /学生|同学|本科|研究生|选课|退课|补选|重修|补考|缓考|期末|期中|考试|考场|成绩|绩点|学分|学籍|四六级|cet|普通话|体测|转专业|辅修|毕业|答辩|学位|保研|推免|考研|调课|停课|补课|放假|校历|开学|返校|迎新|军训|评教|教材|导师双选|实习|就业|双选会|校园招聘|宣讲会|奖学金|助学金|励志|助学贷款|勤工助学|资助|评优|宿舍|公寓|澡堂|食堂|图书馆|自习|一卡通|校园卡|医保|体检|学科竞赛|竞赛|大创|创新创业|挑战杯|蓝桥杯|社团|志愿|团委|学生会|讲座|报告会|开放预约|检修|停水|停电|断网|校园网/

/** 判断通知是否与学生相关：屏蔽教职工/人事/招标采购/教师科研申报，保留学生及公共校园通知。 */
export function isStudentRelevantNotice(notice: {
  title?: string
  dept?: string
  source?: string
  sourceName?: string
}): boolean {
  const text = `${notice.title || ''} ${notice.dept || ''}`.trim()
  if (!text) return true
  if (FACULTY_HARD_EXCLUDE_RE.test(text)) {
    // 部门名如“研究生院”不能单独作为通知面向学生的依据。
    return STUDENT_EXPLICIT_OVERRIDE_RE.test(notice.title || '')
  }
  if (FACULTY_SOFT_EXCLUDE_RE.test(text) && !STUDENT_GENERAL_RE.test(text)) {
    return false
  }
  return true
}

/** Room/dorm/exam text without an explicit campus cue stays visible on the active campus. */
export function matchesCampusText(text: string | undefined, campus: MapCampusId) {
  return (detectCampusFromText(text || '') ?? campus) === campus
}

// Notifications that mention both campuses or neither are school-wide.
export function visibleOnCampus(text: string, campus: MapCampusId) {
  const west = /西苑|南院|北院/.test(text)
  const east = /开元|嘉园|菁园|乾园/.test(text)
  return west === east || (campus === 'xiyuan' ? west : east)
}

type ChargerView = NonNullable<ReturnType<typeof chargerView>>
export function stationCampus(row: ChargerView['rows'][number]) {
  const named = detectCampusFromText([row.stationName, row.name, row.zoneLabel].join(' '))
  return named ?? detectCampusAtLocation(resolveStationCoord(row, ALL_CALIBRATED_CHARGER_CENTERS))
}

export function campusChargers(view: ChargerView | null, campus: MapCampusId): ChargerView | null {
  if (!view) return null
  const rows = view.rows.filter(row => stationCampus(row) === campus)
  const sums = { free: 0, total: 0, devices: 0, charging: 0 }
  for (const row of rows) {
    sums.free += row.free
    sums.total += row.total
    sums.devices += row.devices
    sums.charging += row.charging
  }
  return { ...view, ...sums, points: rows.length, rows }
}
