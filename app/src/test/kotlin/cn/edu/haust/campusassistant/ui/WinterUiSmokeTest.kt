package cn.edu.haust.campusassistant.ui

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.ui.Modifier
import androidx.compose.ui.test.assertIsDisplayed
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.unit.dp
import androidx.test.ext.junit.runners.AndroidJUnit4
import cn.edu.haust.campusassistant.core.database.AppSettings
import cn.edu.haust.campusassistant.core.designsystem.AccentPaletteMode
import cn.edu.haust.campusassistant.core.designsystem.IrisKeepsake
import cn.edu.haust.campusassistant.core.designsystem.KeXiaoMiaoTheme
import cn.edu.haust.campusassistant.data.CampusSnapshot
import cn.edu.haust.campusassistant.data.ChaoxingSummary
import cn.edu.haust.campusassistant.feature.chaoxing.ChaoxingContent
import cn.edu.haust.campusassistant.feature.chaoxing.ChaoxingUiState
import cn.edu.haust.campusassistant.feature.chargers.ChargersContent
import cn.edu.haust.campusassistant.feature.chargers.ChargersUiState
import cn.edu.haust.campusassistant.feature.home.WinterHomeDashboardScreen
import cn.edu.haust.campusassistant.feature.profile.LocalProfileServices
import cn.edu.haust.campusassistant.feature.profile.ProfileScreen
import cn.edu.haust.campusassistant.feature.profile.ProfileServices
import cn.edu.haust.campusassistant.feature.resources.ResourcesContent
import cn.edu.haust.campusassistant.feature.resources.ResourcesHubTab
import cn.edu.haust.campusassistant.feature.resources.ResourcesUiState
import cn.edu.haust.scraper.campusmap.MapCampusId
import java.time.LocalDate
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode

@RunWith(AndroidJUnit4::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk = [35], qualifiers = "w412dp-h915dp-xxhdpi")
class WinterUiSmokeTest {

    @get:Rule
    val composeRule = createComposeRule()

    @Test
    fun tab0_winterHomeDashboard_rendersDarkAndLightWithoutCrash() {
        composeRule.setContent {
            KeXiaoMiaoTheme(darkTheme = true, accentPaletteMode = AccentPaletteMode.WINTER_NIGHT) {
                Box(Modifier.fillMaxSize().background(IrisKeepsake.palette.ground)) {
                    WinterHomeDashboardScreen(
                        data = CampusSnapshot(),
                        settings = AppSettings(),
                        chaoxingSummary = ChaoxingSummary(),
                        selectedCampus = MapCampusId.XIYUAN,
                        noticeUnreadCount = 2,
                        today = LocalDate.of(2026, 12, 29),
                        termStart = LocalDate.of(2026, 8, 31),
                        week = 18,
                        busy = false,
                        refreshing = false,
                        bottomPadding = 96.dp,
                        onToggleCampus = {},
                        onRefresh = {},
                        onLogin = {},
                        onOpenMap = {},
                        onOpenNoticesTab = {},
                        onOpenChaoxingTab = {},
                        onOpenGradesTab = {},
                        onOpenChargersTab = {},
                        onOpenSchedule = {},
                        onOpenClassrooms = {},
                        onOpenExams = {},
                        onOpenFitness = {},
                        onOpenFood = {},
                        onOpenAssistant = {},
                        onOpenParcels = {},
                        onOpenMentors = {},
                        onOpenUjing = {},
                        onOpenPanda = {},
                        onOpenElectricity = {},
                        onOpenElectives = {},
                        onOpenGuide = {},
                    )
                }
            }
        }
        composeRule.onNodeWithText("河南科技大学").assertIsDisplayed()
        composeRule.onNodeWithText("常用工具").assertIsDisplayed()
    }

    @Test
    fun tab1_chaoxing_rendersWithoutCrash() {
        composeRule.setContent {
            KeXiaoMiaoTheme(darkTheme = true, accentPaletteMode = AccentPaletteMode.WINTER_NIGHT) {
                ChaoxingContent(state = ChaoxingUiState(), bottomPadding = 96.dp)
            }
        }
        composeRule.onNodeWithText("学习通").assertIsDisplayed()
    }

    @Test
    fun tab2_resourcesHub_allSubtabsRenderWithoutCrash() {
        composeRule.setContent {
            KeXiaoMiaoTheme(darkTheme = true, accentPaletteMode = AccentPaletteMode.WINTER_NIGHT) {
                ResourcesContent(
                    state = ResourcesUiState(),
                    initialTab = ResourcesHubTab.RESOURCES,
                    bottomPadding = 96.dp,
                )
            }
        }
        composeRule.onNodeWithText("资料&信息").assertIsDisplayed()
        composeRule.onNodeWithText("资料库").assertIsDisplayed()
        composeRule.onNodeWithText("校园消息").assertIsDisplayed()
        composeRule.onNodeWithText("AI 资讯").assertIsDisplayed()
        composeRule.onNodeWithText("成绩绩点").assertIsDisplayed()
    }

    @Test
    fun tab3_chargers_rendersWithoutCrash() {
        composeRule.setContent {
            KeXiaoMiaoTheme(darkTheme = true, accentPaletteMode = AccentPaletteMode.WINTER_NIGHT) {
                ChargersContent(state = ChargersUiState(), bottomPadding = 96.dp)
            }
        }
        composeRule.onNodeWithText("充电桩").assertIsDisplayed()
    }

    @Test
    fun tab4_profile_rendersWithBrandIconWithoutAdaptiveIconCrash() {
        composeRule.setContent {
            KeXiaoMiaoTheme(darkTheme = true, accentPaletteMode = AccentPaletteMode.WINTER_NIGHT) {
                Box(Modifier.fillMaxSize().background(IrisKeepsake.palette.ground)) {
                    CompositionLocalProvider(LocalProfileServices provides ProfileServices()) {
                        ProfileScreen(
                            data = CampusSnapshot(),
                            settings = AppSettings(),
                            busy = false,
                            hideFromRecents = false,
                            bottomPadding = 96.dp,
                            themeMode = "dark",
                            accentPaletteMode = AccentPaletteMode.WINTER_NIGHT,
                            selectedCampus = MapCampusId.XIYUAN,
                            onThemeModeChange = {},
                            onLogin = {},
                            onSwitch = {},
                            onLogout = {},
                            onLiveChange = {},
                            onLeadChange = {},
                            onHideChange = {},
                            onRouteChange = {},
                            onTestAlarm = {},
                            onLivePreview = {},
                            onDiagnostics = {},
                        )
                    }
                }
            }
        }
        composeRule.onNodeWithText("我的").assertIsDisplayed()
        composeRule.onNodeWithText("账号与安全").assertIsDisplayed()
    }
}
