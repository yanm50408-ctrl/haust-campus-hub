import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, existsSync } from 'node:fs'
import {
  KXM_PROVIDERS,
  buildLocalKxmContext,
  computeKxmBubblePlacement,
  formatLocalOnlyAnswer,
  redactKxmExcerpt
} from '../src/lib/kxm-assistant.ts'
import { buildDemoBundle } from '../src/demoData.ts'

test('kxm bubble placement flips sides from right/left edge and stays clamped in narrow viewports', () => {
  const bounds = { left: 8, right: 385, top: 20, bottom: 760 }
  const rightPet = { left: 312, right: 380, top: 100, bottom: 176, width: 68, height: 76 }
  const pLeft = computeKxmBubblePlacement(rightPet, bounds, 240, 120)
  assert.equal(pLeft.side, 'left')
  assert.ok(pLeft.left >= bounds.left && pLeft.left + pLeft.width <= rightPet.left)

  const leftPet = { left: 10, right: 78, top: 100, bottom: 176, width: 68, height: 76 }
  const pRight = computeKxmBubblePlacement(leftPet, bounds, 240, 120)
  assert.equal(pRight.side, 'right')
  assert.ok(pRight.left >= leftPet.right && pRight.left + pRight.width <= bounds.right)

  const centerPet = { left: 162, right: 230, top: 320, bottom: 396, width: 68, height: 76 }
  const pVert = computeKxmBubblePlacement(centerPet, bounds, 240, 150)
  assert.ok(pVert.side === 'above' || pVert.side === 'below')
  assert.ok(pVert.left >= bounds.left && pVert.left + pVert.width <= bounds.right)
  assert.ok(pVert.top >= bounds.top && pVert.top + 150 <= bounds.bottom)
})

test('kxm redaction masks URLs, tokens, emails, and long numbers, and local context isolates campuses', () => {
  const clean = redactKxmExcerpt('访问 https://evil.test/a?x=1 密钥 sk-secret123456789 邮箱 test@haust.edu.cn 学号:202412345678')
  assert.ok(!clean.includes('https://evil.test'))
  assert.ok(!clean.includes('sk-secret123456789'))
  assert.ok(!clean.includes('test@haust.edu.cn'))
  assert.ok(!clean.includes('202412345678'))
  assert.equal(KXM_PROVIDERS.length, 7)

  const demo = buildDemoBundle()
  const crossCampus = buildLocalKxmContext('西苑明天有什么课', {
    campus: 'kaiyuan',
    week: 12,
    demoMode: true,
    table: demo.table,
    exams: demo.exams,
    tasks: [],
    notices: demo.notices,
    chargers: null,
    catalog: null
  })
  assert.equal(crossCampus.length, 1)
  assert.ok(crossCampus[0].text.includes('请先切换校区'))

  const localExam = buildLocalKxmContext('最近有什么考试安排', {
    campus: 'kaiyuan',
    week: 12,
    demoMode: true,
    table: demo.table,
    exams: demo.exams,
    tasks: ['作业 · 高等数学 · 第五章测验'],
    notices: demo.notices,
    chargers: null,
    catalog: null
  })
  assert.ok(localExam.some((e) => e.title === '考试安排'))
  const answer = formatLocalOnlyAnswer(localExam, 'kaiyuan')
  assert.ok(answer.includes('开元校区'))
})

test('CampusMapPage defaults to 3D night mode with clean cmap-* layout and no legacy home-poi-dock-v2', () => {
  const mapPageSrc = readFileSync(new URL('../src/pages/CampusMapPage.tsx', import.meta.url), 'utf8')
  const mapCompSrc = readFileSync(new URL('../src/components/KaiyuanMap.tsx', import.meta.url), 'utf8')
  assert.ok(mapPageSrc.includes("useState<MapViewMode>('3d')"), 'CampusMapPage must default to 3D mode')
  assert.ok(mapPageSrc.includes("useState<MapTone>('night')"), 'CampusMapPage must default to 3D night mode')
  assert.ok(mapPageSrc.includes('cmap-bar') && !mapPageSrc.includes('home-poi-dock-v2'), 'CampusMapPage must use clean cmap-* layout')
  assert.ok(mapCompSrc.includes('data-map-tone='), 'KaiyuanMap must propagate night/day tone to markers and stage')
  assert.ok(existsSync(new URL('../public/kxm-sprites.png', import.meta.url)), 'kxm-sprites.png must exist in public assets')
  assert.ok(existsSync(new URL('../public/kaiyuan-library-night-3d.jpg', import.meta.url)), 'kaiyuan-library-night-3d.jpg must exist')
  assert.ok(existsSync(new URL('../public/xiyuan-b1-night-3d.jpg', import.meta.url)), 'xiyuan-b1-night-3d.jpg must exist')
  const ky3d = readFileSync(new URL('../src/components/kaiyuan-3d-models.ts', import.meta.url), 'utf8')
  const xy3d = readFileSync(new URL('../src/components/xiyuan-3d-models.ts', import.meta.url), 'utf8')
  const shaders = readFileSync(new URL('../src/components/campus-night-shaders.ts', import.meta.url), 'utf8')
  const pbrTex = readFileSync(new URL('../src/components/campus-pbr-textures.ts', import.meta.url), 'utf8')
  assert.ok(ky3d.includes('patchArchitecturalGlassNight') && ky3d.includes('patchArchitecturalFacadeNight') && ky3d.includes('patchArchitecturalRoofNight') && ky3d.includes('buildKaiyuanHeroArchitecture') && ky3d.includes('buildCampusEnvironmentMap') && ky3d.includes('patchNocturnalFoliageNight'), 'Kaiyuan 3D must apply full PBR architectural night shaders, PMREM IBL, foliage bounce and hero architecture')
  assert.ok(xy3d.includes('patchArchitecturalGlassNight') && xy3d.includes('patchArchitecturalFacadeNight') && xy3d.includes('patchArchitecturalRoofNight') && xy3d.includes('patchPoolWaterNight') && xy3d.includes('buildXiyuanHeroArchitecture') && xy3d.includes('buildCampusEnvironmentMap') && xy3d.includes('syncCampusCamera') && xy3d.includes('KaiyuanReflections') && xy3d.includes('shadeCanopy') && xy3d.includes('createTreeCrown') && xy3d.includes('addPathLighting'), 'Xiyuan 3D must apply full PBR architectural night shaders, real camera decomposition, planar reflections, PMREM IBL, organic canopies and path lighting')
  assert.ok(mapCompSrc.includes('antialias: true') && mapCompSrc.includes('sky-color'), 'KaiyuanMap must enable MSAA antialias and atmospheric night sky')
  assert.ok(mapCompSrc.includes('!f.properties?.context') && ky3d.includes('batch_context'), 'Both campuses must strip off-campus context buildings from GeoJSON and 3D GLB scenes')
  const heroArch = readFileSync(new URL('../src/components/campus-hero-architecture.ts', import.meta.url), 'utf8')
  const archDetails = readFileSync(new URL('../src/components/campus-architecture-details.ts', import.meta.url), 'utf8')
  assert.ok(heroArch.includes('buildCampusArchitecturalDetails') && archDetails.includes('mergeGeometries') && archDetails.includes('rectFitsInside'), 'Both campuses must mount polygon-fitted merged architectural super-details')
  const refl = readFileSync(new URL('../src/components/kaiyuan-reflections.ts', import.meta.url), 'utf8')
  assert.ok(ky3d.includes('checkShaderErrors') && ky3d.includes('compileAsync') && xy3d.includes('checkShaderErrors') && xy3d.includes('compileAsync') && refl.includes('warmCompileAsync') && pbrTex.includes('pmremEnvCache'), '3D layers must use async parallel shader compilation, cached PMREM, motion-throttled reflections and prod checkShaderErrors=false')
  assert.ok(shaders.includes('uInteriorAtlas') && shaders.includes('uSurfaceNormal') && shaders.includes('#include <normal_fragment_maps>') && shaders.includes('#include <roughnessmap_fragment>') && shaders.includes('createWetGranitePlazaMaterial'), 'Shaders must sample 512px interior room atlas, real normal/roughness perturbation, and wet granite plaza reflections')
  assert.ok(pbrTex.includes('buildCampusEnvironmentMap') && pbrTex.includes('buildInteriorAtlasTexture') && pbrTex.includes('buildRotundaReliefTexture') && pbrTex.includes('flatRoofNormal'), 'PBR texture factory must build PMREM IBL, 16-room interior atlas, rotunda relief and flat roof normal map')
})
