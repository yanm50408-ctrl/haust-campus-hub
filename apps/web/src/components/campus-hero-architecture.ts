import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import type { KaiyuanReflections } from './kaiyuan-reflections'
import { addPathLighting, shadeCanopy } from './kaiyuan-landscape'
import * as THREE from 'three'
import {
  createSoftGlowTexture,
  createWetGranitePlazaMaterial,
  patchArchitecturalRoofNight,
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
  nightUniform: NightUniform,
  reflections: KaiyuanReflections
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

  // 对标图 2 开元图书馆浅暖花岗岩叠涩挑檐（纯哑光凿面石材，彻底消除光滑塑料光泽）
  const corniceGraniteMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x867e72,
      map: pack?.stoneAlbedo ?? null,
      normalMap: pack?.stoneNormal ?? null,
      normalScale: new THREE.Vector2(1.15, 1.15),
      emissive: 0x261d14,
      emissiveIntensity: 0.08,
      roughness: 0.86,
      metalness: 0.0,
      envMapIntensity: 0.26
    })
  )
  colorSwitched.push({ mat: corniceGraniteMat, day: 0xc8c2b4, night: 0x847c70, nightEmissive: 0.08 })

  // 屋顶深炭直立锁边金属收口（采用世界米制 PBR 屋面着色器，彻底杜绝 Box UV 拉伸横纹与塑料反光！）
  const darkRoofMetalMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x1a2028,
      emissive: 0x000000,
      emissiveIntensity: 0.0,
      roughness: 0.72,
      metalness: 0.08,
      envMapIntensity: 0.52
    })
  )
  patchArchitecturalRoofNight(darkRoofMetalMat, nightUniform, { isPitched: false, isLandmark: true })
  colorSwitched.push({ mat: darkRoofMetalMat, day: 0x4b5563, night: 0x1a2028, nightEmissive: 0.0 })

  const bronzeTrimMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x3b2b1e,
      emissive: 0x1a1109,
      emissiveIntensity: 0.06,
      roughness: 0.34,
      metalness: 0.72,
      envMapIntensity: 1.35
    })
  )
  colorSwitched.push({ mat: bronzeTrimMat, day: 0x624833, night: 0x3b2b1e, nightEmissive: 0.06 })

  const graniteStepMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x565b63,
      map: pack?.stoneAlbedo ?? null,
      normalMap: pack?.stoneNormal ?? null,
      normalScale: new THREE.Vector2(0.95, 0.95),
      emissive: 0x181410,
      emissiveIntensity: 0.06,
      roughness: 0.80,
      metalness: 0.0,
      envMapIntensity: 0.30
    })
  )
  colorSwitched.push({ mat: graniteStepMat, day: 0xc8c3b7, night: 0x565b63, nightEmissive: 0.06 })

  // 植物修剪黄杨绿篱材质（深沉自然橄榄暗绿，零薄荷塑料味）
  const hedgeMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x384a2d,
      roughness: 0.96,
      metalness: 0.0,
      envMapIntensity: 0.12
    })
  )
  shadeCanopy(hedgeMat, nightUniform)
  colorSwitched.push({ mat: hedgeMat, day: 0x457d42, night: 0x384a2d, nightEmissive: 0.0 })

  // 右侧浮雕圆柱塔楼专属石材线刻材质（哑光凿面石材，保留雕塑凹凸阴影层次！）
  const rotundaSkinMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x948b7c,
      map: pack?.rotundaRelief ?? null,
      normalMap: pack?.stoneNormal ?? null,
      normalScale: new THREE.Vector2(1.05, 1.05),
      emissive: 0x564432,
      emissiveIntensity: 0.22,
      roughness: 0.86,
      metalness: 0.0,
      envMapIntensity: 0.28
    })
  )
  colorSwitched.push({ mat: rotundaSkinMat, day: 0xd4ccb8, night: 0x948b7c, nightEmissive: 0.22 })

  rotundaSkinMat.emissiveMap = pack?.rotundaRelief ?? null
  const warmCoveMat = trackMat(makeLinearGlowMat(0xffd488, 0.88))
  const warmAmberMat = trackMat(makeLinearGlowMat(0xffbc5c, 0.72))
  const subtleMonitorGlowMat = trackMat(makeLinearGlowMat(0xffc978, 0.34))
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
    const northRim = depth * .5 - 32
    const southRim = depth * .5 - 23.7
    const north = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(width, h, northRim)), mat)
    north.position.set(0, y, -depth * 0.5 + northRim * 0.5)
    const south = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(width, h, southRim)), mat)
    south.position.set(0, y, depth * 0.5 - southRim * 0.5)
    const west = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(rim, h, 55.7)), mat)
    west.position.set(-width * 0.5 + rim * 0.5, y, -4.15)
    const east = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(rim, h, 55.7)), mat)
    east.position.set(width * 0.5 - rim * 0.5, y, -4.15)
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

  // 双坡采光顶。每片玻璃按自身朝向计算反射，钢架与玻璃共享同一坡度。
  const skylightWidth = 104
  const slopeLength = 28.25
  atriumGlassMat.transparent = false
  atriumGlassMat.opacity = 1
  atriumGlassMat.roughness = .13
  atriumGlassMat.metalness = .48
  atriumGlassMat.envMapIntensity = .85
  atriumGlassMat.onBeforeCompile = shader => {
    shader.uniforms.uNight = nightUniform
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec2 vPane;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvPane = uv * vec2(20.,8.);')
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform float uNight;\nvarying vec2 vPane;')
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        vec2 cell = floor(vPane);
        float pane = fract(52.982 * fract(dot(cell,vec2(.06711,.00584))));
        vec2 edge = abs(fract(vPane) - .5);
        float frame = 1. - smoothstep(.444,.498,max(edge.x,edge.y));
        float fresnel = pow(1.-abs(dot(normal,normalize(vViewPosition))), 3.);
        float wash = .3 + .23*smoothstep(.52,1.,pane) + .32*sin(cell.x*.7+cell.y*.15);
        vec3 light = mix(vec3(.012,.036,.065),vec3(.157,.066,.02),wash);
        totalEmissiveRadiance = frame * (light * uNight + vec3(.035,.076,.12)*fresnel);
        diffuseColor.rgb *= mix(.34,.78+.22*pane,frame);
      `)
  }
  const panes = trackGeo(new THREE.PlaneGeometry(skylightWidth, slopeLength))
  const chord = trackGeo(new THREE.BoxGeometry(.33, slopeLength, .55))
  const purlin = trackGeo(new THREE.BoxGeometry(skylightWidth, .29, .38))
  for (const side of [-1, 1]) {
    const roof = new THREE.Group()
    const pitch = Math.atan2(3.2, 28.07)
    roof.rotation.x = -Math.PI / 2 + side * pitch
    roof.position.set(0, 31.86, -4.15 + side * 14.035)
    roof.add(new THREE.Mesh(panes, atriumGlassMat))
    const beams = new THREE.InstancedMesh(chord, bronzeTrimMat, 11)
    for (let i = 0; i <= 10; i++) {
      beams.setMatrixAt(i, new THREE.Matrix4().makeTranslation(skylightWidth * (i/10 - .5), 0, .18))
    }
    const rails = new THREE.InstancedMesh(purlin, bronzeTrimMat, 5)
    for (let i = 0; i <= 4; i++) {
      rails.setMatrixAt(i, new THREE.Matrix4().makeTranslation(0, slopeLength * (i/4 - .5), .15))
    }
    roof.add(beams, rails)
    libGroup.add(roof)
  }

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

  // 门厅、侧柱与台阶连成一体。批量提交重复构件，避免每道窗挺单独绘制。
  const landing = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(116, 2.05, 12.6)), graniteStepMat)
  landing.position.set(-8, 1.05, 52.15)
  libGroup.add(landing)
  const entryX = -39.2
  const portalGlass = trackMat(new THREE.MeshStandardMaterial({
    color: 0x244a63, emissive: 0xffb962, roughness: .14, metalness: .36, envMapIntensity: 1.25
  }))
  const doors = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(23, 6.1, .45)), portalGlass)
  doors.position.set(entryX, 5.13, 53.74)
  libGroup.add(doors)
  const canopy = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(30, .74, 8.5)), bronzeTrimMat)
  canopy.position.set(entryX, 8.65, 56.2)
  libGroup.add(canopy)
  const front = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(29.5, .18, .22)), warmCoveMat)
  front.position.set(entryX, 8.44, 60.53)
  libNightLights.add(front)
  const columns = new THREE.InstancedMesh(trackGeo(new THREE.BoxGeometry(.78, 6.35, .78)), corniceGraniteMat, 4)
  for (const [index, offset] of [-13.8, -6.9, 6.9, 13.8].entries()) {
    columns.setMatrixAt(index, new THREE.Matrix4().makeTranslation(entryX + offset, 5.18, 58))
  }
  libGroup.add(columns)
  const jambs = new THREE.InstancedMesh(trackGeo(new THREE.BoxGeometry(.22, 6.1, .32)), bronzeTrimMat, 13)
  for (let i = 0; i <= 12; i++) {
    jambs.setMatrixAt(i, new THREE.Matrix4().makeTranslation(entryX - 11.5 + i * 23 / 12, 5.13, 54.1))
  }
  libGroup.add(jambs)
  const panel = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(10.9, 17.6, .64)), bronzeTrimMat)
  panel.position.set(entryX, 17.55, 50.1)
  libGroup.add(panel)
  const flutes = new THREE.InstancedMesh(trackGeo(new THREE.BoxGeometry(.22, 17.5, .4)), bronzeTrimMat, 14)
  for (let i = 0; i < 14; i++) {
    const side = i < 7 ? -1 : 1
    flutes.setMatrixAt(i, new THREE.Matrix4().makeTranslation(entryX + side * (2.85 + (i % 7) * .42), 17.55, 50.48))
  }
  libGroup.add(flutes)
  let lettering: THREE.CanvasTexture | undefined
  if (typeof document !== 'undefined') {
    const canvas = document.createElement('canvas')
    canvas.width = 160
    canvas.height = 512
    const ctx = canvas.getContext('2d')
    if (ctx) {
      ctx.fillStyle = '#fff0be'
      ctx.font = 'bold 128px KaiTi, STKaiti, serif'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      Array.from('图书馆').forEach((char, i) => ctx.fillText(char, 80, 92 + i * 164))
      lettering = new THREE.CanvasTexture(canvas)
      lettering.colorSpace = THREE.SRGBColorSpace
      const face = trackMat(new THREE.MeshBasicMaterial({
        map: lettering, toneMapped: false, transparent: true, depthWrite: false
      }))
      const plaque = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(4.3, 14.7)), face)
      plaque.position.set(entryX, 17.55, 50.46)
      libGroup.add(plaque)
    }
  }

  // 南广场宽阔花岗岩仪式大台阶（5 级逐层退台 + 阶梯暖灯）
  for (let s = 0; s < 5; s++) {
    const stepW = 116.0 + s * 2.2
    const stepZ = D * 0.5 + 1.8 + s * 1.45
    const stepY = 1.9 - s * 0.37
    const tread = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(stepW, 0.4, 1.55)), graniteStepMat)
    tread.position.set(-8.0, stepY, stepZ)
    tread.frustumCulled = false
    libGroup.add(tread)
    if (s % 2 === 0) {
      const riserGlow = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(stepW - 2.0, 0.095, 0.16)), warmAmberMat)
      riserGlow.position.set(-8.0, stepY + 0.07, stepZ + 0.8)
      riserGlow.frustumCulled = false
      libNightLights.add(riserGlow)
    }
  }

  // 图书馆南广场 174m × 46m 柔边羽化湿润花岗岩镜面地砖广场（对标图 2 雨后金色倒影地砖，无缝融入夜景！）
  const libPlazaMat = trackMat(reflections.surface('granite', nightUniform, { feather: true, sheenBoost: 1.15 }))
  const libPlaza = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(174, 46)), libPlazaMat)
  libPlaza.rotation.x = -Math.PI / 2
  libPlaza.position.set(-6.0, 0.16, D * 0.5 + 25.0)
  libGroup.add(libPlaza)
  reflections.register(libPlaza)

  // 台阶两侧规整修剪黄杨绿篱石砌花坛 + 有机造型灌木丛（斑驳翠绿 shadeCanopy，彻底根除黑块！）
  const kyShrubGeo = trackGeo(new THREE.IcosahedronGeometry(1.0, 1))
  for (const side of [-1, 1]) {
    const hx = side < 0 ? -74.0 : 58.0
    const curb = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(22.6, 0.36, 4.1)), graniteStepMat)
    curb.position.set(hx, 0.22, D * 0.5 + 10.5)
    curb.frustumCulled = false
    const hedge = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(21.6, 0.92, 3.3)), hedgeMat)
    hedge.position.set(hx, 0.78, D * 0.5 + 10.5)
    hedge.castShadow = true
    hedge.receiveShadow = true
    hedge.frustumCulled = false
    libGroup.add(curb, hedge)
    for (const dx of [-6.5, 0.0, 6.5]) {
      const bush = new THREE.Mesh(kyShrubGeo, hedgeMat)
      bush.scale.set(1.65, 0.92, 1.45)
      bush.position.set(hx + dx, 1.05, D * 0.5 + 13.8)
      bush.rotation.y = dx * 0.6 + side
      bush.castShadow = true
      bush.frustumCulled = false
      libGroup.add(bush)
    }
  }

  // 右侧标志性河洛文化浮雕圆柱塔楼（512px 石材线刻表皮 + 分层深铜饰带 + 暖金冠环）
  const rotundaX = 62.42
  const rotundaZ = 38.77
  const rotundaDrum = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(14.21, 14.21, 20.4, 64, 1, true)),
    rotundaSkinMat
  )
  rotundaDrum.position.set(rotundaX, 16.5, rotundaZ)
  rotundaDrum.frustumCulled = false
  libGroup.add(rotundaDrum)

  for (const ry of [6.8, 13.4, 20.0, 26.2]) {
    const ring = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(14.32, 0.23, 8, 64)), bronzeTrimMat)
    ring.rotation.x = Math.PI / 2
    ring.position.set(rotundaX, ry, rotundaZ)
    ring.frustumCulled = false
    libGroup.add(ring)

    const glowRing = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(14.39, 0.12, 6, 64)), warmCoveMat)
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
    { cx: 95.70, cz: -477.89, len: 46.08, halfW: 4.15, yaw: 0.169, rise: 2.03 },
    { cx: 71.83, cz: -474.44, len: 44.79, halfW: 4.15, yaw: 0.177, rise: 1.96 }
  ]
  const bridgePostGeo = trackGeo(new THREE.BoxGeometry(0.65, 2.2, 0.65))
  const bridgeBulbGeo = trackGeo(new THREE.SphereGeometry(0.42, 8, 6))
  const postBulbMat = trackMat(makeLinearGlowMat(0xffda8c, 1.0))
  const bridgePoolGeo = trackGeo(new THREE.PlaneGeometry(7.6, 8.4))
  bridgePoolGeo.rotateX(-Math.PI / 2)
  const bridgePoolMat = trackMat(
    new THREE.MeshBasicMaterial({
      map: glowTex ?? undefined,
      color: 0xffbe64,
      transparent: true,
      opacity: 0.22,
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
  bridgePools.layers.set(1)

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
        // landmarks.glb 的拱面以桥端 0.18 m 为基准，按抛物线升至桥心。
        const deck = 0.18 + b.rise * (1 - (2 * along / b.len) ** 2)
        dummy.position.set(wx, deck + 1.08, wz)
        dummy.updateMatrix()
        bridgePosts.setMatrixAt(bpIdx, dummy.matrix)

        dummy.position.set(wx, deck + 2.44, wz)
        dummy.updateMatrix()
        bridgeBulbs.setMatrixAt(bpIdx, dummy.matrix)

        dummy.rotation.set(Math.atan(8 * b.rise * along / (b.len * b.len)), b.yaw, 0, 'YXZ')
        dummy.position.set(wx - side * 1.1 * cosY, deck + 0.06, wz + side * 1.1 * sinY)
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

      const strip = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(rt.w * 0.36, 0.22, 4.92)), subtleMonitorGlowMat)
      strip.position.set(0, 0.34, 0)
      strip.frustumCulled = false
      const ng = new THREE.Group()
      ng.position.copy(g.position)
      ng.rotation.copy(g.rotation)
      ng.add(strip)
      rooftopNightGlows.add(ng)
    }
    rooftopDetails.add(g)
  }

  // 公教中心庭院柔边羽化湿润花岗岩镜面广场（无缝衔接周围步道）
  const gjPlazaMat = trackMat(reflections.surface('granite', nightUniform, { feather: true, sheenBoost: 1.25 }))
  const gjPlaza = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(106, 72)), gjPlazaMat)
  gjPlaza.rotation.x = -Math.PI / 2
  gjPlaza.rotation.z = -0.14
  gjPlaza.position.set(-6.5, 0.16, 48.0)
  root.add(gjPlaza)
  reflections.register(gjPlaza)

  // 开元全校核心教学/会议/餐厅/体育馆湿润花岗岩柔边镜面倒影广场（零硬边矩形感）
  const extraPlazas: Array<[number, number, number, number, number]> = [
    [-208, -508, 72, 34, 0.18],   // 开元会议中心前广场
    [-202, -358, 70, 26, 0.18],   // 文科 1 号楼广场
    [464, -152, 88, 28, 0.18],    // 工科 1 号楼前广场
    [502, -38, 78, 26, 0.18],     // 工科 3 号楼前广场
    [-536, -138, 70, 26, 0.16],   // 嘉园餐厅前广场
    [-485, 152, 70, 26, 0.16],    // 菁园餐厅前广场
    [266, 78, 62, 24, 0.16],      // 博园临湖广场
    [148, 410, 86, 32, 0.16]      // 新体育馆广场
  ]
  for (const [px, pz, pw, pd, yaw] of extraPlazas) {
    const pMat = trackMat(reflections.surface('granite', nightUniform, { feather: true, sheenBoost: 1.32 }))
    const mesh = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(pw, pd)), pMat)
    mesh.rotation.x = -Math.PI / 2
    mesh.rotation.z = -yaw
    mesh.position.set(px, 0.16, pz)
    root.add(mesh)
    reflections.register(mesh)
  }

  // 将静态盒体按材质、昼夜分组，避免每根金属压条和每间屋面设备房都单独提交。
  const batchBoxes = (group: THREE.Group) => {
    group.updateWorldMatrix(true, true)
    const toLocal = group.matrixWorld.clone().invert()
    const buckets = new Map<THREE.Material, THREE.Mesh[]>()
    group.traverse(obj => {
      if (!(obj instanceof THREE.Mesh) || obj instanceof THREE.InstancedMesh ||
          !(obj.geometry instanceof THREE.BoxGeometry) || Array.isArray(obj.material)) return
      const list = buckets.get(obj.material) ?? []
      list.push(obj)
      buckets.set(obj.material, list)
    })
    for (const [material, meshes] of buckets) {
      if (meshes.length < 2) continue
      const parts = meshes.map(m => m.geometry.clone().applyMatrix4(
        new THREE.Matrix4().multiplyMatrices(toLocal, m.matrixWorld)
      ))
      const merged = mergeGeometries(parts)
      parts.forEach(g => g.dispose())
      meshes.forEach(m => m.removeFromParent())
      group.add(new THREE.Mesh(trackGeo(merged), material))
    }
  }
  batchBoxes(rooftopDetails)
  batchBoxes(rooftopNightGlows)
  batchBoxes(libNightLights)
  batchBoxes(libGroup)
  nightOnlyNodes.push(rooftopNightGlows)
  root.add(rooftopDetails, rooftopNightGlows)

  const applyDark = (isDark: boolean) => {
    for (const node of nightOnlyNodes) node.visible = isDark
    for (const entry of colorSwitched) {
      entry.mat.color.setHex(isDark ? entry.night : entry.day)
      entry.mat.emissiveIntensity = isDark ? entry.nightEmissive : 0.0
    }
    portalGlass.emissiveIntensity = isDark ? .59 : 0
    atriumGlassMat.color.setHex(isDark ? 0x162438 : 0x82acc8)
  }
  applyDark(initialDark)

  return {
    group: root,
    applyDark,
    dispose() {
      ownedGeos.forEach((g) => g.dispose())
      ownedMats.forEach((m) => m.dispose())
      lettering?.dispose()
      glowTex?.dispose()
    }
  }
}

/**
 * 西苑校区全建筑实景级夜景与湿润礼仪广场增强包
 */
export function buildXiyuanHeroArchitecture(
  initialDark: boolean,
  nightUniform: NightUniform,
  reflections?: KaiyuanReflections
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
  const warmCoveMat = trackMat(makeLinearGlowMat(0xffd286, 0.80))
  const warmArchMat = trackMat(makeLinearGlowMat(0xffbf62, 0.78))
  const warmPillarGlowMat = trackMat(
    new THREE.MeshBasicMaterial({
      map: glowTex ?? undefined,
      color: 0xffc974,
      transparent: true,
      opacity: 0.22,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide
    })
  )
  const lampBulbMat = trackMat(makeLinearGlowMat(0xfff1ca, 1.0))
  const ironPoleMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x262f3b, roughness: 0.34, metalness: 0.82, envMapIntensity: 1.4 }))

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

  // 对标图 1 西苑 1 号楼前景规整修剪黄杨绿篱（深沉自然橄榄暗绿，零塑料青绿味）
  const hedgeMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x384a2d,
      roughness: 0.96,
      metalness: 0.0,
      envMapIntensity: 0.12
    })
  )
  shadeCanopy(hedgeMat, nightUniform)
  colorSwitched.push({ mat: hedgeMat, day: 0x457d42, night: 0x384a2d })

  // 1 号楼门前 94m × 34m 雨后真实镜面倒影花岗岩礼仪广场（1:1 复刻参考图 1 湿石板倒映红砖与暖灯！）
  const b1PlazaMat = trackMat(
    reflections
      ? reflections.surface('granite', nightUniform, { feather: true, sheenBoost: 1.38 })
      : createWetGranitePlazaMaterial(nightUniform, {
          tileScale: 12,
          warmSources: [
            [-87.2, -203.0, 22, 1.25],
            [-100.0, -198.0, 16, 0.95],
            [-74.0, -206.0, 16, 0.95],
            [-83.0, -192.0, 22, 0.90],
            [-94.0, -194.0, 15, 0.82],
            [-72.0, -196.0, 15, 0.82]
          ]
        })
  )
  const b1Plaza = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(94, 34)), b1PlazaMat)
  b1Plaza.rotation.x = -Math.PI / 2
  b1Plaza.position.set(0, 0.15, 21.5)
  b1Plaza.frustumCulled = false
  b1.add(b1Plaza)
  if (reflections) reflections.register(b1Plaza)

  // 连续精致修剪黄杨低矮绿篱带 + 庭院草坪花坛 + 造型灌木丛（自然暗苔草坪，精准框出中轴湿石板礼仪大道！）
  const lawnMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x263822,
      roughness: 0.96,
      metalness: 0.0,
      envMapIntensity: 0.10
    })
  )
  shadeCanopy(lawnMat, nightUniform)
  colorSwitched.push({ mat: lawnMat, day: 0x528c4b, night: 0x263822 })

  const hedgeSegGeo = trackGeo(new THREE.BoxGeometry(1, 1, 1))
  const shrubGeo = trackGeo(new THREE.IcosahedronGeometry(1.0, 1))
  for (const side of [-1, 1]) {
    // 绿篱框内深翠修剪草坪（压住湿石板反光，精准留出中央礼仪石板大道！）
    const lawn = new THREE.Mesh(hedgeSegGeo, lawnMat)
    lawn.scale.set(23.2, 0.12, 11.2)
    lawn.position.set(side * 25.0, 0.18, 19.5)
    lawn.receiveShadow = true
    lawn.frustumCulled = false
    b1.add(lawn)

    // 贴建筑基座前横向矮篱（长 24m × 高 0.82m × 宽 1.45m）
    const hFront = new THREE.Mesh(hedgeSegGeo, hedgeMat)
    hFront.scale.set(24.0, 0.82, 1.45)
    hFront.position.set(side * 25.2, 0.44, 13.6)
    hFront.castShadow = true
    hFront.receiveShadow = true
    hFront.frustumCulled = false
    // 广场前缘横向矮篱
    const hOuter = new THREE.Mesh(hedgeSegGeo, hedgeMat)
    hOuter.scale.set(24.0, 0.74, 1.35)
    hOuter.position.set(side * 25.2, 0.40, 25.4)
    hOuter.castShadow = true
    hOuter.receiveShadow = true
    hOuter.frustumCulled = false
    // 中轴礼仪大道两侧纵向矮篱
    const hAxis = new THREE.Mesh(hedgeSegGeo, hedgeMat)
    hAxis.scale.set(1.35, 0.74, 11.4)
    hAxis.position.set(side * 12.6, 0.40, 19.5)
    hAxis.castShadow = true
    hAxis.receiveShadow = true
    hAxis.frustumCulled = false
    b1.add(hFront, hOuter, hAxis)

    // 庭院造型低矮灌木丛
    for (const bx of [17.8, 26.2, 33.8]) {
      const bush = new THREE.Mesh(shrubGeo, hedgeMat)
      bush.scale.set(1.75, 1.05, 1.55)
      bush.position.set(side * bx, 0.85, 16.8)
      bush.rotation.y = bx * 0.7
      bush.castShadow = true
      bush.frustumCulled = false
      b1.add(bush)
    }
  }

  // 主楼前 6 座复古铁艺双球庭院路灯（台阶两侧 + 中轴大道两侧，配物理级 addPathLighting 光晕与暖池）
  const b1Lamps: Array<[number, number]> = [
    [-19.5, 14.5], [-10.5, 16.5], [10.5, 16.5], [19.5, 14.5],
    [-11.5, 24.5], [11.5, 24.5]
  ]
  const b1LampHaloPoints: Array<[number, number, number]> = []
  const b1LampNightGroup = new THREE.Group()
  for (const [lx, lz] of b1Lamps) {
    const pole = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.09, 0.14, 4.7, 6)), ironPoleMat)
    pole.position.set(lx, 2.35, lz)
    pole.castShadow = true
    pole.frustumCulled = false
    b1.add(pole)

    for (const dx of [-0.42, 0.42]) {
      const globe = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.28, 8, 6)), lampBulbMat)
      globe.position.set(lx + dx, 4.82, lz)
      globe.frustumCulled = false
      b1LampNightGroup.add(globe)
    }
    b1LampHaloPoints.push([lx, 4.85, lz])
  }
  addPathLighting(b1LampNightGroup, b1LampHaloPoints, 0.88)
  nightOnlyNodes.push(b1LampNightGroup)
  b1.add(b1LampNightGroup)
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
    reflections
      ? reflections.surface('granite', nightUniform, { feather: true, sheenBoost: 1.38 })
      : createWetGranitePlazaMaterial(nightUniform, {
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
  const xLibPlaza = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(60, 26)), xLibPlazaMat)
  xLibPlaza.rotation.x = -Math.PI / 2
  xLibPlaza.position.set(0, 0.15, 22.0)
  xLibPlaza.frustumCulled = false
  xLib.add(xLibPlaza)
  if (reflections) reflections.register(xLibPlaza)
  root.add(xLib)

  // 西苑 3 号楼 + 北侧国旗广场 + 南侧大道湿润石板礼仪倒影广场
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
    reflections
      ? reflections.surface('granite', nightUniform, { feather: true, sheenBoost: 1.38 })
      : createWetGranitePlazaMaterial(nightUniform, {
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
  const flagPlaza = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(78, 38)), flagPlazaMat)
  flagPlaza.rotation.x = -Math.PI / 2
  flagPlaza.position.set(0, 0.15, 28.0)
  flagPlaza.frustumCulled = false
  b3.add(flagPlaza)
  if (reflections) reflections.register(flagPlaza)

  // 3 号楼南侧沿街湿石板步行带（让 3 号楼正视镜头地面也倒映暖红砖与亮窗）
  const b3SouthPlaza = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(98, 22)), flagPlazaMat)
  b3SouthPlaza.rotation.x = -Math.PI / 2
  b3SouthPlaza.position.set(0, 0.15, -20.5)
  b3SouthPlaza.frustumCulled = false
  b3.add(b3SouthPlaza)
  if (reflections) reflections.register(b3SouthPlaza)
  root.add(b3)

  // =========================================================================
  // 3. 真实 PBR 拉丝钛钢 + 反光玻璃护栏「西苑人行天桥」（精确对齐 OSM w-1033172216..2220）
  // =========================================================================
  const overpass = new THREE.Group()
  overpass.name = 'xiyuan-pbr-overpass'
  const bridgeSteelMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x5c7088,
      roughness: 0.24,
      metalness: 0.84,
      envMapIntensity: 2.15
    })
  )
  const bridgeConcreteMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x3b4758,
      roughness: 0.66,
      metalness: 0.10,
      envMapIntensity: 0.95
    })
  )
  const bridgeGlassMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x6ea0d0,
      roughness: 0.05,
      metalness: 0.28,
      transparent: true,
      opacity: 0.54,
      envMapIntensity: 2.35
    })
  )
  const bridgeDeckGlow = trackMat(makeLinearGlowMat(0xffda94, 0.96))

  // 主桥轴线：(-87.81, -157.41) -> (-108.23, -98.93)
  const opDx = -108.23 - -87.81
  const opDz = -98.93 - -157.41
  const opSpan = Math.hypot(opDx, opDz)
  const opYaw = Math.atan2(opDx, opDz)
  const opMain = new THREE.Group()
  opMain.position.set((-87.81 + -108.23) * 0.5, 0, (-157.41 + -98.93) * 0.5)
  opMain.rotation.y = opYaw

  // 钢结构箱梁主桥面（长 opSpan，宽 4.2m，底高 4.7m）
  const deckMesh = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(4.2, 0.78, opSpan + 0.6)), bridgeSteelMat)
  deckMesh.position.set(0, 5.1, 0)
  deckMesh.castShadow = true
  deckMesh.receiveShadow = true
  opMain.add(deckMesh)

  // 两侧通透反光玻璃护栏 + 顶部不锈钢扶手 + 桥腹暖金线性灯带
  const opNightLights = new THREE.Group()
  for (const side of [-1, 1]) {
    const gx = side * 1.96
    const railGlass = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.10, 1.15, opSpan)), bridgeGlassMat)
    railGlass.position.set(gx, 6.08, 0)
    const topCap = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.22, 0.12, opSpan + 0.4)), bridgeSteelMat)
    topCap.position.set(gx, 6.68, 0)
    opMain.add(railGlass, topCap)

    const ledUnder = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.24, 0.22, opSpan - 0.8)), bridgeDeckGlow)
    ledUnder.position.set(gx + side * 0.12, 4.92, 0)
    const ledHand = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.14, 0.14, opSpan - 0.8)), bridgeDeckGlow)
    ledHand.position.set(gx, 6.60, 0)
    opNightLights.add(ledUnder, ledHand)
  }
  // 3 组双柱式深灰混凝土桥墩
  for (const pz of [-opSpan * 0.42, 0, opSpan * 0.42]) {
    for (const px of [-1.25, 1.25]) {
      const pier = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.42, 0.48, 4.75, 10)), bridgeConcreteMat)
      pier.position.set(px, 2.38, pz)
      pier.castShadow = true
      opMain.add(pier)
    }
    const capBeam = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.8, 0.48, 1.2)), bridgeConcreteMat)
    capBeam.position.set(0, 4.58, pz)
    opMain.add(capBeam)
  }
  opNightLights.traverse((o) => { o.frustumCulled = false })
  nightOnlyNodes.push(opNightLights)
  opMain.add(opNightLights)
  overpass.add(opMain)

  // 4 条精确实测阶梯匝道
  const stairLines: Array<[[number, number], [number, number]]> = [
    [[-87.81, -157.41], [-72.06, -152.21]],
    [[-91.29, -147.57], [-75.45, -142.26]],
    [[-108.23, -98.93], [-93.12, -93.63]],
    [[-104.65, -109.21], [-89.18, -103.80]]
  ]
  for (const [[x0, z0], [x1, z1]] of stairLines) {
    const sdx = x1 - x0
    const sdz = z1 - z0
    const sLen = Math.hypot(sdx, sdz)
    const sYaw = Math.atan2(sdx, sdz)
    const sPitch = Math.atan2(4.75, sLen)
    const ramp = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.3, 0.55, Math.hypot(sLen, 4.75))), bridgeSteelMat)
    ramp.position.set((x0 + x1) * 0.5, 2.45, (z0 + z1) * 0.5)
    ramp.rotation.order = 'YXZ'
    ramp.rotation.y = sYaw
    ramp.rotation.x = sPitch
    ramp.castShadow = true
    overpass.add(ramp)
  }
  overpass.traverse((o) => { o.frustumCulled = false })
  root.add(overpass)

  // =========================================================================
  // 4. 西苑路雨夜微湿路面真实倒影带 + 体育馆/美食广场/4号楼/5号楼/9号楼湿石板镜面广场
  // =========================================================================
  const xiyuanRoadWetMat = trackMat(
    reflections
      ? reflections.surface('granite', nightUniform, { feather: true, sheenBoost: 1.32 })
      : createWetGranitePlazaMaterial(nightUniform, {
          tileScale: 16,
          warmSources: [
            [-101.0, -138.8, 28, 0.92],
            [-69.3, -127.9, 28, 0.92],
            [-37.6, -117.0, 28, 0.88],
            [-6.0, -106.1, 28, 0.88],
            [27.6, -94.6, 28, 0.85],
            [63.1, -82.5, 30, 0.92]
          ]
        })
  )
  const xiyuanRoadWet = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(280, 22)), xiyuanRoadWetMat)
  xiyuanRoadWet.rotation.x = -Math.PI / 2
  xiyuanRoadWet.rotation.z = (-19.0 * Math.PI) / 180
  xiyuanRoadWet.position.set(-28.0, 0.15, -113.0)
  xiyuanRoadWet.frustumCulled = false
  root.add(xiyuanRoadWet)
  if (reflections) reflections.register(xiyuanRoadWet)

  // 西苑全校核心广场与教学楼前湿润石板镜面倒影带（柔和羽化边界，零硬边）
  const xyExtraPlazas: Array<[number, number, number, number, number]> = [
    [-132.0, 266.0, 52, 32, -0.32],  // 西苑体育馆东门广场
    [22.6, -222.0, 46, 22, -0.34],   // 美食广场（北苑餐厅）前
    [-125.0, 132.0, 64, 22, -0.32],  // 4 号楼前广场
    [-128.0, 192.0, 62, 22, -0.31],  // 5 号楼前广场
    [-22.0, -172.0, 64, 22, -0.33]   // 9 号楼沿西苑路广场
  ]
  for (const [px, pz, pw, pd, yaw] of xyExtraPlazas) {
    const pMat = trackMat(
      reflections
        ? reflections.surface('granite', nightUniform, { feather: true, sheenBoost: 1.38 })
        : createWetGranitePlazaMaterial(nightUniform, {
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
    mesh.position.set(px, 0.15, pz)
    mesh.frustumCulled = false
    root.add(mesh)
    if (reflections) reflections.register(mesh)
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
