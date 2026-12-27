import { createContext, useContext, useState } from 'react'
import {
  ChevronRight,
  ChevronDown,
  Search,
  X,
  Check,
  Bookmark,
  MapPin,
  Bell,
  BellRing,
  Heart,
  BookOpen,
  Folder,
  House,
  Zap,
  UserRound,
} from 'lucide-react'
import { campuses } from './data'

export const Demo = createContext(null)
export const Screen = createContext(null)
export const useDemo = () => useContext(Demo)
export const useScreen = () => useContext(Screen)
export const pages = [
  ['首页', House],
  ['学习通', BookOpen],
  ['资料&信息', Folder],
  ['充电桩', Zap],
  ['我的', UserRound],
]

export function IconButton({ icon: Icon, name, className = '', ...rest }) {
  return (
    <button
      type="button"
      className={'icon-button ' + className}
      title={name}
      aria-label={name}
      {...rest}
    >
      <Icon size={20} />
    </button>
  )
}

export function Campus({ hero = false }) {
  const { state } = useDemo()
  const { open } = useScreen()
  return (
    <button className={'campus ' + (hero ? 'on-hero' : '')} onClick={() => open('campus')}>
      {hero && <MapPin size={16} />}
      {campuses[state.campus]}
      <ChevronDown size={15} />
    </button>
  )
}

export function Header({ title, children }) {
  return (
    <header className="top">
      <h1>{title}</h1>
      <div className="tools">{children}</div>
    </header>
  )
}

export function Tabs({ labels, index, change, style = 'tabs' }) {
  return (
    <div className={style}>
      {labels.map((label, i) => (
        <button key={i} aria-pressed={index === i} onClick={() => change(i)}>
          {label}
        </button>
      ))}
    </div>
  )
}

export function SearchBox({ value, change, placeholder, focus = false }) {
  return (
    <label className="search">
      <Search size={18} />
      <input
        type="search"
        autoFocus={focus}
        enterKeyHint="search"
        value={value}
        placeholder={placeholder}
        aria-label={placeholder}
        onChange={(e) => change(e.target.value)}
      />
      {value && <IconButton icon={X} name="清空搜索" onClick={() => change('')} />}
    </label>
  )
}

export function Section({ title, action, onClick, children }) {
  return (
    <div className="section">
      <h2>{title}</h2>
      {action && (
        <button onClick={onClick}>
          {action}
          <ChevronRight size={15} />
        </button>
      )}
      {children}
    </div>
  )
}

export function Row({ icon: Icon, name, note, onClick, tone = 'blue', end, sub, pressed }) {
  return (
    <button className="row" aria-pressed={pressed} onClick={onClick}>
      {Icon && (
        <span className={'tile ' + tone}>
          <Icon size={19} />
        </span>
      )}
      <span className="grow">
        {name}
        {sub && <small>{sub}</small>}
      </span>
      {note && <span className="row-note">{note}</span>}
      {end ?? <ChevronRight size={17} className="dim" />}
    </button>
  )
}

export function Switch({ on }) {
  return <span aria-hidden="true" className={'switch ' + (on ? 'on' : '')}></span>
}

export function Empty({ children }) {
  return <div className="empty">{children}</div>
}

export function FileBadge({ type }) {
  return <span className={'filetype ' + type}>{type}</span>
}

export function FileList({ items }) {
  const { state, toggle } = useDemo()
  const { open } = useScreen()
  if (!items.length) return <Empty>暂无匹配的资料</Empty>
  return (
    <div className="panel">
      {items.map((file) => (
        <div className="file row" key={file.id}>
          <button className="filelink" onClick={() => open('file', file)}>
            <FileBadge type={file.kind} />
            <span className="grow">
              {file.title}
              <small>
                {file.subject}　·　{file.size}
              </small>
            </span>
          </button>
          <IconButton
            icon={Bookmark}
            name={'收藏' + file.title}
            aria-pressed={state.saved.includes(file.id)}
            className="saved"
            onClick={() => toggle('saved', file.id)}
          />
        </div>
      ))}
    </div>
  )
}

export function Station({ station, expanded = false }) {
  const { state, toggle } = useDemo()
  const { open } = useScreen()
  const { name, distance, free, total, brand } = station
  const fav = state.favorites.includes(name)
  const remind = state.alerts.includes(name)
  return (
    <article className={'panel station ' + (expanded ? 'expanded' : '')}>
      <div className="flex">
        {expanded ? (
          <span className="grow muted">
            {brand} · 距离 {distance} m
          </span>
        ) : (
          <button className="grow station-name" onClick={() => open('station', station)}>
            <h3>{name}</h3>
            <span>
              <MapPin size={13} />
              {distance} m
            </span>
          </button>
        )}
        <IconButton
          icon={Heart}
          name={'收藏' + name}
          className="like"
          aria-pressed={fav}
          onClick={() => toggle('favorites', name)}
        />
      </div>
      <button disabled={expanded} className="capacity" onClick={() => open('station', station)}>
        <div className="flex">
          <span>
            <strong>{free}</strong> 空闲 / {total} 接口
          </span>
          <span className={free === 0 ? 'coral' : free / total < 0.25 ? 'amber' : 'mint'}>
            {free === 0 ? '已满' : free / total < 0.25 ? '紧张' : '充足'}
          </span>
        </div>
        <div className="bar" aria-hidden="true">
          {Array.from({ length: total }, (_, i) => (
            <i key={i} className={i < free ? 'free' : ''} />
          ))}
        </div>
      </button>
      {expanded && (
        <div className="sockets">
          {Array.from({ length: total }, (_, i) => (
            <span key={i} className={i < free ? 'mint' : ''}>
              {i + 1}
              <small>{i < free ? '空闲' : '使用中'}</small>
            </span>
          ))}
        </div>
      )}
      <div className="station-foot">
        <span>{expanded ? '仅演示提醒状态' : brand}</span>
        <button aria-pressed={remind} onClick={() => toggle('alerts', name)}>
          {remind ? <BellRing size={15} /> : <Bell size={15} />}
          {remind ? '已设提醒' : '空闲提醒'}
        </button>
      </div>
    </article>
  )
}

export function Options({ items, value, change }) {
  return (
    <div className="panel options">
      {items.map((name, i) => (
        <Row
          key={name}
          name={name}
          pressed={value === i}
          end={value === i ? <Check className="blue" size={19} /> : false}
          onClick={() => change(i)}
        />
      ))}
    </div>
  )
}

export function News({ items }) {
  const { open } = useScreen()
  return (
    <div className="panel">
      {items.map(([title, date, content]) => (
        <Row key={title} name={title} sub={date} onClick={() => open('article', { title, content })} />
      ))}
    </div>
  )
}

export function useFilter(initial) {
  const [query, setQuery] = useState(initial ?? '')
  const matches = (text) =>
    text.toLowerCase().replace(/\s/g, '').includes(query.toLowerCase().replace(/\s/g, ''))
  return [query, setQuery, matches]
}
