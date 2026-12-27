import { useState } from 'react'
import { BookOpen, CalendarDays, MapPin, Zap, Bell, FileText, Check } from 'lucide-react'
import { campuses, files, tasks, chargers, timetable } from './data'
import {
  useDemo,
  useScreen,
  FileList,
  FileBadge,
  Options,
  Station,
  Row,
  Switch,
  Tabs,
  SearchBox,
  Empty,
  useFilter,
} from './components'
import { AllTools } from './pages'

export const titles = {
  campus: '切换校区',
  theme: '外观主题',
  station: '站点详情',
  power: '充电概况',
  task: '任务详情',
  course: '复习资料',
  all: '全部工具',
  schedule: '七日课表',
  rooms: '空教室',
  sport: '体测记录',
  meal: '今天吃啥',
  parcel: '取件码',
  teacher: '导师查询',
  ai: '问问科小喵',
  report: '学期小报告',
  sprint: '期末突击模式',
  laundry: 'U净',
  panda: '胖达生活',
  map: '校园导览',
  study: '学习通设置',
  sync: '数据同步',
  upload: '资料投稿',
  refresh: '站点更新',
  reset: '重置演示数据',
  activities: '课堂活动',
  account: '教务账号',
  privacy: '存储与安全',
  widget: '桌面小组件',
  reminders: '充电提醒',
  notice: '充电桩公告',
  author: '支持开发者',
  about: '关于科小喵',
}

function Course({ task }) {
  return (
    <>
      <h3>{task.course}</h3>
      <FileList items={files.filter((f) => f.course === task.id)} />
    </>
  )
}

function Task({ task }) {
  const { state, toggle } = useDemo()
  const done = state.done.includes(task.id)
  return (
    <>
      <span className="blue">
        {task.type} · {task.day} {task.time}
        {task.days ? '' : ' 截止'}
      </span>
      <h3>{task.days ? task.course : task.name}</h3>
      <p>{task.detail}</p>
      <button className="primary" onClick={() => toggle('done', task.id)}>
        {done ? '恢复为待办' : '标记为已完成'}
      </button>
      <h3>相关资料</h3>
      <FileList items={files.filter((f) => f.course === task.id)} />
    </>
  )
}

function Schedule({ campus }) {
  const [day, change] = useState(1)
  return (
    <>
      <p>12 月 27 日至 1 月 2 日</p>
      <Tabs
        labels={['日', '一', '二', '三', '四', '五', '六'].map((name, i) => (
          <>
            {name}
            <br />
            {[27, 28, 29, 30, 31, 1, 2][i]}
          </>
        ))}
        index={day}
        change={change}
        style="week"
      />
      {timetable[day].length ? (
        <div className="panel">
          {timetable[day].map(([time, name, room]) => (
            <div className="row" key={name}>
              <span className="blue">{time}</span>
              <div className="grow">
                {name}
                <small>{Number(room) ? (campus ? '公教 2 号楼 ' : '西苑 1 号楼 ') + room : room}</small>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <Empty>当天没有排课</Empty>
      )}
    </>
  )
}

function CollectionCodes() {
  const { state, update, toggle } = useDemo()
  const [input, change] = useState('')
  const code = input.trim()
  return (
    <>
      <div className="panel">
        {state.parcels.map((c) => (
          <Row
            key={c}
            name={c}
            note="已取件"
            end={<Check size={16} />}
            onClick={() => toggle('parcels', c)}
          />
        ))}
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          update({ parcels: [...state.parcels, code] })
          change('')
        }}
      >
        <input
          value={input}
          maxLength={18}
          onChange={(e) => change(e.target.value)}
          placeholder="输入取件码"
          aria-label="取件码"
        />
        <button className="primary" disabled={!code || state.parcels.includes(code)}>
          添加取件码
        </button>
      </form>
    </>
  )
}

function Faculty() {
  const [query, change, match] = useFilter()
  const visible = [
    ['李老师', '机械设计 · 周一下午'],
    ['王老师', '材料成形 · 周三上午'],
    ['赵老师', '计算机视觉 · 周四上午'],
  ].filter((r) => match(r.join('')))
  return (
    <>
      <SearchBox value={query} change={change} placeholder="姓名或研究方向" />
      <div className="panel">
        {visible.map(([name, topic]) => (
          <div className="row" key={name}>
            {name}
            <small>{topic}</small>
          </div>
        ))}
      </div>
      {!visible.length && <Empty>暂无匹配的导师</Empty>}
    </>
  )
}

function CampusInfo({ campus, rooms }) {
  const [slot, change] = useState(0)
  const buildings = campus
    ? ['开元图书馆', '公教 2 号楼', '嘉园餐厅', '开元体育场']
    : ['西苑一号楼', '西苑 5 号楼', '西苑学生餐厅', '西苑操场']
  const roomsNow = slot ? ['203', '401', '312'] : ['205', '306', '408']
  return (
    <>
      <div className={'mini area-' + campus}>
        <div className="landscape" />
      </div>
      <h3>{campuses[campus]}</h3>
      {rooms && (
        <Tabs style="chips" labels={['今晚 19:00', '明早 08:00']} index={slot} change={change} />
      )}
      <div className="panel">
        {(rooms ? roomsNow : buildings).map((label, i) => (
          <div className="row" key={label}>
            <MapPin className="blue" size={18} />
            {rooms ? buildings[1] + ' · ' + label : label}
            <span className="row-note">
              {rooms ? '可自习' : ['主楼区', '教学区', '生活区', '运动区'][i]}
            </span>
          </div>
        ))}
      </div>
    </>
  )
}

function Assistant() {
  const { go, open } = useScreen()
  const { state } = useDemo()
  const pending = tasks.filter((t) => !state.done.includes(t.id))
  return (
    <>
      <span className="cat wave large" />
      <h3>
        {pending.length ? '还有 ' + pending.length + ' 项待办，先看哪一项？' : '本周待办已全部完成'}
      </h3>
      <div className="panel">
        {pending.map((t) => (
          <Row
            key={t.id}
            icon={CalendarDays}
            name={t.name}
            note={t.day}
            onClick={() => open('task', t)}
          />
        ))}
        <Row name="帮我找考前资料" icon={BookOpen} tone="lilac" onClick={() => go(2)} />
        <Row name="哪里有空闲的充电桩？" icon={Zap} tone="mint" onClick={() => go(3)} />
      </div>
      <p>原型使用本地示例问答。</p>
    </>
  )
}

function Upload() {
  const [file, change] = useState('')
  const [ready, setReady] = useState(false)
  return (
    <>
      <p>选择一份文件预览投稿信息。演示仅显示文件名，文件保留在本机。</p>
      <input
        type="file"
        aria-label="选择学习资料"
        accept=".pdf,.doc,.docx,.ppt,.pptx"
        onChange={(e) => {
          change(e.target.files[0]?.name ?? '')
          setReady(false)
        }}
      />
      {ready && (
        <div className="panel">
          <div className="row">
            <FileText size={20} />
            {file}
            <small>投稿预览</small>
          </div>
        </div>
      )}
      <button className="primary" disabled={!file || ready} onClick={() => setReady(true)}>
        预览投稿
      </button>
    </>
  )
}

const info = {
  sport: ['体测总分　86.5 · 良好', '肺活量　4,280 ml', '立定跳远　2.36 m', '坐位体前屈　17.2 cm'],
  laundry: [
    '宿舍洗衣',
    '在 U净 中选择洗衣机和洗衣程序，完成支付后返回查看进度。此处为校园服务入口预览。',
  ],
  panda: ['扫码服务', '打开支付宝扫一扫，对准设备上的二维码即可使用胖达生活。此处为校园服务入口预览。'],
  activities: ['共参与 9 次', '课堂签到 5 次 · 随堂练习 3 次 · 小组讨论 1 次'],
  account: ['教务账号未登录', '连接教务后，可同步课表、成绩和考试安排。原型仅展示示例数据。'],
  privacy: ['本次预览', '示例数据与交互状态保存在当前页面内，刷新后恢复初始状态。'],
  widget: [
    '桌面小组件',
    '今日课表　·　接下来两节课',
    '学习通待办　·　最近截止的任务',
    '充电桩　·　收藏站点的空闲接口',
  ],
  notice: ['站点数据说明', '接口状态会随设备使用情况变化。请到站后核对插座编号和使用状态。'],
  author: ['感谢你的支持', '科小喵的校园资料由同学共同整理。你可以从「资料&信息」右上角预览投稿流程。'],
  about: [
    '科小喵测试版 · 0.08-beta.1',
    '河南科技大学校园助手',
    '离线体验版。课程、消息、文件和充电数据均为示例，重新启动后恢复初始状态。',
  ],
  refresh: ['站点快照 · 18:11', '已显示当前校区的示例快照。可切换校区查看其他站点。'],
  sync: ['上次同步　18:11', '学习通 · 作业与考试　3 项', '教务系统 · 尚未登录', '当前为离线预览。'],
}

export function Details({ kind, item }) {
  const { state, update, toggle, resetDemo } = useDemo()
  const { open, close, go } = useScreen()
  const campus = state.campus
  if (info[kind]) {
    const [headline, ...items] = info[kind]
    return (
      <>
        {kind === 'about' && <span className="cat wave large" />}
        <h3>{headline}</h3>
        {items.map((line) => (
          <p key={line}>{line}</p>
        ))}
        {kind === 'author' && (
          <button className="primary" onClick={() => open('upload')}>
            预览投稿
          </button>
        )}
      </>
    )
  }
  switch (kind) {
    case 'campus':
      return (
        <Options
          items={campuses}
          value={campus}
          change={(campus) => {
            update({ campus })
            close()
          }}
        />
      )
    case 'theme':
      return (
        <Options
          items={['深色', '浅色']}
          value={+state.light}
          change={(i) => {
            update({ light: !!i })
            close()
          }}
        />
      )
    case 'article':
      return <p>{item.content}</p>
    case 'task':
      return <Task task={item} />
    case 'course':
      return <Course task={item} />
    case 'file':
      return (
        <>
          <div className="flex">
            <FileBadge type={item.kind} />
            <span className="grow">
              {item.subject} · {item.size}
              <small>内容节选 · 示例</small>
            </span>
          </div>
          <div className="paper">
            {item.content.map((s, i) => (i % 2 ? <p key={s}>{s}</p> : <h3 key={s}>{s}</h3>))}
          </div>
          <button className="primary" onClick={() => toggle('saved', item.id)}>
            {state.saved.includes(item.id) ? '取消收藏' : '收藏资料'}
          </button>
        </>
      )
    case 'station':
      return (
        <>
          <h3>{item.name}</h3>
          <Station station={item} expanded />
        </>
      )
    case 'power':
      return (
        <>
          <p>{campuses[campus]} · 按空闲数排列</p>
          <div className="panel">
            {[...chargers[campus]]
              .sort((a, b) => b.free - a.free)
              .map((s) => (
                <Row
                  key={s.name}
                  name={s.name}
                  note={s.free + ' / ' + s.total}
                  onClick={() => open('station', s)}
                />
              ))}
          </div>
          <button className="subtle" onClick={() => open('notice')}>
            查看充电桩公告
          </button>
        </>
      )
    case 'all':
      return <AllTools />
    case 'rooms':
    case 'map':
      return <CampusInfo rooms={kind === 'rooms'} campus={campus} />
    case 'schedule':
      return <Schedule campus={campus} />
    case 'teacher':
      return <Faculty />
    case 'parcel':
      return <CollectionCodes />
    case 'meal': {
      const food = ['番茄牛腩饭', '砂锅土豆粉', '香菇鸡肉面', '青椒肉丝盖饭']
      return (
        <>
          <span className="cat wave large" />
          <h3>{food[state.meal]}</h3>
          <p>{campus ? '嘉园餐厅' : '西苑学生餐厅'} · 二楼</p>
          <button className="primary" onClick={() => update({ meal: (state.meal + 1) % food.length })}>
            换一道
          </button>
        </>
      )
    }
    case 'ai':
      return <Assistant />
    case 'report':
      return (
        <>
          <span className="cat reading large" />
          <h3>第 17 周 · 期末将至</h3>
          <p>
            已完成 {state.done.length} / 3 项待办，参与了 9 次课堂活动，收藏了 {state.saved.length}{' '}
            份资料。
          </p>
          <button className="primary" onClick={() => go(1, 2)}>
            查看学习进度
          </button>
        </>
      )
    case 'sprint':
      return (
        <>
          <p>开启后，首页的待办卡会优先展示最近一场考试。</p>
          <button
            className="primary"
            onClick={() => {
              update({ sprint: !state.sprint })
              close()
            }}
          >
            {state.sprint ? '关闭' : '开启'}突击模式
          </button>
        </>
      )
    case 'study':
      return (
        <>
          <p>已连接学习通 · 示例账号</p>
          <div className="panel">
            <Row
              icon={Bell}
              name="作业与考试提醒"
              pressed={state.studyNotice}
              end={<Switch on={state.studyNotice} />}
              onClick={() => update({ studyNotice: !state.studyNotice })}
            />
            <Row icon={CalendarDays} name="学习进度" onClick={() => go(1, 2)} />
          </div>
        </>
      )
    case 'upload':
      return <Upload />
    case 'reminders':
      return (
        <>
          {state.alerts.length ? (
            <div className="panel">
              {state.alerts.map((name) => (
                <Row
                  name={name}
                  key={name}
                  note="取消提醒"
                  end={false}
                  onClick={() => toggle('alerts', name)}
                />
              ))}
            </div>
          ) : (
            <p>还没有设置提醒。可从站点卡片开启空闲提醒。</p>
          )}
          <button className="primary" onClick={() => go(3)}>
            查看充电桩
          </button>
        </>
      )
    case 'reset':
      return (
        <>
          <p>将清除本次预览的收藏、待办标记和设置。</p>
          <button className="primary" onClick={resetDemo}>
            恢复初始状态
          </button>
        </>
      )
  }
}
