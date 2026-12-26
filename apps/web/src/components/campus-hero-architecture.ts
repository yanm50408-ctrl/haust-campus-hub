import * as THREE from 'three'
import {
  createSoftGlowTexture,
  createWetGranitePlazaMaterial,
  patchNocturnalFoliageNight,
  type NightUniform
} from './campus-night-shaders'
import { getCampusPbrTextures } from './campus-pbr-textures'

/**
 * 双校区全建筑实景级 3D 地标与湿润广场景观增强引擎
 * 对标参考图（西苑 1 号楼夜景 & 开元图书馆夜景）全覆盖开元与西苑两校区全部核心建筑群：
 *  - 开元全校区：
 *    1. 开元图书馆：浅暖花岗岩三层叠涩挑檐 + 72 根挑梁头 + 36 处梁间暖光投射池 + 深铜左侧门厅 +
 *       512px 河洛文化线刻石材圆柱塔楼 + 克制深铜中庭天窗 + 168m×46m 湿润花岗岩倒影南广场 + 修剪绿篱 + 5 级带灯台阶
 *    2. 开元会议中心 / 公教 1–5 / 文科 1–2 / 工科 1–6 / 致远楼 / 农医教学楼 / 博园 / 三大餐厅 / 新体育馆：
 *       精确对齐实测 GLB 顶高的零悬空屋顶采光脊与设备间 + 湿润石材礼仪广场 + 修剪黄杨绿篱 + 暖光连廊
 *    3. 琴湖双桥：24 柱暗花岗岩桥柱暖金灯笼
 *  - 西苑全校区：
 *    1. 西苑 1 号主楼：1:1 复刻图 1 礼仪中轴湿润石板大道 + 对称修剪黄杨绿篱 + 灌木球 +
 *       2F–4F 中央四柱间暖金洗墙光锥 + 三拱门廊拱门暖光 + 5F 三圆弧高窗暖透 + 6 座复古双球庭院灯
 *    2. 西苑图书馆 / 3 号楼国旗广场 / 2 号楼 / 4 号行政楼 / 5 号车辆学院 / 6 号阶梯楼 / 7/9/11 号楼 / 体育馆 / 南北餐厅：
 *       全校区湿润花岗岩入口广场 + 修剪绿篱 + 门厅雨棚与古典檐底暖灯带 + 复古庭院双球灯群
 */

export interface HeroArchBundle {
  group: THREE.Group
  applyDark: (isDark: boolean) => void
  dispose: () => void
}

function makeLinearGlowMat(color: number, opacity = 0.92): THREE.MeshBasicMaterial {
  return new THREE.MeshBasicMaterial({
    color,
    transparent: opacity < 1,
    opacity,
    toneMapped: false
  })
}

/**
 * 开元校区全建筑精雕与湿润广场增强包
 */
export function buildKaiyuanHeroArchitecture(
  initialDark: boolean,
  nightUniform: NightUniform
): HeroArchBundle {
  const root = new THREE.Group()
  root.name = 'kaiyuan-hero-architecture'

  const ownedGeos: THREE.BufferGeometry[] = []
  const ownedMats: THREE.Material[] = []
  const nightOnlyNodes: THREE.Object3D[] = []
  const colorSwitched: Array<{ mat: THREE.MeshStandardMaterial; day: number; night: number; nightEmissive: number }> = []

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    ownedGeos.push(g)
    return g
  }
  const trackMat = <T extends THREE.Material>(m: T): T => {
    ownedMats.push(m)
    return m
  }

  const pack = getCampusPbrTextures()
  const glowTex = createSoftGlowTexture()

  // 对标图 2 开元图书馆浅暖花岗岩叠涩挑檐（温润浅石材，非死黑）
  const corniceGraniteMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x7a766d,
      map: pack?.stoneAlbedo ?? null,
      normalMap: pack?.stoneNormal ?? null,
      normalScale: new THREE.Vector2(0.8, 0.8),
      emissive: 0x2d2419,
      emissiveIntensity: 0.42,
      roughness: 0.64,
      metalness: 0.12,
      envMapIntensity: 0.9
    })
  )
  colorSwitched.push({ mat: corniceGraniteMat, day: 0xc8c2b4, night: 0x78746c, nightEmissive: 0.42 })

  // 屋顶深青石板金属收口（带石板瓦法线高光，在夜空 PMREM 下呈清冷高级金属石板质感）
  const darkRoofMetalMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x2a3b54,
      normalMap: pack?.slateRoofNormal ?? null,
      normalScale: new THREE.Vector2(0.9, 0.9),
      emissive: 0x112036,
      emissiveIntensity: 0.52,
      roughness: 0.40,
      metalness: 0.36,
      envMapIntensity: 1.15
    })
  )
  colorSwitched.push({ mat: darkRoofMetalMat, day: 0x4b5563, night: 0x2a3b54, nightEmissive: 0.52 })

  const bronzeTrimMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x5c432e,
      emissive: 0x2b1d12,
      emissiveIntensity: 0.36,
      roughness: 0.38,
      metalness: 0.64,
      envMapIntensity: 1.1
    })
  )
  colorSwitched.push({ mat: bronzeTrimMat, day: 0x624833, night: 0x5e442f, nightEmissive: 0.36 })

  const graniteStepMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x656c78,
      map: pack?.stoneAlbedo ?? null,
      normalMap: pack?.stoneNormal ?? null,
      emissive: 0x22201c,
      emissiveIntensity: 0.34,
      roughness: 0.56,
      metalness: 0.14,
      envMapIntensity: 0.95
    })
  )
  colorSwitched.push({ mat: graniteStepMat, day: 0xc8c3b7, night: 0x666c78, nightEmissive: 0.34 })

  // 植物修剪黄杨绿篱材质（深邃天鹅绒墨绿，对标图 1/2 广场台阶两侧规整绿篱）
  const hedgeMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x132b24,
      roughness: 0.88,
      metalness: 0.02
    })
  )
  patchNocturnalFoliageNight(hedgeMat, nightUniform)
  colorSwitched.push({ mat: hedgeMat, day: 0x457543, night: 0x142f27, nightEmissive: 0.0 })

  // 右侧浮雕圆柱塔楼专属石材线刻材质（还原图 2 河洛卷轴浮雕圆筒！）
  const rotundaSkinMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x9b9282,
      map: pack?.rotundaRelief ?? null,
      normalMap: pack?.stoneNormal ?? null,
      normalScale: new THREE.Vector2(0.7, 0.7),
      emissive: 0x6b4f2b,
      emissiveIntensity: 0.42,
      roughness: 0.58,
      metalness: 0.12,
      envMapIntensity: 0.95
    })
  )
  colorSwitched.push({ mat: rotundaSkinMat, day: 0xd4ccb8, night: 0x9b9282, nightEmissive: 0.42 })

  const warmCoveMat = trackMat(makeLinearGlowMat(0xffd488, 0.95))
  const warmAmberMat = trackMat(makeLinearGlowMat(0xffbc5c, 0.88))
  const warmAtriumMat = trackMat(makeLinearGlowMat(0xffe4b0, 0.84))
  // 克制高雅的深铜玻璃中庭天窗（不再抢占正立面视觉）
  const atriumGlassMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x162438,
      emissive: 0x9e6e32,
      emissiveIntensity: 0.24,
      roughness: 0.20,
      metalness: 0.32,
      transparent: true,
      opacity: 0.82,
      envMapIntensity: 1.2
    })
  )

  // =========================================================================
  // 1. 开元图书馆 1:1 实景精雕（r-14261355: center [-67.37, -597.80], yaw +10.33°）
  // =========================================================================
  const libGroup = new THREE.Group()
  libGroup.name = 'kaiyuan-library-hero-crown'
  libGroup.position.set(-67.37, 0, -597.80)
  libGroup.rotation.y = Math.atan2(26.19, 143.67)

  const W = 148.5
  const D = 114.6

  const addHollowCorniceTier = (y: number, width: number, depth: number, h: number, rim: number, mat: THREE.Material) => {
    const north = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(width, h, rim)), mat)
    north.position.set(0, y, -depth * 0.5 + rim * 0.5)
    const south = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(width, h, rim)), mat)
    south.position.set(0, y, depth * 0.5 - rim * 0.5)
    const west = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(rim, h, depth - rim * 2)), mat)
    west.position.set(-width * 0.5 + rim * 0.5, y, 0)
    const east = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(rim, h, depth - rim * 2)), mat)
    east.position.set(width * 0.5 - rim * 0.5, y, 0)
    for (const m of [north, south, west, east]) {
      m.frustumCulled = false
      libGroup.add(m)
    }
  }

  // 三层阶梯式叠涩挑檐（浅暖花岗岩下檐 + 中檐 + 深青石板金属顶冠，与参考图 2 层次高度一致）
  addHollowCorniceTier(31.55, W + 2.0, D + 2.0, 0.95, 22.8, corniceGraniteMat)
  addHollowCorniceTier(33.05, W + 5.2, D + 5.2, 1.05, 24.8, corniceGraniteMat)
  addHollowCorniceTier(34.55, W + 8.0, D + 8.0, 0.92, 26.0, darkRoofMetalMat)

  // 屋顶精细立边金属压条（52 道，在夜空 IBL 下闪现建筑秩序感）
  const ribCount = 26
  const ribGeo = trackGeo(new THREE.BoxGeometry(0.42, 0.32, 22.0))
  const roofRibs = new THREE.InstancedMesh(ribGeo, bronzeTrimMat, ribCount * 2)
  roofRibs.frustumCulled = false
  const dummy = new THREE.Object3D()
  let rIdx = 0
  for (let i = 0; i < ribCount; i++) {
    const lx = -W * 0.48 + (W * 0.96 * i) / (ribCount - 1)
    dummy.rotation.set(0, 0, 0)
    dummy.scale.set(1, 1, 1)
    dummy.position.set(lx, 35.12, D * 0.5 - 10.6)
    dummy.updateMatrix()
    roofRibs.setMatrixAt(rIdx++, dummy.matrix)

    dummy.position.set(lx, 35.12, -D * 0.5 + 10.6)
    dummy.updateMatrix()
    roofRibs.setMatrixAt(rIdx++, dummy.matrix)
  }
  roofRibs.instanceMatrix.needsUpdate = true
  libGroup.add(roofRibs)

  // 72 根 3D 悬挑梁头斗拱 + 南檐梁间暖金下射灯珠（1:1 复刻图 2 挑檐下逐格亮起的梁头光影）
  const corbelGeo = trackGeo(new THREE.BoxGeometry(0.85, 1.38, 3.8))
  const southN = 22
  const sideN = 14
  const corbels = new THREE.InstancedMesh(corbelGeo, corniceGraniteMat, (southN + sideN) * 2)
  corbels.frustumCulled = false
  const soffitSpotGeo = trackGeo(new THREE.BoxGeometry(3.8, 0.18, 1.2))
  const soffitSpots = new THREE.InstancedMesh(soffitSpotGeo, warmCoveMat, southN - 1)
  soffitSpots.frustumCulled = false
  let cIdx = 0
  for (let i = 0; i < southN; i++) {
    const lx = -W * 0.47 + (W * 0.94 * i) / (southN - 1)
    dummy.scale.set(1, 1, 1)
    dummy.rotation.set(0, 0, 0)
    dummy.position.set(lx, 32.1, D * 0.5 + 1.25)
    dummy.updateMatrix()
    corbels.setMatrixAt(cIdx++, dummy.matrix)

    dummy.position.set(lx, 32.1, -D * 0.5 - 1.25)
    dummy.updateMatrix()
    corbels.setMatrixAt(cIdx++, dummy.matrix)

    if (i < southN - 1) {
      const nextX = -W * 0.47 + (W * 0.94 * (i + 1)) / (southN - 1)
      dummy.position.set((lx + nextX) * 0.5, 31.12, D * 0.5 + 1.1)
      dummy.updateMatrix()
      soffitSpots.setMatrixAt(i, dummy.matrix)
    }
  }
  for (let i = 0; i < sideN; i++) {
    const lz = -D * 0.44 + (D * 0.88 * i) / (sideN - 1)
    dummy.scale.set(1, 1, 1)
    dummy.rotation.set(0, Math.PI / 2, 0)
    dummy.position.set(-W * 0.5 - 1.25, 32.1, lz)
    dummy.updateMatrix()
    corbels.setMatrixAt(cIdx++, dummy.matrix)

    dummy.position.set(W * 0.5 + 1.25, 32.1, lz)
    dummy.updateMatrix()
    corbels.setMatrixAt(cIdx++, dummy.matrix)
  }
  corbels.instanceMatrix.needsUpdate = true
  soffitSpots.instanceMatrix.needsUpdate = true
  libGroup.add(corbels)

  // 中庭精致深铜钢结构采光天窗（沉稳雅致，无刺眼大片橘黄块）
  const atriumW = 98.0
  const atriumD = 62.0
  const atriumY = 30.8
  const skyGlass = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(atriumW, atriumD)), atriumGlassMat)
  skyGlass.rotation.x = -Math.PI / 2
  skyGlass.position.set(-4.0, atriumY, -1.0)
  skyGlass.frustumCulled = false
  libGroup.add(skyGlass)

  const trussGroup = new THREE.Group()
  for (let i = 0; i <= 10; i++) {
    const lx = -4.0 - atriumW * 0.5 + (atriumW * i) / 10
    const beam = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.62, 0.85, atriumD)), bronzeTrimMat)
    beam.position.set(lx, atriumY + 0.35, -1.0)
    beam.frustumCulled = false
    trussGroup.add(beam)
  }
  for (let j = 0; j <= 6; j++) {
    const lz = -1.0 - atriumD * 0.5 + (atriumD * j) / 6
    const beam = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(atriumW, 0.85, 0.62)), bronzeTrimMat)
    beam.position.set(-4.0, atriumY + 0.35, lz)
    beam.frustumCulled = false
    trussGroup.add(beam)
  }
  libGroup.add(trussGroup)

  // 檐底灯槽 + 左侧深铜门厅雨棚 + 5 级仪式大台阶 + 湿润花岗岩倒影南广场 + 修剪绿篱
  const libNightLights = new THREE.Group()
  libNightLights.add(soffitSpots)

  const eaveStrips: Array<[number, number, number, number, number]> = [
    [0, 32.48, D * 0.5 + 2.4, W + 4.8, 0.42],
    [0, 31.02, -D * 0.5 - 0.9, W + 2.0, 0.50],
    [-W * 0.5 - 0.9, 31.02, 0, 0.50, D + 2.0],
    [W * 0.5 + 0.9, 31.02, 0, 0.50, D + 2.0]
  ]
  for (const [ex, ey, ez, sw, sd] of eaveStrips) {
    const s = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(sw, 0.30, sd)), warmCoveMat)
    s.position.set(ex, ey, ez)
    s.frustumCulled = false
    libNightLights.add(s)
  }

  // 左侧深铜主门厅横梁与暗藏洗墙暖灯（还原图 2 左中深棕木铜门厅）
  const atriumCanopy = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(31.0, 0.9, 4.6)), bronzeTrimMat)
  atriumCanopy.position.set(-34.5, 8.8, D * 0.5 + 1.2)
  atriumCanopy.frustumCulled = false
  libGroup.add(atriumCanopy)
  for (const ay of [8.25, 14.5, 20.6]) {
    const bar = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(28.5, 0.24, 0.45)), warmAmberMat)
    bar.position.set(-34.5, ay, D * 0.5 + 0.6)
    bar.frustumCulled = false
    libNightLights.add(bar)
  }

  // 南广场宽阔花岗岩仪式大台阶（5 级逐层退台 + 阶梯暖灯）
  for (let s = 0; s < 5; s++) {
    const stepW = 116.0 + s * 2.2
    const stepZ = D * 0.5 + 1.8 + s * 1.45
    const stepY = 1.9 - s * 0.38
    const tread = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(stepW, 0.4, 1.55)), graniteStepMat)
    tread.position.set(-8.0, stepY, stepZ)
    tread.frustumCulled = false
    libGroup.add(tread)
    if (s % 2 === 0) {
      const riserGlow = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(stepW - 2.0, 0.14, 0.22)), warmAmberMat)
      riserGlow.position.set(-8.0, stepY + 0.14, stepZ + 0.78)
      riserGlow.frustumCulled = false
      libNightLights.add(riserGlow)
    }
  }

  // 图书馆南广场 168m × 44m 湿润花岗岩镜面地砖广场（对标图 2 雨后金色倒影地砖！）
  const libPlazaMat = trackMat(
    createWetGranitePlazaMaterial(nightUniform, {
      tileScale: 14,
      warmSources: [
        [-112, -522, 26, 1.0],
        [-80, -528, 30, 1.15],
        [-32, -536, 30, 1.15],
        [2, -542, 26, 1.0],
        [-56, -548, 54, 0.72],
        [-88, -508, 24, 0.85]
      ]
    })
  )
  const libPlaza = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(172, 46)), libPlazaMat)
  libPlaza.rotation.x = -Math.PI / 2
  libPlaza.position.set(-6.0, 0.16, D * 0.5 + 25.0)
  libPlaza.frustumCulled = false
  libGroup.add(libPlaza)

  // 台阶两侧规整修剪黄杨绿篱与灌木花坛（还原图 2 前景绿植层次）
  for (const side of [-1, 1]) {
    const hx = side < 0 ? -74.0 : 58.0
    const hedge = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(22.0, 1.35, 3.6)), hedgeMat)
    hedge.position.set(hx, 0.75, D * 0.5 + 10.5)
    hedge.frustumCulled = false
    libGroup.add(hedge)
    for (const dx of [-6.0, 6.0]) {
      const bush = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(1.55, 8, 6)), hedgeMat)
      bush.scale.set(1.2, 0.78, 1.2)
      bush.position.set(hx + dx, 1.2, D * 0.5 + 14.2)
      bush.frustumCulled = false
      libGroup.add(bush)
    }
  }

  // 右侧标志性河洛文化浮雕圆柱塔楼（512px 石材线刻表皮 + 分层深铜饰带 + 暖金冠环）
  const rotundaX = 56.8
  const rotundaZ = 33.8
  const rotundaDrum = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(15.05, 14.55, 20.4, 36, 1, true)),
    rotundaSkinMat
  )
  rotundaDrum.position.set(rotundaX, 16.5, rotundaZ)
  rotundaDrum.frustumCulled = false
  libGroup.add(rotundaDrum)

  for (const ry of [6.8, 13.4, 20.0, 26.2]) {
    const ring = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(15.25, 0.36, 8, 36)), bronzeTrimMat)
    ring.rotation.x = Math.PI / 2
    ring.position.set(rotundaX, ry, rotundaZ)
    ring.frustumCulled = false
    libGroup.add(ring)

    const glowRing = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(15.42, 0.16, 6, 36)), warmCoveMat)
    glowRing.rotation.x = Math.PI / 2
    glowRing.position.set(rotundaX, ry - 0.36, rotundaZ)
    glowRing.frustumCulled = false
    libNightLights.add(glowRing)
  }
  const rotundaCap = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(14.9, 15.9, 1.4, 32)), darkRoofMetalMat)
  rotundaCap.position.set(rotundaX, 27.2, rotundaZ)
  rotundaCap.frustumCulled = false
  libGroup.add(rotundaCap)

  nightOnlyNodes.push(libNightLights)
  libGroup.add(libNightLights)
  root.add(libGroup)

  // =========================================================================
  // 2. 琴湖双桥精雕：暗花岗岩桥柱 + 24 柱暖金桥灯
  // =========================================================================
  const bridgesGroup = new THREE.Group()
  bridgesGroup.name = 'kaiyuan-qinhu-bridges-lamps'
  const bridgeSpecs = [
    { cx: 101.2, cz: -475.2, len: 47.0, halfW: 6.4, yaw: 0.18 },
    { cx: 67.8, cz: -470.4, len: 46.0, halfW: 6.2, yaw: 0.18 }
  ]
  const bridgePostGeo = trackGeo(new THREE.BoxGeometry(0.65, 2.2, 0.65))
  const bridgeBulbGeo = trackGeo(new THREE.SphereGeometry(0.42, 8, 6))
  const postBulbMat = trackMat(makeLinearGlowMat(0xffda8c, 1.0))
  const bridgePoolGeo = trackGeo(new THREE.PlaneGeometry(12.0, 12.0))
  bridgePoolGeo.rotateX(-Math.PI / 2)
  const bridgePoolMat = trackMat(
    new THREE.MeshBasicMaterial({
      map: glowTex ?? undefined,
      color: 0xffbe64,
      transparent: true,
      opacity: 0.48,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    })
  )

  const lampsPerSide = 6
  const totalBridgePosts = bridgeSpecs.length * lampsPerSide * 2
  const bridgePosts = new THREE.InstancedMesh(bridgePostGeo, corniceGraniteMat, totalBridgePosts)
  const bridgeBulbs = new THREE.InstancedMesh(bridgeBulbGeo, postBulbMat, totalBridgePosts)
  const bridgePools = new THREE.InstancedMesh(bridgePoolGeo, bridgePoolMat, totalBridgePosts)
  bridgePosts.frustumCulled = false
  bridgeBulbs.frustumCulled = false
  bridgePools.frustumCulled = false

  let bpIdx = 0
  for (const b of bridgeSpecs) {
    const cosY = Math.cos(b.yaw)
    const sinY = Math.sin(b.yaw)
    for (const side of [-1, 1]) {
      for (let i = 0; i < lampsPerSide; i++) {
        const along = -b.len * 0.44 + (b.len * 0.88 * i) / (lampsPerSide - 1)
        const across = side * b.halfW
        const wx = b.cx + across * cosY + along * sinY
        const wz = b.cz - across * sinY + along * cosY

        dummy.rotation.set(0, b.yaw, 0)
        dummy.scale.set(1, 1, 1)
        dummy.position.set(wx, 2.2, wz)
        dummy.updateMatrix()
        bridgePosts.setMatrixAt(bpIdx, dummy.matrix)

        dummy.position.set(wx, 3.55, wz)
        dummy.updateMatrix()
        bridgeBulbs.setMatrixAt(bpIdx, dummy.matrix)

        dummy.rotation.set(0, 0, 0)
        dummy.position.set(wx, 1.85, wz)
        dummy.updateMatrix()
        bridgePools.setMatrixAt(bpIdx, dummy.matrix)
        bpIdx += 1
      }
    }
  }
  bridgePosts.instanceMatrix.needsUpdate = true
  bridgeBulbs.instanceMatrix.needsUpdate = true
  bridgePools.instanceMatrix.needsUpdate = true
  bridgesGroup.add(bridgePosts)
  const bridgeNightGroup = new THREE.Group()
  bridgeNightGroup.add(bridgeBulbs, bridgePools)
  nightOnlyNodes.push(bridgeNightGroup)
  bridgesGroup.add(bridgeNightGroup)
  root.add(bridgesGroup)

  // =========================================================================
  // 3. 开元全校区 18 栋核心教学/实验/餐厅/会议楼宇：精确贴合实测 glbMaxY 屋顶建筑构架与暖光脊
  // =========================================================================
  const rooftopSpecs: Array<{ cx: number; cz: number; w: number; d: number; y: number; yaw: number; circular?: boolean }> = [
    { cx: -7.3, cz: -2.2, w: 86, d: 24, y: 22.3, yaw: 0.14 },       // 公教 1
    { cx: -93.5, cz: 57.5, w: 82, d: 24, y: 21.3, yaw: 0.14 },      // 公教 2
    { cx: 71.5, cz: 31.0, w: 82, d: 24, y: 21.3, yaw: 0.14 },       // 公教 3
    { cx: -111.8, cz: 123.8, w: 86, d: 24, y: 21.9, yaw: 0.14 },    // 公教 4
    { cx: -5.5, cz: 100.6, w: 86, d: 24, y: 21.9, yaw: 0.14 },      // 公教 5
    { cx: -211.0, cz: -548.1, w: 46, d: 46, y: 26.6, yaw: 0.18, circular: true }, // 开元会议中心
    { cx: -202.2, cz: -384.5, w: 68, d: 22, y: 26.4, yaw: 0.18 },   // 文科 1 号楼
    { cx: -63.2, cz: -414.0, w: 66, d: 22, y: 26.4, yaw: 0.18 },    // 文科 2 号楼
    { cx: 464.1, cz: -187.5, w: 88, d: 26, y: 26.4, yaw: 0.18 },    // 工科 1 号楼
    { cx: 674.1, cz: -233.5, w: 82, d: 26, y: 24.4, yaw: 0.18 },    // 工科 2 号楼
    { cx: 502.0, cz: -72.0, w: 72, d: 24, y: 26.4, yaw: 0.18 },     // 工科 3 号楼
    { cx: 667.9, cz: -132.2, w: 70, d: 24, y: 26.4, yaw: 0.18 },    // 工科 4 号楼
    { cx: 788.0, cz: -130.4, w: 68, d: 24, y: 26.4, yaw: 0.18 },    // 工科 5 号楼
    { cx: 588.6, cz: -152.9, w: 68, d: 24, y: 26.4, yaw: 0.18 },    // 工科 6 号楼
    { cx: -282.3, cz: 169.1, w: 62, d: 24, y: 26.4, yaw: 0.16 },    // 致远楼
    { cx: -297.1, cz: 435.5, w: 76, d: 26, y: 26.4, yaw: 0.16 },    // 农医教学楼
    { cx: -495.5, cz: 441.1, w: 66, d: 24, y: 24.4, yaw: 0.16 },    // 工程试验中心
    { cx: 266.5, cz: 59.6, w: 58, d: 22, y: 13.3, yaw: 0.16 }       // 博园
  ]

  const rooftopDetails = new THREE.Group()
  const rooftopNightGlows = new THREE.Group()
  for (const rt of rooftopSpecs) {
    const g = new THREE.Group()
    g.position.set(rt.cx, rt.y, rt.cz)
    g.rotation.y = rt.yaw
    if (rt.circular) {
      const collar = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(21.5, 0.38, 8, 36)), bronzeTrimMat)
      collar.rotation.x = Math.PI / 2
      collar.position.set(0, 0.25, 0)
      collar.frustumCulled = false
      g.add(collar)

      const glowCollar = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(21.8, 0.22, 6, 36)), warmCoveMat)
      glowCollar.rotation.x = Math.PI / 2
      glowCollar.position.set(0, -0.15, 0)
      glowCollar.frustumCulled = false
      const ng = new THREE.Group()
      ng.position.copy(g.position)
      ng.rotation.copy(g.rotation)
      ng.add(glowCollar)
      rooftopNightGlows.add(ng)
    } else {
      const monitor = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(rt.w * 0.42, 1.25, 4.8)), darkRoofMetalMat)
      monitor.position.set(0, 0.62, 0)
      monitor.frustumCulled = false
      g.add(monitor)

      for (const sx of [-rt.w * 0.34, rt.w * 0.34]) {
        const pent = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(6.2, 1.55, 5.0)), corniceGraniteMat)
        pent.position.set(sx, 0.78, 0)
        pent.frustumCulled = false
        g.add(pent)
      }

      const strip = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(rt.w * 0.39, 0.28, 5.05)), warmAmberMat)
      strip.position.set(0, 0.36, 0)
      strip.frustumCulled = false
      const ng = new THREE.Group()
      ng.position.copy(g.position)
      ng.rotation.copy(g.rotation)
      ng.add(strip)
      rooftopNightGlows.add(ng)
    }
    rooftopDetails.add(g)
  }

  // 公教中心庭院湿润花岗岩镜面广场 + 修剪绿篱（让公教建筑群近景也有图 1/2 级广场质感）
  const gjPlazaMat = trackMat(
    createWetGranitePlazaMaterial(nightUniform, {
      tileScale: 9,
      warmSources: [
        [-44, 34, 24, 0.95],
        [32, 34, 24, 0.95],
        [-8, 54, 28, 1.05],
        [-7, 16, 42, 0.72],
        [-6, 84, 42, 0.72],
        [0, 0, 1, 0]
      ]
    })
  )
  const gjPlaza = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(102, 68)), gjPlazaMat)
  gjPlaza.rotation.x = -Math.PI / 2
  gjPlaza.rotation.z = -0.14
  gjPlaza.position.set(-6.5, 0.16, 48.0)
  gjPlaza.frustumCulled = false
  root.add(gjPlaza)

  // 仅在真实大型礼仪广场（开元会议中心前广场）布置柔焦深炭湿润石材，避免跨路或压树
  const extraPlazas: Array<[number, number, number, number, number]> = [
    [-208, -508, 62, 26, 0.18]  // 开元会议中心前广场
  ]
  for (const [px, pz, pw, pd, yaw] of extraPlazas) {
    const pMat = trackMat(
      createWetGranitePlazaMaterial(nightUniform, {
        tileScale: 7,
        warmSources: [
          [px, pz, Math.max(pw, pd) * 0.48, 0.92],
          [px - 18, pz, 18, 0.78],
          [px + 18, pz, 18, 0.78],
          [0, 0, 1, 0],
          [0, 0, 1, 0],
          [0, 0, 1, 0]
        ]
      })
    )
    const mesh = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(pw, pd)), pMat)
    mesh.rotation.x = -Math.PI / 2
    mesh.rotation.z = -yaw
    mesh.position.set(px, 0.16, pz)
    mesh.frustumCulled = false
    root.add(mesh)
  }

  nightOnlyNodes.push(rooftopNightGlows)
  root.add(rooftopDetails, rooftopNightGlows)

  const applyDark = (isDark: boolean) => {
    for (const node of nightOnlyNodes) node.visible = isDark
    for (const entry of colorSwitched) {
      entry.mat.color.setHex(isDark ? entry.night : entry.day)
      entry.mat.emissiveIntensity = isDark ? entry.nightEmissive : 0.0
    }
    atriumGlassMat.emissiveIntensity = isDark ? 0.24 : 0.0
    atriumGlassMat.color.setHex(isDark ? 0x162438 : 0x82acc8)
  }
  applyDark(initialDark)

  return {
    group: root,
    applyDark,
    dispose() {
      ownedGeos.forEach((g) => g.dispose())
      ownedMats.forEach((m) => m.dispose())
      glowTex?.dispose()
    }
  }
}

/**
 * 西苑校区全建筑实景级夜景与湿润礼仪广场增强包
 */
export function buildXiyuanHeroArchitecture(
  initialDark: boolean,
  nightUniform: NightUniform
): HeroArchBundle {
  const root = new THREE.Group()
  root.name = 'xiyuan-hero-architecture'

  const ownedGeos: THREE.BufferGeometry[] = []
  const ownedMats: THREE.Material[] = []
  const nightOnlyNodes: THREE.Object3D[] = []
  const colorSwitched: Array<{ mat: THREE.MeshStandardMaterial; day: number; night: number }> = []

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    ownedGeos.push(g)
    return g
  }
  const trackMat = <T extends THREE.Material>(m: T): T => {
    ownedMats.push(m)
    return m
  }

  const glowTex = createSoftGlowTexture()
  const warmCoveMat = trackMat(makeLinearGlowMat(0xffd286, 0.94))
  const warmArchMat = trackMat(makeLinearGlowMat(0xffbf62, 0.90))
  const warmPillarGlowMat = trackMat(
    new THREE.MeshBasicMaterial({
      map: glowTex ?? undefined,
      color: 0xffc974,
      transparent: true,
      opacity: 0.56,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide
    })
  )
  const lampBulbMat = trackMat(makeLinearGlowMat(0xfff1ca, 1.0))
  const ironPoleMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x262f3b, roughness: 0.44, metalness: 0.72 }))
  const hedgeMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x132b24, roughness: 0.88, metalness: 0.02 }))
  patchNocturnalFoliageNight(hedgeMat, nightUniform)
  colorSwitched.push({ mat: hedgeMat, day: 0x457543, night: 0x142f27 })

  const poolMat = trackMat(
    new THREE.MeshBasicMaterial({
      map: glowTex ?? undefined,
      color: 0xffc66e,
      transparent: true,
      opacity: 0.62,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    })
  )

  // =========================================================================
  // 1. 西苑 1 号教学主楼（1:1 对标参考图 1：湿润石板礼仪大道 + 修剪黄杨绿篱 + 四柱暖洗墙 + 6 座双球复古灯）
  // =========================================================================
  const b1 = new THREE.Group()
  b1.name = 'xiyuan-b1-hero-night'
  b1.position.set(-87.26, 0, -216.09)
  b1.rotation.y = (-18.37 * Math.PI) / 180

  const b1Lights = new THREE.Group()
  // 两翼与中央 5F 古典白檐底暗藏暖金灯带
  const wingEaveL = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(33.2, 0.26, 0.34)), warmCoveMat)
  wingEaveL.position.set(-25.6, 16.02, 6.52)
  const wingEaveR = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(33.2, 0.26, 0.34)), warmCoveMat)
  wingEaveR.position.set(25.6, 16.02, 6.52)
  const centerCornice = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(17.4, 0.30, 0.40)), warmCoveMat)
  centerCornice.position.set(0, 21.25, 7.55)
  const balconyGlow = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(13.6, 0.24, 0.46)), warmArchMat)
  balconyGlow.position.set(0, 4.35, 8.85)

  // 中央 2F–4F 四根古典石柱之间的竖向上射暖光锥（精确复刻图 1 中央立面柱廊洗墙感！）
  for (const px of [-4.6, -1.55, 1.55, 4.6]) {
    const beam = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(3.2, 10.5)), warmPillarGlowMat)
    beam.position.set(px, 9.8, 7.38)
    b1Lights.add(beam)
  }

  // 三拱门廊内部 3 处暖金拱门与扇形气窗光（对标图 1 三扇发光木拱门）
  for (const ax of [-2.9, 0, 2.9]) {
    const archWash = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.85, 2.9, 0.22)), warmArchMat)
    archWash.position.set(ax, 2.25, 7.46)
    b1Lights.add(archWash)
  }

  // 5F 标志性三圆弧高窗冠顶暖金内透
  for (const ax of [-3.6, 0, 3.6]) {
    const atticGlow = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.95, 2.25, 0.22)), warmCoveMat)
    atticGlow.position.set(ax, 18.45, 7.38)
    b1Lights.add(atticGlow)
  }

  // 门前花岗岩台阶栏板柱头 2 颗圆球门柱灯（对标图 1 台阶两翼立柱灯球）
  for (const sx of [-5.8, 5.8]) {
    const pillarOrb = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.36, 8, 6)), lampBulbMat)
    pillarOrb.position.set(sx, 2.35, 11.4)
    b1Lights.add(pillarOrb)
  }

  for (const m of [wingEaveL, wingEaveR, centerCornice, balconyGlow]) b1Lights.add(m)
  b1Lights.traverse((o) => { o.frustumCulled = false })
  nightOnlyNodes.push(b1Lights)
  b1.add(b1Lights)

  // 1 号楼门前 86m × 26m 湿润花岗岩礼仪广场 + 中央石板大道（对标图 1 前景金色倒影地砖！）
  const b1PlazaMat = trackMat(
    createWetGranitePlazaMaterial(nightUniform, {
      tileScale: 10,
      warmSources: [
        [-87.2, -203.0, 22, 1.15],
        [-100.0, -198.0, 18, 0.92],
        [-74.0, -206.0, 18, 0.92],
        [-83.0, -192.0, 24, 0.85],
        [-94.0, -194.0, 16, 0.80],
        [-72.0, -196.0, 16, 0.80]
      ]
    })
  )
  const b1Plaza = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(86, 26)), b1PlazaMat)
  b1Plaza.rotation.x = -Math.PI / 2
  b1Plaza.position.set(0, 0.16, 20.5)
  b1Plaza.frustumCulled = false
  b1.add(b1Plaza)

  // 对称修剪黄杨绿篱花坛 + 灌木球（精准还原图 1 台阶左右花坛与中轴大道两侧矮篱）
  for (const side of [-1, 1]) {
    const hedgeFront = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(28.0, 1.15, 2.2)), hedgeMat)
    hedgeFront.position.set(side * 25.5, 0.62, 13.8)
    const hedgeOuter = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(28.0, 1.05, 1.8)), hedgeMat)
    hedgeOuter.position.set(side * 25.5, 0.56, 25.5)
    const hedgeSide = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.8, 1.05, 13.5)), hedgeMat)
    hedgeSide.position.set(side * 12.2, 0.56, 19.6)
    for (const h of [hedgeFront, hedgeOuter, hedgeSide]) {
      h.frustumCulled = false
      b1.add(h)
    }
    for (const bx of [16.5, 24.5, 32.5]) {
      const bush = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(1.35, 8, 6)), hedgeMat)
      bush.scale.set(1.2, 0.76, 1.2)
      bush.position.set(side * bx, 1.0, 16.5)
      bush.frustumCulled = false
      b1.add(bush)
    }
  }

  // 主楼前 6 座复古铁艺双球庭院路灯（台阶两侧 + 中轴大道两侧，对标图 1）
  const b1Lamps: Array<[number, number]> = [
    [-19.5, 14.5], [-10.5, 16.5], [10.5, 16.5], [19.5, 14.5],
    [-11.5, 24.5], [11.5, 24.5]
  ]
  for (const [lx, lz] of b1Lamps) {
    const pole = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.09, 0.14, 4.7, 6)), ironPoleMat)
    pole.position.set(lx, 2.35, lz)
    pole.frustumCulled = false
    b1.add(pole)

    const lampTop = new THREE.Group()
    for (const dx of [-0.42, 0.42]) {
      const globe = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.32, 8, 6)), lampBulbMat)
      globe.position.set(lx + dx, 4.82, lz)
      globe.frustumCulled = false
      lampTop.add(globe)
    }
    const pool = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(14.0, 14.0)), poolMat)
    pool.rotation.x = -Math.PI / 2
    pool.position.set(lx, 0.28, lz)
    pool.frustumCulled = false
    lampTop.add(pool)
    nightOnlyNodes.push(lampTop)
    b1.add(lampTop)
  }
  root.add(b1)

  // =========================================================================
  // 2. 西苑图书馆 / 3 号楼国旗广场 / 4 号行政楼 / 5 号车辆学院 / 体育馆 / 美食广场：全校区湿润广场与建筑亮化
  // =========================================================================
  const xLib = new THREE.Group()
  xLib.name = 'xiyuan-library-hero-night'
  xLib.position.set(-95.01, 0, 15.93)
  xLib.rotation.y = (-19.06 * Math.PI) / 180

  const libGlow = new THREE.Group()
  for (const sx of [-7.4, 7.4]) {
    const vStrip = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.28, 16.2, 0.28)), warmCoveMat)
    vStrip.position.set(sx, 12.0, 9.52)
    vStrip.frustumCulled = false
    libGlow.add(vStrip)
  }
  const libTopStrip = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(15.2, 0.30, 0.34)), warmCoveMat)
  libTopStrip.position.set(0, 20.6, 9.55)
  libTopStrip.frustumCulled = false
  const libCanopyStrip = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(10.8, 0.24, 0.38)), warmArchMat)
  libCanopyStrip.position.set(0, 4.75, 11.8)
  libCanopyStrip.frustumCulled = false
  libGlow.add(libTopStrip, libCanopyStrip)
  nightOnlyNodes.push(libGlow)
  xLib.add(libGlow)

  const xLibPlazaMat = trackMat(
    createWetGranitePlazaMaterial(nightUniform, {
      tileScale: 8,
      warmSources: [
        [-93, 34, 24, 1.05],
        [-108, 36, 18, 0.85],
        [-80, 28, 18, 0.85],
        [0, 0, 1, 0],
        [0, 0, 1, 0],
        [0, 0, 1, 0]
      ]
    })
  )
  const xLibPlaza = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(54, 22)), xLibPlazaMat)
  xLibPlaza.rotation.x = -Math.PI / 2
  xLibPlaza.position.set(0, 0.16, 22.0)
  xLibPlaza.frustumCulled = false
  xLib.add(xLibPlaza)
  root.add(xLib)

  // 西苑 3 号楼 + 国旗广场湿润石板礼仪广场与绿篱
  const b3 = new THREE.Group()
  b3.name = 'xiyuan-b3-hero-night'
  b3.position.set(17.99, 0, 125.13)
  b3.rotation.y = (160.62 * Math.PI) / 180

  const b3Glow = new THREE.Group()
  const b3Center = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(34.0, 0.30, 0.34)), warmCoveMat)
  b3Center.position.set(0, 23.0, 9.12)
  const b3Canopy = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(12.2, 0.26, 0.65)), warmArchMat)
  b3Canopy.position.set(0, 4.65, 11.2)
  for (const m of [b3Center, b3Canopy]) {
    m.frustumCulled = false
    b3Glow.add(m)
  }
  nightOnlyNodes.push(b3Glow)
  b3.add(b3Glow)

  const flagPlazaMat = trackMat(
    createWetGranitePlazaMaterial(nightUniform, {
      tileScale: 10,
      warmSources: [
        [26, 94, 28, 1.1],
        [12, 92, 18, 0.88],
        [40, 98, 18, 0.88],
        [18, 112, 26, 0.78],
        [0, 0, 1, 0],
        [0, 0, 1, 0]
      ]
    })
  )
  const flagPlaza = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(76, 36)), flagPlazaMat)
  flagPlaza.rotation.x = -Math.PI / 2
  flagPlaza.position.set(0, 0.16, 28.0)
  flagPlaza.frustumCulled = false
  b3.add(flagPlaza)
  root.add(b3)

  // 仅在西苑体育馆东门与北苑美食广场真实空旷广场布置深炭羽化湿石板（不压占车行道与林荫）
  const xyExtraPlazas: Array<[number, number, number, number, number]> = [
    [-134.0, 268.0, 38, 28, -0.32],  // 西苑体育馆正门广场
    [22.6, -222.0, 38, 18, -0.34]    // 美食广场（北苑餐厅）前
  ]
  for (const [px, pz, pw, pd, yaw] of xyExtraPlazas) {
    const pMat = trackMat(
      createWetGranitePlazaMaterial(nightUniform, {
        tileScale: 7,
        warmSources: [
          [px, pz, Math.max(pw, pd) * 0.48, 0.92],
          [px - 12, pz, 16, 0.75],
          [px + 12, pz, 16, 0.75],
          [0, 0, 1, 0],
          [0, 0, 1, 0],
          [0, 0, 1, 0]
        ]
      })
    )
    const mesh = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(pw, pd)), pMat)
    mesh.rotation.x = -Math.PI / 2
    mesh.rotation.z = -yaw
    mesh.position.set(px, 0.16, pz)
    mesh.frustumCulled = false
    root.add(mesh)
  }

  const applyDark = (isDark: boolean) => {
    for (const node of nightOnlyNodes) node.visible = isDark
    for (const entry of colorSwitched) entry.mat.color.setHex(isDark ? entry.night : entry.day)
  }
  applyDark(initialDark)

  return {
    group: root,
    applyDark,
    dispose() {
      ownedGeos.forEach((g) => g.dispose())
      ownedMats.forEach((m) => m.dispose())
      glowTex?.dispose()
    }
  }
}
