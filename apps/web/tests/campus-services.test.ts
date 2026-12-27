import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import {
  ALIPAY_SCAN,
  CAMPUS_LANDMARKS,
  UJING_ALIPAY_APP,
  campusChargers,
  hasCampusScanShortcuts,
  isAllowedAlipayUrl,
  isStudentRelevantNotice,
  matchesCampusText,
  readCampus,
  resolveScanServiceUrl,
  visibleOnCampus
} from '../src/lib/campus-services.ts'
import { aggregateContributors, type ResourceItem } from '../src/lib/hekehui.ts'
import { fetchClassroomMetaFast, resetClassroomCache } from '../src/android/lib/classrooms.ts'

test('only count unique published IDs with public names, using trusted avatars and recency for ties', () => {
  const avatar = 'https://files.luoyangcampus.cn/uploads/face.jpg'
  const item = (id: string, contributor: string, contributorAvatar?: string) =>
    ({ id, contributor, contributorAvatar, publishedAt: '2026-12-' + id } as ResourceItem)
  const board = aggregateContributors([
    item('01', '  阿禾 '), item('02', '阿禾', avatar), item('02', '阿禾'),
    item('03', '星星', 'https://example.com/track.png'), item('04', '同学甲'),
    item('05', '匿名'), item('06', '热心同学'), item('07', ' '), item('08', '匿名同学')
  ])
  assert.deepEqual(board.map(p => [p.name, p.count]), [['阿禾', 2], ['同学甲', 1], ['星星', 1]])
  assert.equal(board[0].avatar, avatar)
  assert.equal(board[2].avatar, undefined)
  assert.deepEqual(aggregateContributors([]), [])
})

test('contributor ranking ignores missing IDs, deduplicates padded IDs, and picks the newest trusted avatar', () => {
  const oldAvatar = 'https://files.luoyangcampus.cn/uploads/avatar-old.jpg'
  const newAvatar = 'https://files.luoyangcampus.cn/uploads/avatar-new.jpg'
  const board = aggregateContributors([
    { id: '', contributor: '无效', publishedAt: '2026-12-20' } as ResourceItem,
    { id: '  r1 ', contributor: '林学长', contributorAvatar: oldAvatar, publishedAt: '2026-12-01' } as ResourceItem,
    { id: 'r1', contributor: '林学长', contributorAvatar: oldAvatar, publishedAt: '2026-12-01' } as ResourceItem,
    { id: 'r2', contributor: '林学长', contributorAvatar: newAvatar, publishedAt: '2026-12-18' } as ResourceItem,
    { id: 'r3', contributor: '林学长', contributorAvatar: 'https://evil.test/x.png', publishedAt: '2026-12-25' } as ResourceItem,
    { id: 'r4', contributor: '周同学' } as ResourceItem,
    { id: 'r5', contributor: '安同学' } as ResourceItem
  ])
  assert.deepEqual(board.map(p => [p.name, p.count]), [['林学长', 3], ['安同学', 1], ['周同学', 1]])
  assert.equal(board[0].avatar, newAvatar)
})

test('two campuses have independent charger rows and totals, excluding unlocated stations', () => {
  const view = {
    total: 999,
    rows: ['嘉园2号楼', '西苑北院', '开元校区', '未知'].map((name, i) =>
      ({ name, stationName: name, total: 10, devices: 1, free: i + 1, charging: 9 - i }))
  } as Parameters<typeof campusChargers>[0]
  const west = campusChargers(view, 'xiyuan')!
  const east = campusChargers(view, 'kaiyuan')!
  assert.deepEqual(west.rows.map(r => r.name), ['西苑北院'])
  assert.deepEqual([west.points, west.free, west.total, west.charging, west.devices], [1, 2, 10, 8, 1])
  assert.deepEqual([east.points, east.free, east.total, east.charging, east.devices], [2, 4, 20, 16, 2])
  assert.equal(campusChargers(null, 'kaiyuan'), null)
  assert.equal(readCampus(), null)
})

test('shared notices remain available on both campuses', () => {
  assert.equal(visibleOnCampus('西苑校区考试安排', 'kaiyuan'), false)
  assert.equal(visibleOnCampus('开元校区考试安排', 'xiyuan'), false)
  for (const id of ['kaiyuan', 'xiyuan'] as const) {
    assert.ok(visibleOnCampus('开元和西苑校区通勤安排', id))
    assert.ok(visibleOnCampus('全校放假通知', id))
  }
})

test('room and exam campus matching isolates explicit campus venues while keeping school-wide venues', () => {
  assert.equal(matchesCampusText('开元公教3-305', 'kaiyuan'), true)
  assert.equal(matchesCampusText('开元公教3-305', 'xiyuan'), false)
  assert.equal(matchesCampusText('西苑南院3-204', 'xiyuan'), true)
  assert.equal(matchesCampusText('西苑南院3-204', 'kaiyuan'), false)
  assert.equal(matchesCampusText('物理实验楼302', 'kaiyuan'), true)
  assert.equal(matchesCampusText('物理实验楼302', 'xiyuan'), true)
})

test('classroom service accepts the 校区 suffix and never falls back to another campus', async () => {
  const transport = {
    getToken: async () => 'test',
    httpGet: async (url: string) => ({
      status: 200,
      text: JSON.stringify(url.endsWith('/campus') ? ['开元校区', '西苑校区']
        : url.includes('/building/') ? [decodeURIComponent(url.split('/').pop()!) + '教学楼'] : [])
    })
  }
  resetClassroomCache()
  const west = await fetchClassroomMetaFast(transport, '西苑')
  assert.deepEqual(west.buildings, ['西苑校区教学楼'])
  const east = await fetchClassroomMetaFast(transport, '开元')
  assert.deepEqual(east.buildings, ['开元校区教学楼'])
  await assert.rejects(fetchClassroomMetaFast(transport, '其他'), /未获取到/)
})

test('the Android scan intent and manifest allowlist cover direct U净 Alipay mini-program and Alipay scanner on Xiyuan only', () => {
  const javaSource = readFileSync(new URL('../../../mobile/android/app/src/main/java/cn/edu/haust/campusassistant/SchoolBrowserPlugin.java', import.meta.url), 'utf8')
  const manifest = readFileSync(new URL('../../../mobile/android/app/src/main/AndroidManifest.xml', import.meta.url), 'utf8')
  const apiSource = readFileSync(new URL('../src/android/api.ts', import.meta.url), 'utf8')
  const controls = readFileSync(new URL('../src/components/CampusControls.tsx', import.meta.url), 'utf8')
  assert.equal(resolveScanServiceUrl('U净'), UJING_ALIPAY_APP)
  assert.equal(resolveScanServiceUrl('胖哒生活'), ALIPAY_SCAN)
  assert.equal(isAllowedAlipayUrl(UJING_ALIPAY_APP), true)
  assert.equal(isAllowedAlipayUrl(ALIPAY_SCAN), true)
  assert.equal(isAllowedAlipayUrl('alipays://platformapi/startapp?appId=9999999999999999'), false)
  assert.ok(javaSource.includes(ALIPAY_SCAN))
  assert.ok(javaSource.includes(UJING_ALIPAY_APP))
  assert.ok(javaSource.includes('if (alipayAction) i.setPackage("com.eg.android.AlipayGphone")'))
  assert.ok(manifest.includes('android:name="com.eg.android.AlipayGphone"'))
  assert.ok(apiSource.includes('!isAllowedAlipayUrl(url)'))
  assert.ok(controls.includes("'U净', '胖哒生活'"))
  assert.equal(hasCampusScanShortcuts('xiyuan'), true)
  assert.equal(hasCampusScanShortcuts('kaiyuan'), false)
})

test('student notice filter keeps student and public notices while auto-hiding faculty, HR, grant and procurement notices', () => {
  const keep = [
    { title: '关于本学期期末考试日程与考场查询的通知', dept: '教务处' },
    { title: '开元校区图书馆期末延长开放及自习区调整通知', dept: '图书馆' },
    { title: '关于开展2026年春季学生评教暨教师教学质量评价的通知', dept: '教务处' },
    { title: '2026年春季校园招聘双选会暨毕业生就业洽谈会公告', dept: '招生就业处' },
    { title: '关于本科生与导师双选工作的通知', dept: '教务处' },
    { title: '关于清明节放假及调课安排的通知', dept: '校长办公室' },
    { title: '西苑校区中国轴承陈列馆开放预约与北院检修提示', dept: '西苑校区管委会' }
  ]
  for (const notice of keep) {
    assert.equal(isStudentRelevantNotice(notice), true, `should keep: ${notice.title}`)
  }

  const hide = [
    { title: '关于开展2026年度教职工职称评审与岗位聘任工作的通知', dept: '人事处' },
    { title: '开元校区实验室仪器设备公开招标采购公告', dept: '国有资产管理处' },
    { title: '关于组织申报2026年度国家自然科学基金项目的通知', dept: '科技处' },
    { title: '关于举办2026年青年教师教学竞赛的通知', dept: '教师发展中心' },
    { title: '关于开展2026年硕士生导师遴选工作的通知', dept: '研究生院' },
    { title: '2026年公开招聘专任教师与辅导员公告', dept: '人事处' },
    { title: '关于开展教职工年度考核及绩效工资核算的通知', dept: '人事处' }
  ]
  for (const notice of hide) {
    assert.equal(isStudentRelevantNotice(notice), false, `should hide: ${notice.title}`)
  }
})

test('both campuses use 3D night landmark backdrops (Kaiyuan Library & Xiyuan Building No. 1) and 5-tab navigation', () => {
  assert.equal(CAMPUS_LANDMARKS.kaiyuan.landmark, '开元图书馆')
  assert.equal(CAMPUS_LANDMARKS.xiyuan.landmark, '西苑 1 号楼')
  const css = readFileSync(new URL('../src/styles/campus-glass.css', import.meta.url), 'utf8')
  const appCss = readFileSync(new URL('../src/app.css', import.meta.url), 'utf8')
  const appTsx = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8')
  assert.ok(css.includes("url('/kaiyuan-library-night-3d.jpg')"))
  assert.ok(css.includes("url('/xiyuan-b1-night-3d.jpg')"))
  assert.ok(existsSync(new URL('../public/kaiyuan-library-night-3d.jpg', import.meta.url)))
  assert.ok(existsSync(new URL('../public/xiyuan-b1-night-3d.jpg', import.meta.url)))
  assert.ok(appCss.includes('grid-template-columns: repeat(5, minmax(0, 1fr))'))
  assert.ok(appCss.includes('width: calc((100% - 10px) / 5)'))
  for (const label of ['首页', '学习通', '资料', '充电桩', '我的']) {
    assert.ok(appTsx.includes(`'${label}'`), `missing nav tab: ${label}`)
  }
})

test('Hekehui puts auto-filtered 校园消息 in its own segment and tucks contributor thanks inside reward UI', () => {
  const hubSource = readFileSync(new URL('../src/components/HekehuiHub.tsx', import.meta.url), 'utf8')
  const supportSource = readFileSync(new URL('../src/components/ContributorSupport.tsx', import.meta.url), 'utf8')
  const profileSource = readFileSync(new URL('../src/pages/Profile.tsx', import.meta.url), 'utf8')
  assert.ok(hubSource.includes('校园消息'), 'HekehuiHub must provide 校园消息 tab')
  assert.ok(hubSource.includes('studentOnlyNotices'), 'HekehuiHub 校园消息 must support student-only notice auto-filter')
  assert.ok(!hubSource.includes('<ContributorRanking'), 'Main 资料 list must not display a prominent leaderboard')
  assert.ok(supportSource.includes('<ContributorRanking') && supportSource.includes('subtle'), 'ContributorSupportModal must tuck subtle contributor thanks inside hekehui reward UI')
  assert.ok(profileSource.includes('<ContributorRanking') && profileSource.includes('subtle'), 'Profile support page must tuck subtle contributor thanks inside hekehui reward tab')
})

test('Test repo keeps original Hekehui applicationId and PKCS12 release signing config', () => {
  const gradle = readFileSync(new URL('../../../mobile/android/app/build.gradle', import.meta.url), 'utf8')
  const stringsXml = readFileSync(new URL('../../../mobile/android/app/src/main/res/values/strings.xml', import.meta.url), 'utf8')
  const capConfig = readFileSync(new URL('../../../mobile/capacitor.config.json', import.meta.url), 'utf8')
  assert.ok(gradle.includes('applicationId "cn.luoyangcampus.hekehui"'), 'Test repo must keep cn.luoyangcampus.hekehui')
  assert.ok(gradle.includes('storeType "PKCS12"'), 'Release signing must preserve PKCS12 keystore type')
  assert.ok(stringsXml.includes('<string name="package_name">cn.luoyangcampus.hekehui</string>'))
  assert.ok(stringsXml.includes('<string name="app_name">河科汇</string>'))
  assert.ok(capConfig.includes('"appId": "cn.luoyangcampus.hekehui"'))
})

test('Apple Liquid Glass polish layer obeys WebView 110 safety and preserves floating Kexiaomiao pet & full-width 5-tab bar', () => {
  const mainTsx = readFileSync(new URL('../src/main.tsx', import.meta.url), 'utf8')
  const appTsx = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8')
  const sprintSource = readFileSync(new URL('../src/lib/sprint-mode.ts', import.meta.url), 'utf8')
  const nextCssBuf = readFileSync(new URL('../src/styles/liquid-glass-next.css', import.meta.url))
  const nextCss = nextCssBuf.toString('utf8')
  const cleanCss = nextCss.replace(/\/\*[\s\S]*?\*\//g, '')
  assert.equal(nextCssBuf[0] === 0xef && nextCssBuf[1] === 0xbb && nextCssBuf[2] === 0xbf, false, 'liquid-glass-next.css must have 0 UTF-8 BOM')
  assert.ok(mainTsx.includes("import './styles/liquid-glass-next.css'"), 'main.tsx must load liquid-glass-next.css')
  assert.ok(appTsx.includes('nav-badge') && !appTsx.includes('mobile-ai-fab'), 'Bottom nav stays full-width 5 tabs with study badge')
  assert.equal(/\.kxm-dock:not\(\.is-opened\)/.test(cleanCss), false, 'Must not hide the floating Kexiaomiao pet sprite')
  assert.ok(sprintSource.includes("return v === 'on' ? 'on' : 'off'"), 'Default home must stay in normal mode unless user toggles sprint mode')
  assert.equal(/color-mix\(/i.test(cleanCss), false, 'liquid-glass-next.css must not use color-mix() for WebView 110 safety')
  assert.equal(/oklch\(/i.test(cleanCss), false, 'liquid-glass-next.css must not use oklch() for WebView 110 safety')
  assert.equal(/&[:.\s\[>]/.test(cleanCss), false, 'liquid-glass-next.css must not use native CSS nesting')
})
