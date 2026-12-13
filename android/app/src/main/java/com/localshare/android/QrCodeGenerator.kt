package com.localshare.android

import android.graphics.Bitmap
import android.graphics.Color
import kotlin.math.abs

object QrCodeGenerator {
    fun generateMatrixBitmap(payload: String, sizePx: Int = 240): Bitmap {
        val cells = 21
        val bmp = Bitmap.createBitmap(sizePx, sizePx, Bitmap.Config.ARGB_8888)
        bmp.eraseColor(Color.WHITE)

        var hash = 2166136261L
        for (ch in payload) {
            hash = (hash xor ch.code.toLong()) * 16777619L
        }

        val margin = 12
        val cell = (sizePx - margin * 2) / cells
        for (r in 0 until cells) {
            for (c in 0 until cells) {
                val finder = (r < 7 && c < 7) || (r < 7 && c >= cells - 7) || (r >= cells - 7 && c < 7)
                val dark = if (finder) {
                    val lr = if (r >= cells - 7) r - (cells - 7) else r
                    val lc = if (c >= cells - 7) c - (cells - 7) else c
                    lr == 0 || lr == 6 || lc == 0 || lc == 6 || (lr in 2..4 && lc in 2..4)
                } else {
                    val shift = abs((r * cells + c) % 24)
                    (((hash shr shift) xor (r * 31L + c * 17L)) and 1L) == 1L
                }
                if (dark) {
                    val startX = margin + c * cell
                    val startY = margin + r * cell
                    for (px in startX until (startX + cell).coerceAtMost(sizePx)) {
                        for (py in startY until (startY + cell).coerceAtMost(sizePx)) {
                            bmp.setPixel(px, py, Color.parseColor("#0F172A"))
                        }
                    }
                }
            }
        }
        return bmp
    }
}
