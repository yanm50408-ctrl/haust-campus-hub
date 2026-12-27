import { useState } from 'react'
import {
  AlarmClock,
  ArrowUpRight,
  Bell,
  BookOpen,
  CalendarDays,
  Check,
  ChevronRight,
  Clock3,
  Database,
  DoorOpen,
  Flame,
  GraduationCap,
  Heart,
  Map,
  Palette,
  QrCode,
  RefreshCw,
  Search,
  Settings2,
  Sparkles,
  Upload,
  UserRound,
  Utensils,
  WashingMachine,
  Zap,
  Activity,
  ChartNoAxesCombined,
  LayoutGrid,
  ArrowDownWideNarrow,
  BookMarked,
  ShieldCheck,
  CheckCircle2,
  RotateCcw,
} from 'lucide-react'
import { campuses, tasks, files, news, chargers, grades, aiNews } from './data'
import {
  pages,
  useDemo,
  useScreen,
  Header,
  Campus,
  Tabs,
  SearchBox,
  Section,
  IconButton,
  Row,
  Switch,
  FileList,
  Station,
  Empty,
  News,
  useFilter,
} from './components'

const tools = [
  ['课表', CalendarDays, 'blue', 'schedule'],
  ['空教室', DoorOpen, 'mint', 'rooms'],
  ['成绩绩点', ChartNoAxesCombined, 'lilac', 'grades'],
  ['体测', Activity, 'coral', 'sport'],
  ['今天吃啥', Utensils, 'amber', 'meal'],
  ['AI 对话', Sparkles, 'violet', 'ai'],
  ['取件码', QrCode, 'sky', 'parcel'],
  ['导师查询', GraduationCap, 'pink', 'teacher'],
]

export function Home() {
  const { state } = useDemo()
  const { open, go } = useScreen()
  const left = tasks.filter((t) => !state.done.includes(t.id))
  const first = state.sprint ? (left.find((t) => t.type === '考试') ?? left[0]) : left[0]
  return (
    <>
      <div className={'hero area-' + state.campus}>
        <div className="landscape" />
        <div className="top">
          <Campus hero />
          <div className="tools">
            <IconButton icon={Map} name="校园导览" onClick={() => open('map')} />
            <IconButton
              icon={Bell}
              name="查看校园消息"
              className={state.read ? '' : 'unread'}
              onClick={() => go(2, 1)}
            />
          </div>
        </div>
        <h1>河南科技大学</h1>
        <p>
          12月27日 周日<span>·</span>第 17 周
        </p>
      </div>
      <div className="content home">
        <div className="panel next">
          <div className="flex">
            <button
              className={'due ' + (!first ? 'mint' : first.days ? 'lilac' : 'amber')}
              onClick={() => (first ? open('task', first) : go(1))}
            >
              {first ? <Clock3 size={15} /> : <CheckCircle2 size={15} />}
              {first ? (first.days ? first.days + ' 天后开考' : '今晚 23:59 截止') : '本周待办已完成'}
            </button>
            <button className="more" onClick={() => go(1)}>
              全部待办{left.length > 0 && <b>{left.length}</b>}
              <ChevronRight size={14} />
            </button>
          </div>
          <button className="task-link" onClick={() => (first ? open('task', first) : open('schedule'))}>
            <span className="grow">
              <h2>{first?.name ?? '今晚好好休息'}</h2>
              <small>
                {first
                  ? first.days
                    ? first.day + '　' + first.time
                    : first.course + '　·　学习通作业'
                  : '查看明日课表'}
              </small>
            </span>
            <span className="circle-go">
              <ArrowUpRight size={20} />
            </span>
          </button>
        </div>
        <Section title="常用工具" action="全部" onClick={() => open('all')} />
        <div className="toolbox">
          {tools.map(([name, Icon, tone, key]) => (
            <button key={name} onClick={() => (key === 'grades' ? go(2, 3) : open(key))}>
              <span className={'tile ' + tone}>
                <Icon size={24} />
              </span>
              {name}
            </button>
          ))}
        </div>
        <Section title="校园生活" />
        <div className="life">
          <button className="panel" onClick={() => open('laundry')}>
            <span className="tile blue">
              <WashingMachine />
            </span>
            <span>
              U净<small>宿舍洗衣</small>
            </span>
            <ChevronRight size={14} />
          </button>
          <button className="panel" onClick={() => open('panda')}>
            <span className="tile amber">
              <span className="panda">🐼</span>
            </span>
            <span>
              胖达生活<small>扫码服务</small>
            </span>
            <ChevronRight size={14} />
          </button>
        </div>
        <div className="panel extra">
          <Row
            icon={Flame}
            name="期末突击模式"
            tone="amber"
            sub="首页优先展示最近的考试"
            onClick={() => open('sprint')}
            note={state.sprint ? '已开启' : '未开启'}
          />
          <Row icon={Sparkles} name="学期小报告" tone="lilac" onClick={() => open('report')} />
        </div>
      </div>
    </>
  )
}

export function AllTools() {
  const { open, go } = useScreen()
  return (
    <div className="panel">
      {[
        ...tools,
        ['U净', WashingMachine, 'blue', 'laundry'],
        ['胖达生活', QrCode, 'amber', 'panda'],
        ['期末突击模式', Flame, 'coral', 'sprint'],
        ['学期小报告', Sparkles, 'lilac', 'report'],
      ].map(([name, icon, tone, key]) => (
        <Row
          key={key}
          name={name}
          icon={icon}
          tone={tone}
          onClick={() => (key === 'grades' ? go(2, 3) : open(key))}
        />
      ))}
    </div>
  )
}

function TaskItem({ task }) {
  const { state, toggle } = useDemo()
  const { open } = useScreen()
  const done = state.done.includes(task.id)
  return (
    <div className={'task-item ' + (done ? 'finished' : '')}>
      <button
        className="mark"
        aria-label={(done ? '恢复' : '完成') + task.name}
        aria-pressed={done}
        onClick={() => toggle('done', task.id)}
      >
        <i>{done && <Check size={14} />}</i>
      </button>
      <button className="task-text" onClick={() => open('task', task)}>
        <span className="grow">
          <h3>{task.name}</h3>
          <small>
            <span className={'type ' + (task.days ? 'lilac' : 'blue')}>{task.type}</span>
            {task.days ? task.day + '　' + task.time : task.course}
          </small>
        </span>
        {!done && !task.days && <span className="deadline amber">{task.time}</span>}
        <ChevronRight size={16} className="dim" />
      </button>
    </div>
  )
}

function Todo() {
  const { state } = useDemo()
  const { open } = useScreen()
  const [filter, setFilter] = useState(0)
  const done = (t) => state.done.includes(t.id)
  const exam = tasks.find((t) => t.days && !done(t))
  const list = tasks.filter((t) =>
    filter === 3 ? done(t) : !done(t) && (!filter || t.type === ['', '作业', '考试'][filter]),
  )
  return (
    <>
      <button className="banner study" onClick={() => (exam ? open('task', exam) : open('report'))}>
        <span className="eyebrow">
          <CalendarDays size={16} />
          {exam ? '距离下场考试' : '本周待办完成'}
        </span>
        <span className="figure">
          {exam ? (
            <>
              <strong>{exam.days}</strong> 天
            </>
          ) : (
            <>
              <strong>{state.done.length}</strong> / 3
            </>
          )}
        </span>
        <span className="banner-sub">
          {exam ? exam.name + ' · ' + exam.day : '查看学期小报告'}
          <ChevronRight size={14} />
        </span>
        <span className="cat reading" />
      </button>
      <Tabs
        style="chips"
        labels={['全部', '作业', '考试', '已完成']}
        index={filter}
        change={setFilter}
      />
      {[
        ['今天', '12月27日', list.filter((t) => !t.days)],
        ['即将到来', '', list.filter((t) => t.days)],
      ].map(
        ([title, date, items]) =>
          items.length > 0 && (
            <div key={title}>
              <div className="section">
                <h2>{title}</h2>
                <span className="date">{date}</span>
              </div>
              <div className="panel">
                {items.map((t) => (
                  <TaskItem key={t.id} task={t} />
                ))}
              </div>
            </div>
          ),
      )}
      {!list.length && <Empty>{filter === 3 ? '还没有已完成的任务' : '这里的待办都处理完了'}</Empty>}
      {!!state.done.length && filter !== 3 && (
        <button className="done-link" onClick={() => setFilter(3)}>
          <CheckCircle2 size={16} />
          已完成 {state.done.length} 项 · 查看或恢复
        </button>
      )}
    </>
  )
}

export function Study({ view }) {
  const { open } = useScreen()
  const { state } = useDemo()
  const [tab, change] = useState(view)
  return (
    <div className="content">
      <Header title="学习通">
        <IconButton icon={Settings2} name="学习通设置" onClick={() => open('study')} />
        <IconButton icon={RefreshCw} name="同步学习通" onClick={() => open('sync')} />
      </Header>
      <Tabs
        labels={[
          <>
            待办 <em>{tasks.length - state.done.length}</em>
          </>,
          '课程资料',
          '学习进度',
        ]}
        index={tab}
        change={change}
      />
      {tab === 0 && <Todo />}
      {tab === 1 && (
        <>
          <Section title="我的课程" />
          <div className="panel">
            {tasks.map((t) => (
              <Row
                icon={BookMarked}
                name={t.type === '作业' ? t.course : t.name}
                key={t.id}
                note={files.filter((f) => f.course === t.id).length + ' 份'}
                onClick={() => open('course', t)}
              />
            ))}
          </div>
        </>
      )}
      {tab === 2 && (
        <>
          <Section title="本周任务进度" />
          <div className="panel">
            {tasks.map((t) => (
              <Row
                icon={state.done.includes(t.id) ? CheckCircle2 : Clock3}
                tone={state.done.includes(t.id) ? 'mint' : 'blue'}
                name={t.name}
                key={t.id}
                note={state.done.includes(t.id) ? '已完成' : '待完成'}
                onClick={() => open('task', t)}
              />
            ))}
          </div>
          <Section title="课堂活动" />
          <div className="panel">
            <Row name="已参与活动" note="9 次" onClick={() => open('activities')} />
          </div>
        </>
      )}
    </div>
  )
}

export function GradeList() {
  const gpa =
    grades.reduce((sum, [, , c, p]) => sum + c * p, 0) / grades.reduce((sum, [, , c]) => sum + c, 0)
  return (
    <>
      <div className="banner study">
        <span className="eyebrow">本学期加权绩点</span>
        <div className="figure">
          <strong>{gpa.toFixed(2)}</strong> / 4.00
        </div>
        <span className="banner-sub">4 门课程 · 12 学分</span>
        <span className="cat reading" />
      </div>
      <Section title="课程成绩" />
      <div className="panel">
        {grades.map(([name, score, c, p]) => (
          <div className="row" key={name}>
            <div className="grow">
              {name}
              <small>
                {c} 学分 · 绩点 {p.toFixed(1)}
              </small>
            </div>
            {score} 分
          </div>
        ))}
      </div>
    </>
  )
}

function LibraryPage({ initial }) {
  const [query, change, match] = useFilter(initial)
  const [saved, setSaved] = useState(0)
  const { state } = useDemo()
  const { open } = useScreen()
  const filtered = files.filter(
    (f) =>
      (f.campus === undefined || f.campus === state.campus) &&
      (!saved || state.saved.includes(f.id)) &&
      match([f.title, f.subject, f.kind, tasks.find((t) => t.id === f.course)?.course].join(' ')),
  )
  return (
    <>
      <SearchBox value={query} change={change} placeholder="搜索课程、资料或真题" />
      {!query && !saved && (
        <button className="banner library" onClick={() => open('course', tasks[1])}>
          <span className="eyebrow">
            <Sparkles size={16} />
            考前推荐
          </span>
          <strong>习思想概论</strong>
          <span className="banner-sub">
            2 份复习资料
            <ChevronRight size={15} />
          </span>
          <span className="cat folder" />
        </button>
      )}
      <Section title={query ? '搜索结果' : '课程资料'}>
        <Tabs style="pills" labels={['全部', '收藏']} index={saved} change={setSaved} />
      </Section>
      {saved && !state.saved.length ? (
        <Empty>点资料右侧的书签即可收藏</Empty>
      ) : (
        <FileList items={filtered} />
      )}
    </>
  )
}

export function Materials({ view, query }) {
  const { open } = useScreen()
  const { state, update } = useDemo()
  const [tab, change] = useState(view)
  return (
    <div className="content">
      <Header title={pages[2][0]}>
        <Campus />
        <IconButton icon={Upload} name="资料投稿" onClick={() => open('upload')} />
      </Header>
      <Tabs
        labels={[
          '资料库',
          <span className={state.read ? '' : 'unread'}>校园消息</span>,
          'AI 资讯',
          '成绩绩点',
        ]}
        index={tab}
        change={change}
      />
      {tab === 0 && <LibraryPage initial={query} />}
      {tab === 1 && (
        <>
          <div className="flex news-actions">
            <span>共 {news.length} 条消息</span>
            <button disabled={state.read} onClick={() => update({ read: true })}>
              {state.read ? '全部已读' : '全部标为已读'}
            </button>
          </div>
          <News items={news} />
        </>
      )}
      {tab === 2 && (
        <>
          <button className="banner library" onClick={() => open('ai')}>
            <strong>问问科小喵</strong>
            <span className="banner-sub">
              课程与校园问答
              <ChevronRight size={15} />
            </span>
            <span className="cat wave" />
          </button>
          <Section title="学习技巧" />
          <News items={aiNews} />
        </>
      )}
      {tab === 3 && <GradeList />}
    </div>
  )
}

export function Charging() {
  const { state } = useDemo()
  const { open } = useScreen()
  const [query, change, match] = useFilter()
  const [filter, setFilter] = useState(0)
  const [near, setNear] = useState(true)
  const stations = chargers[state.campus]
  const total = stations.reduce((n, s) => n + s.total, 0)
  const free = stations.reduce((n, s) => n + s.free, 0)
  const items = stations.filter(
    (s) =>
      match(s.name + s.brand) &&
      (filter === 0 || (filter === 1 ? s.free > 0 : state.favorites.includes(s.name))),
  )
  if (!near) items.sort((a, b) => b.free - a.free)
  return (
    <div className="content charging">
      <Header title="充电桩">
        <Campus />
        <IconButton icon={RefreshCw} name="更新充电桩" onClick={() => open('refresh')} />
      </Header>
      <button className="banner charge" onClick={() => open('power')}>
        <span className="eyebrow">
          <Zap size={16} />
          空闲接口
        </span>
        <span className="figure">
          <strong>{free}</strong> / {total}
        </span>
        <span className="banner-sub">
          {stations.length} 个站点 · 18:11 更新
          <ChevronRight size={14} />
        </span>
        <span className="cat scooter" />
      </button>
      <SearchBox value={query} change={change} placeholder="搜索楼栋、站点或运营商" />
      <div className="flex filters">
        <Tabs labels={['全部', '有空闲', '收藏']} index={filter} change={setFilter} style="chips" />
        <button className="sort" onClick={() => setNear(!near)}>
          <ArrowDownWideNarrow size={16} />
          {near ? '距离' : '空闲数'}
        </button>
      </div>
      {items.map((s) => (
        <Station key={s.name} station={s} />
      ))}
      {!items.length && (
        <Empty>{filter === 2 && !query ? '此校区还没有收藏的站点' : '未找到匹配的站点'}</Empty>
      )}
      <div className="panel">
        <Row name="充电桩公告" icon={Bell} onClick={() => open('notice')} />
      </div>
    </div>
  )
}

export function Profile() {
  const { state, update } = useDemo()
  const { open } = useScreen()
  const [searching, showSearch] = useState(false)
  const [query, change, match] = useFilter()
  const groups = [
    [
      '账号与安全',
      [
        [UserRound, '教务账号', '未登录', 'blue', 'account'],
        [BookOpen, '学习通账号', '已连接', 'lilac', 'study'],
        [RefreshCw, '数据同步', '18:11', 'mint', 'sync'],
        [Database, '存储与安全', '', 'sky', 'privacy'],
      ],
    ],
    [
      '体验与组件',
      [
        [Palette, '外观主题', state.light ? '浅色' : '深色', 'lilac', 'theme'],
        [AlarmClock, '课表闹钟与推送', '', 'amber', 'alarm'],
        [LayoutGrid, '桌面小组件', '3 款', 'blue', 'widget'],
        [Zap, '充电提醒', state.alerts.length + ' 个站点', 'mint', 'reminders'],
      ],
    ],
    [
      '关于',
      [
        [Heart, '支持开发者', '', 'pink', 'author'],
        [ShieldCheck, '关于科小喵', '0.08-beta.1', 'blue', 'about'],
        [RotateCcw, '重置演示数据', '', 'coral', 'reset'],
      ],
    ],
  ]
  return (
    <div className="content profile">
      <Header title="我的">
        <IconButton
          icon={Search}
          name="搜索设置"
          onClick={() => {
            showSearch(!searching)
            change('')
          }}
        />
      </Header>
      {searching && <SearchBox focus value={query} change={change} placeholder="搜索设置项" />}
      {!searching && (
        <button className="banner identity" onClick={() => open('about')}>
          <span className="eyebrow">
            <span className="app-icon" />
            科小喵 · 测试版
          </span>
          <strong>晚上好，同学</strong>
          <span className="banner-sub">
            河南科技大学 · {campuses[state.campus]}
            <ChevronRight size={14} />
          </span>
          <span className="cat wave" />
        </button>
      )}
      {groups.map(([title, rows]) => {
        const visible = rows.filter(([, name]) => match(name))
        if (!visible.length) return null
        return (
          <div key={title}>
            <Section title={title} />
            <div className="panel">
              {visible.map(([icon, name, note, tone, id]) => (
                <Row
                  key={id}
                  icon={icon}
                  name={name}
                  note={note}
                  tone={tone}
                  pressed={id === 'alarm' ? state.alarm : undefined}
                  end={id === 'alarm' ? <Switch on={state.alarm} /> : undefined}
                  onClick={() => (id === 'alarm' ? update({ alarm: !state.alarm }) : open(id))}
                />
              ))}
            </div>
          </div>
        )
      })}
      {groups.every(([, rows]) => rows.every(([, name]) => !match(name))) && (
        <Empty>未找到相关设置</Empty>
      )}
    </div>
  )
}
