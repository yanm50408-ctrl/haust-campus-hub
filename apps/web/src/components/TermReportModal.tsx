import { useEffect, useRef, useState, type TouchEvent } from 'react'
import { createPortal } from 'react-dom'
import {
  BookOpen,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  Flame,
  Heart,
  Layers,
  Sparkles,
  X
} from 'lucide-react'
import { formatTermReportText, type TermReportData } from '../lib/term-report'
import { haptic } from '../haptics'
import '../styles/term-report.css'

const DAYS = ['一', '二', '三', '四', '五', '六', '日']
const TOTAL_SLIDES = 5

/** 祝福末页专属轻量金色烟花画布，轻点屏幕可继续绽放 */
function BlessingFireworksCanvas({ active }: { active: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const triggerRef = useRef<((nx?: number, ny?: number) => void) | null>(null)

  useEffect(() => {
    if (!active) return
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let raf = 0
    let w = 0
    let h = 0
    const dpr = Math.min(window.devicePixelRatio || 1, 2)

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      w = Math.max(1, rect.width)
      h = Math.max(1, rect.height)
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()
    window.addEventListener('resize', resize)

    type Spark = { x: number; y: number; vx: number; vy: number; life: number; max: number; color: string; size: number }
    const sparks: Spark[] = []
    const palette = ['#ffd670', '#ff9f68', '#ff6fa5', '#82d4ff', '#d6b4ff', '#fff4cc']

    const burst = (nx = 0.2 + Math.random() * 0.6, ny = 0.16 + Math.random() * 0.34) => {
      const cx = nx * w
      const cy = ny * h
      const color = palette[Math.floor(Math.random() * palette.length)]
      const count = 34
      for (let i = 0; i < count; i++) {
        const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.14
        const spd = 1.2 + Math.random() * 2.8
        sparks.push({
          x: cx,
          y: cy,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 0.35,
          life: 0,
          max: 48 + Math.random() * 26,
          color: i % 4 === 0 ? '#fff6d6' : color,
          size: 1.5 + Math.random() * 1.8
        })
      }
    }
    triggerRef.current = burst

    burst(0.28, 0.22)
    const t1 = window.setTimeout(() => burst(0.72, 0.26), 420)
    const t2 = window.setTimeout(() => burst(0.5, 0.18), 900)
    const interval = window.setInterval(() => burst(), 1900)

    const tick = () => {
      ctx.globalCompositeOperation = 'destination-out'
      ctx.fillStyle = 'rgba(0, 0, 0, 0.16)'
      ctx.fillRect(0, 0, w, h)
      ctx.globalCompositeOperation = 'lighter'

      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i]
        s.life += 1
        s.x += s.vx
        s.y += s.vy
        s.vx *= 0.985
        s.vy = s.vy * 0.985 + 0.036
        const alpha = Math.max(0, 1 - s.life / s.max)
        if (alpha <= 0.01) {
          sparks.splice(i, 1)
          continue
        }
        ctx.globalAlpha = alpha
        ctx.fillStyle = s.color
        ctx.beginPath()
        ctx.arc(s.x, s.y, s.size * alpha + 0.4, 0, Math.PI * 2)
        ctx.fill()
      }
      ctx.globalAlpha = 1
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)

    return () => {
      cancelAnimationFrame(raf)
      window.clearTimeout(t1)
      window.clearTimeout(t2)
      window.clearInterval(interval)
      window.removeEventListener('resize', resize)
      triggerRef.current = null
    }
  }, [active])

  return (
    <canvas
      ref={canvasRef}
      className="term-blessing-canvas"
      aria-hidden="true"
      onClick={(e) => {
        const r = e.currentTarget.getBoundingClientRect()
        triggerRef.current?.((e.clientX - r.left) / Math.max(1, r.width), (e.clientY - r.top) / Math.max(1, r.height))
      }}
    />
  )
}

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
  const [slide, setSlide] = useState(0)
  const touchStartRef = useRef<{ x: number; y: number } | null>(null)

  useEffect(() => {
    if (open) setSlide(0)
  }, [open])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowRight') setSlide((s) => Math.min(TOTAL_SLIDES - 1, s + 1))
      if (e.key === 'ArrowLeft') setSlide((s) => Math.max(0, s - 1))
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!open || !report || typeof document === 'undefined') return null
  const maxDayLoad = Math.max(1, ...report.weekdayLoad)
  const totalMaterials = report.materialDownloadCount + report.materialPreviewCount

  const goSlide = (next: number) => {
    const clamped = Math.max(0, Math.min(TOTAL_SLIDES - 1, next))
    if (clamped !== slide) {
      haptic('light')
      setSlide(clamped)
    }
  }

  const handleTouchStart = (e: TouchEvent<HTMLDivElement>) => {
    const t = e.touches[0]
    if (t) touchStartRef.current = { x: t.clientX, y: t.clientY }
  }

  const handleTouchEnd = (e: TouchEvent<HTMLDivElement>) => {
    const start = touchStartRef.current
    touchStartRef.current = null
    const t = e.changedTouches[0]
    if (!start || !t) return
    const dx = t.clientX - start.x
    const dy = t.clientY - start.y
    if (Math.abs(dx) > 46 && Math.abs(dx) > Math.abs(dy) * 1.2) {
      if (dx < 0) goSlide(slide + 1)
      else goSlide(slide - 1)
    }
  }

  const handleCopy = async () => {
    haptic('light')
    const text = formatTermReportText(report)
    try {
      await navigator.clipboard.writeText(text)
      onToast?.('学期年度战报已复制到剪贴板')
    } catch {
      onToast?.('复制失败，可直接截屏分享这张学期年度报告')
    }
  }

  return createPortal(
    <div
      className={`term-story-overlay is-slide-${slide}`}
      role="dialog"
      aria-modal="true"
      aria-label="2026–2027 学期年度报告"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      <div className="term-story-bg" aria-hidden="true" />
      {slide === TOTAL_SLIDES - 1 ? <BlessingFireworksCanvas active={open} /> : null}

      <div className="term-story-frame">
        {/* 顶部 5 段故事进度条与关闭栏 */}
        <header className="term-story-head">
          <div className="term-story-bars" role="tablist" aria-label="学期报告章节">
            {Array.from({ length: TOTAL_SLIDES }).map((_, idx) => (
              <button
                key={idx}
                type="button"
                role="tab"
                aria-selected={slide === idx}
                aria-label={`第 ${idx + 1} 页`}
                className={`term-story-seg${idx < slide ? ' is-done' : ''}${idx === slide ? ' is-active' : ''}`}
                onClick={() => goSlide(idx)}
              >
                <span />
              </button>
            ))}
          </div>

          <div className="term-story-meta-row">
            <span className="term-story-chip">
              <Sparkles aria-hidden="true" />
              <span>{report.termTitle} · 年度回顾</span>
            </span>
            <button
              type="button"
              className="term-story-close"
              aria-label="关闭学期报告"
              onClick={() => {
                haptic('light')
                onClose()
              }}
            >
              <X />
            </button>
          </div>
        </header>

        {/* 中央内容卡片区 */}
        <main className="term-story-stage" key={slide}>
          {slide === 0 ? (
            <section className="term-slide term-slide-cover">
              <div className="term-cover-pill">
                <span>{report.campusLabel}</span>
                <i>·</i>
                <span>第 {report.currentWeek} 周</span>
                <i>·</i>
                <span>{report.studentLabel}</span>
              </div>

              <p className="term-kicker">这一学期，谢谢你一直带着我</p>
              <h2 className="term-hero-title">
                本机累计打开
                <strong className="term-giant-num">
                  {report.openCount}
                  <em>次</em>
                </strong>
              </h2>
              <p className="term-lead">
                已陪伴你走过 <b>{report.activeDaysCount}</b> 个校园日常（本机数据本地统计，零上传）。
              </p>

              <div className="term-persona-glass">
                <div className="term-persona-head">
                  <span className="term-persona-tag">
                    <Flame aria-hidden="true" /> 本学期专属称号
                  </span>
                  <small>常驻 {report.topVenue}</small>
                </div>
                <h3>「{report.personaTitle}」</h3>
                <p>{report.personaSubtitle}</p>
              </div>
            </section>
          ) : slide === 1 ? (
            <section className="term-slide term-slide-features">
              <p className="term-kicker">高频校园节奏</p>
              <h2 className="term-slide-title">你最常用的校园功能</h2>
              <p className="term-lead">
                {report.hasRealFeatureClicks
                  ? '根据你的本机点选轨迹，这些工具陪你度过了最多时刻：'
                  : '已开启本机实时足迹记录，以下是结合你当前校区生成的初始高频画像：'}
              </p>

              <div className="term-feat-list">
                {report.topFeatures.map((feat, idx) => (
                  <div key={feat.key} className={`term-feat-row tone-${feat.tone}`}>
                    <div className="term-feat-top">
                      <span className="term-feat-rank">0{idx + 1}</span>
                      <div className="term-feat-copy">
                        <b>{feat.label}</b>
                        <small>{feat.desc}</small>
                      </div>
                      <span className="term-feat-count">
                        {feat.isStarter ? '高频推荐' : `${feat.count} 次`}
                      </span>
                    </div>
                    <div className="term-feat-track" aria-hidden="true">
                      <i style={{ width: `${Math.max(22, feat.sharePct)}%` }} />
                    </div>
                  </div>
                ))}
              </div>

              <div className="term-mini-pills">
                <span>顺路取快递 {report.parcelsPickedCount} 件</span>
                <span>DDL 抢救 {report.ddlRescuedCount} 次</span>
                <span>问科小喵 {report.aiAskedCount} 次</span>
              </div>
            </section>
          ) : slide === 2 ? (
            <section className="term-slide term-slide-materials">
              <p className="term-kicker">知识沉淀 · 河科汇与学习通</p>
              <h2 className="term-slide-title">下载与复习资料足迹</h2>
              <p className="term-lead">
                每一份打开的讲义和真题，都是考场上稳稳落笔的底气。
              </p>

              <div className="term-mat-grid">
                <div className="term-mat-card is-highlight">
                  <Download aria-hidden="true" />
                  <small>下载 / 打开原文件</small>
                  <strong>
                    {report.materialDownloadCount}
                    <em>次</em>
                  </strong>
                </div>
                <div className="term-mat-card">
                  <BookOpen aria-hidden="true" />
                  <small>在线查阅资料</small>
                  <strong>
                    {report.materialPreviewCount}
                    <em>份</em>
                  </strong>
                </div>
                <div className="term-mat-card">
                  <Heart aria-hidden="true" />
                  <small>收藏夹资料</small>
                  <strong>
                    {report.favoriteResourcesCount}
                    <em>份</em>
                  </strong>
                </div>
                <div className="term-mat-card">
                  <Layers aria-hidden="true" />
                  <small>学习通已完成</small>
                  <strong>
                    {report.chaoxingSubmitted}
                    <em>项</em>
                  </strong>
                </div>
              </div>

              {report.recentMaterials.length > 0 ? (
                <div className="term-recent-box">
                  <small>最近下载 / 查阅过的河科汇资料</small>
                  <div className="term-recent-chips">
                    {report.recentMaterials.slice(0, 5).map((item) => (
                      <span key={item.title} className="term-recent-chip">
                        <em>{item.fileType}</em>
                        <span>{item.title}</span>
                      </span>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="term-recent-box is-empty">
                  <small>
                    {totalMaterials === 0
                      ? '去「资料 · 河科汇」预览或下载复习真题，这里会自动为你记录学习清单。'
                      : `已读学生校园通知 ${report.readNoticesCount} 条，当前学习通待办 ${report.chaoxingTodo} 项。`}
                  </small>
                </div>
              )}
            </section>
          ) : slide === 3 ? (
            <section className="term-slide term-slide-academic">
              <p className="term-kicker">课表节奏与期末考程</p>
              <h2 className="term-slide-title">奔赴每一间教室的轨迹</h2>

              <div className="term-acad-row">
                <div className="term-acad-stat">
                  <small>本学期课程</small>
                  <strong>
                    {report.courseCount}
                    <em>门</em>
                  </strong>
                  <span>
                    {report.totalCredits} 学分 · {report.totalHours} 学时
                  </span>
                </div>
                <div className="term-acad-stat">
                  <small>期末考程进度</small>
                  <strong>
                    {report.examRemaining}
                    <em>场待考</em>
                  </strong>
                  <span>
                    已考 {report.examCompleted} / 共 {report.examTotal} 场
                  </span>
                </div>
              </div>

              <div className="term-rhythm-glass">
                <div className="term-rhythm-top">
                  <b>
                    <CalendarDays aria-hidden="true" /> 每周上课密度
                  </b>
                  <small>
                    周均 {report.weeklyClassSlots} 节 · {report.busiestDayLabel}
                  </small>
                </div>
                <div className="term-rhythm-bars" aria-label="周一至周日课程分布">
                  {report.weekdayLoad.map((load, idx) => {
                    const pct = load > 0 ? Math.max(20, Math.round((load / maxDayLoad) * 100)) : 8
                    const isPeak = load > 0 && load === maxDayLoad
                    return (
                      <div
                        key={DAYS[idx]}
                        className={`term-story-bar${isPeak ? ' is-peak' : ''}${load === 0 ? ' is-empty' : ''}`}
                      >
                        <div className="term-story-bar-track">
                          <i style={{ height: `${pct}%` }} />
                        </div>
                        <span>{DAYS[idx]}</span>
                      </div>
                    )
                  })}
                </div>
              </div>

              <div className="term-acad-foot">
                <span>起点宿舍：{report.dormLabel}</span>
                <span>常驻教学楼：{report.topVenue}</span>
              </div>
            </section>
          ) : (
            <section className="term-slide term-slide-blessing">
              <div className="term-blessing-badge">
                <Sparkles aria-hidden="true" />
                <span>洛阳 · 河南科技大学 · 2027 跨年献礼</span>
              </div>

              <h2 className="term-blessing-gold">2027 新年快乐</h2>
              <p className="term-blessing-sub">{report.newYearWish}</p>

              <div className="term-blessing-letter">
                {report.newYearLines.map((line, idx) => (
                  <p key={idx}>{line}</p>
                ))}
                <small>轻触空白夜空，可继续燃放新年烟花 ✨</small>
              </div>

              <div className="term-blessing-actions">
                <button
                  type="button"
                  className="term-btn-gold"
                  onClick={() => {
                    haptic('light')
                    onCelebrate()
                    onClose()
                  }}
                >
                  <Sparkles aria-hidden="true" />
                  <span>开启 2027 首页 · 点亮地标烟花</span>
                </button>
                <div className="term-blessing-subrow">
                  <button type="button" className="term-btn-glass" onClick={() => void handleCopy()}>
                    <Copy aria-hidden="true" />
                    <span>复制年度战报</span>
                  </button>
                  {onPreviewNewYearSplash ? (
                    <button
                      type="button"
                      className="term-btn-glass"
                      onClick={() => {
                        haptic('light')
                        onClose()
                        onPreviewNewYearSplash()
                      }}
                    >
                      <Sparkles aria-hidden="true" />
                      <span>重温应天门烟花</span>
                    </button>
                  ) : null}
                </div>
              </div>
            </section>
          )}
        </main>

        {/* 底部翻页控制 */}
        <footer className="term-story-foot">
          <button
            type="button"
            className="term-nav-btn"
            disabled={slide === 0}
            onClick={() => goSlide(slide - 1)}
          >
            <ChevronLeft aria-hidden="true" />
            <span>上一页</span>
          </button>
          <span className="term-page-ind">
            {slide + 1} / {TOTAL_SLIDES}
          </span>
          {slide < TOTAL_SLIDES - 1 ? (
            <button
              type="button"
              className="term-nav-btn is-next"
              onClick={() => goSlide(slide + 1)}
            >
              <span>{slide === TOTAL_SLIDES - 2 ? '查收新年祝福' : '下一页'}</span>
              <ChevronRight aria-hidden="true" />
            </button>
          ) : (
            <button
              type="button"
              className="term-nav-btn is-next"
              onClick={() => {
                haptic('light')
                onClose()
              }}
            >
              <span>进入首页</span>
              <ChevronRight aria-hidden="true" />
            </button>
          )}
        </footer>
      </div>
    </div>,
    document.body
  )
}
