package cn.edu.haust.campusassistant.core.designsystem

import android.content.Context
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import androidx.compose.runtime.Composable
import androidx.compose.runtime.produceState
import androidx.compose.ui.graphics.ImageBitmap
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.platform.LocalContext
import cn.edu.haust.campusassistant.R
import cn.edu.haust.scraper.campusmap.MapCampusId
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.launch
import kotlinx.coroutines.sync.Mutex
import kotlinx.coroutines.sync.withLock
import kotlinx.coroutines.withContext

enum class WinterCatScene {
    STUDY,
    LIBRARY,
    CHARGE,
    PROFILE,
}

/**
 * Asynchronous, process-wide bitmap cache for the 0.08 winter snow campus hero
 * and 2x2 cat sprite sheet. Preloaded on [Dispatchers.IO] in Application.onCreate
 * so tab transitions perform zero main-thread image decoding.
 */
object WinterArtworkCache {
    private val scope = CoroutineScope(SupervisorJob() + Dispatchers.IO)
    private val campusMutex = Mutex()
    private val catsMutex = Mutex()

    @Volatile private var xiyuanCampus: ImageBitmap? = null
    @Volatile private var kaiyuanCampus: ImageBitmap? = null
    @Volatile private var catBitmaps: Map<WinterCatScene, ImageBitmap>? = null

    fun preload(context: Context) {
        val appContext = context.applicationContext
        scope.launch {
            ensureCampusLoaded(appContext)
            ensureCatsLoaded(appContext)
        }
    }

    fun peekCampus(campusId: MapCampusId): ImageBitmap? =
        if (campusId == MapCampusId.XIYUAN) xiyuanCampus else kaiyuanCampus

    fun peekCat(scene: WinterCatScene): ImageBitmap? = catBitmaps?.get(scene)

    suspend fun getCampus(context: Context, campusId: MapCampusId): ImageBitmap? {
        peekCampus(campusId)?.let { return it }
        ensureCampusLoaded(context.applicationContext)
        return peekCampus(campusId)
    }

    suspend fun getCat(context: Context, scene: WinterCatScene): ImageBitmap? {
        peekCat(scene)?.let { return it }
        ensureCatsLoaded(context.applicationContext)
        return peekCat(scene)
    }

    private suspend fun ensureCampusLoaded(appContext: Context) {
        if (xiyuanCampus != null && kaiyuanCampus != null) return
        campusMutex.withLock {
            if (xiyuanCampus != null && kaiyuanCampus != null) return
            withContext(Dispatchers.IO) {
                runCatching {
                    val opts = BitmapFactory.Options().apply {
                        inPreferredConfig = Bitmap.Config.ARGB_8888
                    }
                    val sheet = BitmapFactory.decodeResource(appContext.resources, R.drawable.winter_campus, opts)
                        ?: return@runCatching
                    try {
                        val halfHeight = (sheet.height / 2).coerceAtLeast(1)
                        val top = Bitmap.createBitmap(sheet, 0, 0, sheet.width, halfHeight)
                        val bottom = Bitmap.createBitmap(sheet, 0, halfHeight, sheet.width, sheet.height - halfHeight)
                        xiyuanCampus = top.asImageBitmap()
                        kaiyuanCampus = bottom.asImageBitmap()
                    } finally {
                        sheet.recycle()
                    }
                }
            }
        }
    }

    private suspend fun ensureCatsLoaded(appContext: Context) {
        if (catBitmaps != null) return
        catsMutex.withLock {
            if (catBitmaps != null) return
            withContext(Dispatchers.IO) {
                runCatching {
                    val opts = BitmapFactory.Options().apply {
                        inPreferredConfig = Bitmap.Config.ARGB_8888
                    }
                    val sheet = BitmapFactory.decodeResource(appContext.resources, R.drawable.winter_cats, opts)
                        ?: return@runCatching
                    try {
                        val halfW = (sheet.width / 2).coerceAtLeast(1)
                        val halfH = (sheet.height / 2).coerceAtLeast(1)
                        val study = Bitmap.createBitmap(sheet, 0, 0, halfW, halfH)
                        val library = Bitmap.createBitmap(sheet, halfW, 0, sheet.width - halfW, halfH)
                        val charge = Bitmap.createBitmap(sheet, 0, halfH, halfW, sheet.height - halfH)
                        val profile = Bitmap.createBitmap(sheet, halfW, halfH, sheet.width - halfW, sheet.height - halfH)
                        catBitmaps = mapOf(
                            WinterCatScene.STUDY to study.asImageBitmap(),
                            WinterCatScene.LIBRARY to library.asImageBitmap(),
                            WinterCatScene.CHARGE to charge.asImageBitmap(),
                            WinterCatScene.PROFILE to profile.asImageBitmap(),
                        )
                    } finally {
                        sheet.recycle()
                    }
                }
            }
        }
    }
}

@Composable
fun rememberWinterCampusBitmap(campusId: MapCampusId): ImageBitmap? {
    val context = LocalContext.current
    val initial = WinterArtworkCache.peekCampus(campusId)
    return produceState(initialValue = initial, key1 = campusId) {
        if (value == null) {
            value = WinterArtworkCache.getCampus(context, campusId)
        }
    }.value
}

@Composable
fun rememberWinterCatBitmap(scene: WinterCatScene): ImageBitmap? {
    val context = LocalContext.current
    val initial = WinterArtworkCache.peekCat(scene)
    return produceState(initialValue = initial, key1 = scene) {
        if (value == null) {
            value = WinterArtworkCache.getCat(context, scene)
        }
    }.value
}
