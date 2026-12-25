import { ChevronRight, Copy, Sparkles } from 'lucide-react'
import { Modal } from './ui'
import { formatTermReportText, type TermReportData } from '../lib/term-report'
import { haptic } from '../haptics'

const DAYS = ['一', '二', '三', '四', '五', '六', '日']

export function TermReportModal({
  open,
  report,
  onClose,
  onCelebrate,
  onPreviewNewYearSplash,
  onToast
}: {
  open: boolean
  report: TermReportData | null
  onClose: () => void
  onCelebrate: () => void
  onPreviewNewYearSplash?: () => void
  onToast?: (msg: string) => void
}) {
  if (!open || !report) return null
  const maxDayLoad = Math.max(1, ...report.weekdayLoad)

  const handleCopy = async () => {
    haptic('light')
    const text = formatTermReportText(report)
    try {
      await navigator.clipboard.writeText(text)
      onToast?.('学期小报告文字战报已复制到剪贴板')
    } catch {
      onToast?.('复制失败，可直接截屏分享这张学期小报告')
    }
  }

  return (
    <Modal title="学期数据小报告" onClose={onClose}>
      <div className="term-report">
        <div className="term-report-hero">
          <div className="term-report-badges">
            <span>{report.termTitle}</span>
            <span>{report.campusLabel} · 第 {report.currentWeek} 周</span>
          </div>
          <h3>{report.personaTitle}</h3>
          <p>{report.personaSubtitle}</p>
        </div>

        <div className="term-report-grid">
          <div className="term-stat">
            <small>本学期课程</small>
            <strong>{report.courseCount}<em>门</em></strong>
            <span>{report.totalCredits} 学分 · {report.totalHours} 学时</span>
          </div>
          <div className="term-stat">
            <small>期末考程</small>
            <strong>{report.examRemaining}<em>场待考</em></strong>
            <span>已考 {report.examCompleted} / 共 {report.examTotal} 场</span>
          </div>
          <div className="term-stat">
            <small>学习通足迹</small>
            <strong>{report.chaoxingSubmitted}<em>项完成</em></strong>
            <span>当前待办 {report.chaoxingTodo} 项</span>
          </div>
          <div className="term-stat">
            <small>常驻教学楼</small>
            <strong className="is-text">{report.topVenue}</strong>
            <span>{report.busiestDayLabel} · 收藏 {report.favoriteResourcesCount} 份资料</span>
          </div>
        </div>

        <div className="term-rhythm">
          <div className="term-rhythm-head">
            <b>每周上课节奏</b>
            <small>周均 {report.weeklyClassSlots} 节 · {report.busiestDayLabel}</small>
          </div>
          <div className="term-rhythm-bars" aria-label="周一至周日课程分布">
            {report.weekdayLoad.map((load, idx) => {
              const pct = load > 0 ? Math.max(18, Math.round((load / maxDayLoad) * 100)) : 8
              const isPeak = load > 0 && load === maxDayLoad
              return (
                <div key={DAYS[idx]} className={`term-bar-col${isPeak ? ' is-peak' : ''}${load === 0 ? ' is-empty' : ''}`}>
                  <div className="term-bar-track">
                    <i style={{ height: `${pct}%` }} />
                  </div>
                  <span>{DAYS[idx]}</span>
                </div>
              )
            })}
          </div>
        </div>

        <div className="term-foot-meta">
          <span>起点宿舍：{report.dormLabel}</span>
          <span>已读校园通知：{report.readNoticesCount} 条</span>
        </div>

        <div className="term-wish">
          <Sparkles aria-hidden="true" />
          <span>{report.newYearWish}</span>
        </div>

        <div className="term-actions">
          <button type="button" className="softbtn" onClick={() => void handleCopy()}>
            <Copy />
            <span>复制文字战报</span>
          </button>
          <button
            type="button"
            className="primary"
            onClick={() => {
              haptic('light')
              onCelebrate()
              onClose()
            }}
          >
            <Sparkles />
            <span>地标放烟花</span>
          </button>
        </div>

        {onPreviewNewYearSplash ? (
          <button
            type="button"
            className="term-splash-link"
            onClick={() => {
              haptic('light')
              onClose()
              onPreviewNewYearSplash()
            }}
          >
            <Sparkles aria-hidden="true" />
            <span>重温 2027 跨年开屏 · 洛阳应天门烟花秀</span>
            <ChevronRight aria-hidden="true" />
          </button>
        ) : null}
      </div>
    </Modal>
  )
}
