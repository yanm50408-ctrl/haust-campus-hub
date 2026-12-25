import { useEffect, useMemo, useRef, useState } from 'react'
import type { Sess, chargerView } from '../adapters'
import { Icon } from '../icons'
import {
  BUILDING_CATEGORY_LABEL,
  CAMPUS_SHORT_LABEL,
  buildAmapAppUrl,
  buildBaiduAppUrl,
  buildBaiduWebNavUrl,
  buildExternalNavUrl,
  detectCampusAtLocation,
  getBuildingGuideTip,
  getCampusAreaCenters,
  getCampusBuildings,
  getCampusChargerCenters,
  getCampusPois,
  isCoordInCampus,
  matchRoomToBuilding,
  matchRoomToCampusBuilding,
  type CampusBuilding,
  type MapCampusId
} from '../campus-map'
import { distanceLabel, haversineMeters, resolveStationCoord, walkingHint } from '../android/lib/charge-core'
import { trackChargeEvent } from '../android/lib/charge-track'
import { KaiyuanMap, MAP_VIEW_CAMERA, type MapViewMode } from '../components/KaiyuanMap'
import { haptic } from '../haptics'

type MapPoiFilter = 'all' | 'express' | 'bath' | 'charger'
export type MapTarget = MapPoiFilter | 'library'

type MapProps = {
  campusId: MapCampusId
  onCampusChange: (id: MapCampusId) => void
  onBack: () => void
  initialTarget: MapTarget
  todaySessions: Sess[]
  chargers: ReturnType<typeof chargerView>
  focus: { room: string; building: CampusBuilding } | null
  onOpenExternal: (url: string) => Promise<boolean>
  onOpenChargers: () => void
  onOpenChargerDetail: (rowKey: string) => void
  userLocation: [number, number] | null
  locateSeq: number
  locating: boolean
  onLocateUser: () => Promise<[number, number] | null>
  onOpenClassrooms: (buildingName?: string) => void
  onOpenSchedule: () => void
}

function syncScrollFade(el: HTMLElement | null) {
  if (!el) return
  const maxScroll = el.scrollWidth - el.clientWidth
  if (maxScroll <= 4) {
    el.dataset.fade = 'none'
    return
  }
  const atLeft = el.scrollLeft <= 3
  const atRight = el.scrollLeft >= maxScroll - 3
  el.dataset.fade = atLeft ? 'right' : atRight ? 'left' : 'both'
}

function buildChargerPois(
  rows: NonNullable<ReturnType<typeof chargerView>>['rows'],
  campusId: MapCampusId
): CampusBuilding[] {
  const areaCenters = getCampusAreaCenters(campusId)
  const chargerCenters = getCampusChargerCenters(campusId)
  const campusBuildings = getCampusBuildings(campusId)

  if (!rows.length) {
    if (campusId !== 'kaiyuan') return []
    return [
      {
        id: 'poi-charger-jiayuan',
        name: '嘉园充电桩区',
        category: 'charger',
        height: 10,
        center: areaCenters.嘉园,
        badge: '待同步',
        desc: '嘉园各宿舍楼下电动自行车充电点，点下方「查看充电桩」刷新实时空闲数。',
        isPoi: true,
        approximate: true
      },
      {
        id: 'poi-charger-jingyuan',
        name: '菁园充电桩区',
        category: 'charger',
        height: 10,
        center: areaCenters.菁园,
        badge: '待同步',
        desc: '菁园各宿舍楼下电动自行车充电点，点下方「查看充电桩」刷新实时空闲数。',
        isPoi: true,
        approximate: true
      },
      {
        id: 'poi-charger-qianyuan',
        name: '乾园充电桩区',
        category: 'charger',
        height: 10,
        center: areaCenters.乾园,
        badge: '待同步',
        desc: '乾园宿舍楼周边电动自行车充电点，点下方「查看充电桩」刷新实时空闲数。',
        isPoi: true,
        approximate: true
      }
    ]
  }
  const usedCoords = new Map<string, number>()
  return rows.map((row, idx) => {
    // 1) 优先使用实测标定坐标，避免后端坐标漂移或按楼栋名猜测偏移
    const exactCenter = chargerCenters[row.name]
    if (exactCenter) {
      return {
        id: `poi-charger-${campusId}-${idx}-${row.name}`,
        chargerKey: row.key,
        name: `${row.name}充电桩`,
        category: 'charger',
        height: 10,
        center: exactCenter,
        badge: `${row.free}/${row.total}`,
        desc: `实时空闲 ${row.free} / 共 ${row.total} 桩（${row.charging} 桩充电中，${row.devices} 台设备）。`,
        isPoi: true
      }
    }
    // 2) 后端有真实经纬度（GCJ-02 → WGS-84）且落在当前校区范围内时直接落点
    const backendCenter = resolveStationCoord(row)
    if (backendCenter && isCoordInCampus(backendCenter, campusId)) {
      return {
        id: `poi-charger-${campusId}-${idx}-${row.name}`,
        chargerKey: row.key,
        name: `${row.name}充电桩`,
        category: 'charger',
        height: 10,
        center: backendCenter,
        badge: `${row.free}/${row.total}`,
        desc: `实时空闲 ${row.free} / 共 ${row.total} 桩（${row.charging} 桩充电中，${row.devices} 台设备）。`,
        isPoi: true
      }
    }
    // 3) 匹配到具体楼栋或片区兜底（片区兜底标记 approximate，不参与编造测距）
    const matched = matchRoomToBuilding(row.name, campusBuildings)
    let baseCenter: [number, number] = matched?.center ?? areaCenters[campusId === 'xiyuan' ? '西苑' : '开元']
    if (!matched) {
      for (const [area, coords] of Object.entries(areaCenters)) {
        if (row.name.includes(area)) {
          baseCenter = coords
          break
        }
      }
    }
    const key = `${baseCenter[0].toFixed(4)},${baseCenter[1].toFixed(4)}`
    const dup = usedCoords.get(key) ?? 0
    usedCoords.set(key, dup + 1)
    const offsetLng = dup ? ((dup % 2 === 1 ? 1 : -1) * Math.ceil(dup / 2) * 0.00028) : 0
    const offsetLat = dup ? ((dup % 3 === 0 ? -1 : 1) * 0.00018) : 0
    return {
      id: `poi-charger-${campusId}-${idx}-${row.name}`,
      chargerKey: row.key,
      name: `${row.name}充电桩`,
      category: 'charger',
      height: 10,
      center: [baseCenter[0] + offsetLng, baseCenter[1] + offsetLat],
      badge: `${row.free}/${row.total}`,
      desc: `实时空闲 ${row.free} / 共 ${row.total} 桩（${row.charging} 桩充电中，${row.devices} 台设备）。`,
      isPoi: true,
      approximate: !matched
    }
  })
}

export default function CampusMapPage(props: MapProps) {
  const { campusId, chargers, userLocation, locateSeq, locating, initialTarget } = props
  const [viewMode, setViewMode] = useState<MapViewMode>('3d')
  const [resetSeq, setResetSeq] = useState(0)
  const initialFilter = initialTarget === 'library' ? 'all' : initialTarget
  const mapUserLocation = useMemo(
    () => (userLocation && isCoordInCampus(userLocation, campusId) ? userLocation : null),
    [userLocation, campusId]
  )
  const [mapFilter, setMapFilter] = useState<MapPoiFilter>(initialFilter)
  const [expandedPoi, setExpandedPoi] = useState<Exclude<MapPoiFilter, 'all'> | null>(initialFilter === 'all' ? null : initialFilter)
  const [selectedPlace, setSelectedPlace] = useState<CampusBuilding | null>(() => {
    if (props.focus) return props.focus.building
    if (initialTarget === 'library') return getCampusBuildings(campusId).find(b => b.name.includes('图书馆')) ?? null
    return null
  })
  const [mapQuery, setMapQuery] = useState('')
  const [searchOpen, setSearchOpen] = useState(false)
  const [focusHint, setFocusHint] = useState(props.focus ? `已定位教室：${props.focus.room}` : '')
  const searchInputRef = useRef<HTMLInputElement | null>(null)
  const poiScrollRefs = useRef<Record<string, HTMLDivElement | null>>({})
  const poiDockRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    const syncAll = () => {
      syncScrollFade(poiDockRef.current)
      if (expandedPoi) syncScrollFade(poiScrollRefs.current[expandedPoi] || null)
    }
    const raf = requestAnimationFrame(() => requestAnimationFrame(syncAll))
    const timer = window.setTimeout(syncAll, 360)
    return () => {
      cancelAnimationFrame(raf)
      window.clearTimeout(timer)
    }
  }, [expandedPoi, chargers?.rows?.length])

  const switchCampus = (next: MapCampusId) => {
    props.onCampusChange(next)
    setSelectedPlace(null)
    setExpandedPoi(null)
    setMapFilter('all')
    setMapQuery('')
    setFocusHint('')
  }

  const chargerPois = useMemo(() => {
    const pois = buildChargerPois(chargers?.rows || [], campusId)
    if (!userLocation) return pois
    return [...pois].sort((a, b) => {
      const aFree = !a.badge || !a.badge.startsWith('0/') ? 1 : 0
      const bFree = !b.badge || !b.badge.startsWith('0/') ? 1 : 0
      if (bFree !== aFree) return bFree - aFree
      const da = a.approximate ? Number.POSITIVE_INFINITY : (haversineMeters(userLocation, a.center) ?? Number.POSITIVE_INFINITY)
      const db = b.approximate ? Number.POSITIVE_INFINITY : (haversineMeters(userLocation, b.center) ?? Number.POSITIVE_INFINITY)
      return da - db
    })
  }, [chargers?.rows, campusId, userLocation])
  const allPlaces = useMemo(() => {
    const namedBuildings = getCampusBuildings(campusId).filter((b) => b.name && !b.context)
    const campusPois = getCampusPois(campusId)
    const buildingNames = new Set(namedBuildings.map((b) => b.name))
    const merged = namedBuildings.map((b) => {
      const poiMatch = campusPois.find((p) => p.name === b.name)
      const tip = poiMatch?.desc || getBuildingGuideTip(b.name)
      return tip || poiMatch?.badge ? { ...b, desc: tip, badge: poiMatch?.badge } : b
    })
    const extraPois = campusPois.filter((p) => !buildingNames.has(p.name))
    return [...merged, ...extraPois, ...chargerPois]
  }, [campusId, chargerPois])

  const visibleMapPlaces = useMemo(() => {
    const q = mapQuery.trim().toLowerCase()
    return allPlaces.filter((b) => {
      if (q) {
        const hay = `${b.name} ${BUILDING_CATEGORY_LABEL[b.category]} ${b.badge || ''} ${b.desc || ''}`.toLowerCase()
        return hay.includes(q)
      }
      if (mapFilter === 'all') {
        return b.category !== 'express' && b.category !== 'charger' && b.category !== 'bath'
      }
      return b.category === mapFilter
    })
  }, [allPlaces, mapFilter, mapQuery])

  const searchResults = useMemo(() => {
    const q = mapQuery.trim().toLowerCase()
    if (!q) return []
    return visibleMapPlaces.slice(0, 8)
  }, [visibleMapPlaces, mapQuery])

  const selectedTodayClasses = useMemo(() => {
    if (!selectedPlace) return []
    return props.todaySessions.filter(
      (s) => matchRoomToCampusBuilding(s.room || s.name, campusId)?.building.id === selectedPlace.id
    )
  }, [selectedPlace, props.todaySessions, campusId])

  const expressPois = useMemo(() => allPlaces.filter((b) => b.category === 'express'), [allPlaces])
  const bathPois = useMemo(() => allPlaces.filter((b) => b.category === 'bath'), [allPlaces])

  const openPoiCategory = (target: Exclude<MapPoiFilter, 'all'>) => {
    haptic('light')
    setExpandedPoi(target)
    setMapFilter(target)
    setSelectedPlace(null)
    setFocusHint('')
    if (target === 'charger') {
      trackChargeEvent('page_view', { page: 'app/map', campus: campusId })
      trackChargeEvent('map_view', { page: 'app/map', campus: campusId, props: { entry: 'charger_dock' } })
    }
  }

  const closePoiCategory = () => {
    haptic('light')
    setExpandedPoi(null)
    setMapFilter('all')
  }

  const navigateWithAmapApp = async (name: string, center?: [number, number]) => {
    const ok = await props.onOpenExternal(buildAmapAppUrl(name, center, campusId))
    if (ok === false) {
      await props.onOpenExternal(buildExternalNavUrl(name, center, campusId))
    }
  }

  const navigateWithBaiduApp = async (name: string, center?: [number, number]) => {
    const ok = await props.onOpenExternal(buildBaiduAppUrl(name, center, campusId))
    if (ok === false) {
      await props.onOpenExternal(buildBaiduWebNavUrl(name, center, campusId))
    }
  }

  const cycleViewMode = () => {
    haptic('light')
    const order: MapViewMode[] = ['2.5d', '3d', '2d']
    setViewMode(order[(order.indexOf(viewMode) + 1) % order.length])
  }

  const resetMapCamera = () => {
    haptic('light')
    setSelectedPlace(null)
    setFocusHint('')
    setMapFilter('all')
    setExpandedPoi(null)
    setResetSeq((n) => n + 1)
  }

  const locateUserOnMap = () => {
    haptic('light')
    const applyLocation = (coord: [number, number] | null) => {
      if (!coord) {
        setResetSeq((n) => n + 1)
        return
      }
      const inCampus = detectCampusAtLocation(coord)
      if (inCampus) {
        if (inCampus !== campusId) {
          switchCampus(inCampus)
        }
      } else {
        setResetSeq((n) => n + 1)
      }
    }
    void props.onLocateUser().then(applyLocation)
  }

  const openSearch = () => {
    if (searchOpen) return
    haptic('light')
    setSearchOpen(true)
    window.setTimeout(() => searchInputRef.current?.focus(), 140)
  }

  const closeSearch = () => {
    haptic('light')
    setMapQuery('')
    setSearchOpen(false)
    searchInputRef.current?.blur()
  }

  return (
    <div className="home-amap campus-map-page">
      <div className="home-map-backdrop">
        <KaiyuanMap
          campusId={campusId}
          places={visibleMapPlaces}
          selected={selectedPlace}
          userLocation={mapUserLocation}
          locateSeq={locateSeq}
          alwaysShowLabels={mapFilter !== 'all' || Boolean(mapQuery.trim())}
          showBadges={mapFilter !== 'all'}
          viewMode={viewMode}
          resetSeq={resetSeq}
          bottomPaddingPx={selectedPlace ? 220 : 120}
          onSelect={(place) => {
            haptic('light')
            setSelectedPlace(place)
            setFocusHint('')
          }}
          onTapEmpty={() => {
            if (selectedPlace) {
              setSelectedPlace(null)
              setFocusHint('')
            }
            if (expandedPoi) closePoiCategory()
            if (searchOpen) closeSearch()
          }}
        />
      </div>

      <div className={`home-map-topbar home-topbar-v2${searchOpen ? ' is-searching' : ''}`}>
        <div className="home-topbar-row home-topbar-row-v2">
          {!searchOpen && (
            <div className="map-page-actions">
              <button className="iconbtn" type="button" aria-label="返回" onClick={props.onBack}><Icon name="left" /></button>
              <button className="map-page-campus" type="button" aria-label="切换地图校区"
                onClick={() => switchCampus(campusId === 'kaiyuan' ? 'xiyuan' : 'kaiyuan')}>
                {CAMPUS_SHORT_LABEL[campusId]}校区 ▾
              </button>
            </div>
          )}
          <div className={`home-topbar-right-btns${searchOpen ? ' is-open' : ''}`}>
            <div
              className={`home-morph-search home-morph-search-v2${searchOpen ? ' is-open' : ''}`}
              onClick={!searchOpen ? openSearch : undefined}
              role={!searchOpen ? 'button' : undefined}
              tabIndex={!searchOpen ? 0 : undefined}
              aria-label={!searchOpen ? '搜索校园楼栋、快递、澡堂、充电桩' : undefined}
              onKeyDown={(e) => {
                if (!searchOpen && (e.key === 'Enter' || e.key === ' ')) {
                  e.preventDefault()
                  openSearch()
                }
              }}
            >
              <span className="home-morph-icon" aria-hidden="true">
                <Icon name="search" />
              </span>
              <input
                ref={searchInputRef}
                type="search"
                className="home-morph-input"
                placeholder="查找教学楼、快递点、澡堂、充电桩…"
                value={mapQuery}
                tabIndex={searchOpen ? 0 : -1}
                onChange={(e) => setMapQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Escape') closeSearch()
                }}
              />
              <button
                type="button"
                className="home-morph-close"
                aria-label="收起搜索"
                tabIndex={searchOpen ? 0 : -1}
                onClick={(e) => {
                  e.stopPropagation()
                  closeSearch()
                }}
              >
                <Icon name="close" />
              </button>
            </div>

          </div>
        </div>
        {searchOpen && searchResults.length > 0 ? (
          <section className="card home-top-search-results" aria-label="地图搜索结果">
            {searchResults.map((item) => (
              <button
                key={item.id}
                type="button"
                className="home-search-row"
                onClick={() => {
                  haptic('light')
                  setSelectedPlace(item)
                  setMapQuery('')
                  setSearchOpen(false)
                  setFocusHint('')
                }}
              >
                <span className="pill">{item.badge || BUILDING_CATEGORY_LABEL[item.category]}</span>
                <b>{item.name}</b>
                <Icon name="arrow" />
              </button>
            ))}
          </section>
        ) : null}

        {!searchOpen ? (
          <div className="home-topbar-body">
            <div className="home-left-stack" />
            {/* 右侧极简 2 键：3D/2.5D/2D 切换 + 定位 */}
            <div className="home-map-actions home-map-actions-v2">
              <button type="button" className="iconbtn" aria-label="重置地图" onClick={resetMapCamera}><Icon name="refresh" /></button>
              <button
                type="button"
                className="iconbtn home-view-btn"
                aria-label="切换 2.5D / 3D / 2D 视角"
                onClick={cycleViewMode}
              >
                {MAP_VIEW_CAMERA[viewMode].label}
              </button>
              <button
                type="button"
                className={`iconbtn${locating ? ' is-locating' : ''}`}
                aria-label={locating ? '正在定位' : '定位我的当前位置'}
                onClick={locateUserOnMap}
              >
                <Icon name="pin" />
              </button>
            </div>
          </div>
        ) : null}
      </div>

      <div className="home-map-dock">
        {selectedPlace ? (() => {
          const selectedDist = userLocation && !selectedPlace.approximate
            ? haversineMeters(userLocation, selectedPlace.center)
            : null
          const selectedWalk = walkingHint(selectedDist)
          return (
          <section className="card cm-selected-card home-map-selected-float" aria-label="已选地点详情">
            <div className="cm-selected-head">
              <div>
                <div className="cm-selected-pills">
                  <span className="pill">{BUILDING_CATEGORY_LABEL[selectedPlace.category]}</span>
                  {selectedDist != null ? (
                    <span className="pill cm-dist-pill">
                      直线 {distanceLabel(selectedDist)}{selectedWalk ? ` · ${selectedWalk}` : ''}
                    </span>
                  ) : !selectedPlace.approximate ? (
                    <button
                      type="button"
                      className="pill cm-dist-btn"
                      disabled={locating}
                      onClick={locateUserOnMap}
                    >
                      {locating ? '定位中…' : '定位测距'}
                    </button>
                  ) : null}
                </div>
                <h3>{selectedPlace.name}</h3>
                {focusHint ? <small className="cm-focus-hint">{focusHint}</small> : null}
                {selectedPlace.desc ? <p className="cm-selected-desc">{selectedPlace.desc}</p> : null}
              </div>
              <button
                type="button"
                className="iconbtn"
                aria-label="关闭选中"
                onClick={() => {
                  setSelectedPlace(null)
                  setFocusHint('')
                }}
              >
                <Icon name="close" />
              </button>
            </div>
            {selectedTodayClasses.length > 0 ? (
              <div className="cm-selected-classes">
                {selectedTodayClasses.map((s) => (
                  <span key={s.id} className="cm-class-chip">
                    第 {s.start}{s.end > s.start ? `–${s.end}` : ''} 节 · {s.name}（{s.room}）
                  </span>
                ))}
              </div>
            ) : null}
            <div className="cm-hero-actions">
                  <button
                    type="button"
                    className="softbtn"
                    onClick={() => void navigateWithAmapApp(selectedPlace.name, selectedPlace.center)}
                  >
                    <Icon name="external" /> 高德导航
                  </button>
                  <button
                    type="button"
                    className="softbtn"
                    onClick={() => void navigateWithBaiduApp(selectedPlace.name, selectedPlace.center)}
                  >
                    <Icon name="external" /> 百度导航
                  </button>
              <button
                type="button"
                className="softbtn"
                onClick={() => {
                  haptic('light')
                  props.onOpenSchedule()
                }}
              >
                <Icon name="cal" /> 打开课表
              </button>
              {selectedPlace.category === 'teaching' ? (
                <button
                  type="button"
                  className="softbtn"
                  onClick={() => {
                    haptic('light')
                    props.onOpenClassrooms(selectedPlace.name)
                  }}
                >
                  <Icon name="grid" /> 查空教室
                </button>
              ) : null}
              {selectedPlace.category === 'charger' ? (
                <>
                  <button
                    type="button"
                    className="softbtn"
                    onClick={() => {
                      if (selectedPlace.chargerKey) {
                        haptic('light')
                        props.onOpenChargerDetail(selectedPlace.chargerKey)
                        return
                      }
                      props.onOpenChargers()
                    }}
                  >
                    <Icon name="bolt" /> 查看插口明细
                  </button>
                  <button type="button" className="softbtn" onClick={props.onOpenChargers}>
                    <Icon name="bolt" /> 全部充电桩
                  </button>
                </>
              ) : null}
            </div>
          </section>
          )
        })() : null}

        {!selectedPlace ? (
          <div className="home-quick-tray-v2">

            <div
              ref={poiDockRef}
              className={`home-poi-dock home-poi-dock-v2 scroll-fade-x${expandedPoi ? ' has-expanded' : ''}`}
              data-fade="none"
              onScroll={(e) => syncScrollFade(e.currentTarget)}
            >
              {(
                [
                  { key: 'express' as const, label: '快递', icon: 'pin', tone: 'fp-apricot', items: expressPois },
                  { key: 'charger' as const, label: '充电桩', icon: 'bolt', tone: 'fp-teal', items: chargerPois },
                  { key: 'bath' as const, label: '澡堂', icon: 'sun', tone: 'fp-cyan', items: bathPois }
                ]
              ).filter((group) => group.items.length > 0).map((group) => {
                const isOpen = expandedPoi === group.key
                const isCollapsedAway = expandedPoi !== null && !isOpen
                return (
                  <div
                    key={group.key}
                    className={`home-poi-capsule home-quick-pill-v2${isOpen ? ' is-open' : ''}${isCollapsedAway ? ' is-away' : ''}`}
                    onClick={!isOpen ? () => openPoiCategory(group.key) : undefined}
                    onKeyDown={e => {
                      if (!isOpen && (e.key === 'Enter' || e.key === ' ')) {
                        e.preventDefault()
                        openPoiCategory(group.key)
                      }
                    }}
                    role={!isOpen ? 'button' : undefined}
                    tabIndex={!isOpen ? 0 : undefined}
                    aria-label={!isOpen ? `展开${group.label}位置选项` : undefined}
                  >
                    <div className="hpc-trigger">
                      <span className={`hqp-ico ${group.tone}`} aria-hidden="true">
                        <Icon name={group.icon} />
                      </span>
                      <span className="hpc-label">{group.label}</span>
                    </div>

                    <div className="hpc-options">
                      <button
                        type="button"
                        className="hmd-back"
                        aria-label="返回分类胶囊"
                        onClick={(e) => {
                          e.stopPropagation()
                          closePoiCategory()
                        }}
                      >
                        <Icon name="left" />
                      </button>
                      <div
                        ref={(el) => { poiScrollRefs.current[group.key] = el }}
                        className="hpc-scroll scroll-fade-x"
                        data-fade="none"
                        role="toolbar"
                        aria-label={`${group.label}地点列表`}
                        onScroll={(e) => syncScrollFade(e.currentTarget)}
                      >
                        {group.items.map((item) => {
                          const chipDist = userLocation && !item.approximate
                            ? haversineMeters(userLocation, item.center)
                            : null
                          return (
                            <button
                              key={item.id}
                              type="button"
                              className="hpc-chip"
                              onClick={(e) => {
                                e.stopPropagation()
                                haptic('light')
                                setSelectedPlace(item)
                                setFocusHint('')
                              }}
                            >
                              <span>{item.name.replace(/快递点$|充电桩$/, '')}</span>
                              {chipDist != null ? <small className="hpc-dist">{distanceLabel(chipDist)}</small> : null}
                              {item.badge ? <em>{item.badge}</em> : null}
                            </button>
                          )
                        })}
                      </div>
                    </div>
                  </div>
                )
              })}

                <button
                  type="button"
                  className={`home-poi-capsule home-quick-pill-v2${expandedPoi ? ' is-away' : ''}`}
                  onClick={() => {
                    haptic('light')
                    props.onOpenClassrooms()
                  }}
                  aria-label="查询空闲教室"
                >
                  <div className="hpc-trigger">
                    <span className="hqp-ico fp-cyan" aria-hidden="true">
                      <Icon name="grid" />
                    </span>
                    <span className="hpc-label">空教室</span>
                  </div>
                </button>

              <button
                type="button"
                className={`home-poi-capsule home-quick-pill-v2${expandedPoi ? ' is-away' : ''}`}
                onClick={() => {
                  haptic('light')
                  props.onOpenSchedule()
                }}
                aria-label="查看课程日程"
              >
                <div className="hpc-trigger">
                  <span className="hqp-ico fp-indigo" aria-hidden="true">
                    <Icon name="calendar" />
                  </span>
                  <span className="hpc-label">日程</span>
                </div>
              </button>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  )
}
