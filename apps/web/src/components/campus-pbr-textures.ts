import * as THREE from 'three'

/**
 * 电影级程序化 PBR 建筑材质贴图工厂与高动态夜空 PMREM 环境光引擎（全离线，单例缓存）
 * 彻底消除塑料低模感的核心资产：
 *  1. 历史苏式红砖 Albedo + Sobel 法线贴图（真实砖面起伏、深凹灰缝、窑变赤陶色差）
 *  2. 干挂花岗岩 / 米黄石灰岩 Albedo + Sobel 法线贴图（倒角条石、矿物颗粒、风化肌理）
 *  3. 深青石板瓦法线贴图（坡屋顶瓦楞凹凸高光）
 *  4. 建筑防水卷材 / 粗砾石平屋顶法线贴图（配合湿润水膜粗糙度变化，根除光滑蓝塑料平顶）
 *  5. 512×512 16 宫格真实室内纵深图集（图书馆书架、古典多格窗教室、百叶帘、温馨宿舍）
 *  6. 湿润深炭花岗岩 / 雨夜沥青地砖法线贴图（真实镜面石板与马路路灯倒影）
 *  7. 开元图书馆右侧河洛文化线刻圆柱石材贴图
 *  8. 512×256 高动态范围（HDRI 风格）建筑夜景 PMREM IBL 环境光贴图（清冷月光高光瓣 + 暮蓝天际线反光带 + 暖金校园地平漫反射）
 */

export interface CampusPbrTexturePack {
  brickAlbedo: THREE.CanvasTexture
  brickNormal: THREE.CanvasTexture
  stoneAlbedo: THREE.CanvasTexture
  stoneNormal: THREE.CanvasTexture
  slateRoofNormal: THREE.CanvasTexture
  flatRoofNormal: THREE.CanvasTexture
  interiorAtlas: THREE.CanvasTexture
  wetPlazaAlbedo: THREE.CanvasTexture
  wetPlazaNormal: THREE.CanvasTexture
  rotundaRelief: THREE.CanvasTexture
  botanicalLeafCard: THREE.CanvasTexture
}

let cachedPack: CampusPbrTexturePack | null = null

function seededRand(seed: number): () => number {
  let s = seed >>> 0
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0
    return s / 4294967296
  }
}

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] | null {
  if (typeof document === 'undefined') return null
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  const ctx = c.getContext('2d')
  if (!ctx) return null
  return [c, ctx]
}

function wrapRepeatTexture(canvas: HTMLCanvasElement, isColor: boolean): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas)
  tex.wrapS = THREE.RepeatWrapping
  tex.wrapT = THREE.RepeatWrapping
  tex.anisotropy = 8
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace
  tex.needsUpdate = true
  return tex
}

/** 从灰度高度画布通过 Sobel 算子生成真实无缝平铺切线空间法线贴图 */
function heightCanvasToNormalTexture(heightCanvas: HTMLCanvasElement, strength = 3.0): THREE.CanvasTexture {
  const w = heightCanvas.width
  const h = heightCanvas.height
  const hCtx = heightCanvas.getContext('2d')!
  const src = hCtx.getImageData(0, 0, w, h).data

  const outCanvas = document.createElement('canvas')
  outCanvas.width = w
  outCanvas.height = h
  const oCtx = outCanvas.getContext('2d')!
  const out = oCtx.createImageData(w, h)
  const dst = out.data

  const sample = (x: number, y: number): number => {
    const wx = ((x % w) + w) % w
    const wy = ((y % h) + h) % h
    return src[(wy * w + wx) * 4] / 255
  }

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const tl = sample(x - 1, y - 1)
      const t = sample(x, y - 1)
      const tr = sample(x + 1, y - 1)
      const l = sample(x - 1, y)
      const r = sample(x + 1, y)
      const bl = sample(x - 1, y + 1)
      const b = sample(x, y + 1)
      const br = sample(x + 1, y + 1)

      const dx = (tr + 2 * r + br - (tl + 2 * l + bl)) * strength
      const dy = (bl + 2 * b + br - (tl + 2 * t + tr)) * strength
      const dz = 1.0
      const invLen = 1 / Math.hypot(dx, dy, dz)

      const idx = (y * w + x) * 4
      dst[idx] = Math.round((-dx * invLen * 0.5 + 0.5) * 255)
      dst[idx + 1] = Math.round((-dy * invLen * 0.5 + 0.5) * 255)
      dst[idx + 2] = Math.round((dz * invLen * 0.5 + 0.5) * 255)
      dst[idx + 3] = 255
    }
  }
  oCtx.putImageData(out, 0, 0)
  return wrapRepeatTexture(outCanvas, false)
}

/** 1. 历史苏式红砖 Albedo + Normal（西苑 1 号楼、图书馆、3/4 号楼，真实凹缝与烧制砖色差） */
function buildBrickTextures(): { albedo: THREE.CanvasTexture; normal: THREE.CanvasTexture } {
  const S = 512
  const rand = seededRand(195201)
  const [cA, ctxA] = makeCanvas(S, S)!
  const [cH, ctxH] = makeCanvas(S, S)!

  // 深灰砂浆凹缝
  ctxA.fillStyle = '#473c36'
  ctxA.fillRect(0, 0, S, S)
  ctxH.fillStyle = '#181818'
  ctxH.fillRect(0, 0, S, S)

  const rows = 12
  const cols = 6
  const rowH = S / rows
  const colW = S / cols
  const mortar = 4.2

  for (let r = 0; r < rows; r++) {
    const stagger = (r % 2) * (colW * 0.5)
    for (let c = -1; c <= cols; c++) {
      const bx = c * colW + stagger
      const by = r * rowH
      const v = rand()
      // 深沉厚重的古建红砖窑变色差（深酒红 / 暖赤陶 / 炭烤赭褐）
      const red = Math.round(126 + (v - 0.5) * 46 + (rand() - 0.5) * 16)
      const grn = Math.round(44 + (v - 0.5) * 20 + (rand() - 0.5) * 8)
      const blu = Math.round(31 + (v - 0.5) * 14 + (rand() - 0.5) * 6)
      ctxA.fillStyle = `rgb(${red},${grn},${blu})`
      ctxA.fillRect(bx + mortar * 0.5, by + mortar * 0.5, colW - mortar, rowH - mortar)

      const grad = ctxA.createLinearGradient(bx, by, bx, by + rowH)
      grad.addColorStop(0, 'rgba(255,215,180,0.12)')
      grad.addColorStop(0.45, 'rgba(0,0,0,0)')
      grad.addColorStop(1, 'rgba(18,6,4,0.22)')
      ctxA.fillStyle = grad
      ctxA.fillRect(bx + mortar * 0.5, by + mortar * 0.5, colW - mortar, rowH - mortar)

      // 砖体表面起伏高度（带微弱倒角边缘，法线计算后能清晰捕捉上下擦墙光）
      const hVal = Math.round(192 + (rand() - 0.5) * 44)
      ctxH.fillStyle = `rgb(${hVal},${hVal},${hVal})`
      ctxH.fillRect(bx + mortar * 0.75, by + mortar * 0.75, colW - mortar * 1.5, rowH - mortar * 1.5)
    }
  }

  for (let i = 0; i < 6200; i++) {
    const px = Math.floor(rand() * S)
    const py = Math.floor(rand() * S)
    const a = 0.05 + rand() * 0.10
    ctxA.fillStyle = rand() > 0.5 ? `rgba(255,220,190,${a})` : `rgba(20,8,5,${a})`
    ctxA.fillRect(px, py, 2, 2)
    ctxH.fillStyle = rand() > 0.5 ? 'rgba(245,245,245,0.14)' : 'rgba(60,60,60,0.14)'
    ctxH.fillRect(px, py, 2, 2)
  }

  return {
    albedo: wrapRepeatTexture(cA, true),
    normal: heightCanvasToNormalTexture(cH, 3.6)
  }
}

/** 2. 建筑干挂花岗岩 / 米黄石灰岩条石 Albedo + Normal（中远景清晰可见的宏细两级石材分格） */
function buildStoneTextures(): { albedo: THREE.CanvasTexture; normal: THREE.CanvasTexture } {
  const S = 512
  const rand = seededRand(202612)
  const [cA, ctxA] = makeCanvas(S, S)!
  const [cH, ctxH] = makeCanvas(S, S)!

  ctxA.fillStyle = '#575148'
  ctxA.fillRect(0, 0, S, S)
  ctxH.fillStyle = '#242424'
  ctxH.fillRect(0, 0, S, S)

  const rows = 6
  const cols = 3
  const rowH = S / rows
  const colW = S / cols
  const seam = 3.6

  for (let r = 0; r < rows; r++) {
    const stagger = (r % 2) * (colW * 0.5)
    for (let c = -1; c <= cols; c++) {
      const bx = c * colW + stagger
      const by = r * rowH
      const v = rand()
      const baseR = Math.round(188 + (v - 0.5) * 34)
      const baseG = Math.round(180 + (v - 0.5) * 32)
      const baseB = Math.round(164 + (v - 0.5) * 28)
      ctxA.fillStyle = `rgb(${baseR},${baseG},${baseB})`
      ctxA.fillRect(bx + seam * 0.5, by + seam * 0.5, colW - seam, rowH - seam)

      const g = ctxA.createLinearGradient(bx, by, bx, by + rowH)
      g.addColorStop(0, 'rgba(255,250,238,0.14)')
      g.addColorStop(0.2, 'rgba(0,0,0,0)')
      g.addColorStop(0.82, 'rgba(0,0,0,0)')
      g.addColorStop(1, 'rgba(32,26,20,0.18)')
      ctxA.fillStyle = g
      ctxA.fillRect(bx + seam * 0.5, by + seam * 0.5, colW - seam, rowH - seam)

      const hVal = Math.round(196 + (rand() - 0.5) * 36)
      ctxH.fillStyle = `rgb(${hVal},${hVal},${hVal})`
      ctxH.fillRect(bx + seam * 0.75, by + seam * 0.75, colW - seam * 1.5, rowH - seam * 1.5)
    }
  }

  for (let i = 0; i < 11000; i++) {
    const px = Math.floor(rand() * S)
    const py = Math.floor(rand() * S)
    const sz = rand() > 0.65 ? 2 : 1
    const light = rand() > 0.45
    ctxA.fillStyle = light ? 'rgba(248,242,230,0.12)' : 'rgba(54,48,40,0.14)'
    ctxA.fillRect(px, py, sz, sz)
    ctxH.fillStyle = light ? 'rgba(240,240,240,0.16)' : 'rgba(110,110,110,0.16)'
    ctxH.fillRect(px, py, sz, sz)
  }

  return {
    albedo: wrapRepeatTexture(cA, true),
    normal: heightCanvasToNormalTexture(cH, 3.0)
  }
}

/** 3. 深青石板瓦 / 坡屋顶法线贴图（捕捉夜空 PMREM 镜面反光） */
function buildSlateRoofNormal(): THREE.CanvasTexture {
  const S = 512
  const rand = seededRand(88317)
  const [cH, ctxH] = makeCanvas(S, S)!
  ctxH.fillStyle = '#808080'
  ctxH.fillRect(0, 0, S, S)

  const cols = 24
  const rows = 12
  const cw = S / cols
  const rh = S / rows
  for (let r = 0; r < rows; r++) {
    const grad = ctxH.createLinearGradient(0, r * rh, 0, (r + 1) * rh)
    grad.addColorStop(0, '#454545')
    grad.addColorStop(0.18, '#dcdcdc')
    grad.addColorStop(0.88, '#929292')
    grad.addColorStop(1, '#2a2a2a')
    ctxH.fillStyle = grad
    ctxH.fillRect(0, r * rh, S, rh)
  }
  for (let c = 0; c < cols; c++) {
    const x = c * cw
    const g = ctxH.createLinearGradient(x, 0, x + cw, 0)
    g.addColorStop(0, 'rgba(20,20,20,0.72)')
    g.addColorStop(0.24, 'rgba(248,248,248,0.52)')
    g.addColorStop(0.55, 'rgba(165,165,165,0.18)')
    g.addColorStop(0.86, 'rgba(30,30,30,0.62)')
    g.addColorStop(1, 'rgba(18,18,18,0.75)')
    ctxH.fillStyle = g
    ctxH.fillRect(x, 0, cw, S)
  }
  for (let i = 0; i < 3200; i++) {
    ctxH.fillStyle = rand() > 0.5 ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)'
    ctxH.fillRect(Math.floor(rand() * S), Math.floor(rand() * S), 2, 2)
  }
  return heightCanvasToNormalTexture(cH, 3.2)
}

/** 4. 建筑平屋顶（防水卷材接缝 + 粗砾石压层 + 浅水洼微起伏）法线贴图，彻底消灭塑料平顶 */
function buildFlatRoofNormal(): THREE.CanvasTexture {
  const S = 512
  const rand = seededRand(61904)
  const [cH, ctxH] = makeCanvas(S, S)!
  ctxH.fillStyle = '#808080'
  ctxH.fillRect(0, 0, S, S)

  // 防水卷材分幅拼接条与屋面分格伸缩缝
  const strips = 8
  const sw = S / strips
  for (let i = 0; i < strips; i++) {
    const tone = 118 + Math.floor((rand() - 0.5) * 28)
    ctxH.fillStyle = `rgb(${tone},${tone},${tone})`
    ctxH.fillRect(i * sw + 2, 0, sw - 4, S)
    // 卷材搭接微凸边
    ctxH.fillStyle = '#e0e0e0'
    ctxH.fillRect(i * sw + 2, 0, 3, S)
    ctxH.fillStyle = '#383838'
    ctxH.fillRect(i * sw, 0, 2, S)
  }
  for (let j = 0; j < 4; j++) {
    ctxH.fillStyle = '#303030'
    ctxH.fillRect(0, j * (S / 4), S, 3)
  }
  // 真实砾石与细沥青微颗粒
  for (let i = 0; i < 16000; i++) {
    const v = Math.floor(80 + rand() * 110)
    ctxH.fillStyle = `rgba(${v},${v},${v},0.35)`
    ctxH.fillRect(Math.floor(rand() * S), Math.floor(rand() * S), 2, 2)
  }
  return heightCanvasToNormalTexture(cH, 2.4)
}

/** 5. 1024×1024 4×4 超清真实建筑室内透视图集（256px/间：深邃吊顶、书架、台灯、百叶帘、窗台暗影与多格窗棂） */
function buildInteriorAtlasTexture(): THREE.CanvasTexture {
  const S = 1024
  const CELL = 256
  const rand = seededRand(202701)
  const [c, ctx] = makeCanvas(S, S)!

  ctx.fillStyle = '#0d0906'
  ctx.fillRect(0, 0, S, S)

  for (let gy = 0; gy < 4; gy++) {
    for (let gx = 0; gx < 4; gx++) {
      const ox = gx * CELL
      const oy = gy * CELL
      ctx.save()
      ctx.beginPath()
      ctx.rect(ox, oy, CELL, CELL)
      ctx.clip()

      // 真实色温分化（2700K 暖钨丝 ~ 3400K 阅览室柔和暖白，杜绝单调死黄）
      const warmth = (gy === 0 ? 0.56 : gy === 1 ? 0.72 : gy === 2 ? 0.45 : 0.28) + (rand() - 0.5) * 0.14
      const rTop = 255
      const gTop = Math.round(196 + warmth * 38)
      const bTop = Math.round(118 + warmth * 62)
      const rBot = Math.round(192 - (1 - warmth) * 28)
      const gBot = Math.round(126 + warmth * 24)
      const bBot = Math.round(62 + warmth * 30)

      // 室内纵深衰减背景（顶部吊顶与墙角压暗，中部柔和明亮）
      const bg = ctx.createLinearGradient(ox, oy, ox, oy + CELL)
      bg.addColorStop(0.0, `rgb(${Math.round(rTop * 0.48)},${Math.round(gTop * 0.44)},${Math.round(bTop * 0.38)})`)
      bg.addColorStop(0.22, `rgb(${rTop},${gTop},${bTop})`)
      bg.addColorStop(0.64, `rgb(${rBot},${gBot},${bBot})`)
      bg.addColorStop(1.0, `rgb(${Math.round(rBot * 0.30)},${Math.round(gBot * 0.25)},${Math.round(bBot * 0.20)})`)
      ctx.fillStyle = bg
      ctx.fillRect(ox, oy, CELL, CELL)

      // 吊顶灯具与光晕（图书馆 3 盏吊灯 / 教室双排灯管 / 宿舍台灯）
      const lampCount = gy === 0 ? 3 : 2
      for (let l = 0; l < lampCount; l++) {
        const lx = ox + ((l + 0.5) / lampCount) * CELL
        const rg = ctx.createRadialGradient(lx, oy + 46, 4, lx, oy + 52, 74)
        rg.addColorStop(0, 'rgba(255, 252, 238, 0.96)')
        rg.addColorStop(0.30, 'rgba(255, 224, 168, 0.54)')
        rg.addColorStop(1, 'rgba(255, 190, 108, 0.0)')
        ctx.fillStyle = rg
        ctx.fillRect(ox, oy, CELL, CELL * 0.78)
        // 灯具实感亮条
        ctx.fillStyle = 'rgba(255, 252, 240, 0.92)'
        ctx.fillRect(lx - 18, oy + 36, 36, 5)
      }

      // 深邃墙角透视暗部（营造真实房间 3D 进深感）
      const sideL = ctx.createLinearGradient(ox, 0, ox + 52, 0)
      sideL.addColorStop(0, 'rgba(18, 10, 5, 0.72)')
      sideL.addColorStop(1, 'rgba(18, 10, 5, 0)')
      ctx.fillStyle = sideL
      ctx.fillRect(ox, oy, 52, CELL)

      const sideR = ctx.createLinearGradient(ox + CELL - 52, 0, ox + CELL, 0)
      sideR.addColorStop(0, 'rgba(18, 10, 5, 0)')
      sideR.addColorStop(1, 'rgba(18, 10, 5, 0.72)')
      ctx.fillStyle = sideR
      ctx.fillRect(ox + CELL - 52, oy, 52, CELL)

      if (gy === 0) {
        // 图书馆阅览厅：木质立柱、多层书架、零散图书剪影与暖光阅览桌台面
        ctx.fillStyle = 'rgba(42, 24, 12, 0.66)'
        for (let sx = 36; sx < CELL - 24; sx += 56) {
          ctx.fillRect(ox + sx, oy + 90, 7, 130)
        }
        for (let sy = 112; sy <= 184; sy += 32) {
          ctx.fillStyle = 'rgba(54, 30, 14, 0.58)'
          ctx.fillRect(ox + 18, oy + sy, CELL - 36, 7)
          for (let bx = 24; bx < CELL - 28; bx += 9) {
            if (rand() > 0.16) {
              const bh = 12 + Math.floor(rand() * 12)
              ctx.fillStyle = rand() > 0.45 ? 'rgba(72, 40, 22, 0.54)' : 'rgba(108, 62, 34, 0.44)'
              ctx.fillRect(ox + bx, oy + sy - bh, 6.5, bh)
            }
          }
        }
        ctx.fillStyle = 'rgba(255, 228, 180, 0.42)'
        ctx.fillRect(ox + 14, oy + 206, CELL - 28, 7)
      } else if (gy === 1 || gy === 2) {
        // 教学楼与办公室：半拉百叶帘细纹 + 课桌/电脑剪影
        if (rand() > 0.36) {
          const drop = 34 + Math.floor(rand() * 58)
          ctx.fillStyle = 'rgba(26, 16, 10, 0.42)'
          ctx.fillRect(ox, oy, CELL, drop)
          for (let by = 7; by < drop; by += 7) {
            ctx.fillStyle = 'rgba(255, 232, 192, 0.16)'
            ctx.fillRect(ox, oy + by, CELL, 2.2)
          }
        }
        ctx.fillStyle = 'rgba(34, 20, 12, 0.54)'
        ctx.fillRect(ox + 12, oy + 194, CELL - 24, 48)
        for (let dx = 28; dx < CELL - 36; dx += 44) {
          if (rand() > 0.35) {
            ctx.fillStyle = 'rgba(24, 16, 10, 0.58)'
            ctx.fillRect(ox + dx, oy + 168, 22, 26)
          }
        }
      } else {
        // 宿舍：暖黄台灯光锥 + 两侧深色布艺窗帘褶皱
        const lampX = ox + 64 + rand() * 128
        const dg = ctx.createRadialGradient(lampX, oy + 170, 6, lampX, oy + 170, 96)
        dg.addColorStop(0, 'rgba(255, 236, 182, 0.90)')
        dg.addColorStop(1, 'rgba(255, 160, 66, 0.0)')
        ctx.fillStyle = dg
        ctx.fillRect(ox, oy, CELL, CELL)
        const curW = 24 + Math.floor(rand() * 24)
        ctx.fillStyle = 'rgba(20, 14, 10, 0.64)'
        ctx.fillRect(ox, oy, curW, CELL)
        ctx.fillRect(ox + CELL - curW, oy, curW, CELL)
      }

      // 窗洞深凹阴影（顶部过梁投下的真实阴影 + 底部深暗窗台）
      const topShadow = ctx.createLinearGradient(0, oy, 0, oy + 32)
      topShadow.addColorStop(0, 'rgba(8, 6, 5, 0.85)')
      topShadow.addColorStop(1, 'rgba(8, 6, 5, 0)')
      ctx.fillStyle = topShadow
      ctx.fillRect(ox, oy, CELL, 32)

      // 锐利建筑多格窗框与窗挺
      ctx.fillStyle = 'rgba(16, 14, 14, 0.88)'
      ctx.fillRect(ox, oy, CELL, 16)
      ctx.fillRect(ox, oy + CELL - 18, CELL, 18)
      ctx.fillRect(ox, oy, 8, CELL)
      ctx.fillRect(ox + CELL - 8, oy, 8, CELL)
      ctx.fillStyle = 'rgba(22, 20, 19, 0.76)'
      ctx.fillRect(ox + CELL * 0.5 - 3, oy, 6, CELL)
      ctx.fillRect(ox, oy + CELL * 0.36 - 2.5, CELL, 5)
      if (gy !== 0) {
        ctx.fillRect(ox + CELL * 0.25 - 1.5, oy, 3, CELL)
        ctx.fillRect(ox + CELL * 0.75 - 1.5, oy, 3, CELL)
        ctx.fillRect(ox, oy + CELL * 0.68 - 2, CELL, 4)
      }

      ctx.restore()
    }
  }

  return wrapRepeatTexture(c, true)
}

/** 8. 512×512 高精细透明镂空植物枝叶簇贴图（约 420 片真实锯齿/卵形树叶 + 暗色分枝，彻底根除低模塑料西兰花球！） */
function buildBotanicalLeafCardTexture(): THREE.CanvasTexture {
  const S = 512
  const rand = seededRand(314159)
  const [c, ctx] = makeCanvas(S, S)!
  ctx.clearRect(0, 0, S, S)

  const cx = S * 0.5
  const cy = S * 0.5

  // 1. 中心向外伸展的细密暗色树枝骨架
  ctx.strokeStyle = 'rgba(38, 30, 22, 0.90)'
  ctx.lineCap = 'round'
  const twigs = 7
  for (let t = 0; t < twigs; t++) {
    const a = (t / twigs) * Math.PI * 2 + (rand() - 0.5) * 0.4
    const len = 115 + rand() * 75
    const mx = cx + Math.cos(a) * len * 0.55 + (rand() - 0.5) * 26
    const my = cy + Math.sin(a) * len * 0.55 + (rand() - 0.5) * 26
    const ex = cx + Math.cos(a) * len
    const ey = cy + Math.sin(a) * len
    ctx.lineWidth = 4.5
    ctx.beginPath()
    ctx.moveTo(cx, cy)
    ctx.quadraticCurveTo(mx, my, ex, ey)
    ctx.stroke()

    // 次级小枝
    for (const side of [-1, 1]) {
      const sa = a + side * (0.45 + rand() * 0.35)
      const sl = 42 + rand() * 38
      ctx.lineWidth = 2.4
      ctx.beginPath()
      ctx.moveTo(mx, my)
      ctx.lineTo(mx + Math.cos(sa) * sl, my + Math.sin(sa) * sl)
      ctx.stroke()
    }
  }

  // 2. 约 420 片自然层次阔叶叶片（自然橄榄深绿/林木暗绿，中心偏暗外缘清透，轮廓留出真实通透叶隙）
  const leafCount = 420
  for (let i = 0; i < leafCount; i++) {
    // 偏向 7 个有机子叶团聚集，破除规则圆形轮廓
    const clusterAngle = ((i % twigs) / twigs) * Math.PI * 2 + (Math.floor(i / twigs) % 3) * 0.14
    const clusterDist = 28 + Math.pow(rand(), 0.72) * 145
    const jitterAngle = clusterAngle + (rand() - 0.5) * 0.92
    const lx = cx + Math.cos(jitterAngle) * clusterDist + (rand() - 0.5) * 34
    const ly = cy + Math.sin(jitterAngle) * clusterDist + (rand() - 0.5) * 34
    const distNorm = Math.min(1.0, Math.hypot(lx - cx, ly - cy) / 215)
    if (distNorm > 0.96) continue

    const leafLen = (15 + rand() * 19) * (1.08 - distNorm * 0.25)
    const leafWid = leafLen * (0.44 + rand() * 0.18)
    const rot = jitterAngle + (rand() - 0.5) * 1.4

    // 自然沉稳橄榄叶色（无青绿荧光塑料味）
    const shade = 0.54 + 0.46 * distNorm + (rand() - 0.5) * 0.22
    const r = Math.round(Math.min(255, (74 + rand() * 26) * shade))
    const g = Math.round(Math.min(255, (98 + rand() * 30) * shade))
    const b = Math.round(Math.min(255, (56 + rand() * 20) * shade))

    ctx.save()
    ctx.translate(lx, ly)
    ctx.rotate(rot)
    ctx.fillStyle = `rgb(${r},${g},${b})`
    ctx.beginPath()
    ctx.moveTo(-leafLen * 0.5, 0)
    ctx.quadraticCurveTo(0, -leafWid, leafLen * 0.55, 0)
    ctx.quadraticCurveTo(0, leafWid, -leafLen * 0.5, 0)
    ctx.closePath()
    ctx.fill()

    // 叶片中脉微暗线，近看更有真实植物纤维感
    ctx.strokeStyle = `rgba(${Math.round(r * 0.62)},${Math.round(g * 0.65)},${Math.round(b * 0.58)},0.55)`
    ctx.lineWidth = 1.0
    ctx.beginPath()
    ctx.moveTo(-leafLen * 0.4, 0)
    ctx.lineTo(leafLen * 0.42, 0)
    ctx.stroke()
    ctx.restore()
  }

  const tex = new THREE.CanvasTexture(c)
  tex.wrapS = THREE.ClampToEdgeWrapping
  tex.wrapT = THREE.ClampToEdgeWrapping
  tex.anisotropy = 8
  tex.colorSpace = THREE.SRGBColorSpace
  tex.needsUpdate = true
  return tex
}

/** 6. 湿润深炭花岗岩地砖 Albedo + Normal（真实雨后湿石板倒影起伏） */
function buildWetPlazaTextures(): { albedo: THREE.CanvasTexture; normal: THREE.CanvasTexture } {
  const S = 512
  const rand = seededRand(77419)
  const [cA, ctxA] = makeCanvas(S, S)!
  const [cH, ctxH] = makeCanvas(S, S)!

  ctxA.fillStyle = '#090f18'
  ctxA.fillRect(0, 0, S, S)
  ctxH.fillStyle = '#181818'
  ctxH.fillRect(0, 0, S, S)

  const grid = 8
  const tile = S / grid
  for (let y = 0; y < grid; y++) {
    for (let x = 0; x < grid; x++) {
      const v = rand()
      const r = Math.round(24 + v * 14)
      const g = Math.round(30 + v * 16)
      const b = Math.round(42 + v * 18)
      ctxA.fillStyle = `rgb(${r},${g},${b})`
      ctxA.fillRect(x * tile + 2.5, y * tile + 2.5, tile - 5, tile - 5)

      const hv = Math.round(176 + v * 42)
      ctxH.fillStyle = `rgb(${hv},${hv},${hv})`
      ctxH.fillRect(x * tile + 3, y * tile + 3, tile - 6, tile - 6)
    }
  }
  for (let i = 0; i < 6500; i++) {
    ctxA.fillStyle = rand() > 0.5 ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.08)'
    ctxA.fillRect(Math.floor(rand() * S), Math.floor(rand() * S), 2, 2)
    ctxH.fillStyle = rand() > 0.5 ? 'rgba(235,235,235,0.14)' : 'rgba(90,90,90,0.14)'
    ctxH.fillRect(Math.floor(rand() * S), Math.floor(rand() * S), 2, 2)
  }

  return {
    albedo: wrapRepeatTexture(cA, true),
    normal: heightCanvasToNormalTexture(cH, 2.8)
  }
}

/** 7. 开元图书馆右侧浮雕圆柱专属花岗岩线刻贴图 */
function buildRotundaReliefTexture(): THREE.CanvasTexture {
  const W = 512
  const H = 256
  const rand = seededRand(99042)
  const [c, ctx] = makeCanvas(W, H)!

  const bg = ctx.createLinearGradient(0, 0, 0, H)
  bg.addColorStop(0, '#c8c0ae')
  bg.addColorStop(0.5, '#d6cebc')
  bg.addColorStop(1, '#bfb5a2')
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, W, H)

  for (const y of [16, 74, 138, 198, 242]) {
    ctx.fillStyle = '#26211d'
    ctx.fillRect(0, y, W, 6)
    ctx.fillStyle = 'rgba(255, 224, 172, 0.28)'
    ctx.fillRect(0, y + 6, W, 3)
  }

  ctx.strokeStyle = 'rgba(55, 48, 40, 0.45)'
  ctx.lineWidth = 1.5
  for (let x = 0; x < W; x += 32) {
    ctx.beginPath()
    ctx.moveTo(x, 0)
    ctx.lineTo(x, H)
    ctx.stroke()
  }

  ctx.strokeStyle = 'rgba(72, 62, 50, 0.36)'
  ctx.lineWidth = 1.4
  for (let band = 0; band < 3; band++) {
    const cy = 44 + band * 64
    ctx.beginPath()
    for (let x = 0; x <= W; x += 8) {
      const yy = cy + Math.sin(x * 0.055 + band * 1.7) * 9 + Math.cos(x * 0.13) * 4
      if (x === 0) ctx.moveTo(x, yy)
      else ctx.lineTo(x, yy)
    }
    ctx.stroke()
    for (let x = 18; x < W; x += 48) {
      ctx.beginPath()
      ctx.arc(x, cy + (rand() - 0.5) * 10, 6 + rand() * 5, 0, Math.PI * 1.4)
      ctx.stroke()
    }
  }

  return wrapRepeatTexture(c, true)
}

export function getCampusPbrTextures(): CampusPbrTexturePack | null {
  if (cachedPack) return cachedPack
  if (typeof document === 'undefined') return null
  const brick = buildBrickTextures()
  const stone = buildStoneTextures()
  const wetPlaza = buildWetPlazaTextures()
  cachedPack = {
    brickAlbedo: brick.albedo,
    brickNormal: brick.normal,
    stoneAlbedo: stone.albedo,
    stoneNormal: stone.normal,
    slateRoofNormal: buildSlateRoofNormal(),
    flatRoofNormal: buildFlatRoofNormal(),
    interiorAtlas: buildInteriorAtlasTexture(),
    wetPlazaAlbedo: wetPlaza.albedo,
    wetPlazaNormal: wetPlaza.normal,
    rotundaRelief: buildRotundaReliefTexture(),
    botanicalLeafCard: buildBotanicalLeafCardTexture()
  }
  return cachedPack
}

/**
 * 构建 512×256 摄影级低饱和建筑夜景 PMREM IBL 环境光贴图
 * 克制中性冷灰月夜天穹 + 微弱城市暖光地平，仅让镜面玻璃/湿水洼/拉丝金属映出清冽真实天光，杜绝塑料蓝反光污染砖石！
 */
export function buildCampusEnvironmentMap(renderer: THREE.WebGLRenderer, isDark: boolean): THREE.Texture | null {
  if (typeof document === 'undefined') return null
  const W = 512
  const H = 256
  const pair = makeCanvas(W, H)
  if (!pair) return null
  const [canvas, ctx] = pair

  const grad = ctx.createLinearGradient(0, 0, 0, H)
  if (isDark) {
    grad.addColorStop(0.0, '#020408')   // 极深深夜天顶
    grad.addColorStop(0.32, '#070e1c')  // 高空墨靛
    grad.addColorStop(0.46, '#132136')  // 克制中性暮色大气（不再高饱和发蓝）
    grad.addColorStop(0.50, '#273852')  // 精致清冷地平线天际反光带
    grad.addColorStop(0.54, '#4a331c')  // 远处城市/校园灯火微暖漫反光
    grad.addColorStop(0.74, '#1b140e')  // 暗部暖棕地面反射
    grad.addColorStop(1.0, '#07090e')
  } else {
    grad.addColorStop(0.0, '#4b90e2')
    grad.addColorStop(0.45, '#d8ebfb')
    grad.addColorStop(0.52, '#f6efe0')
    grad.addColorStop(1.0, '#96a88e')
  }
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, W, H)

  if (isDark) {
    // 1. 中性清冽银白月光高光瓣（仅在镜面玻璃与金属上闪出锐利微光）
    const moon = ctx.createRadialGradient(W * 0.22, H * 0.22, 2, W * 0.22, H * 0.22, 46)
    moon.addColorStop(0, 'rgba(235, 242, 252, 0.92)')
    moon.addColorStop(0.24, 'rgba(170, 190, 218, 0.52)')
    moon.addColorStop(0.58, 'rgba(80, 102, 138, 0.14)')
    moon.addColorStop(1, 'rgba(80, 102, 138, 0)')
    ctx.fillStyle = moon
    ctx.fillRect(0, 0, W, H)

    // 2. 地平线克制暖金校园灯火反光斑（给深色玻璃幕墙提供自然夜灯倒影）
    for (const [fx, fy, fr] of [
      [0.16, 0.54, 42],
      [0.44, 0.56, 52],
      [0.68, 0.54, 46],
      [0.88, 0.55, 38]
    ]) {
      const wg = ctx.createRadialGradient(W * fx, H * fy, 3, W * fx, H * fy, fr)
      wg.addColorStop(0, 'rgba(255, 206, 128, 0.68)')
      wg.addColorStop(0.45, 'rgba(235, 158, 72, 0.22)')
      wg.addColorStop(1, 'rgba(235, 145, 58, 0)')
      ctx.fillStyle = wg
      ctx.fillRect(0, 0, W, H)
    }
  }

  const eqTex = new THREE.CanvasTexture(canvas)
  eqTex.mapping = THREE.EquirectangularReflectionMapping
  eqTex.colorSpace = THREE.SRGBColorSpace
  eqTex.needsUpdate = true

  const pmrem = new THREE.PMREMGenerator(renderer)
  pmrem.compileEquirectangularShader()
  const envRT = pmrem.fromEquirectangular(eqTex)
  eqTex.dispose()
  pmrem.dispose()
  return envRT.texture
}
