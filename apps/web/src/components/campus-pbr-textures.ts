import * as THREE from 'three'

/**
 * 电影级程序化 PBR 建筑材质贴图工厂与夜空 PMREM 环境光引擎（零外部图片依赖，完全离线，单例缓存）
 * 为开元与西苑两校区全部 180+ 栋 3D 建筑提供真实物理渲染贴图：
 *  1. 历史红砖 Albedo + 法线凹凸贴图（工字砌缝、逐块赤陶烧制色差、凹陷灰缝）
 *  2. 干挂花岗岩/米黄石材 Albedo + 法线凹凸贴图（倒角块缝、天然石纹颗粒、微风化肌理）
 *  3. 深青石板瓦/立边金属屋顶法线凹凸贴图（屋脊瓦楞高光、真实夜露反射质感）
 *  4. 16 宫格 512×512 真实室内房间纵深图集（图书馆书架阅览厅、古典多格窗棂吊顶教室、暖灯自习室、百叶帘房间）
 *  5. 湿润花岗岩广场地砖 Albedo + 法线 + 水渍光泽贴图（还原参考图雨后广场暖金倒影质感）
 *  6. 开元图书馆右侧浮雕圆柱立面专属纹理（石材水平饰带 + 古典线刻卷轴纹理）
 *  7. 深夜暮蓝天空 + 暖金城市底反光 PMREM IBL 环境贴图（让每块铜框、石材、玻璃与屋顶都产生真实物理反射）
 */

export interface CampusPbrTexturePack {
  brickAlbedo: THREE.CanvasTexture
  brickNormal: THREE.CanvasTexture
  stoneAlbedo: THREE.CanvasTexture
  stoneNormal: THREE.CanvasTexture
  slateRoofNormal: THREE.CanvasTexture
  interiorAtlas: THREE.CanvasTexture
  wetPlazaAlbedo: THREE.CanvasTexture
  wetPlazaNormal: THREE.CanvasTexture
  rotundaRelief: THREE.CanvasTexture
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

/** 从灰度高度画布通过 Sobel 算子生成真实切线空间法线贴图（支持无缝平铺） */
function heightCanvasToNormalTexture(heightCanvas: HTMLCanvasElement, strength = 2.6): THREE.CanvasTexture {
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

/** 1. 历史苏式红砖 Albedo + Normal（西苑 1 号楼、图书馆、教学楼对标图 1 质感） */
function buildBrickTextures(): { albedo: THREE.CanvasTexture; normal: THREE.CanvasTexture } {
  const S = 512
  const rand = seededRand(195201)
  const pairA = makeCanvas(S, S)!
  const pairH = makeCanvas(S, S)!
  const [cA, ctxA] = pairA
  const [cH, ctxH] = pairH

  // 灰缝底色
  ctxA.fillStyle = '#5c4e46'
  ctxA.fillRect(0, 0, S, S)
  ctxH.fillStyle = '#282828'
  ctxH.fillRect(0, 0, S, S)

  const rows = 16
  const cols = 8
  const rowH = S / rows
  const colW = S / cols
  const mortar = 3.0

  for (let r = 0; r < rows; r++) {
    const stagger = (r % 2) * (colW * 0.5)
    for (let c = -1; c <= cols; c++) {
      const bx = c * colW + stagger
      const by = r * rowH
      const v = rand()
      // 烧结红砖自然色差：砖红 / 暖褐红 / 窑变深赭
      const red = Math.round(138 + (v - 0.5) * 38 + (rand() - 0.5) * 14)
      const grn = Math.round(62 + (v - 0.5) * 22 + (rand() - 0.5) * 8)
      const blu = Math.round(44 + (v - 0.5) * 16 + (rand() - 0.5) * 6)
      ctxA.fillStyle = `rgb(${red},${grn},${blu})`
      ctxA.fillRect(bx + mortar * 0.5, by + mortar * 0.5, colW - mortar, rowH - mortar)

      // 砖面微细纹理斑驳
      const grad = ctxA.createLinearGradient(bx, by, bx, by + rowH)
      grad.addColorStop(0, 'rgba(255,220,190,0.08)')
      grad.addColorStop(0.5, 'rgba(0,0,0,0)')
      grad.addColorStop(1, 'rgba(20,8,4,0.14)')
      ctxA.fillStyle = grad
      ctxA.fillRect(bx + mortar * 0.5, by + mortar * 0.5, colW - mortar, rowH - mortar)

      const hVal = Math.round(188 + (rand() - 0.5) * 36)
      ctxH.fillStyle = `rgb(${hVal},${hVal},${hVal})`
      ctxH.fillRect(bx + mortar * 0.7, by + mortar * 0.7, colW - mortar * 1.4, rowH - mortar * 1.4)
    }
  }

  // 表面细颗粒做旧噪点
  for (let i = 0; i < 4800; i++) {
    const px = Math.floor(rand() * S)
    const py = Math.floor(rand() * S)
    const alpha = 0.04 + rand() * 0.08
    ctxA.fillStyle = rand() > 0.5 ? `rgba(255,230,200,${alpha})` : `rgba(25,12,8,${alpha})`
    ctxA.fillRect(px, py, 2, 2)
  }

  return {
    albedo: wrapRepeatTexture(cA, true),
    normal: heightCanvasToNormalTexture(cH, 2.8)
  }
}

/** 2. 建筑干挂花岗岩 / 米黄石灰岩条石 Albedo + Normal（开元图书馆、西苑 1 号楼中央立面） */
function buildStoneTextures(): { albedo: THREE.CanvasTexture; normal: THREE.CanvasTexture } {
  const S = 512
  const rand = seededRand(202612)
  const [cA, ctxA] = makeCanvas(S, S)!
  const [cH, ctxH] = makeCanvas(S, S)!

  ctxA.fillStyle = '#6c665c'
  ctxA.fillRect(0, 0, S, S)
  ctxH.fillStyle = '#363636'
  ctxH.fillRect(0, 0, S, S)

  const rows = 8
  const cols = 4
  const rowH = S / rows
  const colW = S / cols
  const seam = 2.6

  for (let r = 0; r < rows; r++) {
    const stagger = (r % 2) * (colW * 0.5)
    for (let c = -1; c <= cols; c++) {
      const bx = c * colW + stagger
      const by = r * rowH
      const v = rand()
      const baseR = Math.round(196 + (v - 0.5) * 26)
      const baseG = Math.round(188 + (v - 0.5) * 24)
      const baseB = Math.round(172 + (v - 0.5) * 22)
      ctxA.fillStyle = `rgb(${baseR},${baseG},${baseB})`
      ctxA.fillRect(bx + seam * 0.5, by + seam * 0.5, colW - seam, rowH - seam)

      // 石板边缘倒角微光与底部微影
      const g = ctxA.createLinearGradient(bx, by, bx, by + rowH)
      g.addColorStop(0, 'rgba(255,250,238,0.11)')
      g.addColorStop(0.18, 'rgba(0,0,0,0)')
      g.addColorStop(0.85, 'rgba(0,0,0,0)')
      g.addColorStop(1, 'rgba(40,34,26,0.12)')
      ctxA.fillStyle = g
      ctxA.fillRect(bx + seam * 0.5, by + seam * 0.5, colW - seam, rowH - seam)

      const hVal = Math.round(196 + (rand() - 0.5) * 26)
      ctxH.fillStyle = `rgb(${hVal},${hVal},${hVal})`
      ctxH.fillRect(bx + seam * 0.7, by + seam * 0.7, colW - seam * 1.4, rowH - seam * 1.4)
    }
  }

  // 花岗岩天然云母/矿物细微斑点
  for (let i = 0; i < 9000; i++) {
    const px = Math.floor(rand() * S)
    const py = Math.floor(rand() * S)
    const sz = rand() > 0.7 ? 2 : 1
    const light = rand() > 0.45
    ctxA.fillStyle = light ? 'rgba(248,242,230,0.10)' : 'rgba(62,56,48,0.11)'
    ctxA.fillRect(px, py, sz, sz)
    ctxH.fillStyle = light ? 'rgba(235,235,235,0.12)' : 'rgba(130,130,130,0.12)'
    ctxH.fillRect(px, py, sz, sz)
  }

  return {
    albedo: wrapRepeatTexture(cA, true),
    normal: heightCanvasToNormalTexture(cH, 2.2)
  }
}

/** 3. 深青石板瓦 / 立边咬合屋顶法线贴图 */
function buildSlateRoofNormal(): THREE.CanvasTexture {
  const S = 512
  const rand = seededRand(88317)
  const [cH, ctxH] = makeCanvas(S, S)!
  ctxH.fillStyle = '#808080'
  ctxH.fillRect(0, 0, S, S)

  // 密集竖向瓦楞 + 横向搭接石板瓦行（对标图 1 西苑 1 号楼深青瓦顶 & 图 2 图书馆立边挑檐）
  const cols = 32
  const rows = 16
  const cw = S / cols
  const rh = S / rows
  for (let r = 0; r < rows; r++) {
    const grad = ctxH.createLinearGradient(0, r * rh, 0, (r + 1) * rh)
    grad.addColorStop(0, '#5a5a5a')
    grad.addColorStop(0.15, '#c4c4c4')
    grad.addColorStop(0.92, '#8e8e8e')
    grad.addColorStop(1, '#444444')
    ctxH.fillStyle = grad
    ctxH.fillRect(0, r * rh, S, rh)
  }
  for (let c = 0; c < cols; c++) {
    const x = c * cw
    const g = ctxH.createLinearGradient(x, 0, x + cw, 0)
    g.addColorStop(0, 'rgba(30,30,30,0.65)')
    g.addColorStop(0.22, 'rgba(240,240,240,0.45)')
    g.addColorStop(0.55, 'rgba(160,160,160,0.15)')
    g.addColorStop(0.88, 'rgba(40,40,40,0.55)')
    g.addColorStop(1, 'rgba(25,25,25,0.7)')
    ctxH.fillStyle = g
    ctxH.fillRect(x, 0, cw, S)
  }
  for (let i = 0; i < 2400; i++) {
    ctxH.fillStyle = rand() > 0.5 ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)'
    ctxH.fillRect(Math.floor(rand() * S), Math.floor(rand() * S), 2, 2)
  }
  return heightCanvasToNormalTexture(cH, 2.5)
}

/** 4. 512×512 4×4 真实建筑室内透视图集（书架阅览厅、吊顶教室、古典格栅窗、温馨宿舍、拱门大厅） */
function buildInteriorAtlasTexture(): THREE.CanvasTexture {
  const S = 512
  const CELL = 128
  const rand = seededRand(202701)
  const [c, ctx] = makeCanvas(S, S)!

  ctx.fillStyle = '#120d08'
  ctx.fillRect(0, 0, S, S)

  for (let gy = 0; gy < 4; gy++) {
    for (let gx = 0; gx < 4; gx++) {
      const ox = gx * CELL
      const oy = gy * CELL
      ctx.save()
      ctx.beginPath()
      ctx.rect(ox, oy, CELL, CELL)
      ctx.clip()

      // 行 0：图书馆书架阅览室；行 1：教学楼多格窗教室；行 2：暖光自习室/办公室；行 3：温馨宿舍与门厅
      const warmth = gy === 0 ? 0.55 : gy === 1 ? 0.72 : gy === 2 ? 0.45 : 0.30
      const rTop = Math.round(255)
      const gTop = Math.round(205 + warmth * 34)
      const bTop = Math.round(132 + warmth * 56)
      const rBot = Math.round(215 - (1 - warmth) * 28)
      const gBot = Math.round(145 + warmth * 26)
      const bBot = Math.round(76 + warmth * 32)

      // 室内透视天花板到后墙暖光衰减
      const bg = ctx.createLinearGradient(ox, oy, ox, oy + CELL)
      bg.addColorStop(0.0, `rgb(${Math.round(rTop * 0.75)},${Math.round(gTop * 0.72)},${Math.round(bTop * 0.65)})`)
      bg.addColorStop(0.24, `rgb(${rTop},${gTop},${bTop})`)
      bg.addColorStop(0.62, `rgb(${rBot},${gBot},${bBot})`)
      bg.addColorStop(1.0, `rgb(${Math.round(rBot * 0.48)},${Math.round(gBot * 0.42)},${Math.round(bBot * 0.36)})`)
      ctx.fillStyle = bg
      ctx.fillRect(ox, oy, CELL, CELL)

      // 天花板嵌入式暖白光带（像真实建筑夜景照片里的吊顶灯盘）
      const lampCount = gy === 0 ? 3 : 2
      for (let l = 0; l < lampCount; l++) {
        const lx = ox + ((l + 0.5) / lampCount) * CELL
        const rg = ctx.createRadialGradient(lx, oy + 24, 2, lx, oy + 26, 36)
        rg.addColorStop(0, 'rgba(255, 250, 232, 0.96)')
        rg.addColorStop(0.35, 'rgba(255, 224, 166, 0.58)')
        rg.addColorStop(1, 'rgba(255, 195, 115, 0.0)')
        ctx.fillStyle = rg
        ctx.fillRect(ox, oy, CELL, CELL * 0.75)
      }

      // 两侧透视内墙轻微压暗营造真实三维进深
      const sideL = ctx.createLinearGradient(ox, 0, ox + 22, 0)
      sideL.addColorStop(0, 'rgba(32, 18, 10, 0.52)')
      sideL.addColorStop(1, 'rgba(32, 18, 10, 0)')
      ctx.fillStyle = sideL
      ctx.fillRect(ox, oy, 22, CELL)

      const sideR = ctx.createLinearGradient(ox + CELL - 22, 0, ox + CELL, 0)
      sideR.addColorStop(0, 'rgba(32, 18, 10, 0)')
      sideR.addColorStop(1, 'rgba(32, 18, 10, 0.52)')
      ctx.fillStyle = sideR
      ctx.fillRect(ox + CELL - 22, oy, 22, CELL)

      if (gy === 0) {
        // 图书馆阅览室：实木书架立柱 + 3 层书脊剪影 + 底部阅览桌
        ctx.fillStyle = 'rgba(56, 34, 18, 0.55)'
        for (let sx = 18; sx < CELL - 12; sx += 28) {
          ctx.fillRect(ox + sx, oy + 46, 4, 62)
        }
        for (let sy = 56; sy <= 92; sy += 16) {
          ctx.fillStyle = 'rgba(72, 42, 22, 0.48)'
          ctx.fillRect(ox + 10, oy + sy, CELL - 20, 4)
          // 细密小书脊
          for (let bx = 14; bx < CELL - 16; bx += 5) {
            const bh = 7 + Math.floor(rand() * 5)
            ctx.fillStyle = rand() > 0.4 ? 'rgba(92, 54, 30, 0.42)' : 'rgba(130, 78, 42, 0.36)'
            ctx.fillRect(ox + bx, oy + sy - bh, 3.5, bh)
          }
        }
        // 阅览桌水平反光面
        ctx.fillStyle = 'rgba(255, 228, 178, 0.34)'
        ctx.fillRect(ox + 8, oy + 102, CELL - 16, 4)
      } else if (gy === 1 || gy === 2) {
        // 教室 / 实验室：水平窗帘盒、黑板/投影幕或室内立柱、桌椅轮廓
        if (rand() > 0.45) {
          // 半拉百叶帘上部质感
          const drop = 16 + Math.floor(rand() * 26)
          ctx.fillStyle = 'rgba(42, 28, 18, 0.28)'
          ctx.fillRect(ox, oy, CELL, drop)
          for (let by = 4; by < drop; by += 4) {
            ctx.fillStyle = 'rgba(255, 232, 192, 0.14)'
            ctx.fillRect(ox, oy + by, CELL, 1.5)
          }
        }
        // 室内课桌剪影
        ctx.fillStyle = 'rgba(48, 30, 18, 0.42)'
        ctx.fillRect(ox + 6, oy + 96, CELL - 12, 24)
      } else {
        // 宿舍 / 门厅：温馨局部台灯暖晕 + 垂坠窗帘边褶
        const lampX = ox + 36 + rand() * 56
        const dg = ctx.createRadialGradient(lampX, oy + 84, 3, lampX, oy + 84, 46)
        dg.addColorStop(0, 'rgba(255, 238, 188, 0.85)')
        dg.addColorStop(1, 'rgba(255, 166, 72, 0.0)')
        ctx.fillStyle = dg
        ctx.fillRect(ox, oy, CELL, CELL)
        // 左右两侧柔软窗帘褶皱
        ctx.fillStyle = 'rgba(34, 22, 16, 0.48)'
        ctx.fillRect(ox, oy, 16, CELL)
        ctx.fillRect(ox + CELL - 16, oy, 16, CELL)
      }

      // 精细建筑多格窗棂（muntin bars — 像图 1 西苑 1 号楼经典白/深铜多格窗和图 2 图书馆竖向幕墙窗）
      ctx.fillStyle = 'rgba(26, 22, 20, 0.72)'
      // 上下深色楼板 spandrel
      ctx.fillRect(ox, oy, CELL, 9)
      ctx.fillRect(ox, oy + CELL - 10, CELL, 10)
      // 左右窗框竖挺
      ctx.fillRect(ox, oy, 4, CELL)
      ctx.fillRect(ox + CELL - 4, oy, 4, CELL)
      // 中间横竖细窗格
      ctx.fillStyle = 'rgba(32, 28, 26, 0.56)'
      ctx.fillRect(ox + CELL * 0.5 - 1.5, oy, 3, CELL)
      ctx.fillRect(ox, oy + CELL * 0.36 - 1.2, CELL, 2.4)
      if (gy !== 0) {
        ctx.fillRect(ox + CELL * 0.25 - 0.8, oy, 1.6, CELL)
        ctx.fillRect(ox + CELL * 0.75 - 0.8, oy, 1.6, CELL)
        ctx.fillRect(ox, oy + CELL * 0.68 - 1.0, CELL, 2.0)
      }

      ctx.restore()
    }
  }

  return wrapRepeatTexture(c, true)
}

/** 5. 湿润花岗岩广场地砖 Albedo + Normal（还原参考图 1/2 广场大台阶前的镜面石材地砖） */
function buildWetPlazaTextures(): { albedo: THREE.CanvasTexture; normal: THREE.CanvasTexture } {
  const S = 512
  const rand = seededRand(77419)
  const [cA, ctxA] = makeCanvas(S, S)!
  const [cH, ctxH] = makeCanvas(S, S)!

  ctxA.fillStyle = '#141c28'
  ctxA.fillRect(0, 0, S, S)
  ctxH.fillStyle = '#303030'
  ctxH.fillRect(0, 0, S, S)

  const grid = 8
  const tile = S / grid
  for (let y = 0; y < grid; y++) {
    for (let x = 0; x < grid; x++) {
      const v = rand()
      const r = Math.round(48 + v * 22)
      const g = Math.round(56 + v * 24)
      const b = Math.round(70 + v * 26)
      ctxA.fillStyle = `rgb(${r},${g},${b})`
      ctxA.fillRect(x * tile + 2, y * tile + 2, tile - 4, tile - 4)

      const hv = Math.round(176 + v * 32)
      ctxH.fillStyle = `rgb(${hv},${hv},${hv})`
      ctxH.fillRect(x * tile + 2.5, y * tile + 2.5, tile - 5, tile - 5)
    }
  }
  for (let i = 0; i < 4200; i++) {
    ctxA.fillStyle = rand() > 0.5 ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.07)'
    ctxA.fillRect(Math.floor(rand() * S), Math.floor(rand() * S), 2, 2)
  }

  return {
    albedo: wrapRepeatTexture(cA, true),
    normal: heightCanvasToNormalTexture(cH, 2.0)
  }
}

/** 6. 开元图书馆右侧浮雕圆柱专属花岗岩线刻贴图（还原图 2 右侧浮雕圆筒特征） */
function buildRotundaReliefTexture(): THREE.CanvasTexture {
  const W = 512
  const H = 256
  const rand = seededRand(99042)
  const [c, ctx] = makeCanvas(W, H)!

  // 浅暖花岗岩底色
  const bg = ctx.createLinearGradient(0, 0, 0, H)
  bg.addColorStop(0, '#c8c0ae')
  bg.addColorStop(0.5, '#d6cebc')
  bg.addColorStop(1, '#bfb5a2')
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, W, H)

  // 横向弧形深铜饰带（与参考图 2 一致）
  for (const y of [16, 74, 138, 198, 242]) {
    ctx.fillStyle = '#26211d'
    ctx.fillRect(0, y, W, 6)
    ctx.fillStyle = 'rgba(255, 224, 172, 0.28)'
    ctx.fillRect(0, y + 6, W, 3)
  }

  // 竖向石材拼接缝
  ctx.strokeStyle = 'rgba(55, 48, 40, 0.45)'
  ctx.lineWidth = 1.5
  for (let x = 0; x < W; x += 32) {
    ctx.beginPath()
    ctx.moveTo(x, 0)
    ctx.lineTo(x, H)
    ctx.stroke()
  }

  // 古典河洛文化线刻装饰纹样（细腻雅致的暗刻云纹与卷轴线描）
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
    interiorAtlas: buildInteriorAtlasTexture(),
    wetPlazaAlbedo: wetPlaza.albedo,
    wetPlazaNormal: wetPlaza.normal,
    rotundaRelief: buildRotundaReliefTexture()
  }
  return cachedPack
}

/**
 * 构建真实深夜建筑摄影级 PMREM IBL 环境光贴图（顶部深普鲁士蓝夜空 + 柔和暮蓝地平线 + 暖金校园地面反光）
 * 让 Three.js 的 MeshStandardMaterial 产生真实的铜框光泽、夜露瓦面高光、湿石材倒影与玻璃反射
 */
export function buildCampusEnvironmentMap(renderer: THREE.WebGLRenderer, isDark: boolean): THREE.Texture | null {
  if (typeof document === 'undefined') return null
  const W = 256
  const H = 128
  const pair = makeCanvas(W, H)
  if (!pair) return null
  const [canvas, ctx] = pair

  const grad = ctx.createLinearGradient(0, 0, 0, H)
  if (isDark) {
    grad.addColorStop(0.0, '#0a1730')   // 天顶深靛蓝
    grad.addColorStop(0.36, '#152b4f')  // 高空暮蓝
    grad.addColorStop(0.49, '#2a4a78')  // 地平线微亮天光（给建筑屋檐与玻璃清晰反射）
    grad.addColorStop(0.54, '#5a3f22')  // 校园建筑暖金地平反射带
    grad.addColorStop(0.74, '#2a1e14')  // 地面暖棕环境反光
    grad.addColorStop(1.0, '#0f1622')
  } else {
    grad.addColorStop(0.0, '#5a9be6')
    grad.addColorStop(0.46, '#dcecf9')
    grad.addColorStop(0.52, '#f5efe2')
    grad.addColorStop(1.0, '#a6b39d')
  }
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, W, H)

  // 添加清冷月光高光瓣与建筑暖金柔光瓣
  if (isDark) {
    const moon = ctx.createRadialGradient(W * 0.24, H * 0.22, 2, W * 0.24, H * 0.22, 34)
    moon.addColorStop(0, 'rgba(205, 226, 255, 0.85)')
    moon.addColorStop(0.45, 'rgba(130, 170, 235, 0.28)')
    moon.addColorStop(1, 'rgba(130, 170, 235, 0)')
    ctx.fillStyle = moon
    ctx.fillRect(0, 0, W, H)

    const warmBounce = ctx.createRadialGradient(W * 0.65, H * 0.64, 4, W * 0.65, H * 0.64, 52)
    warmBounce.addColorStop(0, 'rgba(255, 198, 114, 0.55)')
    warmBounce.addColorStop(1, 'rgba(255, 198, 114, 0)')
    ctx.fillStyle = warmBounce
    ctx.fillRect(0, 0, W, H)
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
