import { useEffect, useState } from 'react'
import {
  AlarmClock,
  BellRing,
  Check,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Clock3,
  ExternalLink,
  Flame,
  ShieldAlert,
  Smartphone
} from 'lucide-react'
import { haptic } from '../haptics'
import {
  getNativePushStatus,
  isAndroidNativePushSupported,
  openNativeFullScreenIntentSettings,
  openNativeOverlaySettings,
  scheduleNativeDdlPopupTest,
  type NativePushStatus
} from '../android/lib/native-push'
import {
  formatDdlAlertNotification,
  formatDdlCountdown,
  type DdlRescueItem,
  type DdlRescuePlan,
  type DdlRescuePrefs
} from '../lib/chaoxing-ddl'

export function DdlRescueBar({
  plan,
  prefs,
  pinnedAlert,
  inDashboard = false,
  onOpenItem,
  onOpenDashboard,
  onMarkDone,
  onSnoozeItem,
  onToggleStrongAlert,
  onPinAlert,
  onDismissPinnedAlert,
  onOpenForceModal,
  onToast
}: {
  plan: DdlRescuePlan
  prefs: DdlRescuePrefs
  pinnedAlert: boolean
  inDashboard?: boolean
  onOpenItem: (item: DdlRescueItem) => void
  onOpenDashboard?: () => void
  onMarkDone: (item: DdlRescueItem) => void
  onSnoozeItem: (item: DdlRescueItem) => void
  onToggleStrongAlert: () => void
  onPinAlert: () => void
  onDismissPinnedAlert: () => void
  onOpenForceModal?: () => void
  onToast?: (msg: string) => void
}) {
  const [expanded, setExpanded] = useState(false)
  const [tickNow, setTickNow] = useState(() => Date.now())
  const [nativeStatus, setNativeStatus] = useState<NativePushStatus | null>(null)
  const isAndroid = isAndroidNativePushSupported()

  useEffect(() => {
    if (!expanded || !isAndroid) return
    let active = true
    const refresh = () => {
      void getNativePushStatus().then((st) => {
        if (active) setNativeStatus(st)
      })
    }
    refresh()
    const onVis = () => {
      if (document.visibilityState === 'visible') refresh()
    }
    document.addEventListener('visibilitychange', onVis)
    return () => {
      active = false
      document.removeEventListener('visibilitychange', onVis)
    }
  }, [expanded, isAndroid])

  // 仅当存在 ≤3 小时紧急 DDL 时开启 1 秒精准跳秒倒计时，避免无谓重渲染
  useEffect(() => {
    if (!plan.hasCritical) return
    setTickNow(Date.now())
    const timer = window.setInterval(() => setTickNow(Date.now()), 1000)
    return () => window.clearInterval(timer)
  }, [plan.hasCritical])

  if (!plan.primary || plan.items.length === 0) return null

  const primary = plan.primary
  const primaryRemainMs = Math.max(0, primary.deadlineAtMs - (plan.hasCritical ? tickNow : Date.now()))
  const primaryCd = formatDdlCountdown(primaryRemainMs)
  const severity = primary.severity
  const isCritical = severity === 'critical'

  return (
    <section
      className={`ddl-rescue-bar is-${severity}${expanded ? ' is-expanded' : ''}${inDashboard ? ' in-dashboard' : ''}`}
      aria-label="学习通 DDL 抢救条"
    >
      <div className="ddl-bar-head">
        <button
          type="button"
          className="ddl-bar-trigger"
          aria-expanded={expanded}
          onClick={() => {
            haptic('light')
            setExpanded((v) => !v)
          }}
        >
          <span className={`ddl-beacon is-${severity}`} aria-hidden="true">
            {isCritical ? <Flame /> : <AlarmClock />}
          </span>

          <span className="ddl-bar-copy">
            <span className="ddl-bar-meta">
              <span className={`ddl-sev-pill is-${severity}`}>{plan.rescueTag}</span>
              <span className="ddl-kind-pill">{primary.kindLabel}</span>
              <span className="ddl-course-name">{primary.course}</span>
            </span>
            <strong className="ddl-bar-title">{primary.title}</strong>
            <small className="ddl-bar-sub">
              {primary.deadlineLabel}
              {plan.items.length > 1 ? ` · 72h 内共 ${plan.items.length} 项待交` : ''}
            </small>
          </span>

          <span className="ddl-bar-right">
            <span className={`ddl-countdown is-${severity}${primaryCd.precise ? ' is-live' : ''}`}>
              <b>{primaryCd.clock}</b>
              <small>{primaryCd.precise ? '倒计时' : '后截止'}</small>
            </span>
            <span className="ddl-expand-cue" aria-hidden="true">
              {expanded ? <ChevronUp /> : <ChevronDown />}
            </span>
          </span>
        </button>
      </div>

      {/* 临近 3 小时直接亮出强抢救操作行，无需多点一步 */}
      {isCritical ? (
        <div className="ddl-quick-strip">
          <button
            type="button"
            className="ddl-rescue-cta"
            onClick={() => {
              haptic('light')
              onOpenItem(primary)
            }}
          >
            <span>立即去抢救</span>
            <ChevronRight aria-hidden="true" />
          </button>
          <button
            type="button"
            className="ddl-quick-btn"
            onClick={() => {
              haptic('light')
              onMarkDone(primary)
            }}
          >
            <Check aria-hidden="true" />
            <span>我交了</span>
          </button>
          <button
            type="button"
            className={`ddl-quick-btn${pinnedAlert ? ' is-pinned' : ''}`}
            onClick={() => {
              haptic('light')
              if (pinnedAlert) onDismissPinnedAlert()
              else onPinAlert()
            }}
          >
            <BellRing aria-hidden="true" />
            <span>{pinnedAlert ? '已顶置' : '顶通知栏'}</span>
          </button>
        </div>
      ) : null}

      {expanded ? (
        <div className="ddl-drawer">
          <div className="ddl-list">
            {plan.items.map((item) => {
              const remain = Math.max(0, item.deadlineAtMs - (plan.hasCritical ? tickNow : Date.now()))
              const cd = formatDdlCountdown(remain)
              return (
                <div key={item.key} className={`ddl-row is-${item.severity}`}>
                  <div className="ddl-row-main">
                    <div className="ddl-row-top">
                      <span className={`ddl-row-kind is-${item.severity}`}>{item.kindLabel}</span>
                      <span className="ddl-row-course">{item.course}</span>
                      <span className={`ddl-row-timer is-${item.severity}`}>
                        {cd.precise ? cd.clock : cd.compact}
                      </span>
                    </div>
                    <strong className="ddl-row-title">{item.title}</strong>
                    <small className="ddl-row-deadline">
                      {item.deadlineLabel}
                      {item.snoozed ? ' · 已延后提醒' : ''}
                    </small>
                  </div>
                  <div className="ddl-row-ops">
                    <button
                      type="button"
                      className={`ddl-row-go is-${item.severity}`}
                      onClick={() => {
                        haptic('light')
                        onOpenItem(item)
                      }}
                    >
                      <span>去做</span>
                      <ExternalLink aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      className="ddl-row-done"
                      onClick={() => {
                        haptic('light')
                        onMarkDone(item)
                      }}
                    >
                      <Check aria-hidden="true" />
                      <span>我交了</span>
                    </button>
                    {item.severity === 'critical' && !item.snoozed ? (
                      <button
                        type="button"
                        className="ddl-row-snooze"
                        title="延后 30 分钟再强提醒"
                        onClick={() => {
                          haptic('light')
                          onSnoozeItem(item)
                        }}
                      >
                        <Clock3 aria-hidden="true" />
                        <span>延后 30m</span>
                      </button>
                    ) : null}
                  </div>
                </div>
              )
            })}
          </div>

          <div className="ddl-drawer-foot">
            <div className="ddl-pref-copy">
              <b>临近 3 小时强制弹窗与手机弹屏</b>
              <small>剩 3h / 1h 锁屏亮屏弹窗、桌面上层悬浮弹窗 + 常驻通知栏</small>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={prefs.strongAlert3h}
              aria-label="开关临近 3 小时强提醒"
              className={`fc-switch${prefs.strongAlert3h ? ' is-on' : ''}`}
              onClick={() => {
                haptic('light')
                onToggleStrongAlert()
              }}
            >
              <span />
            </button>
          </div>

          {isAndroid ? (
            <div className="ddl-phone-perm-strip">
              <div className="ddl-phone-perm-copy">
                <b>
                  <Smartphone aria-hidden="true" />
                  <span>
                    {nativeStatus?.canDrawOverlays && nativeStatus?.canUseFullScreenIntent !== false
                      ? '手机锁屏与桌面上层弹窗已就绪'
                      : '开启手机桌面上层 / 锁屏弹窗权限'}
                  </span>
                </b>
                <small>
                  {nativeStatus?.canDrawOverlays
                    ? '刷微信/抖音或锁屏时，截止前 3 小时也会直接弹出原生抢救卡片'
                    : '授权「显示在其他应用上层」后，切到桌面或刷其他 App 也能直接弹屏'}
                </small>
              </div>
              <div className="ddl-phone-perm-ops">
                {!nativeStatus?.canDrawOverlays ? (
                  <button
                    type="button"
                    className="ddl-perm-btn is-accent"
                    onClick={() => {
                      haptic('light')
                      void openNativeOverlaySettings()
                    }}
                  >
                    <ShieldAlert aria-hidden="true" />
                    <span>开桌面上层弹窗</span>
                  </button>
                ) : null}
                {nativeStatus && nativeStatus.canUseFullScreenIntent === false ? (
                  <button
                    type="button"
                    className="ddl-perm-btn is-accent"
                    onClick={() => {
                      haptic('light')
                      void openNativeFullScreenIntentSettings()
                    }}
                  >
                    <span>开锁屏全屏弹窗</span>
                  </button>
                ) : null}
                <button
                  type="button"
                  className="ddl-perm-btn"
                  onClick={() => {
                    haptic('light')
                    const sample = formatDdlAlertNotification(plan.items.slice(0, 2))
                    void scheduleNativeDdlPopupTest({
                      delaySeconds: 5,
                      title: sample.title,
                      body: sample.body
                    }).then((res) => {
                      if (res.scheduled) {
                        onToast?.(
                          res.canDrawOverlays
                            ? '已预约 5 秒后手机弹窗，请立刻切回桌面或锁屏体验！'
                            : '已预约 5 秒后强提醒弹窗（锁屏直接弹屏；桌面弹屏建议先开桌面上层权限）'
                        )
                      } else {
                        onToast?.('预约测试失败，请检查系统通知权限')
                      }
                    })
                  }}
                >
                  <span>5 秒测手机弹窗</span>
                </button>
              </div>
            </div>
          ) : null}

          {!inDashboard && onOpenDashboard ? (
            <div className="ddl-drawer-links">
              <button
                type="button"
                className="ddl-foot-link"
                onClick={() => {
                  haptic('light')
                  if (pinnedAlert) onDismissPinnedAlert()
                  else onPinAlert()
                }}
              >
                <BellRing aria-hidden="true" />
                <span>{pinnedAlert ? '撤下通知栏强提醒' : '顶到通知栏'}</span>
              </button>
              {onOpenForceModal ? (
                <button
                  type="button"
                  className="ddl-foot-link is-alert"
                  onClick={() => {
                    haptic('light')
                    onOpenForceModal()
                  }}
                >
                  <Flame aria-hidden="true" />
                  <span>预览 3h 强弹窗</span>
                </button>
              ) : null}
              <button
                type="button"
                className="ddl-foot-link is-primary"
                onClick={() => {
                  haptic('light')
                  onOpenDashboard()
                }}
              >
                <span>进入学习通</span>
                <ChevronRight aria-hidden="true" />
              </button>
            </div>
          ) : null}
        </div>
      ) : null}
    </section>
  )
}
