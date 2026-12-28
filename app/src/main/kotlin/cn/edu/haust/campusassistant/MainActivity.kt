package cn.edu.haust.campusassistant

import android.app.ActivityManager
import android.app.UiModeManager
import android.content.Intent
import android.content.res.Configuration
import android.content.res.Resources
import android.database.ContentObserver
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.provider.Settings
import androidx.activity.ComponentActivity
import androidx.activity.SystemBarStyle
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.runtime.SideEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.core.view.WindowCompat
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import cn.edu.haust.campusassistant.core.analytics.AnonymousDauTracker
import cn.edu.haust.campusassistant.core.database.AppPreferencesDataStore
import cn.edu.haust.campusassistant.core.designsystem.AccentPaletteMode
import cn.edu.haust.campusassistant.core.designsystem.KeXiaoMiaoTheme
import cn.edu.haust.campusassistant.core.designsystem.VisualEffectMode
import cn.edu.haust.campusassistant.core.designsystem.resolveDarkTheme
import cn.edu.haust.campusassistant.core.designsystem.resolveIrisPalette
import cn.edu.haust.campusassistant.core.push.NativePushManager
import cn.edu.haust.campusassistant.feature.main.MainShellScreen
import androidx.compose.ui.graphics.toArgb
import dagger.hilt.android.AndroidEntryPoint
import javax.inject.Inject

@AndroidEntryPoint
class MainActivity : ComponentActivity() {
    @Inject lateinit var push: NativePushManager
    @Inject lateinit var preferences: AppPreferencesDataStore

    private var systemDark by mutableStateOf(false)
    private var nightModeObserver: ContentObserver? = null

    private fun readSystemNightMode(config: Configuration = resources.configuration): Boolean {
        // 1. Check System global Resources first: Xiaomi HyperOS may override an app's own
        //    Activity configuration uiMode to UI_MODE_NIGHT_NO even when system dark mode is active.
        val sysNight = Resources.getSystem().configuration.uiMode and Configuration.UI_MODE_NIGHT_MASK
        if (sysNight == Configuration.UI_MODE_NIGHT_YES) return true

        // 2. Check Activity & Application configurations next.
        val appConfigs = listOf(config, applicationContext.resources.configuration)
        for (cfg in appConfigs) {
            if ((cfg.uiMode and Configuration.UI_MODE_NIGHT_MASK) == Configuration.UI_MODE_NIGHT_YES) {
                return true
            }
        }

        // 3. Check Android/MIUI real computed system night settings (handles scheduled/auto dark mode
        //    where UiModeManager.nightMode is MODE_NIGHT_AUTO=0 and per-app uiMode was forced light).
        val computed = runCatching {
            Settings.Secure.getInt(contentResolver, "ui_night_mode_last_computed", -1)
        }.getOrDefault(-1)
        if (computed == 1) return true
        val miuiDark = runCatching {
            Settings.System.getInt(contentResolver, "dark_mode_enable", -1)
        }.getOrDefault(-1)
        if (miuiDark == 1) return true
        if (computed == 0 && miuiDark <= 0) return false

        // 4. Standard UiModeManager / fallback check.
        if (sysNight == Configuration.UI_MODE_NIGHT_NO) return false
        val uiModeManager = getSystemService(UiModeManager::class.java)
        return uiModeManager?.nightMode == UiModeManager.MODE_NIGHT_YES
    }

    private fun registerNightModeObserver() {
        if (nightModeObserver != null) return
        val observer = object : ContentObserver(Handler(Looper.getMainLooper())) {
            override fun onChange(selfChange: Boolean) {
                systemDark = readSystemNightMode()
            }
        }
        nightModeObserver = observer
        val uris = listOf(
            Settings.Secure.getUriFor("ui_night_mode"),
            Settings.Secure.getUriFor("ui_night_mode_last_computed"),
            Settings.System.getUriFor("dark_mode_enable"),
        )
        uris.forEach { uri ->
            runCatching { contentResolver.registerContentObserver(uri, false, observer) }
        }
    }

    private fun requestHighestRefreshRate() {
        runCatching {
            val disp = if (android.os.Build.VERSION.SDK_INT >= android.os.Build.VERSION_CODES.R) display else {
                @Suppress("DEPRECATION")
                windowManager.defaultDisplay
            } ?: return
            val cur = disp.mode ?: return
            val best = disp.supportedModes
                .filter { it.physicalWidth == cur.physicalWidth && it.physicalHeight == cur.physicalHeight }
                .maxByOrNull { it.refreshRate } ?: return
            if (best.refreshRate > cur.refreshRate + 1f && best.modeId != cur.modeId) {
                window.attributes = window.attributes.apply { preferredDisplayModeId = best.modeId }
            }
        }
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        requestHighestRefreshRate()
        systemDark = readSystemNightMode()
        registerNightModeObserver()
        AnonymousDauTracker.reportDailyActive(applicationContext, delayMs = 2_500L)
        push.captureNotificationRoute(intent)
        push.registerScreenSelfHeal()
        enableEdgeToEdge()
        val systemBars = WindowCompat.getInsetsController(window, window.decorView)
        setContent {
            val themeMode by preferences.themeMode.collectAsStateWithLifecycle(initialValue = "system")
            val visualModeKey by preferences.visualEffectMode.collectAsStateWithLifecycle(initialValue = "liquid")
            val accentKey by preferences.accentPaletteMode.collectAsStateWithLifecycle(initialValue = "winter_night")
            val onboardingDone by preferences.onboardingCompleted.collectAsStateWithLifecycle(initialValue = true)
            val visualEffectMode = VisualEffectMode.fromKey(visualModeKey)
            val accentPaletteMode = AccentPaletteMode.fromKey(accentKey)
            val darkTheme = resolveDarkTheme(themeMode, systemDark)
            val activeGroundArgb = resolveIrisPalette(darkTheme, accentPaletteMode).ground.toArgb()
            var forceLightStatusBarContent by androidx.compose.runtime.remember { mutableStateOf(false) }
            SideEffect {
                val statusDark = darkTheme || forceLightStatusBarContent
                val statusStyle = if (statusDark) {
                    SystemBarStyle.dark(android.graphics.Color.TRANSPARENT)
                } else {
                    SystemBarStyle.light(android.graphics.Color.TRANSPARENT, android.graphics.Color.TRANSPARENT)
                }
                val navStyle = if (darkTheme) {
                    SystemBarStyle.dark(android.graphics.Color.TRANSPARENT)
                } else {
                    SystemBarStyle.light(android.graphics.Color.TRANSPARENT, android.graphics.Color.TRANSPARENT)
                }
                enableEdgeToEdge(statusBarStyle = statusStyle, navigationBarStyle = navStyle)
                systemBars.isAppearanceLightStatusBars = !statusDark
                systemBars.isAppearanceLightNavigationBars = !darkTheme
                window.decorView.setBackgroundColor(activeGroundArgb)
            }
            KeXiaoMiaoTheme(
                darkTheme = darkTheme,
                visualEffectMode = visualEffectMode,
                accentPaletteMode = accentPaletteMode,
            ) {
                MainShellScreen(
                    themeMode = themeMode,
                    visualEffectMode = visualEffectMode,
                    accentPaletteMode = accentPaletteMode,
                    onboardingCompleted = onboardingDone,
                    onForceLightStatusBarChange = { forceLightStatusBarContent = it },
                )
            }
        }
    }

    override fun onConfigurationChanged(newConfig: Configuration) {
        super.onConfigurationChanged(newConfig)
        systemDark = readSystemNightMode(newConfig)
    }

    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        setIntent(intent)
        push.captureNotificationRoute(intent)
    }

    override fun onResume() {
        super.onResume()
        systemDark = readSystemNightMode()
        AnonymousDauTracker.reportDailyActive(applicationContext)
        applyExcludeFromRecents(false)
        push.onActivityResumed()
    }

    override fun onStop() {
        applyExcludeFromRecents(push.hideFromRecents)
        super.onStop()
    }

    override fun onDestroy() {
        nightModeObserver?.let { runCatching { contentResolver.unregisterContentObserver(it) } }
        nightModeObserver = null
        super.onDestroy()
    }

    private fun applyExcludeFromRecents(excluded: Boolean) {
        val tasks = runCatching { getSystemService(ActivityManager::class.java)?.appTasks }.getOrNull()
        tasks.orEmpty().forEach { runCatching { it.setExcludeFromRecents(excluded) } }
    }
}
