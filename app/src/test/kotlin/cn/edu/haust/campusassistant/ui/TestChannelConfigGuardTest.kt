package cn.edu.haust.campusassistant.ui

import cn.edu.haust.campusassistant.BuildConfig
import cn.edu.haust.campusassistant.core.designsystem.UiStyle
import cn.edu.haust.scraper.updater.UpdateManifest
import cn.edu.haust.scraper.updater.UpdateManifestParser
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test

class TestChannelConfigGuardTest {

    @Test
    fun buildConfigMatchesActiveChannelContract() {
        when {
            BuildConfig.IS_HEKEHUI_TEST_CHANNEL -> {
                assertEquals("cn.luoyangcampus.hekehui", BuildConfig.APPLICATION_ID)
                assertEquals("yanm50408-ctrl/haust-campus-hub", BuildConfig.UPDATE_REPO)
                assertEquals("feat/kexiaomiao-arch", BuildConfig.UPDATE_BRANCH)
                assertEquals(UiStyle.WINTER, UiStyle.defaultStyle)
                assertEquals(UiStyle.WINTER, UiStyle.fromKey(null))
                assertTrue(
                    "Expected test channel versionCode >= 111, got ${BuildConfig.VERSION_CODE}",
                    BuildConfig.VERSION_CODE >= 111,
                )
            }
            BuildConfig.IS_TEST_PREVIEW -> {
                assertEquals("cn.luoyangcampus.hekehui.uipreview", BuildConfig.APPLICATION_ID)
                assertEquals(UiStyle.WINTER, UiStyle.defaultStyle)
            }
            else -> {
                assertTrue(
                    "Expected formal applicationId prefix, got ${BuildConfig.APPLICATION_ID}",
                    BuildConfig.APPLICATION_ID.startsWith("cn.edu.haust.campusassistant"),
                )
                assertEquals("asweopqvcbmbko-cmyk/kexiaomiao", BuildConfig.UPDATE_REPO)
                assertEquals("main", BuildConfig.UPDATE_BRANCH)
                assertEquals(UiStyle.CLASSIC, UiStyle.defaultStyle)
            }
        }
    }

    @Test
    fun manifestUrlsAndUpgradeComparisonFromV1010Work() {
        val urls = UpdateManifestParser.buildManifestUrls(
            repo = BuildConfig.UPDATE_REPO,
            branch = BuildConfig.UPDATE_BRANCH,
        )
        assertTrue(urls.isNotEmpty())
        assertTrue(urls.all { it.contains(BuildConfig.UPDATE_REPO) && it.contains(BuildConfig.UPDATE_BRANCH) })

        val v1011 = UpdateManifest(
            versionName = "1.0.11",
            versionCode = 111,
            apkUrl = "https://github.com/yanm50408-ctrl/haust-campus-hub/releases/download/v1.0.11/hekehui-v1.0.11.apk",
        )
        assertTrue(UpdateManifestParser.isNewer(v1011, currentVersionCode = 110, currentVersionName = "1.0.10"))
    }
}
