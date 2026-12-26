import { useEffect, useMemo, useState } from 'react'
import { createPortal } from 'react-dom'
import {
  BellRing,
  Check,
  ClipboardPaste,
  Compass,
  Copy,
  Package,
  ShieldCheck,
  Sparkles,
  Trash2,
  X
} from 'lucide-react'
import { useAndroidBack } from '../hooks'
import type { ParcelImportControls } from '../android/lib/parcel-import'
import { haptic } from '../haptics'
import { Icon } from '../icons'
import { trackAppEvent } from '../lib/dau'
import { CAMPUS_SHORT_LABEL, type MapCampusId } from '../campus-map'
import {
  PARCEL_BRANDS,
  SAMPLE_PARCEL_SMS,
  parseParcelText,
  type AfterClassParcelPlan,
  type ParcelItem,
  type ParcelPrefs,
  type ParcelStationGroup
} from '../lib/parcels'

type FastCodeEntry = {
  id: string
  title: string
  sub: string
  badge: string
  accent: string
  urls: string[]
}

const IDENTITY_CODES: FastCodeEntry[] = [
  {
    id: 'tb-id',
    title: '淘宝 / 菜鸟身份码',
    sub: '驿站扫码免开屏直达',
    badge: '淘',
    accent: '#ff5000',
    urls: [
      'taobao://m.taobao.com/tbopen/index.html?h5Url=https%3A%2F%2Fpages-fast.m.taobao.com%2Fwow%2Fz%2Funiapp%2F1011717%2Flast-mile-fe%2Fend-collect-platform%2Fidentity-code%3Fx-ssr%3Dtrue',
      'tbopen://m.taobao.com/tbopen/index.html?h5Url=https%3A%2F%2Fpages-fast.m.taobao.com%2Fwow%2Fz%2Funiapp%2F1011717%2Flast-mile-fe%2Fend-collect-platform%2Fidentity-code%3Fx-ssr%3Dtrue',
      'https://pages-fast.m.taobao.com/wow/z/uniapp/1011717/last-mile-fe/end-collect-platform/identity-code?x-ssr=true'
    ]
  },
  {
    id: 'pdd-id',
    title: '拼多多身份码',
    sub: '多多驿站一键亮码',
    badge: '拼',
    accent: '#e02e24',
    urls: [
      'pinduoduo://com.xunmeng.pinduoduo/mdkd/package?tab=ID_CODE&entry_source=11&refer_page_name=login&refer_page_sn=10169',
      'pinduoduo://com.xunmeng.pinduoduo/mdkd/package?tab=ID_CODE&entry_source=11',
      'pinduoduo://com.xunmeng.pinduoduo/mdkd/package',
      'https://m.pinduoduo.net/mdkd/package?entry_source=18&extra_params=from_wx_jump%3D1&p_channel=0'
    ]
  }
]

const ORDER_ENTRIES: FastCodeEntry[] = [
  {
    id: 'tb-orders',
    title: '淘宝待收货',
    sub: '物流与取件码',
    badge: '淘',
    accent: '#ff5000',
    urls: [
      'taobao://m.taobao.com/tbopen/index.html?action=ali.open.nav&h5Url=https%3A%2F%2Fh5.m.taobao.com%2Fawp%2Fmtb%2Folist.htm%3FtabCode%3DwaitConfirm',
      'tbopen://m.taobao.com/tbopen/index.html?action=ali.open.nav&h5Url=https%3A%2F%2Fh5.m.taobao.com%2Fawp%2Fmtb%2Folist.htm%3FtabCode%3DwaitConfirm',
      'https://h5.m.taobao.com/awp/mtb/olist.htm?tabCode=waitConfirm'
    ]
  },
  {
    id: 'pdd-orders',
    title: '拼多多待收货',
    sub: '订单与包裹',
    badge: '拼',
    accent: '#e02e24',
    urls: [
      'pinduoduo://com.xunmeng.pinduoduo/orders.html?status=wait_receive',
      'pinduoduo://com.xunmeng.pinduoduo/orders.html',
      'https://mobile.yangkeduo.com/orders.html'
    ]
  },
  {
    id: 'jd-orders',
    title: '京东订单',
    sub: '快递与签收',
    badge: '京',
    accent: '#e1251b',
    urls: [
      'openjd://virtual?params=%7B%22category%22%3A%22jump%22%2C%22des%22%3A%22orderlist%22%7D',
      'openapp.jdmobile://',
      'https://order.jd.com/center/list.action'
    ]
  },
  {
    id: 'dy-orders',
    title: '抖音订单',
    sub: '主版 / 极速版',
    badge: '抖',
    accent: '#111827',
    urls: [
      'snssdk1128://ecom_order_list',
      'snssdk2329://ecom_order_list'
    ]
  },
  {
    id: 'ks-orders',
    title: '快手订单',
    sub: '主版 / 极速版',
    badge: '快',
    accent: '#ff4906',
    urls: [
      'kwai://webview?url=https%3A%2F%2Fapp.kwaixiaodian.com%2Fpage%2Fkwaishop-trade-order-list-app%3FlayoutType%3D4%26hyId%3DkwaishopOrder',
      'ksnebula://webview?url=https%3A%2F%2Fapp.kwaixiaodian.com%2Fpage%2Fkwaishop-trade-order-list-app%3FlayoutType%3D4%26hyId%3DkwaishopOrder',
      'https://app.kwaixiaodian.com/page/kwaishop-trade-order-list-app?layoutType=4&hyId=kwaishopOrder'
    ]
  },
  {
    id: 'dw-orders',
    title: '得物订单',
    sub: '买家待收货',
    badge: '得',
    accent: '#00c2c7',
    urls: [
      'dewuapp://m.dewu.com/router/order/buyer/orderList?tabId=0',
      'https://m.dewu.com/'
    ]
  }
]

function ParcelImportCard({ controls }: { controls: NonNullable<ParcelImportControls> }) {
  const { enabled, granted, connected, configure, busy, error, refresh } = controls
  const state = !enabled ? '未开启' : !granted ? '待授权' : connected ? '已开启' : '等待系统连接'
  const stateTone = !enabled ? 'is-off' : granted && connected ? 'is-live' : 'is-warn'
  return (
    <section className={`fc-import-box fc-auto-import ${stateTone}`} aria-label="自动识别取件码">
      <div className="fc-dismissal-copy">
        <div className="fc-auto-head">
          <b aria-live="polite"><Package aria-hidden="true" /><span>菜鸟 · 淘宝自动取件码</span></b>
          <span className={`fc-auto-pill ${stateTone}`}>{state}</span>
        </div>
        <small>
          {enabled && granted
            ? '新通知里有取件码就自动加入下方列表。只提示「点击查看」或隐藏号码时，请手动粘贴。'
            : '安卓「通知使用权」可访问设备通知。只在本机识别菜鸟、淘宝新通知里的取件码，不读取短信，不保存或上传通知原文。'}
        </small>
        {enabled && !granted ? <small>请在系统设置中允许「河科汇 · 取件码自动识别」。</small> : null}
        {enabled && granted && !connected ? <small>若一直未连接，请检查系统通知使用权和后台运行设置。</small> : null}
        {!enabled && granted ? <small>已停止识别。可在系统设置中撤销通知使用权。</small> : null}
        {error ? <small className="fc-auto-error" role="alert">{error}</small> : null}
      </div>
      <div className="fc-import-actions">
        <button type="button" className="fc-clip-btn" disabled={busy} onClick={() => void configure(!enabled)}>
          {enabled ? '关闭识别' : granted ? '开启自动识别' : '开启并去授权'}
        </button>
        {enabled || granted ? (
          <button type="button" className="fc-sample-btn" disabled={busy} onClick={() => void configure()}>
            {granted ? '系统权限' : '去授权'}
          </button>
        ) : null}
        {error ? <button type="button" className="fc-sample-btn" disabled={busy} onClick={() => void refresh()}>重试</button> : null}
      </div>
    </section>
  )
}

type ModalTab = 'parcels' | 'codes'

export function FastCodeModal({
  open,
  onClose,
  onOpenExternal,
  onToast,
  campusId,
  otherCampusPendingCount = 0,
  onSwitchOtherCampus,
  parcels,
  parcelPlan,
  parcelPrefs,
  parcelImport,
  pinnedStationKey,
  onAddParcels,
  onTogglePicked,
  onDeleteParcel,
  onClearPicked,
  onChangePrefs,
  onPinGroup,
  onDismissPinned,
  onLocateStation,
  onCopyCode
}: {
  open: boolean
  onClose: () => void
  onOpenExternal?: (url: string) => void | Promise<boolean>
  onToast?: (msg: string) => void
  campusId: MapCampusId
  otherCampusPendingCount?: number
  onSwitchOtherCampus?: () => void
  parcels: ParcelItem[]
  parcelPlan: AfterClassParcelPlan
  parcelPrefs: ParcelPrefs
  parcelImport?: ParcelImportControls
  pinnedStationKey: string | null
  onAddParcels: (items: ParcelItem[]) => number
  onTogglePicked: (id: string) => void
  onDeleteParcel: (id: string) => void
  onClearPicked: () => void
  onChangePrefs: (next: ParcelPrefs) => void
  onPinGroup: (group: ParcelStationGroup) => void
  onDismissPinned: () => void
  onLocateStation: (stationName: string) => void
  onCopyCode: (code: string) => void
}) {
  const [tab, setTab] = useState<ModalTab>('parcels')
  const [rawSms, setRawSms] = useState('')
  const [readingClip, setReadingClip] = useState(false)
  const [showPicked, setShowPicked] = useState(false)

  useAndroidBack(() => {
    if (!open) return false
    onClose()
    return true
  })

  useEffect(() => {
    if (!open) return
    trackAppEvent('open_fastcode')
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open, onClose])

  const pickedItems = useMemo(
    () => parcels.filter((p) => Boolean(p.pickedUpAt) && p.campusId === campusId),
    [parcels, campusId]
  )

  if (!open || typeof document === 'undefined') return null

  const parseAndImport = (text: string, sourceLabel: string) => {
    const trimmed = text.trim()
    if (!trimmed) {
      onToast?.('请先粘贴快递短信或点击「读取剪贴板」')
      return
    }
    const extracted = parseParcelText(trimmed, campusId)
    if (extracted.length === 0) {
      onToast?.('未识别到取件码，请确认短信中包含如 12-3-4088 或取件码字样')
      return
    }
    const added = onAddParcels(extracted)
    if (added > 0) {
      haptic('light')
      setRawSms('')
      const stations = new Set(extracted.map((x) => x.stationName)).size
      onToast?.(`已${sourceLabel}识别 ${added} 个取件码，自动归入 ${stations} 个驿站`)
    } else {
      onToast?.(`这 ${extracted.length} 个取件码已在待取列表中`)
    }
  }

  const handleReadClipboard = async () => {
    haptic('light')
    if (typeof navigator === 'undefined' || !navigator.clipboard?.readText) {
      onToast?.('当前浏览器不支持直读剪贴板，请直接粘贴到下方输入框')
      return
    }
    setReadingClip(true)
    try {
      const clipText = await navigator.clipboard.readText()
      if (!clipText.trim()) {
        onToast?.('剪贴板里还没有内容，复制快递短信后再点一次即可')
        return
      }
      parseAndImport(clipText, '从剪贴板')
    } catch {
      onToast?.('未能读取剪贴板权限，请长按粘贴到下方输入框识别')
    } finally {
      setReadingClip(false)
    }
  }

  const handleFillDemo = () => {
    haptic('light')
    const sample = campusId === 'xiyuan'
      ? [
          '【菜鸟驿站】您的包裹已到河科大西苑49号院菜鸟驿站，请凭取件码 8-2-3041、8-2-3042 及时领取，联系 13800138000。',
          '【顺丰速运】您的顺丰快件已存放至西苑南院南门快递点，取件码 SF9102，下课顺路可取。'
        ].join('\n')
      : SAMPLE_PARCEL_SMS
    setRawSms(sample)
    parseAndImport(sample, '示例短信')
  }

  const launch = async (entry: FastCodeEntry) => {
    haptic('light')
    if (!onOpenExternal) {
      onToast?.('当前环境暂不支持唤起外部应用')
      return
    }
    for (const url of entry.urls) {
      const ok = await Promise.resolve(onOpenExternal(url)).then((r) => r !== false).catch(() => false)
      if (ok) {
        onClose()
        return
      }
    }
    onToast?.(`未检测到对应 App，无法打开「${entry.title}」`)
  }

  const dismissal = parcelPlan.dismissal

  return createPortal(
    <div
      className="pf-dialog-scrim"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className="pf-dialog fc-dialog fc-parcel-dialog" role="dialog" aria-modal="true" aria-labelledby="fc-title">
        <div className="fc-head">
          <div>
            <h3 id="fc-title" className="pf-dialog-title">下课顺路取快递</h3>
            <p className="fc-sub">取件码按驿站分组 · 路过时顶在通知栏</p>
          </div>
          <button type="button" className="iconbtn fc-close" aria-label="关闭取件码窗口" onClick={onClose}>
            <Icon name="close" />
          </button>
        </div>

        <div className="fc-seg" role="tablist" aria-label="取件功能切换">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'parcels'}
            className={tab === 'parcels' ? 'is-active' : ''}
            onClick={() => {
              haptic('light')
              setTab('parcels')
            }}
          >
            <span>我的取件码</span>
            {parcelPlan.pendingCount > 0 ? <em className="fc-seg-count">{parcelPlan.pendingCount}</em> : null}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'codes'}
            className={tab === 'codes' ? 'is-active' : ''}
            onClick={() => {
              haptic('light')
              setTab('codes')
            }}
          >
            <span>身份码 / 查订单</span>
          </button>
        </div>

        <div className="fc-scroll-body">
          {tab === 'parcels' ? (
            <div className="fc-parcel-pane">
              {parcelImport ? <ParcelImportCard controls={parcelImport} /> : null}
              {/* 短信/剪贴板提取面板 */}
              <div className="fc-import-box">
                <div className="fc-import-actions">
                  <button
                    type="button"
                    className="fc-clip-btn"
                    disabled={readingClip}
                    onClick={() => void handleReadClipboard()}
                  >
                    <ClipboardPaste aria-hidden="true" />
                    <span>{readingClip ? '读取中…' : '读取剪贴板'}</span>
                  </button>
                  <button
                    type="button"
                    className="fc-sample-btn"
                    onClick={handleFillDemo}
                  >
                    <Sparkles aria-hidden="true" />
                    <span>试试示例短信</span>
                  </button>
                </div>
                <textarea
                  className="fc-sms-input"
                  rows={3}
                  value={rawSms}
                  onChange={(e) => setRawSms(e.target.value)}
                  onKeyDown={(e) => {
                    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
                      e.preventDefault()
                      parseAndImport(rawSms, '本地')
                    }
                  }}
                  placeholder="粘贴一条或多条快递短信（菜鸟、顺丰、京东、极兔、申通、圆通、中通、韵达等）…"
                  aria-label="粘贴快递短信"
                />
                <div className="fc-import-foot">
                  <span className="fc-privacy-note">
                    <ShieldCheck aria-hidden="true" />
                    <span>纯本机解析 · 自动脱敏手机号 · 绝不上传</span>
                  </span>
                  <button
                    type="button"
                    className="fc-extract-btn"
                    disabled={!rawSms.trim()}
                    onClick={() => parseAndImport(rawSms, '本地')}
                  >
                    提取取件码
                  </button>
                </div>
              </div>

              {/* 下课自动置顶设置条 */}
              <div className="fc-dismissal-strip">
                <div className="fc-dismissal-copy">
                  <b>
                    <BellRing aria-hidden="true" />
                    <span>
                      {dismissal
                        ? `《${dismissal.courseName}》${dismissal.endTimeStr} 下课`
                        : `${CAMPUS_SHORT_LABEL[campusId]}校区 · 顺路提醒`}
                    </span>
                  </b>
                  <small>
                    {parcelPrefs.autoAfterClassNotify
                      ? `下课前 ${parcelPrefs.leadMinutesBeforeEnd} 分钟与路过驿站时自动把取件码顶到通知栏`
                      : '已关闭自动顶置，可随时点击下方驿站手动顶到通知栏'}
                  </small>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={parcelPrefs.autoAfterClassNotify}
                  className={`fc-switch${parcelPrefs.autoAfterClassNotify ? ' is-on' : ''}`}
                  onClick={() => {
                    haptic('light')
                    const next = { ...parcelPrefs, autoAfterClassNotify: !parcelPrefs.autoAfterClassNotify }
                    onChangePrefs(next)
                    onToast?.(next.autoAfterClassNotify ? '已开启下课前自动置顶取件码通知' : '已关闭下课自动置顶')
                  }}
                  aria-label="开关下课自动置顶通知栏"
                >
                  <span />
                </button>
              </div>

              {/* 按驿站分组的待取件列表 */}
              {parcelPlan.groups.length > 0 ? (
                <div className="fc-station-list">
                  {parcelPlan.groups.map((group) => {
                    const isPinned = pinnedStationKey === group.key
                    return (
                      <section key={group.key} className={`fc-station-card${group.isNearUser || group.isOnTheWay ? ' is-priority' : ''}`}>
                        <div className="fc-station-head">
                          <div className="fc-station-title-wrap">
                            <div className="fc-station-title-row">
                              <strong>{group.stationName}</strong>
                              <span className="fc-station-count">{group.items.length} 件</span>
                            </div>
                            <div className="fc-station-tags">
                              {group.isNearUser && group.nearUserMeters != null ? (
                                <span className="fc-tag is-near">就在附近 · {group.nearUserMeters}m</span>
                              ) : group.isOnTheWay ? (
                                <span className="fc-tag is-way">
                                  下课顺路{group.detourMinutes != null && group.detourMinutes > 0 ? ` · 绕路约 ${group.detourMinutes} 分钟` : ''}
                                </span>
                              ) : group.walkMinutes != null ? (
                                <span className="fc-tag">步行约 {group.walkMinutes} 分钟</span>
                              ) : null}
                              {group.nearGate ? <span className="fc-tag">近{group.nearGate}</span> : null}
                            </div>
                          </div>
                          <div className="fc-station-actions">
                            <button
                              type="button"
                              className={`fc-pin-btn${isPinned ? ' is-pinned' : ''}`}
                              onClick={() => {
                                haptic('light')
                                if (isPinned) onDismissPinned()
                                else onPinGroup(group)
                              }}
                            >
                              <BellRing aria-hidden="true" />
                              <span>{isPinned ? '已顶置' : '顶通知栏'}</span>
                            </button>
                            {group.poi ? (
                              <button
                                type="button"
                                className="fc-nav-btn"
                                aria-label={`在地图上查看${group.stationName}`}
                                onClick={() => {
                                  haptic('light')
                                  onClose()
                                  onLocateStation(group.stationName)
                                }}
                              >
                                <Compass aria-hidden="true" />
                              </button>
                            ) : null}
                          </div>
                        </div>

                        <div className="fc-code-list">
                          {group.items.map((item) => {
                            const meta = PARCEL_BRANDS[item.brand]
                            return (
                              <div key={item.id} className="fc-code-row">
                                <span
                                  className="fc-brand-pill"
                                  style={{ ['--brand-accent' as string]: meta.accent }}
                                >
                                  {meta.short}
                                </span>
                                <button
                                  type="button"
                                  className="fc-code-main"
                                  onClick={() => onCopyCode(item.code)}
                                  title="点击复制取件码"
                                >
                                  <strong className="fc-code-value">{item.code}</strong>
                                  <Copy className="fc-copy-ico" aria-hidden="true" />
                                </button>
                                <button
                                  type="button"
                                  className="fc-done-btn"
                                  onClick={() => {
                                    haptic('light')
                                    onTogglePicked(item.id)
                                  }}
                                >
                                  <Check aria-hidden="true" />
                                  <span>已取</span>
                                </button>
                              </div>
                            )
                          })}
                        </div>
                      </section>
                    )
                  })}
                </div>
              ) : (
                <div className="fc-empty-parcels">
                  <span className="fc-empty-icon" aria-hidden="true">
                    <Package />
                  </span>
                  <b>{CAMPUS_SHORT_LABEL[campusId]}校区暂无待取快递</b>
                  <p>复制快递短信后点「读取剪贴板」或粘贴到上方，自动按菜鸟、顺丰等驿站分好组。</p>
                  {otherCampusPendingCount > 0 && onSwitchOtherCampus ? (
                    <button
                      type="button"
                      className="fc-switch-campus-btn"
                      onClick={() => {
                        haptic('light')
                        onSwitchOtherCampus()
                      }}
                    >
                      另一个校区还有 {otherCampusPendingCount} 件待取 · 切换查看
                    </button>
                  ) : null}
                </div>
              )}

              {/* 已取件记录（可展开恢复或清空） */}
              {pickedItems.length > 0 ? (
                <div className="fc-picked-box">
                  <div className="fc-picked-head">
                    <button
                      type="button"
                      className="fc-picked-toggle"
                      onClick={() => setShowPicked((v) => !v)}
                    >
                      <span>已取件记录（{pickedItems.length}）</span>
                      <em>{showPicked ? '收起' : '展开'}</em>
                    </button>
                    <button
                      type="button"
                      className="fc-picked-clear"
                      onClick={() => {
                        haptic('light')
                        onClearPicked()
                      }}
                    >
                      <Trash2 aria-hidden="true" />
                      <span>清空</span>
                    </button>
                  </div>
                  {showPicked ? (
                    <div className="fc-picked-list">
                      {pickedItems.map((item) => {
                        const meta = PARCEL_BRANDS[item.brand]
                        return (
                          <div key={item.id} className="fc-picked-row">
                            <span className="fc-picked-code">{meta.short} · {item.code}</span>
                            <small>{item.stationName}</small>
                            <div className="fc-picked-ops">
                              <button type="button" onClick={() => onTogglePicked(item.id)}>恢复</button>
                              <button
                                type="button"
                                aria-label="删除记录"
                                onClick={() => onDeleteParcel(item.id)}
                              >
                                <X aria-hidden="true" />
                              </button>
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  ) : null}
                </div>
              ) : null}
            </div>
          ) : (
            <div className="fc-codes-pane">
              <div className="fc-hero-grid">
                {IDENTITY_CODES.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className="fc-hero-btn"
                    style={{ ['--fc-accent' as string]: item.accent }}
                    onClick={() => void launch(item)}
                  >
                    <span className="fc-badge">{item.badge}</span>
                    <span className="fc-hero-copy">
                      <strong>{item.title}</strong>
                      <small>{item.sub}</small>
                    </span>
                  </button>
                ))}
              </div>

              <div className="fc-order-grid">
                {ORDER_ENTRIES.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className="fc-order-btn"
                    style={{ ['--fc-accent' as string]: item.accent }}
                    onClick={() => void launch(item)}
                  >
                    <span className="fc-mini-badge">{item.badge}</span>
                    <strong>{item.title}</strong>
                    <small>{item.sub}</small>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body
  )
}
