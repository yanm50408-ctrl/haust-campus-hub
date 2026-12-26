import {
  Activity, Bell, BookOpen, CalendarDays, ChevronRight, CreditCard, DoorOpen, GraduationCap, Landmark, Map as MapIcon,
  MapPin, QrCode, RefreshCw, ScanLine, Sparkles, SquareCheckBig, Utensils, WashingMachine,
  Zap, Users, Calculator
} from 'lucide-react'
import { useRef, useState, type MouseEvent } from 'react'
import type { MapCampusId } from '../campus-map'
import type { MapTarget } from '../pages/CampusMapPage'
import { CAMPUS_LANDMARKS, hasCampusScanShortcuts, type ScanService } from '../lib/campus-services'
import { HeroFireworks, type HeroFireworkBurstRequest } from './HeroFireworks'
import { haptic } from '../haptics'

export type CampusActions = {
  campusId: MapCampusId
  onCampusChange: (campus: MapCampusId) => void
  onOpenMap: (target?: MapTarget) => void
  onScan: (service: ScanService) => void
  dateText: string
  dayText: string
  week: number
  noticeUnread: number
  refreshing: boolean
  onRefresh: () => void
  onOpenNotices: () => void
  onOpenClassrooms: (building?: string) => void
  onOpenSchedule: () => void
  onOpenChargers: () => void
  onOpenCard: () => void
  onOpenGuide: () => void
}

export function CampusPillSwitch({
  campusId,
  onCampusChange,
  compact = false
}: {
  campusId: MapCampusId
  onCampusChange: (campus: MapCampusId) => void
  compact?: boolean
}) {
  return (
    <div className={`campus-pill-switch${compact ? ' is-compact' : ''}`} role="group" aria-label="切换校区">
      {(['kaiyuan', 'xiyuan'] as const).map(id => (
        <button
          type="button"
          key={id}
          aria-pressed={id === campusId}
          onClick={() => onCampusChange(id)}
        >
          {id === 'kaiyuan' ? '开元' : '西苑'}校区
        </button>
      ))}
    </div>
  )
}

export function CampusHeader(props: CampusActions & {
  title?: string
  heroFireworksActive?: boolean
  fireworkBurstSeq?: number
  onToggleHeroFireworks?: () => void
  onOpenTermReport?: () => void
}) {
  const landmark = CAMPUS_LANDMARKS[props.campusId]
  const heroRef = useRef<HTMLElement | null>(null)
  const [tapBurst, setTapBurst] = useState<HeroFireworkBurstRequest | null>(null)
  const mergedBurst: HeroFireworkBurstRequest | null =
    tapBurst && (!props.fireworkBurstSeq || tapBurst.seq >= props.fireworkBurstSeq)
      ? tapBurst
      : props.fireworkBurstSeq
        ? { seq: props.fireworkBurstSeq }
        : null

  const handleHeroClick = (e: MouseEvent<HTMLElement>) => {
    if (!props.heroFireworksActive) return
    const target = e.target as HTMLElement | null
    if (target?.closest('button')) return
    const rect = e.currentTarget.getBoundingClientRect()
    const nx = (e.clientX - rect.left) / Math.max(1, rect.width)
    const ny = (e.clientY - rect.top) / Math.max(1, rect.height)
    if (ny > 0.65) return
    haptic('light')
    setTapBurst((prev) => ({ seq: Math.max(prev?.seq ?? 0, props.fireworkBurstSeq ?? 0) + 1, nx, ny }))
  }

  return (
    <header
      ref={heroRef}
      className={`campus-hero${props.heroFireworksActive ? ' has-fireworks' : ''}`}
      data-campus={props.campusId}
      onClick={handleHeroClick}
    >
      <HeroFireworks
        active={Boolean(props.heroFireworksActive)}
        burstRequest={mergedBurst}
        hostRef={heroRef}
      />
      <div className="campus-tools">
        <div className="campus-toggle" role="group" aria-label="选择校区">
          {(['kaiyuan', 'xiyuan'] as const).map(id => (
            <button type="button" key={id} aria-pressed={id === props.campusId}
              onClick={() => props.onCampusChange(id)}>
              {id === 'kaiyuan' ? '开元' : '西苑'}校区
            </button>
          ))}
        </div>
        <button type="button" className="hero-icon" aria-label="校园地图" title="校园地图" onClick={() => props.onOpenMap()}>
          <MapIcon />
        </button>
        <button type="button" className="hero-icon" aria-label={props.noticeUnread ? `校园通知，${props.noticeUnread} 条未读` : '校园通知'} onClick={props.onOpenNotices}>
          <Bell />{props.noticeUnread > 0 && <i className="dot" />}
        </button>
      </div>
      <div className="campus-hero-copy">
        <h1>{props.title || '河南科技大学'}</h1>
        <div className="campus-date">
          <span>{props.dateText} {props.dayText} · 第 {props.week} 周</span>
          <button type="button" aria-label="刷新数据" disabled={props.refreshing} className={props.refreshing ? 'spin' : ''} onClick={props.onRefresh}><RefreshCw /></button>
        </div>
      </div>
      {(props.onOpenTermReport || props.onToggleHeroFireworks) ? (
        <div className="campus-hero-egg-bar">
          {props.onOpenTermReport ? (
            <button
              type="button"
              className="campus-egg-pill"
              onClick={() => {
                haptic('light')
                props.onOpenTermReport?.()
              }}
            >
              <Sparkles aria-hidden="true" />
              <span>学期小报告</span>
            </button>
          ) : null}
          {props.onToggleHeroFireworks ? (
            <button
              type="button"
              className={`campus-egg-icon${props.heroFireworksActive ? ' is-on' : ''}`}
              aria-label={props.heroFireworksActive ? '关闭地标跨年烟花' : '点亮地标跨年烟花'}
              aria-pressed={Boolean(props.heroFireworksActive)}
              title={props.heroFireworksActive ? '跨年烟花已点亮（轻点夜空可放烟花）' : '点亮跨年烟花'}
              onClick={() => {
                haptic('light')
                props.onToggleHeroFireworks?.()
              }}
            >
              <Sparkles aria-hidden="true" />
            </button>
          ) : null}
        </div>
      ) : null}
      <span className="campus-landmark-tag" aria-label={`当前地标：${landmark.landmark}`}>
        <MapPin aria-hidden="true" />
        <span>{landmark.landmark}</span>
      </span>
    </header>
  )
}

function Panda() {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" fill="none">
      <g fill="currentColor" stroke="none">
        <circle cx="8.2" cy="9.2" r="4.1" />
        <circle cx="23.8" cy="9.2" r="4.1" />
        <ellipse cx="16" cy="17.8" rx="11.4" ry="9.8" fill="#ffffff" />
        <ellipse cx="11.2" cy="16.8" rx="2.9" ry="3.7" transform="rotate(24 11.2 16.8)" />
        <ellipse cx="20.8" cy="16.8" rx="2.9" ry="3.7" transform="rotate(-24 20.8 16.8)" />
        <circle cx="11.9" cy="16.1" r="1.05" fill="#ffffff" />
        <circle cx="20.1" cy="16.1" r="1.05" fill="#ffffff" />
        <ellipse cx="16" cy="20.1" rx="2.1" ry="1.35" />
        <path d="M13.8 22.1c.9 1.1 3.5 1.1 4.4 0" stroke="currentColor" strokeWidth="1.45" strokeLinecap="round" fill="none" />
      </g>
    </svg>
  )
}

export function ScanButtons({ onScan }: Pick<CampusActions, 'onScan'>) {
  return (
    <div className="campus-scans" role="group" aria-label="西苑校区支付宝快捷服务">
      {(['U净', '胖哒生活'] as const).map(service => {
        const isUjing = service === 'U净'
        const hint = isUjing ? '直达支付宝小程序' : '支付宝扫一扫'
        return (
          <button type="button" key={service} onClick={() => onScan(service)} aria-label={`${service}，${hint}`}>
            <span className="campus-scan-icon" data-service={isUjing ? 'ujing' : 'panda'}>
              {isUjing ? <WashingMachine /> : <Panda />}
            </span>
            <span className="campus-scan-copy">
              <b>{service}</b>
              <small>{hint}</small>
            </span>
            <span className="campus-scan-badge" aria-hidden="true">
              {isUjing ? <ChevronRight /> : <ScanLine />}
            </span>
          </button>
        )
      })}
    </div>
  )
}

/** 西苑校区展示 U净 / 胖哒生活独立支付宝扫码入口；开元校区无这两个服务，展示开元高频玻璃快捷卡。 */
export function CampusHeroQuickCards(props: {
  campusId: MapCampusId
  onScan: (service: ScanService) => void
  onOpenHekehui: () => void
  onOpenFastCode: () => void
  pendingParcelCount?: number
}) {
  if (hasCampusScanShortcuts(props.campusId)) {
    return <ScanButtons onScan={props.onScan} />
  }
  const pending = props.pendingParcelCount ?? 0
  return (
    <div className="campus-scans" role="group" aria-label="开元校区快捷入口">
      <button type="button" onClick={() => { haptic('light'); props.onOpenHekehui() }} aria-label="河科汇，查学习资料">
        <span className="campus-scan-icon" data-service="resources">
          <BookOpen />
        </span>
        <span className="campus-scan-copy">
          <b>河科汇</b>
          <small>学习资料</small>
        </span>
        <span className="campus-scan-badge" aria-hidden="true">
          <ChevronRight />
        </span>
      </button>
      <button type="button" onClick={() => { haptic('light'); props.onOpenFastCode() }} aria-label={pending > 0 ? `取件码，当前有 ${pending} 件待取` : '取件码，短信识别与一键亮码'}>
        <span className="campus-scan-icon" data-service="parcel">
          <QrCode />
        </span>
        <span className="campus-scan-copy">
          <b>取件码</b>
          <small>{pending > 0 ? `待取 ${pending} 件` : '提码 · 亮码'}</small>
        </span>
        <span className="campus-scan-badge" aria-hidden="true">
          <ChevronRight />
        </span>
      </button>
    </div>
  )
}

const icons = {
  calendar: CalendarDays, classroom: DoorOpen, parcel: QrCode, study: BookOpen,
  charge: Zap, library: Landmark,
  card: CreditCard, exam: GraduationCap, mentor: Users, guide: MapPin,
  tasks: SquareCheckBig, gpa: Calculator,
  food: Utensils, fitness: Activity, ai: Sparkles
}
type Shortcut = { icon: keyof typeof icons; label: string; action: () => void; detail?: string }

export function ServiceGrid({ items }: { items: Shortcut[] }) {
  return (
    <div className="campus-shortcuts">
      {items.map(({ icon, label, action, detail }) => {
        const Glyph = icons[icon]
        return (
          <button type="button" key={icon} onClick={() => { haptic('light'); action() }}>
            <span data-glyph={icon}><Glyph /></span>
            <b>{label}</b>
            {detail && <small>{detail}</small>}
          </button>
        )
      })}
    </div>
  )
}
