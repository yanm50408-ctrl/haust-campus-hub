import { useMemo, useRef, useState } from 'react'
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Compass,
  DoorOpen,
  Droplets,
  LocateFixed,
  Moon,
  Navigation,
  Package,
  RotateCcw,
  Search,
  Sun,
  X,
  Zap
} from 'lucide-react'
import type { Sess, chargerView } from '../adapters'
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
import { KaiyuanMap, MAP_VIEW_CAMERA, type MapTone, type MapViewMode } from '../components/KaiyuanMap'
import { haptic } from '../haptics'
import '../styles/campus-map.css'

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
        desc: '嘉园各宿舍楼下电动自行车充电点，点下方「全部充电桩」刷新实时空闲数。',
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
        desc: '菁园各宿舍楼下电动自行车充电点，点下方「全部充电桩」刷新实时空闲数。',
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
        desc: '乾园宿舍楼周边电动自行车充电点，点下方「全部充电桩」刷新实时空闲数。',
        isPoi: true,
        approximate: true
      }
    ]
  }

  const usedCoords = new Map<string, number>()
  return rows.map((row, idx) => {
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
    const offsetLng = dup ? (dup % 2 === 1 ? 1 : -1) * Math.ceil(dup / 2) * 0.00028 : 0
    const offsetLat = dup ? (dup % 3 === 0 ? -1 : 1) * 0.00018 : 0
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
  // 默认 3D 夜景图（支持随时一键切回日景或 2.5D / 2D 视角）
  const [viewMode, setViewMode] = useState<MapViewMode>('3d')
  const [mapTone, setMapTone] = useState<MapTone>('night')
  const [resetSeq, setResetSeq] = useState(0)

  const initialFilter: MapPoiFilter = initialTarget === 'library' ? 'all' : initialTarget
  const mapUserLocation = useMemo(
    () => (userLocation && isCoordInCampus(userLocation, campusId) ? userLocation : null),
    [userLocation, campusId]
  )
  const [mapFilter, setMapFilter] = useState<MapPoiFilter>(initialFilter)
  const [selectedPlace, setSelectedPlace] = useState<CampusBuilding | null>(() => {
    if (props.focus) return props.focus.building
    if (initialTarget === 'library') return getCampusBuildings(campusId).find((b) => b.name.includes('图书馆')) ?? null
    return null
  })
  const [mapQuery, setMapQuery] = useState('')
  const [searchOpen, setSearchOpen] = useState(false)
  const [focusHint, setFocusHint] = useState(props.focus ? `已定位教室：${props.focus.room}` : '')
  const searchInputRef = useRef<HTMLInputElement | null>(null)

  const switchCampus = (next: MapCampusId) => {
    if (next === campusId) return
    haptic('light')
    props.onCampusChange(next)
    setSelectedPlace(null)
    setMapFilter('all')
    setMapQuery('')
    setSearchOpen(false)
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

  const activeCategoryItems = useMemo(() => {
    if (mapFilter === 'express') return { title: '快递驿站', items: expressPois }
    if (mapFilter === 'charger') return { title: '校园充电桩', items: chargerPois }
    if (mapFilter === 'bath') return { title: '校园澡堂', items: bathPois }
    return null
  }, [mapFilter, expressPois, chargerPois, bathPois])

  const togglePoiCategory = (target: Exclude<MapPoiFilter, 'all'>) => {
    haptic('light')
    if (mapFilter === target) {
      setMapFilter('all')
      return
    }
    setMapFilter(target)
    setSelectedPlace(null)
    setFocusHint('')
    if (target === 'charger') {
      trackChargeEvent('page_view', { page: 'app/map', campus: campusId })
      trackChargeEvent('map_view', { page: 'app/map', campus: campusId, props: { entry: 'charger_dock' } })
    }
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
    const order: MapViewMode[] = ['3d', '2.5d', '2d']
    setViewMode(order[(order.indexOf(viewMode) + 1) % order.length])
  }

  const toggleMapTone = () => {
    haptic('light')
    setMapTone((prev) => (prev === 'night' ? 'day' : 'night'))
  }

  const resetMapCamera = () => {
    haptic('light')
    setSelectedPlace(null)
    setFocusHint('')
    setMapFilter('all')
    setResetSeq((n) => n + 1)
  }

  const locateUserOnMap = () => {
    haptic('light')
    void props.onLocateUser().then((coord) => {
      if (!coord) {
        setResetSeq((n) => n + 1)
        return
      }
      const inCampus = detectCampusAtLocation(coord)
      if (inCampus) {
        if (inCampus !== campusId) switchCampus(inCampus)
      } else {
        setResetSeq((n) => n + 1)
      }
    })
  }

  const openSearch = () => {
    if (searchOpen) return
    haptic('light')
    setSearchOpen(true)
    window.setTimeout(() => searchInputRef.current?.focus(), 120)
  }

  const closeSearch = () => {
    haptic('light')
    setMapQuery('')
    setSearchOpen(false)
    searchInputRef.current?.blur()
  }

  const bottomPaddingPx = selectedPlace ? 228 : activeCategoryItems ? 148 : 88
  const selectedDist =
    selectedPlace && userLocation && !selectedPlace.approximate
      ? haversineMeters(userLocation, selectedPlace.center)
      : null
  const selectedWalk = walkingHint(selectedDist)

  return (
    <div className="cmap-root campus-map-page" data-map-tone={mapTone}>
      {/* 全画幅 3D 校园离线地图底图（默认 3D 夜景图） */}
      <div className="cmap-canvas-wrap">
        <KaiyuanMap
          campusId={campusId}
          places={visibleMapPlaces}
          selected={selectedPlace}
          userLocation={mapUserLocation}
          locateSeq={locateSeq}
          alwaysShowLabels={mapFilter !== 'all' || Boolean(mapQuery.trim())}
          showBadges={mapFilter !== 'all'}
          viewMode={viewMode}
          tone={mapTone}
          resetSeq={resetSeq}
          bottomPaddingPx={bottomPaddingPx}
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
            if (searchOpen) closeSearch()
          }}
        />
        <div className="cmap-top-scrim" aria-hidden="true" />
      </div>

      {/* 顶部 Apple Maps 悬浮磨砂控制栏 */}
      <header className={`cmap-topbar${searchOpen ? ' is-searching' : ''}`}>
        {!searchOpen ? (
          <div className="cmap-top-left">
            <button
              type="button"
              className="cmap-circle-btn"
              aria-label="返回"
              onClick={() => {
                haptic('light')
                props.onBack()
              }}
            >
              <ChevronLeft />
            </button>

            <div className="cmap-campus-seg" role="group" aria-label="切换地图校区">
              {(['kaiyuan', 'xiyuan'] as const).map((id) => (
                <button
                  key={id}
                  type="button"
                  aria-pressed={campusId === id}
                  onClick={() => switchCampus(id)}
                >
                  {CAMPUS_SHORT_LABEL[id]}
                </button>
              ))}
            </div>
          </div>
        ) : null}

        <div className={`cmap-search-pill${searchOpen ? ' is-open' : ''}`}>
          {!searchOpen ? (
            <button
              type="button"
              className="cmap-circle-btn"
              aria-label="搜索校园楼栋、快递、澡堂、充电桩"
              onClick={openSearch}
            >
              <Search />
            </button>
          ) : (
            <div className="cmap-search-box">
              <Search className="cmap-search-ico" aria-hidden="true" />
              <input
                ref={searchInputRef}
                type="search"
                className="cmap-search-input"
                placeholder={`搜索${CAMPUS_SHORT_LABEL[campusId]}教学楼、快递、澡堂、充电桩…`}
                value={mapQuery}
                onChange={(e) => setMapQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Escape') closeSearch()
                }}
              />
              <button
                type="button"
                className="cmap-search-close"
                aria-label="收起搜索"
                onClick={closeSearch}
              >
                <X />
              </button>
            </div>
          )}
        </div>

        {searchOpen && searchResults.length > 0 ? (
          <section className="cmap-search-results" aria-label="地图搜索结果">
            {searchResults.map((item) => {
              const dist =
                userLocation && !item.approximate ? haversineMeters(userLocation, item.center) : null
              return (
                <button
                  key={item.id}
                  type="button"
                  className="cmap-search-row"
                  onClick={() => {
                    haptic('light')
                    setSelectedPlace(item)
                    setMapQuery('')
                    setSearchOpen(false)
                    setFocusHint('')
                  }}
                >
                  <span className="cmap-row-pill">{item.badge || BUILDING_CATEGORY_LABEL[item.category]}</span>
                  <span className="cmap-row-copy">
                    <b>{item.name}</b>
                    {dist != null ? <small>直线 {distanceLabel(dist)}</small> : null}
                  </span>
                  <ChevronRight className="cmap-row-arrow" aria-hidden="true" />
                </button>
              )
            })}
          </section>
        ) : null}
      </header>

      {/* 右侧统一竖排磨砂胶囊控制组：3D视角 · 夜景/日景 · 定位 · 复位 */}
      {!searchOpen ? (
        <aside className="cmap-controls" aria-label="地图视角与模式控制">
          <button
            type="button"
            className={`cmap-ctrl-item${viewMode === '3d' ? ' is-accent' : ''}`}
            aria-label="切换 3D / 2.5D / 2D 视角"
            title={`当前 ${MAP_VIEW_CAMERA[viewMode].label} 视角，点击切换`}
            onClick={cycleViewMode}
          >
            <span className="cmap-ctrl-text">{MAP_VIEW_CAMERA[viewMode].label}</span>
          </button>
          <i className="cmap-ctrl-sep" aria-hidden="true" />
          <button
            type="button"
            className={`cmap-ctrl-item${mapTone === 'night' ? ' is-night-on' : ''}`}
            aria-label={mapTone === 'night' ? '切换地图为日景' : '切换地图为 3D 夜景'}
            title={mapTone === 'night' ? '当前 3D 夜景图，点击切日景' : '当前日景图，点击切 3D 夜景'}
            onClick={toggleMapTone}
          >
            {mapTone === 'night' ? <Moon /> : <Sun />}
          </button>
          <i className="cmap-ctrl-sep" aria-hidden="true" />
          <button
            type="button"
            className={`cmap-ctrl-item${locating ? ' is-locating' : ''}`}
            aria-label={locating ? '正在定位' : '定位我的当前位置'}
            title="定位当前位置"
            onClick={locateUserOnMap}
          >
            <LocateFixed />
          </button>
          <i className="cmap-ctrl-sep" aria-hidden="true" />
          <button
            type="button"
            className="cmap-ctrl-item"
            aria-label="重置地图视角"
            title="回到校区总览"
            onClick={resetMapCamera}
          >
            <RotateCcw />
          </button>
        </aside>
      ) : null}

      {/* 底部 Apple Maps 悬浮磨砂交互坞 */}
      <footer className="cmap-dock">
        {selectedPlace ? (
          <section className="cmap-detail" aria-label="已选地点详情">
            <div className="cmap-detail-handle" aria-hidden="true" />
            <div className="cmap-detail-head">
              <div className="cmap-detail-copy">
                <div className="cmap-detail-badges">
                  <span className="cmap-badge is-cat">{BUILDING_CATEGORY_LABEL[selectedPlace.category]}</span>
                  {selectedPlace.badge ? <span className="cmap-badge is-meta">{selectedPlace.badge}</span> : null}
                  {selectedDist != null ? (
                    <span className="cmap-badge is-dist">
                      {distanceLabel(selectedDist)}
                      {selectedWalk ? ` · ${selectedWalk}` : ''}
                    </span>
                  ) : !selectedPlace.approximate ? (
                    <button
                      type="button"
                      className="cmap-badge is-btn"
                      disabled={locating}
                      onClick={locateUserOnMap}
                    >
                      {locating ? '定位中…' : '定位测距'}
                    </button>
                  ) : null}
                </div>
                <h3>{selectedPlace.name}</h3>
                {focusHint ? <small className="cmap-focus-hint">{focusHint}</small> : null}
                {selectedPlace.desc ? <p className="cmap-detail-desc">{selectedPlace.desc}</p> : null}
              </div>
              <button
                type="button"
                className="cmap-detail-close"
                aria-label="关闭选中"
                onClick={() => {
                  haptic('light')
                  setSelectedPlace(null)
                  setFocusHint('')
                }}
              >
                <X />
              </button>
            </div>

            {selectedTodayClasses.length > 0 ? (
              <div className="cmap-detail-classes">
                {selectedTodayClasses.map((s) => (
                  <span key={s.id} className="cmap-class-chip">
                    第 {s.start}
                    {s.end > s.start ? `–${s.end}` : ''} 节 · {s.name}（{s.room}）
                  </span>
                ))}
              </div>
            ) : null}

            <div className="cmap-detail-actions">
              <button
                type="button"
                className="cmap-act-btn is-primary"
                onClick={() => void navigateWithAmapApp(selectedPlace.name, selectedPlace.center)}
              >
                <Navigation /> 高德导航
              </button>
              <button
                type="button"
                className="cmap-act-btn"
                onClick={() => void navigateWithBaiduApp(selectedPlace.name, selectedPlace.center)}
              >
                <Compass /> 百度导航
              </button>
              {selectedPlace.category === 'teaching' ? (
                <button
                  type="button"
                  className="cmap-act-btn"
                  onClick={() => {
                    haptic('light')
                    props.onOpenClassrooms(selectedPlace.name)
                  }}
                >
                  <DoorOpen /> 查空教室
                </button>
              ) : null}
              {selectedPlace.category === 'charger' ? (
                <button
                  type="button"
                  className="cmap-act-btn"
                  onClick={() => {
                    haptic('light')
                    if (selectedPlace.chargerKey) props.onOpenChargerDetail(selectedPlace.chargerKey)
                    else props.onOpenChargers()
                  }}
                >
                  <Zap /> 插口明细
                </button>
              ) : null}
              <button
                type="button"
                className="cmap-act-btn"
                onClick={() => {
                  haptic('light')
                  props.onOpenSchedule()
                }}
              >
                <CalendarDays /> 课表
              </button>
            </div>
          </section>
        ) : (
          <>
            {activeCategoryItems && activeCategoryItems.items.length > 0 ? (
              <section className="cmap-shelf" aria-label={`${activeCategoryItems.title}列表`}>
                <div className="cmap-shelf-head">
                  <b>
                    {activeCategoryItems.title}
                    <em>{activeCategoryItems.items.length} 处</em>
                  </b>
                  <button
                    type="button"
                    className="cmap-shelf-close"
                    aria-label="收起分类列表"
                    onClick={() => {
                      haptic('light')
                      setMapFilter('all')
                    }}
                  >
                    <X />
                  </button>
                </div>
                <div className="cmap-shelf-scroll">
                  {activeCategoryItems.items.map((item) => {
                    const chipDist =
                      userLocation && !item.approximate ? haversineMeters(userLocation, item.center) : null
                    return (
                      <button
                        key={item.id}
                        type="button"
                        className="cmap-poi-chip"
                        onClick={() => {
                          haptic('light')
                          setSelectedPlace(item)
                          setFocusHint('')
                        }}
                      >
                        <span>{item.name.replace(/快递点$|充电桩$/, '')}</span>
                        {chipDist != null ? <small>{distanceLabel(chipDist)}</small> : null}
                        {item.badge ? <em>{item.badge}</em> : null}
                      </button>
                    )
                  })}
                </div>
              </section>
            ) : null}

            <nav className="cmap-bar" aria-label="校园设施筛选与快捷入口">
              {expressPois.length > 0 ? (
                <button
                  type="button"
                  className={`cmap-bar-pill${mapFilter === 'express' ? ' is-active' : ''}`}
                  aria-pressed={mapFilter === 'express'}
                  onClick={() => togglePoiCategory('express')}
                >
                  <span className="cmap-pill-ico is-amber" aria-hidden="true">
                    <Package />
                  </span>
                  <span>快递</span>
                </button>
              ) : null}

              {chargerPois.length > 0 ? (
                <button
                  type="button"
                  className={`cmap-bar-pill${mapFilter === 'charger' ? ' is-active' : ''}`}
                  aria-pressed={mapFilter === 'charger'}
                  onClick={() => togglePoiCategory('charger')}
                >
                  <span className="cmap-pill-ico is-teal" aria-hidden="true">
                    <Zap />
                  </span>
                  <span>充电桩</span>
                  {chargers && chargers.total > 0 ? <em className="cmap-pill-count">{chargers.free}</em> : null}
                </button>
              ) : null}

              {bathPois.length > 0 ? (
                <button
                  type="button"
                  className={`cmap-bar-pill${mapFilter === 'bath' ? ' is-active' : ''}`}
                  aria-pressed={mapFilter === 'bath'}
                  onClick={() => togglePoiCategory('bath')}
                >
                  <span className="cmap-pill-ico is-cyan" aria-hidden="true">
                    <Droplets />
                  </span>
                  <span>澡堂</span>
                </button>
              ) : null}

              <i className="cmap-bar-sep" aria-hidden="true" />

              <button
                type="button"
                className="cmap-bar-pill"
                onClick={() => {
                  haptic('light')
                  props.onOpenClassrooms()
                }}
              >
                <span className="cmap-pill-ico is-blue" aria-hidden="true">
                  <DoorOpen />
                </span>
                <span>空教室</span>
              </button>

              <button
                type="button"
                className="cmap-bar-pill"
                onClick={() => {
                  haptic('light')
                  props.onOpenSchedule()
                }}
              >
                <span className="cmap-pill-ico is-indigo" aria-hidden="true">
                  <CalendarDays />
                </span>
                <span>日程</span>
              </button>
            </nav>
          </>
        )}
      </footer>
    </div>
  )
}
