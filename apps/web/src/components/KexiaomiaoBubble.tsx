import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties
} from 'react'
import {
  ArrowLeft,
  ArrowUp,
  ChevronDown,
  EyeOff,
  SlidersHorizontal,
  Sparkles,
  Square,
  Trash2,
  X
} from 'lucide-react'
import { CAMPUS_SHORT_LABEL, type MapCampusId } from '../campus-map'
import { haptic } from '../haptics'
import {
  KXM_PROVIDERS,
  KXM_QUICK_QUESTIONS,
  askKxmModel,
  buildLocalKxmContext,
  computeKxmBubblePlacement,
  fetchKxmModels,
  findKxmProvider,
  formatKxmPrompt,
  formatLocalOnlyAnswer,
  type KxmExcerpt,
  type KxmSnapshot
} from '../lib/kxm-assistant'
import '../styles/kxm-bubble.css'

export type KxmBubbleHandle = {
  open: (attachment?: KxmExcerpt | null) => void
  toggle: () => void
  back: () => boolean
  clearAll: () => void
  show: () => void
}

type ProviderState = {
  model: string
  key: string
  ids?: string[]
}

type Turn = {
  question: string
  reply: string
  sources: KxmExcerpt[]
  remote: boolean
  label: string
}

type PanelMode = 'chat' | 'preview' | 'settings'
type BusyKind = null | 'reply' | 'models' | 'test'

const EMPTY_TURNS: Turn[] = []

function KxmPetSprite({ phase }: { phase: 'idle' | 'thinking' | 'talking' }) {
  return (
    <span className={`kxm-pet is-${phase}`} aria-hidden="true">
      <i />
    </span>
  )
}

function KxmPetLauncher({
  open,
  opened,
  phase,
  onMove
}: {
  open: () => void
  opened: boolean
  phase: 'idle' | 'thinking' | 'talking'
  onMove: (pos: { x: number; y: number }) => void
}) {
  const dragRef = useRef<{ x: number; y: number; dx: number; dy: number; moved: boolean } | null>(null)

  return (
    <button
      type="button"
      className="kxm-launch"
      title="科小喵 · 点击对话，拖动换位置"
      aria-expanded={opened}
      aria-controls={opened ? 'kxm-bubble' : undefined}
      aria-label={opened ? '收起科小喵' : '与科小喵对话'}
      onPointerDown={(e) => {
        const rect = e.currentTarget.getBoundingClientRect()
        dragRef.current = {
          x: e.clientX,
          y: e.clientY,
          dx: e.clientX - rect.left,
          dy: e.clientY - rect.top,
          moved: false
        }
        try {
          e.currentTarget.setPointerCapture(e.pointerId)
        } catch {
          /* ignore */
        }
      }}
      onPointerMove={(e) => {
        const drag = dragRef.current
        if (!drag || !e.currentTarget.hasPointerCapture(e.pointerId)) return
        if (!drag.moved && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 6) return
        drag.moved = true
        onMove({ x: e.clientX - drag.dx, y: e.clientY - drag.dy })
      }}
      onPointerCancel={() => {
        dragRef.current = null
      }}
      onClick={(e) => {
        if (!(e.detail && dragRef.current?.moved)) {
          open()
        }
        dragRef.current = null
      }}
    >
      <KxmPetSprite phase={phase} />
      <span className="kxm-name">科小喵</span>
    </button>
  )
}

export const KexiaomiaoBubble = forwardRef<
  KxmBubbleHandle,
  {
    blocked: boolean
    campusId: MapCampusId
    getSnapshot: () => KxmSnapshot
    onAskLogged?: () => void
    onOpenFullAI?: () => void
  }
>(function KexiaomiaoBubble({ blocked, campusId, getSnapshot, onAskLogged, onOpenFullAI }, ref) {
  const campusLabel = `${CAMPUS_SHORT_LABEL[campusId]}校区`
  const [opened, setOpened] = useState(false)
  const [placedPos, setPlacedPos] = useState<{ x: number; y: number } | null>(null)
  const [quickOpen, setQuickOpen] = useState(false)
  const [hidden, setHidden] = useState(false)
  const [returnPreview, setReturnPreview] = useState(false)
  const [lastCampus, setLastCampus] = useState(campusId)
  const [panel, setPanel] = useState<PanelMode>('chat')
  const [baseUrl, setBaseUrl] = useState<string>(KXM_PROVIDERS[0].bases[0])
  const [configs, setConfigs] = useState<Record<string, ProviderState>>({})
  const [turnsByKey, setTurnsByKey] = useState<Record<string, Turn[]>>({})
  const [draft, setDraft] = useState('')
  const [attachment, setAttachment] = useState<KxmExcerpt | null>(null)
  const [previewSources, setPreviewSources] = useState<KxmExcerpt[]>([])
  const [includeHistory, setIncludeHistory] = useState(false)
  const [busy, setBusy] = useState<BusyKind>(null)
  const [hint, setHint] = useState('')
  const [talking, setTalking] = useState(false)

  const dockRef = useRef<HTMLDivElement | null>(null)
  const windowRef = useRef<HTMLElement | null>(null)
  const convRef = useRef<HTMLDivElement | null>(null)
  const inputRef = useRef<HTMLTextAreaElement | null>(null)
  const abortRef = useRef<AbortController | null>(null)
  const talkTimerRef = useRef<number | undefined>(undefined)

  const provider = findKxmProvider(baseUrl)
  const activeConfig: ProviderState = configs[baseUrl] ?? { model: provider.models[0], key: '' }
  const modelOptions = Array.from(new Set([...(activeConfig.ids ?? []), ...provider.models]))
  const threadKey = JSON.stringify([campusId, baseUrl, activeConfig.model.trim()])
  const turns = turnsByKey[threadKey] ?? EMPTY_TURNS
  const petPhase: 'idle' | 'thinking' | 'talking' = busy ? 'thinking' : talking ? 'talking' : 'idle'

  const recentRemoteTurns = turns.filter((t) => t.remote).slice(-3)
  const recentRemoteMessages = recentRemoteTurns.flatMap((t) => [
    { role: 'user' as const, content: t.question },
    { role: 'assistant' as const, content: t.reply }
  ])

  useEffect(() => {
    return () => {
      abortRef.current?.abort()
      abortRef.current = null
      window.clearTimeout(talkTimerRef.current)
    }
  }, [campusId])

  // 校区切换时自动重置气泡草稿和上下文，防止跨校区信息串台
  if (lastCampus !== campusId) {
    setLastCampus(campusId)
    setPanel('chat')
    setHint('')
    setDraft('')
    setPreviewSources([])
    setAttachment(null)
    setIncludeHistory(false)
    setBusy(null)
    setTalking(false)
  }

  useLayoutEffect(() => {
    if (!convRef.current || !opened) return
    const last = convRef.current.lastElementChild as HTMLElement | null
    if (last && last.clientHeight > convRef.current.clientHeight) {
      convRef.current.scrollTop += last.getBoundingClientRect().top - convRef.current.getBoundingClientRect().top
    } else {
      convRef.current.scrollTop = convRef.current.scrollHeight
    }
  }, [turns, busy, panel, opened, threadKey, quickOpen, attachment])

  const isBareComposer = panel === 'chat' && !turns.length && !attachment && !hint && !quickOpen
  const preferredWidth =
    busy === 'reply' || isBareComposer ? 204 : panel === 'settings' ? 284 : panel === 'preview' ? 268 : 250

  useLayoutEffect(() => {
    const dock = dockRef.current
    const win = windowRef.current
    if (!dock || !win || blocked || hidden || !opened) return

    const vv = window.visualViewport
    const syncPosition = () => {
      const topOffset = vv?.offsetTop ?? 0
      const leftOffset = vv?.offsetLeft ?? 0
      const viewH = vv?.height ?? window.innerHeight
      const viewW = vv?.width ?? window.innerWidth

      dock.style.setProperty('--kx-top', `${topOffset}px`)
      dock.style.setProperty('--kx-bottom', `${topOffset + viewH}px`)

      const navRect = document.querySelector('.mobile-nav:not(.in-sub)')?.getBoundingClientRect()
      const floorLimit = navRect?.height && navRect.top - topOffset > 220 ? Math.min(topOffset + viewH, navRect.top) : topOffset + viewH
      const style = getComputedStyle(dock)
      const bounds = {
        left: leftOffset + 8,
        right: leftOffset + viewW - 8,
        top: topOffset + (parseFloat(style.scrollMarginTop) || 0) + 6,
        bottom: Math.min(floorLimit, topOffset + viewH - (parseFloat(style.scrollMarginBottom) || 0)) - 8
      }

      dock.style.removeProperty('left')
      let petRect = dock.getBoundingClientRect()
      if (bounds.bottom - bounds.top < 390 && Math.max(petRect.left - bounds.left, bounds.right - petRect.right) < 198) {
        const snapLeft = petRect.left + petRect.width / 2 < leftOffset + viewW / 2
        dock.style.left = `${snapLeft ? bounds.left : bounds.right - petRect.width}px`
        petRect = dock.getBoundingClientRect()
      }

      const pass1 = computeKxmBubblePlacement(petRect, bounds, preferredWidth, win.offsetHeight)
      win.style.width = `${pass1.width}px`
      win.style.setProperty('--kx-room', `${pass1.maxHeight}px`)

      const pass2 = computeKxmBubblePlacement(petRect, bounds, preferredWidth, win.offsetHeight)
      win.style.left = `${pass2.left - petRect.left}px`
      win.style.top = `${pass2.top - petRect.top}px`
      win.style.setProperty('--kx-arrow', `${pass2.arrow}px`)
      win.dataset.side = pass2.side
    }

    syncPosition()
    const ro = new ResizeObserver(syncPosition)
    ro.observe(win)
    window.addEventListener('resize', syncPosition)
    vv?.addEventListener('resize', syncPosition)
    vv?.addEventListener('scroll', syncPosition)
    return () => {
      ro.disconnect()
      window.removeEventListener('resize', syncPosition)
      vv?.removeEventListener('resize', syncPosition)
      vv?.removeEventListener('scroll', syncPosition)
      dock.style.removeProperty('--kx-top')
      dock.style.removeProperty('--kx-bottom')
      dock.style.removeProperty('left')
    }
  }, [opened, blocked, hidden, placedPos, preferredWidth])

  useLayoutEffect(() => {
    if (opened && !blocked && panel === 'chat') {
      inputRef.current?.focus({ preventScroll: true })
    }
  }, [opened, blocked, panel])

  // 点空白处自动收起，不加全屏遮罩，保留草稿
  useEffect(() => {
    if (!opened || blocked) return
    const onOutside = (e: Event) => {
      if (e.target instanceof Element && e.target.closest('.mobile-ai-fab')) return
      if (e.target instanceof Node && !dockRef.current?.contains(e.target)) {
        setOpened(false)
      }
    }
    document.addEventListener('pointerdown', onOutside, true)
    document.addEventListener('focusin', onOutside)
    return () => {
      document.removeEventListener('pointerdown', onOutside, true)
      document.removeEventListener('focusin', onOutside)
    }
  }, [opened, blocked])

  const stopRequest = () => {
    abortRef.current?.abort()
    abortRef.current = null
    setBusy(null)
    setHint('已停止等待，已发出的请求可能仍计费。')
  }

  const openBubble = (nextAttachment?: KxmExcerpt | null) => {
    haptic('light')
    setOpened(true)
    setQuickOpen(false)
    setHidden(false)
    if (nextAttachment && busy) stopRequest()
    if (!busy || nextAttachment) {
      setPanel('chat')
      setHint('')
      if (nextAttachment) {
        setAttachment(nextAttachment)
        setDraft(
          nextAttachment.title.includes('校园通知')
            ? '请总结这条通知，列出我需要做的事和重要时间。'
            : nextAttachment.title.includes('目录摘要')
              ? '根据目录摘要，这份资料适合复习什么？'
              : '请概括这份资料的重点，并解释容易混淆的概念。'
        )
      }
    }
  }

  const handleBack = (): boolean => {
    if (!opened || blocked) return false
    if (busy) {
      setOpened(false)
      return true
    }
    if (quickOpen) {
      setQuickOpen(false)
      return true
    }
    if (panel === 'chat') {
      setOpened(false)
      return true
    }
    setPanel(panel === 'settings' && returnPreview ? 'preview' : 'chat')
    setHint('')
    return true
  }

  const clearAllSessions = () => {
    if (abortRef.current) stopRequest()
    setTalking(false)
    setConfigs({})
    setTurnsByKey({})
    setPreviewSources([])
    setAttachment(null)
    setDraft('')
    setIncludeHistory(false)
    setPanel('chat')
    setHint('已清除本次所有对话和密钥。')
  }

  useImperativeHandle(ref, () => ({
    open: openBubble,
    toggle: () => {
      if (opened) {
        haptic('light')
        setOpened(false)
      } else {
        openBubble()
      }
    },
    back: handleBack,
    clearAll: clearAllSessions,
    show: () => {
      setHidden(false)
      setOpened(true)
    }
  }))

  const openSettings = () => {
    setQuickOpen(false)
    setReturnPreview(panel === 'preview')
    setIncludeHistory(false)
    setPanel('settings')
    setHint('')
  }

  const patchConfig = (patch: Partial<ProviderState>) => {
    setHint('')
    if (patch.key !== undefined && activeConfig.key && patch.key !== activeConfig.key) {
      setTurnsByKey((prev) =>
        Object.fromEntries(Object.entries(prev).filter(([k]) => JSON.parse(k)[1] !== baseUrl))
      )
    }
    setConfigs((prev) => ({
      ...prev,
      [baseUrl]: { ...activeConfig, ...patch }
    }))
  }

  const switchBase = (nextBase: string) => {
    setHint('')
    setBaseUrl(nextBase)
    setIncludeHistory(false)
  }

  const openPreview = () => {
    if (!draft.trim() || busy) return
    const sources = attachment ? [attachment] : buildLocalKxmContext(draft, getSnapshot())
    setQuickOpen(false)
    setPreviewSources(sources)
    setPanel('preview')
    setHint('')
    setIncludeHistory(false)
  }

  const appendTurn = (reply: string, remote: boolean) => {
    const turn: Turn = {
      question: draft.trim(),
      reply,
      sources: previewSources,
      remote,
      label: remote ? activeConfig.model.trim() : '仅本机查询'
    }
    setTurnsByKey((prev) => ({
      ...prev,
      [threadKey]: [...(prev[threadKey] ?? []), turn].slice(-24)
    }))
    setPanel('chat')
    setDraft('')
    setPreviewSources([])
    setAttachment(null)
    setIncludeHistory(false)
    setHint('')
    setTalking(true)
    onAskLogged?.()
    window.clearTimeout(talkTimerRef.current)
    talkTimerRef.current = window.setTimeout(() => setTalking(false), Math.min(5600, 1600 + reply.length * 22))
  }

  const runRemote = async (kind: Exclude<BusyKind, null>) => {
    if (abortRef.current) return
    const ctrl = new AbortController()
    abortRef.current = ctrl
    setBusy(kind)
    setHint('')
    const modelCfg = { base: baseUrl, key: activeConfig.key, model: activeConfig.model }
    try {
      if (kind === 'models') {
        const ids = await fetchKxmModels(modelCfg, ctrl.signal)
        if (ctrl.signal.aborted) return
        patchConfig({ ids })
        setHint(`已获取 ${ids.length} 个模型，请选择支持对话的型号。`)
      } else {
        const msgs =
          kind === 'test'
            ? [{ role: 'user' as const, content: '请仅回答 OK' }]
            : [...(includeHistory ? recentRemoteMessages : []), { role: 'user' as const, content: formatKxmPrompt(draft.trim(), previewSources) }]
        const reply = await askKxmModel(modelCfg, msgs, ctrl.signal)
        if (ctrl.signal.aborted) return
        if (kind === 'test') {
          setHint('连接成功，当前模型已返回回答。')
        } else {
          appendTurn(reply, true)
        }
      }
    } catch (err) {
      if (!ctrl.signal.aborted) {
        setHint(err instanceof Error ? err.message : '请求失败，请重试。')
      }
    } finally {
      if (abortRef.current === ctrl) {
        abortRef.current = null
        setBusy(null)
      }
    }
  }

  if (blocked || hidden) return null

  const dockStyle: CSSProperties | undefined = placedPos
    ? ({ '--kx-x': `${placedPos.x}px`, '--kx-y': `${placedPos.y}px` } as CSSProperties)
    : undefined

  return (
    <div
      ref={dockRef}
      className={`kxm-dock${placedPos ? ' is-placed' : ''}${opened ? ' is-opened' : ''}`}
      style={dockStyle}
      onKeyDown={(e) => {
        if (e.key === 'Escape' && opened) {
          e.preventDefault()
          e.stopPropagation()
          handleBack()
        }
      }}
    >
      <KxmPetLauncher
        phase={petPhase}
        opened={opened}
        onMove={setPlacedPos}
        open={() => (opened ? setOpened(false) : openBubble())}
      />

      {opened ? (
        <section
          id="kxm-bubble"
          ref={windowRef}
          role="dialog"
          aria-label="科小喵对话"
          className={`kxm-window is-${busy === 'reply' ? 'waiting' : panel}`}
        >
          {busy === 'reply' ? (
            <div className="kxm-wait">
              <span role="status">正在思考…</span>
              <button type="button" aria-label="停止等待" onClick={stopRequest}>
                <Square />
              </button>
            </div>
          ) : (
            <>
              {panel !== 'chat' ? (
                <header>
                  <button type="button" aria-label="返回对话" onClick={handleBack}>
                    <ArrowLeft />
                  </button>
                  <b>{panel === 'preview' ? '确认发送' : '模型设置'}</b>
                  <small>{busy ? '连接中…' : campusLabel}</small>
                </header>
              ) : null}

              {panel === 'settings' ? (
                <div className="kxm-body kxm-form">
                  <label>
                    服务商
                    <select
                      value={provider.name}
                      disabled={Boolean(busy)}
                      onChange={(e) => {
                        const found = KXM_PROVIDERS.find((p) => p.name === e.target.value)
                        if (found) switchBase(found.bases[0])
                      }}
                    >
                      {KXM_PROVIDERS.map((p) => (
                        <option key={p.name} value={p.name}>
                          {p.name}
                        </option>
                      ))}
                    </select>
                  </label>
                  {provider.bases.length > 1 ? (
                    <label>
                      接口地址
                      <select
                        value={baseUrl}
                        disabled={Boolean(busy)}
                        onChange={(e) => switchBase(e.target.value)}
                      >
                        {provider.bases.map((b) => (
                          <option key={b} value={b}>
                            {new URL(b).host}
                          </option>
                        ))}
                      </select>
                    </label>
                  ) : null}
                  <label>
                    API Key
                    <input
                      type="password"
                      autoComplete="off"
                      placeholder="填写对应平台的密钥"
                      value={activeConfig.key}
                      disabled={Boolean(busy)}
                      onChange={(e) => patchConfig({ key: e.target.value })}
                    />
                  </label>
                  <div className="kxm-actions">
                    <label>
                      模型型号
                      <select
                        value={modelOptions.includes(activeConfig.model) ? activeConfig.model : ''}
                        disabled={Boolean(busy)}
                        onChange={(e) => e.target.value && patchConfig({ model: e.target.value })}
                      >
                        {!modelOptions.includes(activeConfig.model) ? (
                          <option value="">自定义型号</option>
                        ) : null}
                        {modelOptions.map((m) => (
                          <option key={m} value={m}>
                            {m}
                          </option>
                        ))}
                      </select>
                    </label>
                    <button
                      type="button"
                      disabled={Boolean(busy) || !activeConfig.key.trim()}
                      onClick={() => void runRemote('models')}
                    >
                      获取列表
                    </button>
                  </div>
                  <label>
                    模型 ID（可手动修改）
                    <input
                      autoComplete="off"
                      spellCheck={false}
                      autoCapitalize="none"
                      value={activeConfig.model}
                      disabled={Boolean(busy)}
                      onChange={(e) => patchConfig({ model: e.target.value })}
                    />
                  </label>
                  <small>
                    密钥仅存本次会话内存，各接口独立。测试连接会向所选模型发一条简短消息，可能计费。
                  </small>
                  {onOpenFullAI ? (
                    <button
                      type="button"
                      className="kxm-text"
                      onClick={() => {
                        setOpened(false)
                        onOpenFullAI()
                      }}
                    >
                      打开完整本机加密 AI 页 ›
                    </button>
                  ) : null}
                  <button type="button" className="kxm-text" onClick={clearAllSessions}>
                    <Trash2 /> 清除全部对话与密钥
                  </button>
                  <button
                    type="button"
                    className="kxm-text"
                    onClick={() => {
                      setHidden(true)
                      setOpened(false)
                    }}
                  >
                    <EyeOff /> 隐藏悬浮形象，可从首页/AI 页找回
                  </button>
                </div>
              ) : panel === 'preview' ? (
                <div className="kxm-body kxm-preview">
                  <button
                    type="button"
                    className="kxm-model"
                    disabled={Boolean(busy)}
                    onClick={openSettings}
                  >
                    <span>
                      {provider.name} · {activeConfig.model}
                    </span>
                    <ChevronDown />
                  </button>
                  <p className="kxm-question">{draft}</p>
                  <small>
                    {previewSources.length ? '本次引用 · 可逐条移除' : '未附加应用数据'} · {new URL(baseUrl).host}
                  </small>
                  {previewSources.map((src, idx) => (
                    <article key={`${src.title}-${idx}`}>
                      <div>
                        <b>
                          [{idx + 1}] {src.title}
                        </b>
                        <button
                          type="button"
                          aria-label={`移除${src.title}`}
                          disabled={Boolean(busy)}
                          onClick={() => setPreviewSources((prev) => prev.filter((_, i) => i !== idx))}
                        >
                          <X />
                        </button>
                      </div>
                      <p>{src.text}</p>
                    </article>
                  ))}
                  {recentRemoteTurns.length > 0 ? (
                    <details>
                      <summary>可选 · 近 {recentRemoteTurns.length} 轮模型对话</summary>
                      {recentRemoteMessages.map((m, idx) => (
                        <p key={idx}>
                          {m.role === 'user' ? '我' : '科小喵'} · {m.content}
                        </p>
                      ))}
                      <label className="kxm-history-check">
                        <input
                          type="checkbox"
                          checked={includeHistory}
                          disabled={Boolean(busy)}
                          onChange={(e) => setIncludeHistory(e.target.checked)}
                        />
                        包含以上对话
                      </label>
                    </details>
                  ) : null}
                  <small>请先核对以上内容，切勿发送密码或个人敏感信息；联网模型可能计费。</small>
                </div>
              ) : turns.length > 0 && !attachment && !quickOpen ? (
                <div className="kxm-body kxm-conversation" ref={convRef} role="log" aria-live="polite">
                  {turns.map((turn, idx) => (
                    <div className="kxm-turn" key={idx}>
                      <p>{turn.reply}</p>
                      <details>
                        <summary>
                          {turn.label}
                          {turn.sources.length ? ` · 引用 ${turn.sources.length}` : ''}
                        </summary>
                        <p>提问 · {turn.question}</p>
                        {turn.sources.map((src, sIdx) => (
                          <p key={sIdx}>
                            [{sIdx + 1}] {src.title}
                            {'\n'}
                            {src.text}
                          </p>
                        ))}
                      </details>
                    </div>
                  ))}
                </div>
              ) : null}

              {hint ? (
                <p className="kxm-hint" role="status">
                  {hint}
                </p>
              ) : null}

              {busy ? (
                <button type="button" className="kxm-stop" onClick={stopRequest}>
                  <Square /> 停止等待
                </button>
              ) : panel === 'settings' ? (
                <div className="kxm-actions">
                  <button
                    type="button"
                    disabled={!activeConfig.key.trim() || !activeConfig.model.trim()}
                    onClick={() => void runRemote('test')}
                  >
                    测试连接
                  </button>
                  <button
                    type="button"
                    className="kxm-primary"
                    disabled={!activeConfig.model.trim()}
                    onClick={handleBack}
                  >
                    使用此模型
                  </button>
                </div>
              ) : panel === 'preview' ? (
                <div className="kxm-actions">
                  {previewSources.length > 0 ? (
                    <button
                      type="button"
                      onClick={() => appendTurn(formatLocalOnlyAnswer(previewSources, campusId), false)}
                    >
                      仅本机查询
                    </button>
                  ) : null}
                  <button
                    type="button"
                    className="kxm-primary"
                    onClick={() => {
                      if (!activeConfig.key.trim() || !activeConfig.model.trim()) {
                        openSettings()
                        setHint('填写密钥并选择型号后，可返回确认发送。')
                      } else {
                        void runRemote('reply')
                      }
                    }}
                  >
                    {!activeConfig.key.trim() || !activeConfig.model.trim() ? '配置模型' : '确认发送'}
                  </button>
                </div>
              ) : (
                <>
                  {attachment ? (
                    <button type="button" className="kxm-attachment" onClick={() => setAttachment(null)}>
                      <span>{attachment.title}</span>
                      <X />
                    </button>
                  ) : null}
                  {quickOpen ? (
                    <div className="kxm-intro">
                      {KXM_QUICK_QUESTIONS.map((q) => (
                        <button
                          key={q}
                          type="button"
                          onClick={() => {
                            setDraft(q)
                            setQuickOpen(false)
                            inputRef.current?.focus()
                          }}
                        >
                          {q}
                        </button>
                      ))}
                    </div>
                  ) : null}
                  <form
                    className="kxm-compose"
                    onSubmit={(e) => {
                      e.preventDefault()
                      openPreview()
                    }}
                  >
                    <button
                      type="button"
                      aria-label="模型设置"
                      title={`${provider.name} · ${activeConfig.model}`}
                      onClick={openSettings}
                    >
                      <SlidersHorizontal />
                    </button>
                    <textarea
                      ref={inputRef}
                      rows={1}
                      placeholder={turns.length ? '继续问…' : '问科小喵…'}
                      aria-label="输入问题"
                      maxLength={3000}
                      value={draft}
                      enterKeyHint="send"
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
                          e.preventDefault()
                          openPreview()
                        }
                      }}
                      onChange={(e) => {
                        setDraft(e.target.value)
                        setQuickOpen(false)
                      }}
                    />
                    {draft.trim() ? (
                      <button type="submit" className="kxm-primary" aria-label="预览并发送">
                        <ArrowUp />
                      </button>
                    ) : (
                      <button
                        type="button"
                        aria-label="常用问题"
                        aria-expanded={quickOpen}
                        onClick={() => setQuickOpen((v) => !v)}
                      >
                        <Sparkles />
                      </button>
                    )}
                  </form>
                </>
              )}
            </>
          )}
        </section>
      ) : null}
    </div>
  )
})
