const STORAGE_KEY = 'haust-ny2027-splash-seen-day'
export const HERO_FIREWORKS_PREF_KEY = 'haust-hero-fireworks-pref'
export type HeroFireworksPref = 'auto' | 'on' | 'off'

function formatLocalDay(d: Date): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

/**
 * 2027 元旦跨年定时窗口（本地时间）：
 * 2026-12-25 00:00:00 至 2027-01-05 23:59:59（覆盖跨年测试与元旦假期）
 */
export function isNewYear2027Window(now = new Date()): boolean {
  const start = new Date(2026, 11, 25, 0, 0, 0, 0).getTime()
  const end = new Date(2027, 0, 5, 23, 59, 59, 999).getTime()
  const t = now.getTime()
  return t >= start && t <= end
}

/**
 * 首页地标上空跨年烟花彩蛋季节窗口：
 * 每年 12 月 25 日至次年 1 月 5 日自动点亮（亦可随时手动开关）。
 */
export function isHeroFireworksSeason(now = new Date()): boolean {
  const m = now.getMonth() + 1
  const day = now.getDate()
  return (m === 12 && day >= 25) || (m === 1 && day <= 5)
}

export function readHeroFireworksPref(): HeroFireworksPref {
  try {
    const v = localStorage.getItem(HERO_FIREWORKS_PREF_KEY)
    return v === 'on' || v === 'off' || v === 'auto' ? v : 'auto'
  } catch {
    return 'auto'
  }
}

export function writeHeroFireworksPref(pref: HeroFireworksPref): HeroFireworksPref {
  try {
    localStorage.setItem(HERO_FIREWORKS_PREF_KEY, pref)
  } catch {
    /* ignore */
  }
  return pref
}

/**
 * 在元旦窗口期内，每天首次打开 App 自动展示一次
 */
export function shouldAutoShowNewYear2027(now = new Date()): boolean {
  if (!isNewYear2027Window(now)) return false
  try {
    return localStorage.getItem(STORAGE_KEY) !== formatLocalDay(now)
  } catch {
    return true
  }
}

export function markNewYear2027Seen(now = new Date()): void {
  try {
    localStorage.setItem(STORAGE_KEY, formatLocalDay(now))
  } catch {
    /* ignore */
  }
}
