import { useEffect, useRef, useState, type TouchEvent } from 'react'
import { BellRing, BookOpen, Check, ChevronRight, Compass, Droplets, Flame, Footprints, Landmark, MapPin, Package } from 'lucide-react'
import { Icon } from '../icons'
import { periodTime, noticeDate, openAtLabel, type Sess, type cardView, type chargerView } from '../adapters'
import { CAMPUS_SHORT_LABEL, getCampusPois, type NearbyStudyBuilding, type ResolvedDormLocation } from '../campus-map'
import { CampusHeader, CampusHeroQuickCards, ServiceGrid, type CampusActions } from '../components/CampusControls'
import { DdlRescueBar } from '../components/DdlRescueBar'
import { haptic } from '../haptics'
import type { DdlRescueItem, DdlRescuePlan, DdlRescuePrefs } from '../lib/chaoxing-ddl'
import { PARCEL_BRANDS, type AfterClassParcelPlan, type ParcelStationGroup } from '../lib/parcels'
import type { SprintModeState } from '../lib/sprint-mode'
import type { Exam, FitnessResult, GradesResult, NoticeItem } from '../types'
import type { AirconElectricityResult, AirconRoom } from '../types/aircon-electricity'
import type { DormElectricityResult, DormRoom } from '../types/dorm-electricity'
import type { CardKey } from '../snapshot'

type HomeProps = CampusActions & {
  todaySessions: Sess[]
  exam: { ex: Exam; days: number | null } | null
  chargers: ReturnType<typeof chargerView>
  card: ReturnType<typeof cardView>
  room: AirconRoom | null
  electricity: AirconElectricityResult | null
  dormRoom?: DormRoom | null
  dormElectricity?: DormElectricityResult | null
  unreadNotices: NoticeItem[]
  studentOnlyNotices?: boolean
  hiddenFacultyNoticeCount?: number
  sprint: SprintModeState
  onToggleSprintMode: () => void
  onSearchHekehui: (cleanedQuery: string) => void
  onLocateBuilding: (buildingName: string) => void
  dormOrigin: ResolvedDormLocation
  nearestStudySpots: NearbyStudyBuilding[]
  heroFireworksActive: boolean
  fireworkBurstSeq: number
  onToggleHeroFireworks: () => void
  onOpenTermReport: () => void
  parcelPlan: AfterClassParcelPlan
  pinnedParcelStationKey: string | null
  onOpenParcels: () => void
  onPinParcelGroup: (group: ParcelStationGroup) => void
  onDismissPinnedParcel: () => void
  onMarkParcelPicked: (id: string) => void
  onCopyParcelCode: (code: string) => void
  ddlPlan: DdlRescuePlan
  ddlPrefs: DdlRescuePrefs
  pinnedDdlAlert: boolean
  onOpenDdlItem: (item: DdlRescueItem) => void
  onOpenDashboard: () => void
  onMarkDdlDone: (item: DdlRescueItem) => void
  onSnoozeDdlItem: (item: DdlRescueItem) => void
  onToggleDdlStrongAlert: () => void
  onPinDdlAlert: () => void
  onDismissDdlAlert: () => void
  onOpenDdlForceModal: () => void
  onOpenExternal: (url: string) => Promise<boolean>
  onOpenHekehui: () => void
  onOpenMentors: () => void
  onOpenFood: () => void
  onOpenGrades: () => void
  onOpenFitness: () => void
  onOpenAI: () => void
  gradesData?: GradesResult | null
  fitnessData?: FitnessResult | null
  syncMessage?: string
  initialSkeleton?: boolean
  demoMode?: boolean
  showDemoTip?: boolean
  onDismissDemoTip?: () => void
  swrCards?: Partial<Record<CardKey, boolean>>
  ripples?: Partial<Record<CardKey, number>>
  loggedIn: boolean
  hasTable: boolean
  courseError: string
  onOpenNotice: (item: NoticeItem) => void
  onBindRoom: () => void
  onBindDormRoom?: () => void
  onExam: () => void
  onLogin: () => void
  onToast?: (msg: string) => void
}

type Group = { start: string; end: string; sessions: Sess[] }
type Phase = 'upcoming' | 'current' | 'ended'
const LOW_KWH = 30
const POWER_TAB_KEY = 'haust.ui.powerTab.v1'
type PowerTab = 'aircon' | 'dorm'
function readSavedPowerTab(): PowerTab | null {
  try {
    const v = localStorage.getItem(POWER_TAB_KEY)
    return v === 'aircon' || v === 'dorm' ? v : null
  } catch {
    return null
  }
}

const minutes = (time: string) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3, 5))
function syncTime(value?: string | null) {
  const date = value ? new Date(value) : null
  return date && !Number.isNaN(+date)
    ? date.toLocaleString('zh-CN', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false })
    : ''
}
function span(mins: number) {
  if (mins < 60) return `${Math.max(1, mins)} 分钟`
  const h = Math.floor(mins / 60)
  const m = mins % 60
  return m ? `${h} 小时 ${m} 分钟` : `${h} 小时`
}
const fmtNum = (n: number | null | undefined) =>
  n == null || !Number.isFinite(n) ? '—' : Number.isInteger(n) ? String(n) : n.toFixed(2).replace(/0+$/, '').replace(/\.$/, '')

function SwrFx({ loading, ripple }: { loading?: boolean; ripple?: number }) {
  return (
    <>
      {loading ? <span className="swr-bar" aria-hidden="true" /> : null}
      {ripple ? <span key={ripple} className="swr-wave" aria-hidden="true" /> : null}
    </>
  )
}

export function Home(props: HomeProps) {
  const { exam, chargers, card, room, electricity, dormRoom, dormElectricity } = props
  const [now, setNow] = useState(() => new Date())
  const [chosenPower, setPowerTab] = useState<PowerTab | null>(readSavedPowerTab)
  const powerTab = chosenPower ?? (!room && dormRoom ? 'dorm' : 'aircon')
  const powerTouch = useRef<{ x: number; y: number } | null>(null)
  const hasDormSupport = Boolean(props.onBindDormRoom)

  const campusId = props.campusId
  const campusPois = getCampusPois(campusId)
  const campusLocations = (category: 'bath' | 'express') => campusPois.filter((p) => p.category === category)

  const selectPowerTab = (next: PowerTab) => {
    if (next === powerTab) return
    haptic('light')
    setPowerTab(next)
    try { localStorage.setItem(POWER_TAB_KEY, next) } catch { /* ignore */ }
  }

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 30_000)
    return () => window.clearInterval(timer)
  }, [])
  const currentMinute = now.getHours() * 60 + now.getMinutes()

  // 今日课表分组
  const groupMap = new Map<string, Group>()
  for (const session of props.todaySessions) {
    const start = periodTime(session.start)[0]
    const end = periodTime(session.end)[1]
    const key = start + '/' + end
    const group = groupMap.get(key)
    if (group) group.sessions.push(session)
    else groupMap.set(key, { start, end, sessions: [session] })
  }
  const groups = [...groupMap.values()].map((group) => {
    const phase: Phase =
      currentMinute < minutes(group.start) ? 'upcoming' : currentMinute < minutes(group.end) ? 'current' : 'ended'
    return { ...group, phase }
  })
  const focus = groups.find((g) => g.phase === 'current') ?? groups.find((g) => g.phase === 'upcoming') ?? null
  const remaining = groups.filter((g) => g.phase !== 'ended').length

  const reading = electricity?.status === 'ok' ? electricity.reading : null
  const low = reading?.remainingKwh != null && reading.remainingKwh <= LOW_KWH
  const readingTime = reading ? syncTime(reading.updatedAt || reading.fetchedAt) : ''
  const electricNote =
    electricity && 'message' in electricity && electricity.message
      ? electricity.message
      : electricity?.status === 'query_failed'
        ? '查询失败，刷新后重试'
        : electricity?.status === 'no_data'
          ? '学校没有返回读数'
          : reading
            ? readingTime ? `更新于 ${readingTime}` : '已查询'
            : room
              ? '正在查询…'
              : ''

  const dormReading = dormElectricity?.status === 'ok' ? dormElectricity.reading : null
  const dormLow = dormReading != null && dormReading.remainingKwh <= LOW_KWH
  const dormReadingTime = dormReading ? syncTime(dormReading.fetchedAt) : ''
  const dormNote =
    dormElectricity && 'message' in dormElectricity && dormElectricity.message
      ? dormElectricity.message
      : dormElectricity?.status === 'query_failed'
        ? '查询失败，刷新后重试'
        : dormElectricity?.status === 'no_data'
          ? '学校没有返回读数'
          : dormReading
            ? dormReadingTime ? `更新于 ${dormReadingTime}` : '已查询'
            : dormRoom
              ? '正在查询…'
              : ''

  const chargerPct = chargers?.total ? Math.max(0, Math.min(100, (chargers.free / chargers.total) * 100)) : null
  const cardSync = syncTime(card?.at)
  const swrClass = (key: CardKey) =>
    ` swr-card${props.swrCards?.[key] ? ' swr-loading' : ''}${props.ripples?.[key] ? ' swr-ripple' : ''}`

  const { sprint, dormOrigin, nearestStudySpots } = props
  const quickGridItems = campusId === 'kaiyuan' ? [
    { label: '课表', icon: 'calendar' as const, action: props.onOpenSchedule },
    { label: '空教室', icon: 'classroom' as const, action: () => props.onOpenClassrooms() },
    { label: '成绩绩点', icon: 'gpa' as const, action: props.onOpenGrades },
    { label: '体测', icon: 'fitness' as const, action: props.onOpenFitness },
    { label: '今天吃啥', icon: 'food' as const, action: props.onOpenFood },
    { label: 'AI 对话', icon: 'ai' as const, action: props.onOpenAI },
    { label: '考试日程', icon: 'exam' as const, action: props.onExam },
    { label: '导师查询', icon: 'mentor' as const, action: props.onOpenMentors }
  ] : [
    { label: '课表', icon: 'calendar' as const, action: props.onOpenSchedule },
    { label: '空教室', icon: 'classroom' as const, action: () => props.onOpenClassrooms() },
    { label: '成绩绩点', icon: 'gpa' as const, action: props.onOpenGrades },
    { label: '体测', icon: 'fitness' as const, action: props.onOpenFitness },
    { label: '今天吃啥', icon: 'food' as const, action: props.onOpenFood },
    { label: 'AI 对话', icon: 'ai' as const, action: props.onOpenAI },
    {
      label: '取件码',
      icon: 'parcel' as const,
      action: props.onOpenParcels,
      detail: props.parcelPlan.pendingCount > 0 ? `待取 ${props.parcelPlan.pendingCount} 件` : undefined
    },
    { label: '导师查询', icon: 'mentor' as const, action: props.onOpenMentors }
  ]

  const primaryParcelGroup = props.parcelPlan.primaryGroup
  const parcelSection = primaryParcelGroup ? (() => {
    const dismissal = props.parcelPlan.dismissal
    const isPinned = props.pinnedParcelStationKey === primaryParcelGroup.key
    const gateNote = primaryParcelGroup.nearGate ? ` · 近${primaryParcelGroup.nearGate}` : ''
    const routeSummary = primaryParcelGroup.isNearUser && primaryParcelGroup.nearUserMeters != null
      ? `距 ${primaryParcelGroup.stationName} 仅约 ${primaryParcelGroup.nearUserMeters}m${gateNote}`
      : dismissal && primaryParcelGroup.walkMinutes != null
        ? `《${dismissal.courseName}》${dismissal.endTimeStr} 下课 → ${primaryParcelGroup.stationName}${gateNote}${primaryParcelGroup.isOnTheWay ? `（回${dormOrigin.name}顺路${primaryParcelGroup.detourMinutes ? ` · 绕路 ${primaryParcelGroup.detourMinutes} 分钟` : ''}）` : `（步行约 ${primaryParcelGroup.walkMinutes} 分钟）`}`
        : `${primaryParcelGroup.stationName}${gateNote}${primaryParcelGroup.walkMinutes ? ` · 步行约 ${primaryParcelGroup.walkMinutes} 分钟` : ''}`
    return (
      <section className="parcel-home-card" aria-label="下课顺路取快递">
        <div className="parcel-home-head">
          <div className="parcel-home-title-row">
            <span className="parcel-home-icon" aria-hidden="true">
              <Package />
            </span>
            <b>下课顺路取快递</b>
            <span className={`parcel-home-pill${primaryParcelGroup.isNearUser ? ' is-near' : primaryParcelGroup.isOnTheWay ? ' is-way' : ''}`}>
              {primaryParcelGroup.isNearUser
                ? '就在附近'
                : primaryParcelGroup.isOnTheWay
                  ? '下课顺路'
                  : `待取 ${props.parcelPlan.pendingCount} 件`}
            </span>
          </div>
          <button type="button" className="link" onClick={props.onOpenParcels}>
            管理全部 <Icon name="arrow" />
          </button>
        </div>
        <p className="parcel-home-route">{routeSummary}</p>
        <div className="parcel-home-codes">
          {primaryParcelGroup.items.slice(0, 4).map((item) => {
            const meta = PARCEL_BRANDS[item.brand]
            return (
              <div key={item.id} className="parcel-home-chip">
                <button
                  type="button"
                  className="parcel-home-chip-copy"
                  onClick={() => props.onCopyParcelCode(item.code)}
                  title="点击复制取件码"
                >
                  <i className="parcel-brand-dot" style={{ background: meta.accent }} aria-hidden="true" />
                  <span className="parcel-chip-brand">{meta.short}</span>
                  <strong>{item.code}</strong>
                </button>
                <button
                  type="button"
                  className="parcel-home-chip-done"
                  aria-label={`标记 ${item.code} 已取件`}
                  onClick={() => {
                    haptic('light')
                    props.onMarkParcelPicked(item.id)
                  }}
                >
                  <Check aria-hidden="true" />
                </button>
              </div>
            )
          })}
          {primaryParcelGroup.items.length > 4 ? (
            <button type="button" className="parcel-home-more" onClick={props.onOpenParcels}>
              +{primaryParcelGroup.items.length - 4} 件
            </button>
          ) : null}
        </div>
        <div className="parcel-home-actions">
          <button
            type="button"
            className={`parcel-home-pin${isPinned ? ' is-pinned' : ''}`}
            onClick={() => {
              haptic('light')
              if (isPinned) props.onDismissPinnedParcel()
              else props.onPinParcelGroup(primaryParcelGroup)
            }}
          >
            <BellRing aria-hidden="true" />
            <span>{isPinned ? '已顶在通知栏 · 点此撤下' : '把取件码顶到通知栏'}</span>
          </button>
          <button
            type="button"
            className="parcel-home-map"
            onClick={() => {
              haptic('light')
              if (primaryParcelGroup.poi) props.onLocateBuilding(primaryParcelGroup.stationName)
              else props.onOpenParcels()
            }}
          >
            <Compass aria-hidden="true" />
            <span>{primaryParcelGroup.poi ? '驿站位置' : '查看详情'}</span>
          </button>
        </div>
        {props.parcelPlan.groups.length > 1 ? (
          <button type="button" className="parcel-home-extra" onClick={props.onOpenParcels}>
            另有 {props.parcelPlan.groups.length - 1} 个驿站待取（全校区共 {props.parcelPlan.pendingCount} 件）· 查看全部分组 ›
          </button>
        ) : null}
      </section>
    )
  })() : null

  const noticesSection = (
    <section className={`home-notices card${props.noticeUnread ? ' has-unread' : ' all-read'}${swrClass('notices')}`} aria-label="未读校园通知">
      <SwrFx loading={props.swrCards?.notices} ripple={props.ripples?.notices} />
      <div className="home-notices-head">
        <button className="home-notices-title" onClick={props.onOpenNotices}>
          <span className="tile-icon hue-blue">
            <Icon name="bell" />
            {props.noticeUnread ? <i className="badge">{props.noticeUnread > 99 ? '99+' : props.noticeUnread}</i> : null}
          </span>
          <b>校园通知</b>
          <span className={`home-notices-pill${props.noticeUnread ? ' unread' : ''}`}>
            {props.noticeUnread ? `${props.noticeUnread} 条未读` : '已全部已读'}
          </span>
        </button>
        <button className="link" onClick={props.onOpenNotices}>
          全部 <Icon name="arrow" />
        </button>
      </div>
      {props.unreadNotices.length ? (
        <div className="home-notices-list">
          {props.unreadNotices.map((n) => (
            <button
              key={`${n.source}:${n.id}`}
              className="home-notice-item"
              onClick={() => props.onOpenNotice(n)}
            >
              <i className="home-notice-dot" aria-hidden="true" />
              <span className="home-notice-body">
                <b>{n.title}</b>
                <small>{n.sourceName} · {noticeDate(n)}</small>
              </span>
              <Icon name="arrow" />
            </button>
          ))}
        </div>
      ) : null}
      {props.studentOnlyNotices && (props.hiddenFacultyNoticeCount ?? 0) > 0 ? (
        <button type="button" className="home-notices-filter-foot" onClick={props.onOpenNotices}>
          <Icon name="shield" />
          <span>已自动屏蔽 {props.hiddenFacultyNoticeCount} 条教工/采购通知</span>
          <em>查看筛选 ›</em>
        </button>
      ) : null}
    </section>
  )

  return (
    <div className="campus-today" onClick={() => props.showDemoTip && props.onDismissDemoTip?.()}>
      <CampusHeader
        {...props}
        heroFireworksActive={props.heroFireworksActive}
        fireworkBurstSeq={props.fireworkBurstSeq}
        onToggleHeroFireworks={props.onToggleHeroFireworks}
        onOpenTermReport={props.onOpenTermReport}
      />
      <div className="campus-stack">
        <CampusHeroQuickCards
          campusId={campusId}
          onScan={props.onScan}
          onOpenHekehui={props.onOpenHekehui}
          onOpenFastCode={props.onOpenParcels}
          pendingParcelCount={props.parcelPlan.pendingCount}
        />

        {/* 学习通 DDL 抢救条（线上作业 & 章节测验顶部倒计时，临近 3 小时强提醒） */}
        <DdlRescueBar
          plan={props.ddlPlan}
          prefs={props.ddlPrefs}
          pinnedAlert={props.pinnedDdlAlert}
          onOpenItem={props.onOpenDdlItem}
          onOpenDashboard={props.onOpenDashboard}
          onMarkDone={props.onMarkDdlDone}
          onSnoozeItem={props.onSnoozeDdlItem}
          onToggleStrongAlert={props.onToggleDdlStrongAlert}
          onPinAlert={props.onPinDdlAlert}
          onDismissPinnedAlert={props.onDismissDdlAlert}
          onOpenForceModal={props.onOpenDdlForceModal}
          onToast={props.onToast}
        />

        {/* 期末突击模式自动/手动状态条 */}
        <div className={`sprint-bar${sprint.active ? ' is-active' : ''}`}>
          <span className="sprint-bar-copy">
            <Flame aria-hidden="true" />
            <b>{sprint.active ? '期末突击模式' : '常规首页'}</b>
            <small>
              {sprint.active
                ? (sprint.pref === 'on' && !sprint.autoTriggered
                  ? '手动开启'
                  : `首场 ≤7 天自动开启 · 剩 ${sprint.remainingExams.length} 场`)
                : (sprint.nextExam
                  ? `距首场 ${sprint.nextExam.daysLeft} 天`
                  : '可随时手动开启')}
            </small>
          </span>
          <button
            type="button"
            className="sprint-bar-toggle"
            aria-pressed={sprint.active}
            onClick={() => {
              haptic('light')
              props.onToggleSprintMode()
            }}
          >
            {sprint.active ? '切回常规' : '突击模式'}
          </button>
        </div>

        {!sprint.active ? <ServiceGrid items={quickGridItems} /> : null}

        {props.syncMessage ? (
          <div className="sync-banner" role="status" aria-live="polite">
            <span className="sync-banner-row">
              <i className="sync-dot" aria-hidden="true" />
              <span>{props.syncMessage}</span>
            </span>
            <span className="sync-track" aria-hidden="true" />
          </div>
        ) : null}

        {props.demoMode ? (
          <div className="demo-banner-wrap">
            <div className="demo-banner" role="status">
              <span className="demo-banner-text">当前为演示模式，绑定校园账号后查看实时数据</span>
              <button
                className="demo-banner-btn"
                type="button"
                onClick={(e) => {
                  e.stopPropagation()
                  props.onDismissDemoTip?.()
                  props.onLogin()
                }}
              >
                去登录
              </button>
            </div>
            {props.showDemoTip ? (
              <div className="demo-tip" role="tooltip">
                点这里随时登录你的校园账号，当前可先用示例数据体验全部卡片
              </div>
            ) : null}
          </div>
        ) : null}

        {props.initialSkeleton ? (
          <div className="home-skeleton" aria-label="首次加载中">
            <div className="skel skel-focus" />
            <div className="skel skel-notices" />
            <div className="skel skel-power" />
            <div className="skel-grid">
              <div className="skel skel-tile" />
              <div className="skel skel-tile" />
            </div>
          </div>
        ) : sprint.active ? (
          <>
            {/* 突击态 1：置顶下一场考试卡（清洗课程名直跳河科汇资料库 + 定位考场） */}
            <section className={`sprint-next-exam${swrClass('exam')}`} aria-label="突击模式下一场考试">
              <SwrFx loading={props.swrCards?.exam} ripple={props.ripples?.exam} />
              {sprint.nextExam ? (
                <>
                  <div className="sprint-exam-top">
                    <span className={`sprint-exam-pill${sprint.nextExam.inProgress ? ' is-live' : ''}`}>
                      <Flame aria-hidden="true" />
                      {sprint.nextExam.inProgress ? '正在考试中' : '下一场考试'}
                    </span>
                    <span className="sprint-exam-countdown">
                      {sprint.nextExam.inProgress
                        ? '加油发挥'
                        : sprint.nextExam.isToday
                          ? (sprint.nextExam.hoursLeft <= 1 ? '即将开考' : `约 ${sprint.nextExam.hoursLeft} 小时后`)
                          : `还剩 ${sprint.nextExam.daysLeft} 天`}
                    </span>
                  </div>
                  <h2 className="sprint-exam-title">{sprint.nextExam.exam.name}</h2>
                  <p className="sprint-exam-meta">
                    {[
                      openAtLabel(sprint.nextExam.exam),
                      sprint.nextExam.exam.time,
                      sprint.nextExam.exam.room || '考场待公布',
                      sprint.nextExam.exam.seat ? `座位 ${sprint.nextExam.exam.seat}` : ''
                    ].filter(Boolean).join(' · ')}
                  </p>
                  <div className="sprint-exam-actions">
                    <button
                      type="button"
                      className="sprint-cta-primary"
                      onClick={() => {
                        haptic('light')
                        props.onSearchHekehui(sprint.nextExam!.searchQuery)
                      }}
                    >
                      <BookOpen aria-hidden="true" />
                      <span>搜「{sprint.nextExam.searchQuery}」复习资料</span>
                      <ChevronRight aria-hidden="true" />
                    </button>
                    {sprint.nextExam.exam.room ? (
                      <button
                        type="button"
                        className="sprint-cta-secondary"
                        onClick={() => {
                          haptic('light')
                          props.onLocateBuilding(sprint.nextExam!.exam.room)
                        }}
                      >
                        <Compass aria-hidden="true" />
                        <span>定位考场</span>
                      </button>
                    ) : null}
                  </div>
                </>
              ) : (
                <div className="sprint-exam-done">
                  <b>本校区待考科目已全部完成</b>
                  <span>辛苦一学期啦，打开学期数据小报告看看你的成长足迹吧。</span>
                  <button
                    type="button"
                    className="sprint-cta-primary"
                    onClick={() => {
                      haptic('light')
                      props.onOpenTermReport()
                    }}
                  >
                    <span>查看学期数据小报告</span>
                    <ChevronRight aria-hidden="true" />
                  </button>
                </div>
              )}
            </section>

            {/* 突击态 2：离宿舍最近的 2 栋自习楼（换算步行分钟，点击跳 3D 地图） */}
            <section className="sprint-study-section" aria-label="离宿舍最近的自习楼">
              <div className="sprint-section-head">
                <span className="ik-section-label">最近自习楼</span>
                <button
                  type="button"
                  className="sprint-dorm-origin"
                  onClick={() => {
                    haptic('light')
                    props.onBindRoom()
                  }}
                >
                  <MapPin aria-hidden="true" />
                  <span>{dormOrigin.exact ? `从 ${dormOrigin.name} 出发` : `${dormOrigin.name} · 绑定宿舍更准`}</span>
                </button>
              </div>
              <div className="sprint-study-grid">
                {nearestStudySpots.map((spot) => (
                  <button
                    key={spot.building.id}
                    type="button"
                    className="sprint-study-card"
                    onClick={() => {
                      haptic('light')
                      props.onLocateBuilding(spot.building.name)
                    }}
                  >
                    <div className="sprint-study-top">
                      <span className={`sprint-study-icon${spot.building.category === 'library' ? ' is-lib' : ''}`} aria-hidden="true">
                        {spot.building.category === 'library' ? <Landmark /> : <BookOpen />}
                      </span>
                      <span className="sprint-walk-pill">
                        <Footprints aria-hidden="true" />
                        <b>步行 {spot.walkMinutes} 分钟</b>
                      </span>
                    </div>
                    <strong className="sprint-study-name">{spot.building.name}</strong>
                    <small className="sprint-study-sub">
                      约 {spot.distanceMeters}m · {spot.building.category === 'library' ? '阅览室自习 · 地图直达' : '教学自习楼 · 地图直达'}
                    </small>
                  </button>
                ))}
              </div>
            </section>

            {/* 突击态 3：底部精简考程 */}
            <section className="sprint-schedule-card" aria-label="精简考程">
              <div className="sprint-schedule-head">
                <div>
                  <h3>精简考程</h3>
                  <small>
                    {sprint.totalCount > 0
                      ? `已考 ${sprint.completedCount} / 共 ${sprint.totalCount} 场 · 每场结束自动切下一科`
                      : `${CAMPUS_SHORT_LABEL[campusId]}校区暂未公布考程`}
                  </small>
                </div>
                <button type="button" className="link" onClick={props.onExam}>
                  完整考程 <Icon name="arrow" />
                </button>
              </div>
              {sprint.remainingExams.length > 0 ? (
                <div className="sprint-schedule-list">
                  {sprint.remainingExams.map((item, idx) => (
                    <div key={`${item.exam.code}-${item.exam.date}-${idx}`} className={`sprint-schedule-row${idx === 0 ? ' is-next' : ''}`}>
                      <span className="sprint-row-idx">{String(idx + 1).padStart(2, '0')}</span>
                      <div className="sprint-row-body">
                        <b>{item.exam.name}</b>
                        <small>
                          {[openAtLabel(item.exam), item.exam.time, item.exam.room, item.exam.seat ? `座${item.exam.seat}` : ''].filter(Boolean).join(' · ')}
                        </small>
                      </div>
                      <div className="sprint-row-right">
                        <span className={`sprint-row-days${item.daysLeft <= 3 ? ' is-urgent' : ''}`}>
                          {item.inProgress ? '考试中' : item.isToday ? '今天' : `${item.daysLeft} 天`}
                        </span>
                        <button
                          type="button"
                          className="sprint-row-res-btn"
                          onClick={() => {
                            haptic('light')
                            props.onSearchHekehui(item.searchQuery)
                          }}
                        >
                          查资料
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="sprint-schedule-empty">暂无待考科目，点右上角可切换完整考程查看。</p>
              )}
            </section>

            <ServiceGrid items={quickGridItems} />
            {parcelSection}
            {noticesSection}
          </>
        ) : (
          <>
            {parcelSection}
            {/* 现在 / 下一节 */}
            <section
              className={`focus schedule-clickable ${focus ? focus.phase : 'idle'}${exam ? '' : ' solo'}${swrClass('focus')}`}
              aria-label="当前课程，点击查看全部课表"
              onClick={props.onOpenSchedule}
            >
              <SwrFx loading={props.swrCards?.focus} ripple={props.ripples?.focus} />
              {focus ? (
                <>
                  <div className="focus-top">
                    <span className="focus-tag">{focus.phase === 'current' ? '正在上课' : '下一节课'}</span>
                    <span className="focus-time">
                      {focus.start} – {focus.end} · 全部课表 ›
                    </span>
                  </div>
                  {focus.sessions.map((s) => (
                    <div key={s.id} className="focus-course">
                      <b>{s.name}</b>
                      <span>
                        <Icon name="pin" />
                        {s.room || '教室待定'}
                        {s.teacher ? ` · ${s.teacher}` : ''}
                      </span>
                    </div>
                  ))}
                  <p className="focus-count">
                    {focus.phase === 'current'
                      ? `还有 ${span(minutes(focus.end) - currentMinute)}下课`
                      : `${span(minutes(focus.start) - currentMinute)}后开始`}
                    {remaining > 1 ? ` · 今天还有 ${remaining} 段课` : ''}
                  </p>
                </>
              ) : (
                <div className="focus-idle">
                  <b>
                    {props.refreshing && props.loggedIn && !props.hasTable
                      ? '已登录，正在同步今日课表…'
                      : props.syncMessage && !props.loggedIn
                        ? '正在验证登录状态…'
                        : !props.loggedIn
                          ? '登录教务，查看今天的课'
                          : !props.hasTable
                            ? props.courseError || '课表还没读到'
                            : groups.length
                              ? '今天的课都上完了'
                              : '本校区今天没有课'}
                  </b>
                  <span>
                    {props.refreshing && props.loggedIn && !props.hasTable
                      ? '课表与考试拉取完成后会立即展示在这里。'
                      : props.loggedIn && props.hasTable
                        ? '好好休息，或者去自习室坐一会儿。'
                        : '课表、考试都会在登录后同步到这里。'}
                  </span>
                  {!props.loggedIn && !props.syncMessage ? (
                    <button className="focus-btn" onClick={(event) => { event.stopPropagation(); props.onLogin() }}>
                      登录教务
                    </button>
                  ) : props.loggedIn && !props.hasTable && !props.refreshing ? (
                    <button className="focus-btn" onClick={(event) => { event.stopPropagation(); props.onRefresh() }}>
                      重新读取
                    </button>
                  ) : null}
                </div>
              )}
            </section>

            {/* 考试倒计时 */}
            {exam ? (
              <button
                className={`exam-card${exam.days != null && exam.days <= 14 ? ' urgent' : ''}${swrClass('exam')}`}
                onClick={props.onExam}
                aria-label={`考试倒计时，${exam.ex.name}`}
              >
                <SwrFx loading={props.swrCards?.exam} ripple={props.ripples?.exam} />
                <span className="exam-card-copy">
                  <span className="exam-card-tag">
                    <Icon name="cap" />
                    考试倒计时
                  </span>
                  <b>{exam.ex.name}</b>
                  <small>
                    {[exam.ex.date, exam.ex.time, exam.ex.room].filter(Boolean).join(' · ') || '考场待公布'}
                  </small>
                </span>
                <span className="exam-card-count">
                  <strong>{exam.days == null ? '—' : Math.max(0, exam.days)}</strong>
                  <small>{exam.days == null ? '待定' : exam.days <= 0 ? '今天开考' : '天后'}</small>
                </span>
              </button>
            ) : null}

            {/* 未读通知 */}
            {noticesSection}

            {/* 今日课表 */}
            <section className="block" aria-label="今日课表">
              <div className="ik-section-row">
                <span className="ik-section-label">今日课表</span>
                <button type="button" className="ik-section-link" onClick={props.onOpenSchedule}>
                  全部课表 <Icon name="arrow" />
                </button>
              </div>
              <div
                className="day-list schedule-clickable"
                onClick={props.onOpenSchedule}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    props.onOpenSchedule()
                  }
                }}
              >
                {groups.length ? groups.map((g) => (
                  <div className={`day-row ${g.phase}`} key={g.start + g.end}>
                    <div className="day-time">
                      <b>{g.start}</b>
                      <small>{g.end}</small>
                    </div>
                    <div className="day-items">
                      {g.sessions.map((s) => (
                        <div key={s.id} className="day-item" data-cat={s.cat}>
                          <b>{s.name}</b>
                          <small>{[s.room, s.teacher].filter(Boolean).join(' · ') || '—'}</small>
                        </div>
                      ))}
                    </div>
                    <span className="day-state">{g.phase === 'current' ? '上课中' : g.phase === 'ended' ? '已结束' : ''}</span>
                  </div>
                )) : (
                  <p className="day-list-empty">
                    {props.refreshing && props.loggedIn && !props.hasTable
                      ? '正在同步今日课表，请稍候…'
                      : !props.loggedIn
                        ? '登录教务后显示今日课程。'
                        : props.hasTable
                          ? '本校区今天没有排课。'
                          : props.courseError || '暂未读取到课表。'}
                  </p>
                )}
              </div>
            </section>

            {/* 校园服务 */}
            <section className="block" aria-label="校园服务">
              <div className="ik-section-row">
                <span className="ik-section-label">校园服务</span>
              </div>
              {(() => {
                const activeTab: PowerTab = hasDormSupport ? powerTab : 'aircon'
                const isDorm = activeTab === 'dorm'
                const activeLow = isDorm ? dormLow : low
                const activeBound = isDorm ? Boolean(dormRoom) : Boolean(room)
                const activeCardKey: CardKey = isDorm ? 'dorm' : 'aircon'
                const onCardTap = () => {
                  if (isDorm && props.onBindDormRoom) props.onBindDormRoom()
                  else props.onBindRoom()
                }
                const onPowerTouchStart = (e: TouchEvent<HTMLDivElement>) => {
                  if (!hasDormSupport || e.touches.length !== 1) {
                    powerTouch.current = null
                    return
                  }
                  powerTouch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY }
                }
                const onPowerTouchEnd = (e: TouchEvent<HTMLDivElement>) => {
                  const start = powerTouch.current
                  powerTouch.current = null
                  if (!hasDormSupport || !start || !e.changedTouches.length) return
                  const dx = e.changedTouches[0].clientX - start.x
                  const dy = e.changedTouches[0].clientY - start.y
                  if (Math.abs(dx) < 44 || Math.abs(dx) < Math.abs(dy) * 1.3) return
                  selectPowerTab(isDorm ? 'aircon' : 'dorm')
                }
                return (
                  <div className={`power-stack${hasDormSupport ? ' is-stacked' : ''}`}>
                    <div
                      className={`power${activeLow ? ' low' : ''}${activeBound ? '' : ' empty'}${swrClass(activeCardKey)}`}
                      onTouchStart={onPowerTouchStart}
                      onTouchEnd={onPowerTouchEnd}
                      onTouchCancel={() => { powerTouch.current = null }}
                    >
                      <SwrFx loading={props.swrCards?.[activeCardKey]} ripple={props.ripples?.[activeCardKey]} />
                      <div className="power-head">
                        {hasDormSupport ? (
                          <div className="power-seg" role="tablist" aria-label="切换电费类型">
                            <button
                              type="button"
                              role="tab"
                              aria-selected={!isDorm}
                              className={!isDorm ? 'active' : ''}
                              onClick={() => selectPowerTab('aircon')}
                            >
                              <Icon name="air" />
                              空调电
                              {isDorm && low ? <i className="power-seg-dot" aria-label="空调电量偏低" /> : null}
                            </button>
                            <button
                              type="button"
                              role="tab"
                              aria-selected={isDorm}
                              className={isDorm ? 'active' : ''}
                              onClick={() => selectPowerTab('dorm')}
                            >
                              <Icon name="bolt" />
                              照明电
                              {!isDorm && dormLow ? <i className="power-seg-dot" aria-label="照明电量偏低" /> : null}
                            </button>
                          </div>
                        ) : (
                          <span className="power-title">
                            <Icon name="air" />
                            空调电量
                          </span>
                        )}
                        <button type="button" className="power-room power-room-btn" onClick={onCardTap}>
                          {isDorm
                            ? (dormRoom ? (dormRoom.displayName || `${dormRoom.areaName} ${dormRoom.buildName} ${dormRoom.roomName}`) : '未绑定宿舍')
                            : (room ? `${room.buildName ? room.buildName + ' ' : ''}${room.roomName}` : '未绑定宿舍')}
                        </button>
                      </div>
                      <button
                        type="button"
                        className="power-body-btn"
                        onClick={onCardTap}
                        aria-label={
                          isDorm
                            ? (dormRoom ? `宿舍照明电费，${dormRoom.displayName || dormRoom.roomName}，点击更换宿舍` : '绑定宿舍查看照明电费')
                            : (room ? `空调剩余电量，${room.roomName}，点击更换宿舍` : '绑定宿舍查看空调电量')
                        }
                      >
                        {isDorm ? (
                          !dormRoom ? (
                            <span className="power-cta">
                              绑定本校区宿舍照明电表 <Icon name="arrow" />
                            </span>
                          ) : dormReading ? (
                            <>
                              <span className="power-main">
                                <strong>{fmtNum(dormReading.remainingKwh)}</strong>
                                <em>{dormReading.quantityUnit || '度'}</em>
                                {dormLow ? <span className="power-flag">电量偏低</span> : null}
                              </span>
                              <span className="power-foot">
                                <span>照明/插座电表</span>
                                {dormReading.usedKwh != null ? <span>已用 {fmtNum(dormReading.usedKwh)} 度</span> : null}
                                {dormNote ? <span>{dormNote}</span> : null}
                                {hasDormSupport ? (
                                  <span className="power-dots" aria-hidden="true">
                                    <i className={!isDorm ? 'active' : ''} />
                                    <i className={isDorm ? 'active' : ''} />
                                  </span>
                                ) : null}
                              </span>
                            </>
                          ) : (
                            <span className="power-state">
                              <b>{dormNote || '暂无读数'}</b>
                              <small>照明/插座电表 · 刷新重试或点此检查绑定</small>
                            </span>
                          )
                        ) : !room ? (
                          <span className="power-cta">
                            绑定空调专用电表（与照明电分开计费） <Icon name="arrow" />
                          </span>
                        ) : reading ? (
                          <>
                            <span className="power-main">
                              <strong>{fmtNum(reading.remainingKwh)}</strong>
                              <em>{reading.quantityUnit || '度'}</em>
                              {low ? <span className="power-flag">电量偏低</span> : null}
                            </span>
                            <span className="power-foot">
                              <span>空调专用电表</span>
                              {reading.balanceYuan != null ? <span>余额 ¥{fmtNum(reading.balanceYuan)}</span> : null}
                              {electricNote ? <span>{electricNote}</span> : null}
                              {hasDormSupport ? (
                                <span className="power-dots" aria-hidden="true">
                                  <i className={!isDorm ? 'active' : ''} />
                                  <i className={isDorm ? 'active' : ''} />
                                </span>
                              ) : null}
                            </span>
                          </>
                        ) : (
                          <span className="power-state">
                            <b>{electricNote || '暂无读数'}</b>
                            <small>刷新重试，或点此检查宿舍绑定</small>
                          </span>
                        )}
                      </button>
                    </div>
                  </div>
                )
              })()}

              <div className="tiles">
                <button className={`tile${swrClass('chargers')}`} onClick={props.onOpenChargers}>
                  <SwrFx loading={props.swrCards?.chargers} ripple={props.ripples?.chargers} />
                  <span className="tile-icon hue-teal">
                    <Icon name="bolt" />
                  </span>
                  <span className="tile-label">充电桩 · {CAMPUS_SHORT_LABEL[campusId]}</span>
                  <span className="tile-value">
                    {chargers?.points ? (
                      <>
                        <strong>{chargers.free}</strong>
                        <small>/ {chargers.total} 空闲</small>
                      </>
                    ) : (
                      <small>{chargers ? '暂无站点' : '等待读取'}</small>
                    )}
                  </span>
                  {chargerPct !== null ? (
                    <span className="bar" aria-hidden="true">
                      <i style={{ width: `${chargerPct}%` }} />
                    </span>
                  ) : null}
                  {chargers?.localCache ? (
                    <small className="tile-note">本地缓存</small>
                  ) : chargers?.stale ? (
                    <small className="tile-note">服务端缓存</small>
                  ) : null}
                </button>
                <button className={`tile${swrClass('card')}`} onClick={props.onOpenCard}>
                  <SwrFx loading={props.swrCards?.card} ripple={props.ripples?.card} />
                  <span className="tile-icon hue-apricot">
                    <Icon name="card" />
                  </span>
                  <span className="tile-label">校园卡余额</span>
                  <span className="tile-value">{card?.balance != null ? <strong>¥{card.balance}</strong> : <small>待同步</small>}</span>
                  <small className="tile-note">{cardSync ? `同步于 ${cardSync}` : '尚未同步'}</small>
                </button>
              </div>

              <div className="campus-places">
                {(['express', 'bath'] as const).map((category) => {
                  const items = campusLocations(category)
                  return items.length ? (
                    <button type="button" key={category} onClick={() => props.onOpenMap(category)}>
                      <span className={`campus-place-icon is-${category}`} aria-hidden="true">
                        {category === 'bath' ? <Droplets /> : <Package />}
                      </span>
                      <span className="campus-place-copy">
                        <b>{category === 'bath' ? '澡堂' : '快递点'} · {items.length} 处</b>
                        <small>{items.map((p) => p.name).join('、')}</small>
                      </span>
                      <ChevronRight className="campus-chevron" aria-hidden="true" />
                    </button>
                  ) : null
                })}
              </div>

              <button className="campus-row" onClick={props.onOpenGuide}>
                <span className="campus-row-icon" aria-hidden="true">
                  <Icon name="book" />
                </span>
                <span className="campus-row-copy">
                  <b>河科大生存指北</b>
                  <small>校内吃住行、选课与实用攻略</small>
                </span>
                <Icon name="arrow" />
              </button>
            </section>
          </>
        )}
      </div>
    </div>
  )
}
