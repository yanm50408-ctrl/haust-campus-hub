import * as THREE from 'three'
import { getCampusPbrTextures } from './campus-pbr-textures'

/**
 * 电影级 3D 建筑夜景 PBR 着色与景观照明引擎（开元 / 西苑双校区共用）
 * 对标建筑级实景渲染参考图（西苑 1 号楼 & 开元图书馆夜景）：
 *  1. 墙面切线对齐 + 512px 16 宫格真实室内纵深图集玻璃着色器（书架、吊顶灯带、多格窗棂、视差进深、夜空菲涅尔反射）
 *  2. 512px 真实法线凹凸 + Albedo 砖石外立面 PBR 着色器（历史红砖工字砌缝、干挂花岗岩块缝、贴地 AO、柱廊锥形洗墙光束）
 *  3. 512px 石板瓦/立边金属法线凹凸屋顶着色器（清冷暮蓝月光瓦楞反光、彻底告别死黑或亮蓝塑料盖板）
 *  4. 湿润花岗岩广场反射着色器（真实地砖缝 + 镜面雨后暖金建筑倒影光池）
 *  5. 琴湖深靛蓝静水与贴岸克制暖金倒影着色器 + 露天泳池水下柔和蓝光着色器
 *  6. 植物树冠夜间路灯暖边泛光着色器（彻底告别死黑团块）
 *  7. 9 球精致玉兰广场灯、复古双球铁艺庭院灯与体育场四角高杆泛光塔
 */

export type NightUniform = { value: number }

export function createSoftGlowTexture(
  stops: Array<[number, string]> = [
    [0.0, 'rgba(255, 218, 146, 0.78)'],
    [0.24, 'rgba(255, 190, 98, 0.36)'],
    [0.58, 'rgba(255, 162, 70, 0.10)'],
    [1.0, 'rgba(255, 148, 52, 0.0)']
  ]
): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null
  const size = 128
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')
  if (!ctx) return null
  const grad = ctx.createRadialGradient(size / 2, size / 2, 2, size / 2, size / 2, size / 2)
  for (const [offset, color] of stops) {
    grad.addColorStop(offset, color)
  }
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, size, size)
  const tex = new THREE.CanvasTexture(canvas)
  tex.needsUpdate = true
  return tex
}

/**
 * 墙面切线对齐 + 512px 真实室内纵深图集建筑玻璃着色器
 * 每一扇窗都能看到真实吊顶暖灯、书架/教室纵深、古典窗棂与未亮窗面深蓝夜空反射
 */
export function patchArchitecturalGlassNight(
  mat: THREE.MeshStandardMaterial,
  nightUniform: NightUniform,
  opts: {
    isEntry?: boolean
    isLibrary?: boolean
    isDorm?: boolean
    floorHeight?: number
    bayWidth?: number
    cacheTag?: string
  } = {}
): void {
  const floorH = opts.floorHeight ?? (opts.isLibrary ? 4.2 : opts.isDorm ? 3.2 : 3.65)
  const bayW = opts.bayWidth ?? (opts.isLibrary ? 3.2 : opts.isDorm ? 3.3 : 3.5)
  const tag =
    opts.cacheTag ||
    `arch-glass-pbr-v6-${opts.isLibrary ? 'lib' : opts.isEntry ? 'ent' : opts.isDorm ? 'drm' : 'std'}-${Math.round(floorH * 10)}-${Math.round(bayW * 10)}`
  if (mat.userData.__archNightPatched === tag) return
  mat.userData.__archNightPatched = tag

  const pack = getCampusPbrTextures()
  mat.roughness = 0.16
  mat.metalness = 0.24
  if ('envMapIntensity' in mat) mat.envMapIntensity = 1.15

  const isEntryVal = opts.isEntry ? 1.0 : 0.0
  const isLibraryVal = opts.isLibrary ? 1.0 : 0.0
  const isDormVal = opts.isDorm ? 1.0 : 0.0

  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uNightMix = nightUniform
    shader.uniforms.uIsEntry = { value: isEntryVal }
    shader.uniforms.uIsLibrary = { value: isLibraryVal }
    shader.uniforms.uIsDorm = { value: isDormVal }
    shader.uniforms.uFloorH = { value: floorH }
    shader.uniforms.uBayW = { value: bayW }
    shader.uniforms.uInteriorAtlas = { value: pack?.interiorAtlas ?? null }
    shader.uniforms.uHasAtlas = { value: pack?.interiorAtlas ? 1.0 : 0.0 }

    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
varying vec3 vArchWorldPos;
varying vec3 vArchWorldNormal;`
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
vArchWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz;
vArchWorldNormal = normalize(mat3(modelMatrix) * objectNormal);`
      )

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
uniform float uNightMix;
uniform float uIsEntry;
uniform float uIsLibrary;
uniform float uIsDorm;
uniform float uFloorH;
uniform float uBayW;
uniform sampler2D uInteriorAtlas;
uniform float uHasAtlas;
varying vec3 vArchWorldPos;
varying vec3 vArchWorldNormal;
float archHash3(vec3 p) {
  p = fract(p * 0.3183099 + vec3(0.11, 0.17, 0.23));
  p *= 17.0;
  return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
}`
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
if (uNightMix > 0.01) {
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.032, 0.068, 0.125), uNightMix * 0.85);
}`
      )
      .replace(
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>
if (uNightMix > 0.01) {
  vec3 horizN = vec3(vArchWorldNormal.x, 0.0, vArchWorldNormal.z);
  float hLen = length(horizN);
  vec3 nXZ = hLen > 0.001 ? (horizN / hLen) : vec3(0.0, 0.0, 1.0);
  vec3 tangent = normalize(cross(vec3(0.0, 1.0, 0.0), nXZ));
  float wallU = dot(vArchWorldPos, tangent);
  float wallV = max(0.0, vArchWorldPos.y);

  float facingBucket = floor(atan(nXZ.z, nXZ.x) * 2.55 + 8.0);
  float roomSpan = mix(uBayW * 2.0, uBayW * 3.0, uIsLibrary);
  vec3 roomKey = vec3(
    floor((wallU + 1200.0) / roomSpan),
    floor(wallV / uFloorH),
    facingBucket + floor((dot(vArchWorldPos, nXZ) + 1200.0) / 14.0) * 13.0
  );
  float hRoom = archHash3(roomKey);
  float hTone = archHash3(roomKey + vec3(17.3, 9.7, 29.1));
  float hCluster = archHash3(vec3(floor(roomKey.x * 0.5), roomKey.y, floor(roomKey.z * 0.25)));

  float isGround = 1.0 - step(5.2, wallV);
  float isVertical = 1.0 - smoothstep(0.45, 0.82, abs(vArchWorldNormal.y));

  float baseProb = mix(0.70, 0.56, uIsDorm);
  float litProb = mix(baseProb, 0.94, max(max(isGround * 0.88, uIsEntry), uIsLibrary));
  float roomSignal = mix(hRoom, hCluster, 0.34);
  float isLit = smoothstep(1.0 - litProb - 0.04, 1.0 - litProb + 0.04, roomSignal);

  float fx = fract((wallU + 1200.0) / uBayW);
  float fy = fract(wallV / uFloorH);

  vec3 roomColor = vec3(1.0, 0.78, 0.44);
  if (uHasAtlas > 0.5) {
    // 按建筑类型选择图集行（0=图书馆书架阅览厅，1/2=古典多格窗教室，3=宿舍与门厅）
    float rowIdx = uIsLibrary > 0.5
      ? 0.0
      : (uIsDorm > 0.5 ? (hTone > 0.35 ? 3.0 : 2.0) : (hTone > 0.5 ? 1.0 : 2.0));
    float colIdx = floor(mod(hRoom * 13.7 + hTone * 7.3, 4.0));
    // 轻微室内视差偏移，赋予玻璃后方真实立体空间纵深
    vec2 cellUV = vec2(clamp(fx, 0.02, 0.98), clamp(1.0 - fy, 0.02, 0.98));
    vec2 atlasUV = (vec2(colIdx, rowIdx) + cellUV) * 0.25;
    vec3 sampled = texture2D(uInteriorAtlas, atlasUV).rgb;
    // 微调每间房的暖琥珀 / 图书馆暖金 / 柔象牙色温差异
    vec3 tintShift = mix(vec3(1.04, 0.90, 0.74), vec3(1.04, 1.01, 0.94), hTone);
    roomColor = sampled * tintShift;
  }

  float intensity = mix(1.08, 1.44, max(max(isGround * 0.75, uIsEntry), uIsLibrary)) * (0.84 + 0.28 * hRoom);
  vec3 litPane = roomColor * intensity;

  // 未亮窗面呈现清透深夜普鲁士蓝玻璃天空反射（还原参考图未亮窗户的真实玻璃质感）
  float skyReflect = 0.45 + 0.55 * smoothstep(0.0, 26.0, wallV);
  float frameDark = smoothstep(0.05, 0.12, fx) * (1.0 - smoothstep(0.88, 0.95, fx)) * smoothstep(0.08, 0.16, fy) * (1.0 - smoothstep(0.86, 0.94, fy));
  vec3 darkGlass = mix(vec3(0.028, 0.062, 0.118), vec3(0.072, 0.140, 0.238), skyReflect * frameDark);

  vec3 glassGlow = mix(darkGlass, litPane, isLit) * mix(0.14, 1.0, isVertical);

  float skylight = (1.0 - isVertical) * step(3.0, wallV);
  glassGlow += vec3(0.15, 0.24, 0.36) * skylight * 0.28;

  totalEmissiveRadiance += glassGlow * uNightMix;
}`
      )
  }
  mat.customProgramCacheKey = () => tag
  mat.needsUpdate = true
}

export type FacadeMaterialStyle = 'stone' | 'brick' | 'bridge' | 'concrete'

/**
 * 512px 真实砖石 Albedo + 法线凹凸 + 贴地 AO + 柱廊锥形洗墙建筑外立面着色器
 */
export function patchArchitecturalFacadeNight(
  mat: THREE.MeshStandardMaterial,
  nightUniform: NightUniform,
  opts: {
    style?: FacadeMaterialStyle
    warmStrength?: number
    isLandmark?: boolean
    eaveHeight?: number
    cacheTag?: string
  } = {}
): void {
  const style: FacadeMaterialStyle = opts.style ?? 'stone'
  const strength = opts.warmStrength ?? (opts.isLandmark ? 0.56 : 0.34)
  const eaveH = opts.eaveHeight ?? (opts.isLandmark ? 29.5 : 18.0)
  const styleId = style === 'brick' ? 1.0 : style === 'bridge' ? 2.0 : style === 'concrete' ? 3.0 : 0.0
  const tag =
    opts.cacheTag ||
    `arch-facade-pbr-v6-${style}-${Math.round(strength * 100)}-${Math.round(eaveH)}`
  if (mat.userData.__archNightPatched === tag) return
  mat.userData.__archNightPatched = tag

  const pack = getCampusPbrTextures()
  const surfaceAlbedo = style === 'brick' ? pack?.brickAlbedo ?? null : pack?.stoneAlbedo ?? null
  const surfaceNormal = style === 'brick' ? pack?.brickNormal ?? null : pack?.stoneNormal ?? null
  mat.roughness = style === 'brick' ? 0.80 : style === 'bridge' ? 0.62 : 0.68
  mat.metalness = style === 'bridge' ? 0.12 : 0.06
  if ('envMapIntensity' in mat) mat.envMapIntensity = 0.85

  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uNightMix = nightUniform
    shader.uniforms.uWarmStrength = { value: strength }
    shader.uniforms.uStyleId = { value: styleId }
    shader.uniforms.uEaveH = { value: eaveH }
    shader.uniforms.uIsLandmark = { value: opts.isLandmark ? 1.0 : 0.0 }
    shader.uniforms.uSurfaceAlbedo = { value: surfaceAlbedo }
    shader.uniforms.uSurfaceNormal = { value: surfaceNormal }
    shader.uniforms.uHasSurfaceTex = { value: surfaceAlbedo && surfaceNormal ? 1.0 : 0.0 }

    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
varying vec3 vFacadeWorldPos;
varying vec3 vFacadeNormal;`
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
vFacadeWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz;
vFacadeNormal = normalize(mat3(modelMatrix) * objectNormal);`
      )

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
uniform float uNightMix;
uniform float uWarmStrength;
uniform float uStyleId;
uniform float uEaveH;
uniform float uIsLandmark;
uniform sampler2D uSurfaceAlbedo;
uniform sampler2D uSurfaceNormal;
uniform float uHasSurfaceTex;
varying vec3 vFacadeWorldPos;
varying vec3 vFacadeNormal;`
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
{
  vec3 horizN = vec3(vFacadeNormal.x, 0.0, vFacadeNormal.z);
  float hLen = length(horizN);
  vec3 nXZ = hLen > 0.001 ? (horizN / hLen) : vec3(0.0, 0.0, 1.0);
  vec3 tangent = normalize(cross(vec3(0.0, 1.0, 0.0), nXZ));
  float wallU = dot(vFacadeWorldPos, tangent);
  float wallV = max(0.0, vFacadeWorldPos.y);
  float verticalFace = 1.0 - smoothstep(0.55, 0.88, abs(vFacadeNormal.y));

  if (uHasSurfaceTex > 0.5) {
    float tileScale = abs(uStyleId - 1.0) < 0.25 ? 0.24 : 0.16;
    vec2 uv = verticalFace > 0.4
      ? vec2(wallU * tileScale, wallV * tileScale)
      : vFacadeWorldPos.xz * tileScale;
    vec3 texRgb = texture2D(uSurfaceAlbedo, uv).rgb;
    vec3 nSample = texture2D(uSurfaceNormal, uv).rgb * 2.0 - 1.0;
    // 微浮雕明暗对比（用采样法线与斜向主光点积增强砖缝与干挂石材立体浮雕感）
    float reliefShade = clamp(0.84 + 0.26 * dot(normalize(nSample), normalize(vec3(0.35, 0.65, 0.72))), 0.66, 1.18);

    if (abs(uStyleId - 1.0) < 0.25) {
      // 历史红砖：真实砖色与原材质融合，确保暖红陶砖纹理清晰可见
      diffuseColor.rgb = mix(diffuseColor.rgb, texRgb * vec3(1.12, 0.94, 0.88), 0.64) * reliefShade;
    } else if (abs(uStyleId - 2.0) < 0.25) {
      diffuseColor.rgb = diffuseColor.rgb * (0.42 + 0.58 * dot(texRgb, vec3(0.33, 0.34, 0.33))) * reliefShade;
    } else {
      // 干挂花岗岩/米黄石材：保留原建筑暖石色调并叠入真实块缝颗粒浮雕
      float lum = dot(texRgb, vec3(0.299, 0.587, 0.114));
      diffuseColor.rgb = diffuseColor.rgb * (0.64 + 0.52 * lum) * reliefShade;
    }
  }

  // 贴地环境光遮蔽（AO）：厚重扎根感
  float groundAO = mix(0.64, 1.0, smoothstep(0.0, 1.6, wallV));
  diffuseColor.rgb *= groundAO;

  if (uNightMix > 0.01) {
    if (abs(uStyleId - 2.0) < 0.25) {
      diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(0.26, 0.28, 0.33), uNightMix);
    } else if (abs(uStyleId - 1.0) < 0.25) {
      // 红砖夜景保持深邃醇厚暖赤陶红（对标图 1 西苑 1 号楼深红砖墙，避免被暖光洗成浅黄）
      diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(0.92, 0.42, 0.30), uNightMix);
    } else {
      // 浅色石材立面保持温润花岗岩微光感（对标图 2 图书馆柱廊 & 图 1 中央米黄石材）
      float upFace = smoothstep(0.55, 0.90, vFacadeNormal.y);
      vec3 nightTint = mix(vec3(0.56, 0.58, 0.64), vec3(0.18, 0.24, 0.34), upFace);
      diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * nightTint, uNightMix);
    }
  }
}`
      )
      .replace(
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>
if (uNightMix > 0.01) {
  float h = max(0.0, vFacadeWorldPos.y);
  vec3 horizN = vec3(vFacadeNormal.x, 0.0, vFacadeNormal.z);
  float hLen = length(horizN);
  vec3 nXZ = hLen > 0.001 ? (horizN / hLen) : vec3(0.0, 0.0, 1.0);
  vec3 tangent = normalize(cross(vec3(0.0, 1.0, 0.0), nXZ));
  float wallU = dot(vFacadeWorldPos, tangent);

  float verticalFace = 1.0 - smoothstep(0.50, 0.85, abs(vFacadeNormal.y));
  float downFace = smoothstep(0.40, 0.85, -vFacadeNormal.y);

  if (abs(uStyleId - 2.0) < 0.25) {
    float railEdge = smoothstep(1.2, 2.2, h) * (1.0 - smoothstep(2.9, 3.6, h));
    float postLamp = pow(max(0.0, cos(wallU * 0.9)), 8.0);
    totalEmissiveRadiance += vec3(1.0, 0.74, 0.36) * (railEdge * 0.30 + postLamp * railEdge * 0.45) * uNightMix;
  } else {
    // 物理反射洗墙灯：暖光与墙面本色（红砖/米白石材）相乘，让红砖泛醇厚深赤陶暖光、石材泛香槟暖金
    float baseCone = exp(-h * 0.145) * smoothstep(0.0, 0.7, h + 0.25);
    float pilasterBeam = 0.62 + 0.38 * pow(0.5 + 0.5 * cos(wallU * 1.48), 2.0);
    float midWarm = smoothstep(2.0, 14.0, h) * exp(-max(0.0, h - 14.0) * 0.12) * 0.24;
    float eaveGlow = smoothstep(uEaveH - 6.5, uEaveH - 1.5, h) * exp(-abs(h - uEaveH) * 0.22) * mix(0.32, 0.84, uIsLandmark);
    float soffitGlow = downFace * step(5.0, h) * 0.68;

    vec3 warmTone = abs(uStyleId - 1.0) < 0.25 ? vec3(0.95, 0.44, 0.24) : vec3(1.00, 0.78, 0.46);
    vec3 bounceColor = mix(warmTone, warmTone * clamp(diffuseColor.rgb * 2.2 + vec3(0.18), 0.18, 1.35), 0.62);
    vec3 warmWash = bounceColor * ((baseCone * pilasterBeam + midWarm + eaveGlow) * verticalFace + soffitGlow) * uWarmStrength;

    totalEmissiveRadiance += warmWash * uNightMix;
  }
}`
      )
  }
  mat.customProgramCacheKey = () => tag
  mat.needsUpdate = true
}

/**
 * 512px 石板瓦/立边金属法线凹凸屋顶专用夜景着色器
 * 呈现出参考图 1 西苑 1 号楼清冷月光瓦楞坡顶与参考图 2 开元图书馆精致深灰立边挑檐
 */
export function patchArchitecturalRoofNight(
  mat: THREE.MeshStandardMaterial,
  nightUniform: NightUniform,
  opts: { isPitched?: boolean; isLandmark?: boolean; cacheTag?: string } = {}
): void {
  const isPitched = Boolean(opts.isPitched)
  const tag = opts.cacheTag || `arch-roof-pbr-v6-${isPitched ? 'pitched' : 'flat'}-${opts.isLandmark ? 'lm' : 'std'}`
  if (mat.userData.__archNightPatched === tag) return
  mat.userData.__archNightPatched = tag

  const pack = getCampusPbrTextures()
  mat.roughness = isPitched ? 0.36 : 0.62
  mat.metalness = isPitched ? 0.28 : 0.12
  if ('envMapIntensity' in mat) mat.envMapIntensity = isPitched ? 1.15 : 0.75

  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uNightMix = nightUniform
    shader.uniforms.uIsPitched = { value: isPitched ? 1.0 : 0.0 }
    shader.uniforms.uIsLandmark = { value: opts.isLandmark ? 1.0 : 0.0 }
    shader.uniforms.uSlateNormal = { value: pack?.slateRoofNormal ?? null }
    shader.uniforms.uHasSlate = { value: pack?.slateRoofNormal ? 1.0 : 0.0 }

    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
varying vec3 vRoofWorldPos;
varying vec3 vRoofNormal;`
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
vRoofWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz;
vRoofNormal = normalize(mat3(modelMatrix) * objectNormal);`
      )

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
uniform float uNightMix;
uniform float uIsPitched;
uniform float uIsLandmark;
uniform sampler2D uSlateNormal;
uniform float uHasSlate;
varying vec3 vRoofWorldPos;
varying vec3 vRoofNormal;
float roofHash(vec2 p) {
  p = fract(p * vec2(127.1, 311.7));
  p += dot(p, p + 34.5);
  return fract(p.x * p.y);
}`
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
{
  float slopeFace = 1.0 - smoothstep(0.90, 0.995, abs(vRoofNormal.y));
  float rib = 1.0;
  if ((uIsPitched > 0.5 || slopeFace > 0.22) && uHasSlate > 0.5) {
    vec3 horizN = vec3(vRoofNormal.x, 0.0, vRoofNormal.z);
    float hLen = length(horizN);
    vec3 nXZ = hLen > 0.001 ? (horizN / hLen) : vec3(0.0, 0.0, 1.0);
    vec3 tang = normalize(cross(vec3(0.0, 1.0, 0.0), nXZ));
    vec2 uv = vec2(dot(vRoofWorldPos, tang) * 0.22, vRoofWorldPos.y * 0.34);
    vec3 sn = texture2D(uSlateNormal, uv).rgb * 2.0 - 1.0;
    rib = clamp(0.82 + 0.36 * dot(normalize(sn), normalize(vec3(0.35, 0.65, 0.72))), 0.62, 1.25);
  } else {
    vec2 cell = floor(vRoofWorldPos.xz / 5.0);
    vec2 f = fract(vRoofWorldPos.xz / 5.0);
    float panelEdge = smoothstep(0.0, 0.04, f.x) * (1.0 - smoothstep(0.96, 1.0, f.x))
                    * smoothstep(0.0, 0.04, f.y) * (1.0 - smoothstep(0.96, 1.0, f.y));
    float panelVar = 0.88 + 0.18 * roofHash(cell);
    rib = mix(0.76, panelVar, panelEdge);
  }

  diffuseColor.rgb *= rib;

  if (uNightMix > 0.01) {
    // 真实建筑夜景深普鲁士石板蓝灰，彻底告别死黑也绝不塑料发白
    vec3 darkSlate = uIsPitched > 0.5
      ? vec3(0.165, 0.242, 0.355)
      : vec3(0.118, 0.168, 0.248);
    diffuseColor.rgb = mix(diffuseColor.rgb, mix(darkSlate, diffuseColor.rgb * 0.38, 0.26), uNightMix);
  }
}`
      )
      .replace(
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>
if (uNightMix > 0.01) {
  float downFace = smoothstep(0.40, 0.85, -vRoofNormal.y);
  float verticalRim = 1.0 - smoothstep(0.45, 0.85, abs(vRoofNormal.y));
  float slopeFace = 1.0 - smoothstep(0.90, 0.995, abs(vRoofNormal.y));
  vec3 soffitWarm = vec3(1.0, 0.74, 0.38) * downFace * mix(0.28, 0.68, uIsLandmark);
  // 全校所有平屋顶女儿墙外沿增加克制建筑暖金檐口灯槽，坡屋顶保留清冷月光瓦面微勾边
  vec3 corniceWarm = vec3(1.0, 0.76, 0.42) * verticalRim * mix(0.22, 0.36, uIsLandmark) * (1.0 - uIsPitched * 0.65);
  vec3 edgeCrisp = vec3(0.072, 0.122, 0.205) * (slopeFace * 0.58 + 0.16);
  totalEmissiveRadiance += (soffitWarm + corniceWarm + edgeCrisp) * uNightMix;
}`
      )
  }
  mat.customProgramCacheKey = () => tag
  mat.needsUpdate = true
}

/**
 * 湿润深炭花岗岩广场地砖夜景反射着色器（对标图 1/2 深色雨后湿石板 + 柔焦羽化边缘 + 仅灯下微光倒影，彻底杜绝发白大方块）
 */
export function createWetGranitePlazaMaterial(
  nightUniform: NightUniform,
  opts: {
    warmSources: readonly [number, number, number, number][] // [worldX, worldZ, radius, intensity]
    tileScale?: number
  }
): THREE.MeshStandardMaterial {
  const pack = getCampusPbrTextures()
  const mat = new THREE.MeshStandardMaterial({
    color: 0x162234,
    normalMap: pack?.wetPlazaNormal ?? null,
    normalScale: new THREE.Vector2(0.55, 0.55),
    roughness: 0.34,
    metalness: 0.16,
    envMapIntensity: 0.42,
    transparent: true,
    depthWrite: false
  })
  if (pack?.wetPlazaNormal) {
    pack.wetPlazaNormal.repeat.set(opts.tileScale ?? 10, opts.tileScale ?? 6)
  }

  const srcs = opts.warmSources.slice(0, 6)
  while (srcs.length < 6) srcs.push([0, 0, 1, 0])
  const srcVecs = srcs.map((s) => new THREE.Vector4(s[0], s[1], s[2], s[3]))

  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uNightMix = nightUniform
    shader.uniforms.uWarmSources = { value: srcVecs }
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>\nvarying vec3 vPlazaWorldPos;\nvarying vec2 vPlazaLocalUv;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\nvPlazaWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz;\nvPlazaLocalUv = uv;`)
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
uniform float uNightMix;
uniform vec4 uWarmSources[6];
varying vec3 vPlazaWorldPos;
varying vec2 vPlazaLocalUv;`
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
{
  // 边缘自然羽化融入深蓝校园地面，绝不出现生硬矩形白补丁
  float ex = smoothstep(0.0, 0.16, vPlazaLocalUv.x) * (1.0 - smoothstep(0.84, 1.0, vPlazaLocalUv.x));
  float ey = smoothstep(0.0, 0.18, vPlazaLocalUv.y) * (1.0 - smoothstep(0.82, 1.0, vPlazaLocalUv.y));
  float edgeFade = ex * ey;
  vec2 tf = fract(vPlazaWorldPos.xz * 0.36);
  float grout = smoothstep(0.0, 0.045, tf.x) * (1.0 - smoothstep(0.955, 1.0, tf.x))
              * smoothstep(0.0, 0.045, tf.y) * (1.0 - smoothstep(0.955, 1.0, tf.y));
  vec3 stoneBase = mix(vec3(0.055, 0.088, 0.145), vec3(0.095, 0.135, 0.205), grout);
  diffuseColor.rgb = mix(vec3(0.72, 0.70, 0.66), stoneBase, uNightMix);
  diffuseColor.a *= edgeFade * mix(0.45, 0.92, uNightMix);
}`
      )
      .replace(
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>
if (uNightMix > 0.01) {
  vec2 wp = vPlazaWorldPos.xz;
  vec2 tf = fract(wp * 0.36);
  float grout = smoothstep(0.0, 0.05, tf.x) * (1.0 - smoothstep(0.95, 1.0, tf.x))
              * smoothstep(0.0, 0.05, tf.y) * (1.0 - smoothstep(0.95, 1.0, tf.y));
  float puddle = 0.55 + 0.45 * smoothstep(-0.3, 0.8, sin(wp.x * 0.19) * cos(wp.y * 0.23) + 0.45 * sin(wp.x * 0.47 - wp.y * 0.31));

  float warmAcc = 0.0;
  for (int i = 0; i < 6; i++) {
    vec4 s = uWarmSources[i];
    if (s.w > 0.001) {
      float d2 = dot(wp - s.xy, wp - s.xy);
      warmAcc += exp(-d2 / (s.z * s.z)) * s.w;
    }
  }
  // 克制高级的雨后深炭石板琥珀微倒影（还原图 1/2 暗石板上的柔和暖金光晕，绝不过曝泛白）
  vec3 skyGloss = vec3(0.018, 0.036, 0.072) * puddle * grout;
  vec3 warmMirror = vec3(0.92, 0.60, 0.26) * min(warmAcc, 1.0) * (0.42 + 0.58 * puddle) * grout * 0.24;
  totalEmissiveRadiance += (skyGloss + warmMirror) * uNightMix;
}`
      )
  }
  mat.customProgramCacheKey = () => 'wet-granite-plaza-v7'
  return mat
}

/**
 * 夜间植物树冠路灯暖光擦边着色器（深邃天鹅绒墨绿 + 下部极柔暖金光晕，对标图 1/2 沉稳夜树）
 */
export function patchNocturnalFoliageNight(
  mat: THREE.MeshStandardMaterial,
  nightUniform: NightUniform
): void {
  const tag = 'arch-foliage-night-v7'
  if (mat.userData.__archNightPatched === tag) return
  mat.userData.__archNightPatched = tag

  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uNightMix = nightUniform
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>\nvarying vec3 vFolPos;\nvarying vec3 vFolN;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\nvFolPos = (modelMatrix * vec4(transformed, 1.0)).xyz;\nvFolN = normalize(mat3(modelMatrix) * objectNormal);`)
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>\nuniform float uNightMix;\nvarying vec3 vFolPos;\nvarying vec3 vFolN;`)
      .replace(
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>
if (uNightMix > 0.01) {
  float topMoon = smoothstep(0.25, 0.95, vFolN.y);
  float lowWarm = smoothstep(0.15, -0.75, vFolN.y) * exp(-max(0.0, vFolPos.y - 2.0) * 0.26);
  vec3 canopyGlow = vec3(0.014, 0.042, 0.038) * topMoon + vec3(0.095, 0.062, 0.025) * lowWarm;
  totalEmissiveRadiance += canopyGlow * uNightMix;
}`
      )
  }
  mat.customProgramCacheKey = () => tag
  mat.needsUpdate = true
}

/**
 * 琴湖丝滑深靛蓝静水与贴岸柔和建筑金色倒影着色器
 */
export function patchWaterNightReflection(
  mat: THREE.MeshStandardMaterial,
  nightUniform: NightUniform,
  opts: { isKaiyuanLake?: boolean } = {}
): void {
  const isLake = opts.isKaiyuanLake ?? true
  const tag = isLake ? 'arch-water-ky-v6' : 'arch-water-std-v6'
  if (mat.userData.__archNightPatched === tag) return
  mat.userData.__archNightPatched = tag

  mat.roughness = 0.18
  mat.metalness = 0.28
  if ('envMapIntensity' in mat) mat.envMapIntensity = 1.2

  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uNightMix = nightUniform
    shader.uniforms.uIsKaiyuanLake = { value: isLake ? 1.0 : 0.0 }
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>\nvarying vec3 vWaterWorldPos;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\nvWaterWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz;`)

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
uniform float uNightMix;
uniform float uIsKaiyuanLake;
varying vec3 vWaterWorldPos;`
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
if (uNightMix > 0.01) {
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.018, 0.052, 0.118), uNightMix);
}`
      )
      .replace(
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>
if (uNightMix > 0.01) {
  vec2 wp = vWaterWorldPos.xz;
  float gentle1 = sin(wp.x * 0.038 + wp.y * 0.029);
  float gentle2 = cos(wp.x * 0.023 - wp.y * 0.041 + gentle1 * 0.6);
  float smoothSheen = smoothstep(-0.6, 0.9, 0.55 * gentle1 + 0.45 * gentle2);

  vec3 deepLake = vec3(0.014, 0.040, 0.092);
  vec3 moonGlow = vec3(0.028, 0.076, 0.152) * smoothSheen * 0.45;

  vec3 archRefl = vec3(0.0);
  if (uIsKaiyuanLake > 0.5) {
    float libRefl = exp(-pow((wp.x + 62.0) / 72.0, 2.0) - pow((wp.y + 496.0) / 28.0, 2.0)) * 0.90;
    float confRefl = exp(-pow((wp.x + 210.0) / 38.0, 2.0) - pow((wp.y + 492.0) / 24.0, 2.0)) * 0.58;
    float br1 = exp(-pow((wp.x - 101.0) / 14.0, 2.0) - pow((wp.y + 474.0) / 24.0, 2.0)) * 0.72;
    float br2 = exp(-pow((wp.x - 68.0) / 14.0, 2.0) - pow((wp.y + 470.0) / 24.0, 2.0)) * 0.72;
    float gj1 = exp(-pow((wp.x + 8.0) / 76.0, 2.0) - pow((wp.y + 38.0) / 26.0, 2.0)) * 0.54;
    float gj5 = exp(-pow((wp.x + 6.0) / 84.0, 2.0) - pow((wp.y - 142.0) / 28.0, 2.0)) * 0.54;
    float gj2 = exp(-pow((wp.x + 115.0) / 50.0, 2.0) - pow((wp.y - 72.0) / 28.0, 2.0)) * 0.44;

    float reflStrength = min(libRefl + confRefl + br1 + br2 + gj1 + gj5 + gj2, 0.98);
    float fineRipple = 0.74 + 0.14 * sin(wp.y * 0.42 + wp.x * 0.18) + 0.12 * cos(wp.y * 0.78 - wp.x * 0.27);
    archRefl = vec3(0.88, 0.58, 0.25) * reflStrength * fineRipple * 0.26;
  }

  totalEmissiveRadiance += (deepLake + moonGlow + archRefl) * uNightMix;
}`
      )
  }
  mat.customProgramCacheKey = () => tag
  mat.needsUpdate = true
}

/**
 * 露天游泳池夜间水下柔和蓝光着色器
 */
export function patchPoolWaterNight(
  mat: THREE.MeshStandardMaterial,
  nightUniform: NightUniform
): void {
  const tag = 'arch-pool-night-v6'
  if (mat.userData.__archNightPatched === tag) return
  mat.userData.__archNightPatched = tag

  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uNightMix = nightUniform
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>\nvarying vec3 vPoolPos;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\nvPoolPos = (modelMatrix * vec4(transformed, 1.0)).xyz;`)
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>\nuniform float uNightMix;\nvarying vec3 vPoolPos;`)
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
if (uNightMix > 0.01) {
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.03, 0.16, 0.28), uNightMix);
}`
      )
      .replace(
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>
if (uNightMix > 0.01) {
  float c1 = sin(vPoolPos.x * 1.6 + vPoolPos.z * 0.9);
  float c2 = cos(vPoolPos.x * 1.1 - vPoolPos.z * 1.5);
  float caustic = smoothstep(0.1, 0.95, 0.5 + 0.25 * c1 + 0.25 * c2);
  totalEmissiveRadiance += (vec3(0.03, 0.17, 0.30) + vec3(0.04, 0.15, 0.22) * caustic) * uNightMix;
}`
      )
  }
  mat.customProgramCacheKey = () => tag
  mat.needsUpdate = true
}

/**
 * 构建 3D 校园标志性 9 球「玉兰灯」景观广场灯柱群（带鎏金底座、象牙白柱身、金枝花托、9 球玉兰暖灯与地面柔光）
 */
export function buildMagnoliaPlazaLamps(
  coords: readonly [number, number][],
  glowTex: THREE.CanvasTexture | null,
  height = 9.4
): THREE.Group {
  const group = new THREE.Group()
  group.name = 'campus-magnolia-lamps'
  const n = coords.length
  if (n === 0) return group

  const dummy = new THREE.Object3D()

  // 鎏金青铜基座
  const plinthGeo = new THREE.CylinderGeometry(0.46, 0.64, 1.45, 10)
  const plinthMat = new THREE.MeshStandardMaterial({ color: 0x8f6b36, roughness: 0.36, metalness: 0.68 })
  const plinths = new THREE.InstancedMesh(plinthGeo, plinthMat, n)
  plinths.frustumCulled = false

  // 象牙白纤细灯柱（与图 2 开元图书馆前玉兰灯完全一致）
  const poleGeo = new THREE.CylinderGeometry(0.15, 0.24, height, 10)
  const poleMat = new THREE.MeshStandardMaterial({ color: 0xe8ecf2, roughness: 0.32, metalness: 0.28 })
  const poles = new THREE.InstancedMesh(poleGeo, poleMat, n)
  poles.frustumCulled = false

  // 顶部鎏金花枝横架
  const armGeo = new THREE.CylinderGeometry(0.06, 0.06, 2.2, 6)
  armGeo.rotateZ(Math.PI / 2)
  const armMat = new THREE.MeshStandardMaterial({ color: 0xc99a44, roughness: 0.30, metalness: 0.78 })
  const arms = new THREE.InstancedMesh(armGeo, armMat, n * 2)
  arms.frustumCulled = false

  // 每柱 9 颗玉兰暖金花苞灯球
  const bulbGeo = new THREE.SphereGeometry(0.48, 10, 8)
  const bulbMat = new THREE.MeshBasicMaterial({ color: 0xfff2cc })
  const bulbs = new THREE.InstancedMesh(bulbGeo, bulbMat, n * 9)
  bulbs.frustumCulled = false

  const poolGeo = new THREE.PlaneGeometry(28.0, 28.0)
  poolGeo.rotateX(-Math.PI / 2)
  const poolMat = new THREE.MeshBasicMaterial({
    map: glowTex ?? undefined,
    color: 0xffcb78,
    transparent: true,
    opacity: 0.56,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  })
  const pools = new THREE.InstancedMesh(poolGeo, poolMat, n)
  pools.frustumCulled = false

  const offsets: readonly [number, number, number, number][] = [
    [0, 1.0, 0, 1.22],
    [0.82, 0.36, 0, 0.90],
    [-0.82, 0.36, 0, 0.90],
    [0, 0.36, 0.82, 0.90],
    [0, 0.36, -0.82, 0.90],
    [0.92, -0.32, 0.92, 0.84],
    [-0.92, -0.32, 0.92, 0.84],
    [0.92, -0.32, -0.92, 0.84],
    [-0.92, -0.32, -0.92, 0.84]
  ]

  for (let i = 0; i < n; i++) {
    const [ex, sz] = coords[i]
    dummy.rotation.set(0, 0, 0)
    dummy.scale.set(1, 1, 1)
    dummy.position.set(ex, 0.72, sz)
    dummy.updateMatrix()
    plinths.setMatrixAt(i, dummy.matrix)

    dummy.position.set(ex, height * 0.5, sz)
    dummy.updateMatrix()
    poles.setMatrixAt(i, dummy.matrix)

    dummy.position.set(ex, height + 0.1, sz)
    dummy.rotation.set(0, 0, 0)
    dummy.updateMatrix()
    arms.setMatrixAt(i * 2, dummy.matrix)

    dummy.rotation.set(0, Math.PI / 2, 0)
    dummy.updateMatrix()
    arms.setMatrixAt(i * 2 + 1, dummy.matrix)

    dummy.rotation.set(0, 0, 0)
    for (let k = 0; k < 9; k++) {
      const [ox, oy, oz, sc] = offsets[k]
      dummy.position.set(ex + ox, height + oy, sz + oz)
      dummy.scale.setScalar(sc)
      dummy.updateMatrix()
      bulbs.setMatrixAt(i * 9 + k, dummy.matrix)
    }

    dummy.scale.set(1, 1, 1)
    dummy.position.set(ex, 0.34, sz)
    dummy.updateMatrix()
    pools.setMatrixAt(i, dummy.matrix)
  }

  plinths.instanceMatrix.needsUpdate = true
  poles.instanceMatrix.needsUpdate = true
  arms.instanceMatrix.needsUpdate = true
  bulbs.instanceMatrix.needsUpdate = true
  pools.instanceMatrix.needsUpdate = true
  group.add(plinths, poles, arms, bulbs, pools)
  return group
}

/**
 * 构建 3D 体育场四角高杆泛光灯塔与柔和清白场地夜光
 */
export function buildStadiumFloodlights(
  fields: readonly { cx: number; cz: number; halfW: number; halfD: number }[]
): THREE.Group {
  const group = new THREE.Group()
  group.name = 'campus-stadium-floodlights'
  if (!fields.length) return group

  const coolGlow = createSoftGlowTexture([
    [0.0, 'rgba(218, 240, 255, 0.38)'],
    [0.42, 'rgba(176, 222, 255, 0.14)'],
    [1.0, 'rgba(140, 200, 255, 0.0)']
  ])

  const totalTowers = fields.length * 4
  const dummy = new THREE.Object3D()

  const towerGeo = new THREE.CylinderGeometry(0.24, 0.38, 19.5, 6)
  const towerMat = new THREE.MeshStandardMaterial({ color: 0x35465c, roughness: 0.55, metalness: 0.48 })
  const towers = new THREE.InstancedMesh(towerGeo, towerMat, totalTowers)
  towers.frustumCulled = false

  const headGeo = new THREE.BoxGeometry(2.6, 1.0, 0.9)
  const headMat = new THREE.MeshBasicMaterial({ color: 0xeaf6ff })
  const heads = new THREE.InstancedMesh(headGeo, headMat, totalTowers)
  heads.frustumCulled = false

  const washGeo = new THREE.PlaneGeometry(1, 1)
  washGeo.rotateX(-Math.PI / 2)
  const washMat = new THREE.MeshBasicMaterial({
    map: coolGlow ?? undefined,
    color: 0xd8efff,
    transparent: true,
    opacity: 0.34,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  })
  const washes = new THREE.InstancedMesh(washGeo, washMat, fields.length)
  washes.frustumCulled = false

  let tIdx = 0
  for (let i = 0; i < fields.length; i++) {
    const f = fields[i]
    const corners: [number, number][] = [
      [f.cx - f.halfW, f.cz - f.halfD],
      [f.cx + f.halfW, f.cz - f.halfD],
      [f.cx - f.halfW, f.cz + f.halfD],
      [f.cx + f.halfW, f.cz + f.halfD]
    ]
    for (const [tx, tz] of corners) {
      dummy.rotation.set(0, 0, 0)
      dummy.scale.set(1, 1, 1)
      dummy.position.set(tx, 9.75, tz)
      dummy.updateMatrix()
      towers.setMatrixAt(tIdx, dummy.matrix)

      dummy.position.set(tx, 19.8, tz)
      dummy.rotation.set(0, Math.atan2(f.cx - tx, f.cz - tz), 0)
      dummy.updateMatrix()
      heads.setMatrixAt(tIdx, dummy.matrix)
      tIdx += 1
    }

    dummy.rotation.set(0, 0, 0)
    dummy.position.set(f.cx, 0.36, f.cz)
    dummy.scale.set(f.halfW * 2.35, 1, f.halfD * 2.35)
    dummy.updateMatrix()
    washes.setMatrixAt(i, dummy.matrix)
  }

  towers.instanceMatrix.needsUpdate = true
  heads.instanceMatrix.needsUpdate = true
  washes.instanceMatrix.needsUpdate = true
  group.add(towers, heads, washes)
  return group
}
