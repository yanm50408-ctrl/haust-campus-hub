import { useEffect, useRef, type RefObject } from 'react'
import { createFireworks, type ShellType } from './newyear-2027-fireworks'

export type HeroFireworkBurstRequest = {
  seq: number
  /** 0..1 normalized coordinates inside hero canvas */
  nx?: number
  ny?: number
}

const MOTION_QUERY = '(prefers-reduced-motion: reduce)'

// 沿用 2027 跨年开屏的礼花队列风格（爱心 / 垂柳 / 五角星 / 双色花蕊 / 菊花）
const HERO_CUES: Array<[number, number, ShellType, number]> = [
  [0.74, 0.25, 'willow', 0],
  [0.52, 0.24, 'heart', 3],
  [0.86, 0.32, 'pistil', 2],
  [0.36, 0.20, 'star', 0],
  [0.64, 0.30, 'pistil', 1],
  [0.24, 0.25, 'chrysanthemum', 4],
  [0.80, 0.22, 'heart', 3],
  [0.46, 0.28, 'willow', 0],
  [0.68, 0.21, 'star', 0],
  [0.30, 0.22, 'pistil', 5]
]

/**
 * 首页 3D 夜景地标上空的跨年烟花彩蛋：
 * 直接复用 Codex 原版 2027 跨年开屏烟花引擎（createFireworks），
 * 完整保留 5 种礼花形态（爱心 / 垂柳 / 五角星 / 双色花蕊 / 菊花）、
 * 6 套贺岁配色、弯曲拖尾、闪烁星夜、前景轻雪与暖金流火，以及地标建筑闪光映照。
 */
export function HeroFireworks({
  active,
  burstRequest,
  hostRef
}: {
  active: boolean
  burstRequest?: HeroFireworkBurstRequest | null
  hostRef?: RefObject<HTMLElement | null>
}) {
  const skyCanvasRef = useRef<HTMLCanvasElement | null>(null)
  const fgCanvasRef = useRef<HTMLCanvasElement | null>(null)
  const actionsRef = useRef<{
    launchAt: (nx: number, ny: number) => void
    salute: () => void
  } | null>(null)

  useEffect(() => {
    if (!active || !burstRequest?.seq) return
    if (burstRequest.nx != null && burstRequest.ny != null) {
      actionsRef.current?.launchAt(burstRequest.nx, burstRequest.ny)
    } else {
      actionsRef.current?.salute()
    }
  }, [active, burstRequest?.seq, burstRequest?.nx, burstRequest?.ny])

  useEffect(() => {
    if (!active) return
    if (typeof window === 'undefined') return
    if (window.matchMedia?.(MOTION_QUERY).matches) return

    const sky = skyCanvasRef.current
    const fg = fgCanvasRef.current
    if (!sky || !fg) return
    const host = hostRef?.current ?? sky.parentElement

    const readSize = () => {
      const rect = (host ?? sky).getBoundingClientRect()
      return {
        width: Math.max(1, rect.width || window.innerWidth),
        height: Math.max(1, rect.height || 320)
      }
    }

    const fw = createFireworks(sky, fg, host, null, {
      getSize: readSize,
      launchOriginYRatio: 0.56,
      minAscentPx: 42,
      scaleFactor: 0.68,
      densityFactor: 0.92,
      budgetFactor: 0.85,
      starBandRatio: 0.46,
      particleFloorRatio: 0.86,
      starCount: 38,
      snowCount: 20,
      emberCount: 10,
      launchJitterX: 30,
      maxDpr: 1.75
    })
    if (!fw) return

    const launchOpeningSalute = (preWarm: boolean) => {
      const { width, height } = readSize()
      // 首发即呈现原版最具辨识度的粉金爱心 + 鎏金垂柳 + 琉璃花蕊 + 升空五角星，避让左侧主标题
      fw.burstShell(width * 0.79, height * 0.24, 'willow', 0)
      fw.burstShell(width * 0.56, height * 0.26, 'heart', 3)
      fw.burstShell(width * 0.89, height * 0.32, 'pistil', 2)
      if (preWarm) {
        // 预热约 10 帧，让首帧即展开饱满的爱心轮廓与垂柳流光拖尾
        for (let i = 0; i < 10; i++) fw.draw(16)
      }
      fw.launchRocket(width * 0.67, height * 0.14, 'star', 0)
    }

    actionsRef.current = {
      launchAt: (nx: number, ny: number) => {
        const { width, height } = readSize()
        const x = width * Math.min(0.92, Math.max(0.08, nx))
        const y = height * Math.min(0.46, Math.max(0.12, ny))
        fw.launchRocket(x, y)
      },
      salute: () => {
        const { width, height } = readSize()
        fw.launchRocket(width * 0.53, height * 0.24, 'heart', 3)
        fw.launchRocket(width * 0.76, height * 0.26, 'willow', 0)
        fw.launchRocket(width * 0.34, height * 0.20, 'star', 0)
      }
    }

    launchOpeningSalute(true)

    const ro = typeof ResizeObserver !== 'undefined'
      ? new ResizeObserver(() => {
        const beforeW = sky.width
        const beforeH = sky.height
        fw.resize()
        if (sky.width !== beforeW || sky.height !== beforeH) {
          launchOpeningSalute(true)
        }
      })
      : null
    if (host) ro?.observe(host)

    let rafId = 0
    let lastTs = performance.now()
    let cueIndex = 3
    let nextCueMs = 1250
    let paused = document.visibilityState === 'hidden'

    const onVis = () => {
      paused = document.visibilityState === 'hidden'
      lastTs = performance.now()
    }
    document.addEventListener('visibilitychange', onVis)

    const render = (now: number) => {
      const elapsed = Math.min(48, Math.max(0, now - lastTs))
      lastTs = now
      if (!paused) {
        nextCueMs -= elapsed
        if (nextCueMs <= 0) {
          const [rx, ry, shell, palIdx] = HERO_CUES[cueIndex % HERO_CUES.length]
          cueIndex += 1
          const { width, height } = readSize()
          fw.launchRocket(width * rx, height * ry, shell, palIdx)
          nextCueMs = 1350 + Math.random() * 1150
        }
        fw.draw(elapsed)
      }
      rafId = window.requestAnimationFrame(render)
    }

    rafId = window.requestAnimationFrame(render)
    return () => {
      actionsRef.current = null
      window.cancelAnimationFrame(rafId)
      document.removeEventListener('visibilitychange', onVis)
      ro?.disconnect()
      host?.style.removeProperty('--palace-bright')
      host?.style.removeProperty('--palace-glow')
    }
  }, [active, hostRef])

  if (!active) return null
  return (
    <>
      <canvas ref={skyCanvasRef} className="hero-fireworks-canvas hero-fireworks-sky" aria-hidden="true" />
      <canvas ref={fgCanvasRef} className="hero-fireworks-canvas hero-fireworks-fg" aria-hidden="true" />
    </>
  )
}
