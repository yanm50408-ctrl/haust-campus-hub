package cn.edu.haust.campusassistant.alarm

import kotlin.math.PI
import kotlin.math.ceil
import kotlin.math.exp
import kotlin.math.max
import kotlin.math.roundToInt
import kotlin.math.sin

/**
 * 纯本地闹钟铃声 PCM 合成器与闹钟通道音量兜底策略。
 * 零外部文件与存储权限依赖，保证在系统铃声设为“无”、ROM 限制读取系统铃声 URI、
 * 或手机处于静音/震动模式时，依然能通过 USAGE_ALARM 独立通道清晰响铃。
 */
internal object AlarmToneSynthesizer {
    const val SAMPLE_RATE = 44_100
    private const val LOOP_DURATION_SEC = 2.4

    private data class BellNote(
        val startSec: Double,
        val durationSec: Double,
        val freqsHz: DoubleArray,
        val gain: Double,
    )

    // 清晰悦耳的 C 大调上升钟琴叫醒旋律（C5 -> E5 -> G5 -> C6 + 双响确认音）
    private val MELODY = listOf(
        BellNote(0.00, 0.34, doubleArrayOf(523.25), 0.78),
        BellNote(0.22, 0.34, doubleArrayOf(659.25), 0.82),
        BellNote(0.44, 0.36, doubleArrayOf(783.99), 0.86),
        BellNote(0.66, 0.48, doubleArrayOf(1046.50), 0.92),
        BellNote(1.22, 0.28, doubleArrayOf(783.99, 1046.50), 0.85),
        BellNote(1.48, 0.46, doubleArrayOf(1046.50, 1318.51), 0.92),
    )

    /**
     * 计算响铃时的目标 STREAM_ALARM 音量：
     * 若当前系统闹钟音量偏低或为 0，临时提升至最大音量的 65%（关闭闹钟时自动还原）。
     */
    fun computeTargetAlarmVolume(current: Int, maxVolume: Int, minRatio: Float = 0.65f): Int {
        if (maxVolume <= 0) return 0
        val safeMin = ceil(maxVolume * minRatio.coerceIn(0.2f, 1.0f)).toInt().coerceIn(1, maxVolume)
        return max(current.coerceIn(0, maxVolume), safeMin)
    }

    /**
     * 生成 16-bit 单声道 PCM 闹钟循环波形（默认 2.4 秒，首尾自然淡入淡出防爆音）。
     */
    fun synthesizeAlarmPcm(sampleRate: Int = SAMPLE_RATE): ShortArray {
        val totalSamples = (sampleRate * LOOP_DURATION_SEC).roundToInt().coerceAtLeast(1)
        val mix = DoubleArray(totalSamples)

        for (note in MELODY) {
            val startIdx = (note.startSec * sampleRate).roundToInt().coerceIn(0, totalSamples - 1)
            val noteLen = (note.durationSec * sampleRate).roundToInt().coerceAtLeast(1)
            val endIdx = (startIdx + noteLen).coerceAtMost(totalSamples)
            val chordNorm = 1.0 / note.freqsHz.size.toDouble()
            for (i in startIdx until endIdx) {
                val t = (i - startIdx).toDouble() / sampleRate.toDouble()
                val attack = (t / 0.008).coerceAtMost(1.0)
                val decay = exp(-t * 5.2)
                val releaseWindow = ((endIdx - i).toDouble() / (sampleRate * 0.025)).coerceAtMost(1.0)
                val env = attack * decay * releaseWindow * note.gain * chordNorm
                var sample = 0.0
                for (freq in note.freqsHz) {
                    val w = 2.0 * PI * freq * t
                    // 基频 + 2/3 次温和泛音，模拟明亮金属钟琴音色，在手机扬声器上穿透力强而不刺耳
                    sample += 0.64 * sin(w) + 0.24 * sin(2.0 * w) + 0.12 * sin(3.0 * w)
                }
                mix[i] += sample * env
            }
        }

        // 归一化至安全响度峰值（0.84），杜绝任何削波爆音
        var peak = 0.0
        for (v in mix) {
            val absV = kotlin.math.abs(v)
            if (absV > peak) peak = absV
        }
        val scale = if (peak > 1e-6) (0.84 * Short.MAX_VALUE) / peak else 0.0
        val out = ShortArray(totalSamples)
        for (i in 0 until totalSamples) {
            val scaled = (mix[i] * scale).roundToInt().coerceIn(Short.MIN_VALUE.toInt(), Short.MAX_VALUE.toInt())
            out[i] = scaled.toShort()
        }
        return out
    }
}
