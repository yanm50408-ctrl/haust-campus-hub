import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { AlarmClock, BellOff, Check, ChevronRight, Clock3, ExternalLink, Flame } from 'lucide-react'
import { useAndroidBack } from '../hooks'
import { haptic } from '../haptics'
import { formatDdlCountdown, type DdlRescueItem } from '../lib/chaoxing-ddl'

export function DdlForceAlertModal({
  open,
  items,
  rescueTag,
  onOpenItem,
  onMarkDone,
  onSnoozeAll,
  onDisableStrongAlert
}: {
  open: boolean
  items: DdlRescueItem[]
  rescueTag: string
  onOpenItem: (item: DdlRescueItem) => void
  onMarkDone: (item: DdlRescueItem) => void
  onSnoozeAll: (items: DdlRescueItem[]) => void
  onDisableStrongAlert: () => void
}) {
  const [tickNow, setTickNow] = useState(() => Date.now())
  const [shakeSeq, setShakeSeq] = useState(0)

  // 返回键不静默消失，改为明确延后 30 分钟并提示，避免误触关掉又避免锁死系统返回
  useAndroidBack(() => {
    if (!open || items.length === 0) return false
    onSnoozeAll(items)
    return true
  })

  useEffect(() => {
    if (!open || items.length === 0) return
    haptic('error')
    try {
      if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
        navigator.vibrate([120, 70, 140])
      }
    } catch {
      /* ignore */
    }
    setTickNow(Date.now())
    const timer = window.setInterval(() => setTickNow(Date.now()), 1000)
    return () => window.clearInterval(timer)
  }, [open, items.length])

  if (!open || items.length === 0 || typeof document === 'undefined') return null

  const primary = items[0]
  const primaryRemain = Math.max(0, primary.deadlineAtMs - tickNow)
  const primaryCd = formatDdlCountdown(primaryRemain)
  const others = items.slice(1)

  return createPortal(
    <div
      className="ddl-force-scrim"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          haptic('light')
          setShakeSeq((n) => n + 1)
        }
      }}
    >
      <div
        key={shakeSeq > 0 ? `shake-${shakeSeq}` : 'steady'}
        className={`ddl-force-dialog${shakeSeq > 0 ? ' is-shaking' : ''}`}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="ddl-force-title"
        aria-describedby="ddl-force-desc"
      >
        <div className="ddl-force-hero">
          <span className="ddl-force-emblem" aria-hidden="true">
            <Flame />
          </span>
          <span className="ddl-force-badge">
            <AlarmClock aria-hidden="true" />
            <span>{rescueTag || '作业结束前 3 小时强制提醒'}</span>
          </span>
          <h2 id="ddl-force-title" className="ddl-force-title">
            距离截止不足 3 小时！
          </h2>
          <div className="ddl-force-clock" aria-live="polite">
            <strong>{primaryCd.clock}</strong>
            <small>{primary.deadlineLabel}</small>
          </div>
        </div>

        <div id="ddl-force-desc" className="ddl-force-primary-card">
          <div className="ddl-force-meta">
            <span className="ddl-force-kind">{primary.kindLabel}</span>
            <span className="ddl-force-course">{primary.course}</span>
          </div>
          <strong className="ddl-force-task">{primary.title}</strong>
          <p className="ddl-force-tip">
            {items.length > 1
              ? `共有 ${items.length} 项学习通任务将在 3 小时内截止，请尽快提交避免超时。`
              : '系统检测到该学习通任务已进入最后 3 小时红线，点击下方按钮立即直达提交页。'}
          </p>
        </div>

        {others.length > 0 ? (
          <div className="ddl-force-others" aria-label="其他 3 小时内截止任务">
            {others.map((item) => {
              const cd = formatDdlCountdown(Math.max(0, item.deadlineAtMs - tickNow))
              return (
                <div key={item.key} className="ddl-force-other-row">
                  <div className="ddl-force-other-copy">
                    <span className="ddl-force-other-top">
                      <em>{item.kindLabel}</em>
                      <span>{item.course}</span>
                      <b>{cd.clock}</b>
                    </span>
                    <strong>{item.title}</strong>
                  </div>
                  <div className="ddl-force-other-ops">
                    <button
                      type="button"
                      className="ddl-force-mini-go"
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
                      className="ddl-force-mini-done"
                      aria-label={`标记 ${item.title} 已交`}
                      onClick={() => {
                        haptic('light')
                        onMarkDone(item)
                      }}
                    >
                      <Check aria-hidden="true" />
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        ) : null}

        <div className="ddl-force-actions">
          <button
            type="button"
            className="ddl-force-cta"
            onClick={() => {
              haptic('medium')
              onOpenItem(primary)
            }}
          >
            <span>立即去{primary.kind === 'work' ? '交作业' : '做测验'}</span>
            <ChevronRight aria-hidden="true" />
          </button>

          <div className="ddl-force-sub-actions">
            <button
              type="button"
              className="ddl-force-done-btn"
              onClick={() => {
                haptic('success')
                onMarkDone(primary)
              }}
            >
              <Check aria-hidden="true" />
              <span>我已经交了</span>
            </button>
            <button
              type="button"
              className="ddl-force-snooze-btn"
              onClick={() => {
                haptic('light')
                onSnoozeAll(items)
              }}
            >
              <Clock3 aria-hidden="true" />
              <span>30 分钟后再弹</span>
            </button>
          </div>
        </div>

        <div className="ddl-force-foot">
          <span>{shakeSeq > 0 ? '请先点上方按钮确认，防止误滑错过截止时间' : '未提交前 30 分钟后将再次弹窗提醒'}</span>
          <button
            type="button"
            className="ddl-force-mute"
            onClick={() => {
              haptic('light')
              onDisableStrongAlert()
            }}
          >
            <BellOff aria-hidden="true" />
            <span>关闭 3h 强提醒</span>
          </button>
        </div>
      </div>
    </div>,
    document.body
  )
}
