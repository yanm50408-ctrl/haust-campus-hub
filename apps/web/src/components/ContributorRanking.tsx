import { useMemo, useState } from 'react'
import { ChevronDown, HeartHandshake, Trophy } from 'lucide-react'
import { aggregateContributors, type ResourceItem, type ContributorStat } from '../lib/hekehui'
import type { MapCampusId } from '../campus-map'

// Refined Apple-inspired soft gradient palette for monogram avatars.
const AVATAR_GRADIENTS: readonly [string, string][] = [
  ['#58a6ff', '#0a7aff'],
  ['#4ecdc4', '#0e9f94'],
  ['#8594ff', '#545ce8'],
  ['#b78bfa', '#7c52dc'],
  ['#ff9a76', '#e86843'],
  ['#f7b854', '#df8815'],
  ['#5cc98f', '#249860'],
  ['#f089a7', '#d15078'],
  ['#5eb8eb', '#2382c9'],
  ['#7ca2f6', '#466fe0']
]

function Avatar({ person }: { person: ContributorStat }) {
  const [failed, setFailed] = useState<string>()
  const hash = Array.from(person.name).reduce((n, c) => (n * 31 + (c.codePointAt(0) ?? 0)) >>> 0, 0)
  const [from, to] = AVATAR_GRADIENTS[hash % AVATAR_GRADIENTS.length]
  const initial = Array.from(person.name)[0] || '?'
  return (
    <span
      className="rank-avatar"
      aria-hidden="true"
      style={{ background: `linear-gradient(145deg, ${from}, ${to})` }}
    >
      {person.avatar && person.avatar !== failed
        ? <img loading="lazy" referrerPolicy="no-referrer" src={person.avatar} alt="" onError={() => setFailed(person.avatar)} />
        : initial}
    </span>
  )
}

export function ContributorRanking({
  resources,
  campusId,
  onSubmit,
  subtle = false
}: {
  resources: ResourceItem[]
  campusId?: MapCampusId
  onSubmit?: () => void
  /** 低调模式：收纳于打赏/支持弹窗内，默认折叠为单行致谢入口。 */
  subtle?: boolean
}) {
  const scoped = useMemo(
    () => (campusId ? resources.filter((r) => !r.campus || r.campus === 'all' || r.campus === campusId) : resources),
    [resources, campusId]
  )
  const ranking = useMemo(() => aggregateContributors(scoped), [scoped])
  const [expanded, setExpanded] = useState(!subtle)
  const [all, setAll] = useState(false)
  const visible = subtle ? ranking : (all ? ranking : ranking.slice(0, 3))

  if (subtle) {
    return (
      <section className={`contribution-board is-subtle${expanded ? ' is-open' : ''}`} aria-label="资料贡献致谢">
        <button
          type="button"
          className="rank-subtle-toggle"
          aria-expanded={expanded}
          onClick={() => setExpanded((v) => !v)}
        >
          <span className="rank-subtle-icon" aria-hidden="true">
            <HeartHandshake />
          </span>
          <span className="rank-subtle-copy">
            <b>资料贡献致谢</b>
            <small>
              {ranking.length > 0
                ? `知识分享完全自愿 · ${ranking.length} 位公开署名同学`
                : '知识分享完全自愿 · 欢迎公开署名投稿'}
            </small>
          </span>
          <ChevronDown className="rank-subtle-chevron" aria-hidden="true" />
        </button>
        {expanded ? (
          <div className="rank-subtle-body">
            {visible.length > 0 ? (
              <ol>
                {visible.map((person, index) => {
                  const rank = index + 1
                  return (
                    <li key={person.name} data-rank={rank <= 3 ? rank : undefined}>
                      <em className="rank-medal" aria-label={`第 ${rank} 名`}>{rank}</em>
                      <Avatar person={person} />
                      <b title={person.name}>{person.name}</b>
                      <span className="rank-count"><strong>{person.count}</strong> 次</span>
                    </li>
                  )
                })}
              </ol>
            ) : (
              <p className="rank-empty">暂未统计到公开署名记录，知识分享贵在自愿。</p>
            )}
            <footer>
              <small>仅按公开署名温和致谢，不设门槛与排名压力</small>
              {onSubmit ? (
                <button type="button" className="link" onClick={onSubmit}>去投稿</button>
              ) : null}
            </footer>
          </div>
        ) : null}
      </section>
    )
  }

  return (
    <section className="contribution-board" aria-label="贡献排行榜">
      <header>
        <span className="rank-trophy" aria-hidden="true">
          <Trophy />
        </span>
        <div className="rank-heading">
          <h2>贡献排行榜</h2>
          {ranking.length > 0 && <small>{ranking.length} 位公开署名贡献者</small>}
        </div>
        {ranking.length > 3 && (
          <button type="button" className="link" aria-expanded={all} onClick={() => setAll(!all)}>
            {all ? '收起' : `全部 ${ranking.length} 人`}
          </button>
        )}
      </header>
      {visible.length > 0 ? (
        <ol>
          {visible.map((person, index) => {
            const rank = index + 1
            return (
              <li key={person.name} data-rank={rank <= 3 ? rank : undefined}>
                <em className="rank-medal" aria-label={`第 ${rank} 名`}>{rank}</em>
                <Avatar person={person} />
                <b title={person.name}>{person.name}</b>
                <span className="rank-count"><strong>{person.count}</strong> 次</span>
              </li>
            )
          })}
        </ol>
      ) : (
        <p className="rank-empty">虚位以待，成为第一位公开署名的资料贡献者</p>
      )}
      <footer>
        <small>{ranking.length ? '按公开昵称统计，收录一份资料计一次' : '支持 PDF / DOCX / 刷题码图片投稿'}</small>
        {onSubmit ? (
          <button type="button" className="link" onClick={onSubmit}>我也贡献</button>
        ) : null}
      </footer>
    </section>
  )
}
