import { useMemo, useState } from 'react'
import { Icon } from '../icons'
import { PageHeader } from '../components/ui'
import { COLLEGE_GROUPS, COLLEGES, type CollegeGroup, type CollegeSource } from '../college-notices'
import { haptic } from '../haptics'
import { data } from '../api'

const FAV_COLLEGES_KEY = 'haust:mentors_fav_colleges_v1'

/** 部分热门学院官网师资队伍栏目直达（其余自动进入学院官网首页，确保零 404） */
const FACULTY_PATH_MAP: Record<string, string> = {
  jd: 'https://jd.haust.edu.cn/szdw.htm',
  cl: 'https://cl.haust.edu.cn/szdw.htm',
  cd: 'https://cd.haust.edu.cn/szdw.htm',
  dx: 'https://dx.haust.edu.cn/szdw.htm',
  rj: 'https://rj.haust.edu.cn/',
  tmgc: 'https://tmgc.haust.edu.cn/szdw.htm',
  hgzy: 'https://hgzy.haust.edu.cn/szdw.htm',
  spsw: 'https://spsw.haust.edu.cn/szdw.htm',
  math: 'https://math.haust.edu.cn/szdw.htm',
  wl: 'https://wl.haust.edu.cn/szdw.htm',
  sxy: 'https://sxy.haust.edu.cn/szdw.htm'
}

function getFacultyUrl(college: CollegeSource): string {
  return FACULTY_PATH_MAP[college.id] || `https://${college.host}/`
}

function readFavIds(): string[] {
  try {
    const raw = localStorage.getItem(FAV_COLLEGES_KEY)
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : []
  } catch {
    return []
  }
}

function writeFavIds(ids: string[]) {
  try {
    localStorage.setItem(FAV_COLLEGES_KEY, JSON.stringify(ids))
  } catch {
    /* ignore */
  }
}

const GROUP_TONE: Record<CollegeGroup, string> = {
  工科: 'cyan',
  农生: 'green',
  理科: 'indigo',
  医学: 'rose',
  经管文: 'amber',
  特色与书院: 'violet'
}

export function MentorsPage(props: {
  onBack: () => void
  onToast?: (msg: string) => void
}) {
  const [query, setQuery] = useState('')
  const [group, setGroup] = useState<'全部' | CollegeGroup>('全部')
  const [favIds, setFavIds] = useState<string[]>(readFavIds)

  const favSet = useMemo(() => new Set(favIds), [favIds])

  const toggleFav = (id: string) => {
    haptic('light')
    setFavIds((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [id, ...prev]
      writeFavIds(next)
      return next
    })
  }

  const openCollegeFaculty = (college: CollegeSource) => {
    haptic('light')
    const url = getFacultyUrl(college)
    const title = `${college.shortName} · 师资队伍`
    void data.openInApp(url, title).then((ok) => {
      if (!ok) {
        void data.openExternal(url)
        props.onToast?.('已使用外部浏览器打开学院官网')
      }
    })
  }

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return COLLEGES.filter((c) => {
      if (group !== '全部' && c.group !== group) return false
      if (!q) return true
      return (
        c.shortName.toLowerCase().includes(q) ||
        c.fullName.toLowerCase().includes(q) ||
        c.group.toLowerCase().includes(q) ||
        c.host.toLowerCase().includes(q)
      )
    })
  }, [query, group])

  const favColleges = useMemo(
    () => filtered.filter((c) => favSet.has(c.id)),
    [filtered, favSet]
  )
  const groupedSections = useMemo(() => {
    const map = new Map<CollegeGroup, CollegeSource[]>()
    for (const c of filtered) {
      if (!map.has(c.group)) map.set(c.group, [])
      map.get(c.group)!.push(c)
    }
    return COLLEGE_GROUPS.filter((g) => map.has(g)).map((g) => ({
      group: g,
      items: map.get(g)!
    }))
  }, [filtered])

  const renderRow = (college: CollegeSource) => {
    const tone = GROUP_TONE[college.group]
    const isFav = favSet.has(college.id)
    const hasDirectFaculty = Boolean(FACULTY_PATH_MAP[college.id])
    return (
      <div key={college.id} className="mentor-college-row">
        <button
          type="button"
          className="mentor-college-main"
          onClick={() => openCollegeFaculty(college)}
        >
          <span className={`campus-hub-ico is-${tone}`} aria-hidden="true">
            <Icon name="user" />
          </span>
          <span className="mentor-college-copy">
            <b>{college.fullName}</b>
            <small>
              {college.host} · {hasDirectFaculty ? '直达师资队伍' : '学院官网'}
            </small>
          </span>
          <Icon name="arrow" className="campus-hub-arrow" />
        </button>
        <button
          type="button"
          className={`mentor-fav-btn${isFav ? ' is-fav' : ''}`}
          aria-label={isFav ? `取消置顶${college.shortName}` : `置顶${college.shortName}`}
          onClick={() => toggleFav(college.id)}
        >
          <Icon name="heart" />
        </button>
      </div>
    )
  }

  return (
    <div className="campus-hub mentors-page">
      <div className="campus-hub-ambient" aria-hidden="true" />
      <PageHeader
        title="导师查询"
        sub={`覆盖全校 ${COLLEGES.length} 个学院 · 内置窗口直读官网`}
        eyebrow="FACULTY & MENTORS"
        refreshing={false}
        onRefresh={() => props.onToast?.('点击任意学院即可实时打开官网公开师资页')}
        onBack={props.onBack}
      />

      <div className="mentor-search-wrap">
        <Icon name="search" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="搜索学院名称（如 信息、机电、车辆…）"
          aria-label="搜索学院"
        />
        {query ? (
          <button
            type="button"
            className="mentor-search-clear"
            aria-label="清空搜索"
            onClick={() => setQuery('')}
          >
            <Icon name="close" />
          </button>
        ) : null}
      </div>

      <div className="mentor-group-chips" role="tablist" aria-label="按学部筛选">
        {(['全部', ...COLLEGE_GROUPS] as const).map((g) => (
          <button
            key={g}
            type="button"
            className={`mentor-chip${group === g ? ' is-active' : ''}`}
            onClick={() => {
              haptic('light')
              setGroup(g)
            }}
          >
            {g}
          </button>
        ))}
      </div>

      {favColleges.length > 0 ? (
        <section className="campus-hub-glass-panel" aria-label="已置顶学院">
          <h2 className="campus-hub-panel-title">已置顶</h2>
          <div className="mentor-college-list">{favColleges.map(renderRow)}</div>
        </section>
      ) : null}

      {groupedSections.length > 0 ? (
        groupedSections.map((sec) => (
          <section key={sec.group} className="campus-hub-glass-panel" aria-label={`${sec.group}学院`}>
            <div className="campus-hub-panel-head">
              <h2 className="campus-hub-panel-title">{sec.group}</h2>
              <span className="campus-hub-campus-chip">{sec.items.length} 个学院</span>
            </div>
            <div className="mentor-college-list">{sec.items.map(renderRow)}</div>
          </section>
        ))
      ) : (
        <section className="campus-hub-glass-panel">
          <p className="mentor-empty-text">没有匹配的学院，换个关键词试试。</p>
        </section>
      )}

      <p className="footer-note">点击任意学院即在 App 内置阅读窗口打开公开师资页 · 数据实时来自学院官网</p>
    </div>
  )
}
