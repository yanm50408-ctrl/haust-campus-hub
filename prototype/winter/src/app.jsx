import { useState, useEffect, useLayoutEffect, useRef } from 'react'
import { createRoot } from 'react-dom/client'
import { Dialog } from '@base-ui/react/dialog'
import {
  ChevronLeft,
  ChevronRight,
  Columns3,
  Smartphone,
  Sun,
  Moon,
  Wifi,
  X,
  Signal,
} from 'lucide-react'
import { Demo, Screen, IconButton, pages } from './components'
import { Home, Study, Materials, Charging, Profile } from './pages'
import { Details, titles } from './details'

const screens = [Home, Study, Materials, Charging, Profile]
const initial = {
  campus: 0,
  done: [],
  saved: [2],
  favorites: ['西苑 3 号楼'],
  alerts: [],
  alarm: true,
  light: false,
  read: false,
  sprint: false,
  parcels: ['5-12-0831'],
  meal: 0,
  studyNotice: true,
}

function Phone({ start, useFrame }) {
  const [route, setRoute] = useState({ id: start, view: 0 })
  const [panel, setPanel] = useState(null)
  const [show, setShow] = useState(false)
  const inside = useRef(null)
  const main = useRef(null)
  const focusFrom = useRef(null)
  const selected = route.id
  const Page = screens[selected]
  function open(key, item) {
    if (!show) focusFrom.current = document.activeElement
    setPanel({ key, item })
    setShow(true)
  }
  function close() {
    setShow(false)
  }
  function go(id, view = 0, query = '') {
    close()
    setRoute({ id, view, query })
  }
  useLayoutEffect(() => {
    main.current.scrollTop = 0
  }, [route])
  useEffect(() => {
    if (useFrame) return
    function onBack(event) {
      if (show) setShow(false)
      else if (selected !== 0) setRoute({ id: 0, view: 0 })
      else return
      event.preventDefault()
    }
    window.addEventListener('campus-back', onBack)
    return () => window.removeEventListener('campus-back', onBack)
  }, [show, selected, useFrame])
  return (
    <Screen.Provider value={{ open, go, close }}>
      <div className={'phone page-' + selected} ref={inside} aria-label={pages[selected][0]}>
        {useFrame && (
          <div className="status">
            <b>18:11</b>
            <span>
              <Signal size={16} strokeWidth={3} />
              <Wifi size={15} strokeWidth={2.6} />
              <i />
            </span>
          </div>
        )}
        <main ref={main} key={selected} aria-label={pages[selected][0]}>
          <Page key={route.view + '-' + (route.query ?? '')} view={route.view} query={route.query} />
        </main>
        <nav aria-label="底部导航">
          {pages.map(([name, Icon], i) => (
            <button key={name} onClick={() => go(i)} aria-current={i === selected ? 'page' : undefined}>
              <Icon size={23} strokeWidth={i === selected ? 2.25 : 1.85} />
              {name}
            </button>
          ))}
        </nav>
        <Dialog.Root open={show} onOpenChange={setShow}>
          <Dialog.Portal container={inside}>
            <Dialog.Backdrop className="shade" />
            <Dialog.Popup className="sheet" finalFocus={focusFrom}>
              <div className="sheet-header">
                <Dialog.Title>{panel?.item?.title ?? titles[panel?.key]}</Dialog.Title>
                <Dialog.Close className="icon-button" aria-label="关闭">
                  <X size={19} />
                </Dialog.Close>
              </div>
              {panel && (
                <div className="sheet-body" key={panel.key}>
                  <Details kind={panel.key} item={panel.item} />
                </div>
              )}
            </Dialog.Popup>
          </Dialog.Portal>
        </Dialog.Root>
      </div>
    </Screen.Provider>
  )
}

function App() {
  const options = new URLSearchParams(location.search)
  const [state, setState] = useState({ ...initial, light: options.has('light') })
  const [size, resize] = useState([innerWidth, innerHeight])
  const [single, setSingle] = useState(false)
  const [start, setStart] = useState(Math.max(0, Math.min(Number(options.get('page')) || 0, 4)))
  const [resetKey, reset] = useState(0)
  const [width, height] = size
  const overview = options.has('overview')
  const mobile = !overview && (options.has('mobile') || width < 650 || height < 530)
  const count = overview ? 5 : single || mobile || width < 740 ? 1 : width < 1050 ? 2 : 3
  const first = Math.min(start, 5 - count)
  const gap = overview ? 26 : Math.min(width * 0.026, 48)
  const scale = Math.min(
    (width - gap * (count + 1)) / (count * 393),
    (height - (overview ? 62 : 120)) / 852,
    overview ? 2 : 1.12,
  )

  function update(patch) {
    setState((prev) => ({ ...prev, ...patch }))
  }
  function toggle(key, item) {
    setState((prev) => {
      const list = prev[key]
      return { ...prev, [key]: list.includes(item) ? list.filter((x) => x !== item) : [...list, item] }
    })
  }
  function resetDemo() {
    setState(initial)
    reset((x) => x + 1)
    setStart(0)
  }
  useEffect(() => {
    const handle = () => resize([innerWidth, innerHeight])
    window.addEventListener('resize', handle)
    return () => window.removeEventListener('resize', handle)
  }, [])
  useEffect(() => {
    document.querySelector('meta[name="theme-color"]').content = state.light ? '#eef2fb' : '#0c1326'
  }, [state.light])

  return (
    <Demo.Provider value={{ state, update, toggle, resetDemo }}>
      <div
        className={(mobile ? 'mobile' : 'desktop') + (overview ? ' overview' : '')}
        data-theme={state.light ? 'light' : 'dark'}
      >
        {!mobile && !overview && (
          <header className="studio">
            <div className="brand">
              <span className="app-icon" />
              科小喵<span>测试版 · 示例数据</span>
            </div>
            <div className="controls">
              <IconButton
                name={state.light ? '深色模式' : '浅色模式'}
                icon={state.light ? Moon : Sun}
                onClick={() => update({ light: !state.light })}
              />
              {width >= 740 && (
                <IconButton
                  name={single ? '多屏预览' : '单屏预览'}
                  icon={single ? Columns3 : Smartphone}
                  onClick={() => setSingle(!single)}
                />
              )}
              <span className="separator" />
              <IconButton
                name="上一屏"
                icon={ChevronLeft}
                disabled={!first}
                onClick={() => setStart(first - 1)}
              />
              <span className="index">
                {first + 1}
                {count > 1 ? ' – ' + (first + count) : ''} / 5
              </span>
              <IconButton
                name="下一屏"
                icon={ChevronRight}
                disabled={first + count >= 5}
                onClick={() => setStart(first + 1)}
              />
            </div>
          </header>
        )}
        <div className="gallery" style={{ gap, '--scale': scale }}>
          {Array.from({ length: count }, (_, i) => (
            <div className="slot" key={first + i + '-' + resetKey}>
              <Phone start={first + i} useFrame={!mobile} />
            </div>
          ))}
        </div>
      </div>
    </Demo.Provider>
  )
}
createRoot(document.getElementById('root')).render(<App />)
