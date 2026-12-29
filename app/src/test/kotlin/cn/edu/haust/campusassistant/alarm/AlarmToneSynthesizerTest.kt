package cn.edu.haust.campusassistant.alarm

import kotlin.math.abs
import kotlin.math.sqrt
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test

class AlarmToneSynthesizerTest {
    @Test
    fun computeTargetAlarmVolume_boostsMutedOrLowAlarmStream() {
        assertEquals(0, AlarmToneSynthesizer.computeTargetAlarmVolume(current = 0, maxVolume = 0))
        // 静音 (0 / 15) 时应至少拉升至 10 / 15（>= 65%）
        assertEquals(10, AlarmToneSynthesizer.computeTargetAlarmVolume(current = 0, maxVolume = 15))
        assertEquals(10, AlarmToneSynthesizer.computeTargetAlarmVolume(current = 2, maxVolume = 15))
        // 用户原本闹钟音量已经高于 65% 时保持用户音量不降低
        assertEquals(13, AlarmToneSynthesizer.computeTargetAlarmVolume(current = 13, maxVolume = 15))
        assertEquals(15, AlarmToneSynthesizer.computeTargetAlarmVolume(current = 15, maxVolume = 15))
        // 低挡位设备（max = 7）时也能正常提升至 5/7
        assertEquals(5, AlarmToneSynthesizer.computeTargetAlarmVolume(current = 0, maxVolume = 7))
    }

    @Test
    fun synthesizeAlarmPcm_producesClearAudibleNonClippingWaveform() {
        val pcm = AlarmToneSynthesizer.synthesizeAlarmPcm()
        assertTrue("expected ~2.4s PCM loop", pcm.size in 100_000..110_000)

        var maxAbs = 0
        var sumSq = 0.0
        for (s in pcm) {
            val a = abs(s.toInt())
            if (a > maxAbs) maxAbs = a
            val norm = s.toDouble() / Short.MAX_VALUE.toDouble()
            sumSq += norm * norm
        }
        val rms = sqrt(sumSq / pcm.size.toDouble())

        assertTrue("peak amplitude must be clearly audible, got $maxAbs", maxAbs > 20_000)
        assertTrue("peak amplitude must avoid clipping, got $maxAbs", maxAbs < 31_000)
        assertTrue("RMS loudness must be clearly audible, got $rms", rms > 0.05)
    }
}
