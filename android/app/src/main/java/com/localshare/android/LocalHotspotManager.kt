package com.localshare.android

import android.annotation.SuppressLint
import android.content.Context
import android.net.wifi.WifiManager
import android.os.Build
import android.os.Handler
import android.os.Looper

class LocalHotspotManager(context: Context) {
    private val wifiManager = context.applicationContext.getSystemService(Context.WIFI_SERVICE) as WifiManager
    private var reservation: WifiManager.LocalOnlyHotspotReservation? = null

    data class HotspotInfo(val ssid: String?, val password: String?)

    @SuppressLint("MissingPermission")
    fun startHotspot(onReady: (HotspotInfo) -> Unit, onError: (String) -> Unit) {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) {
            onError("Local-only hotspot requires Android 8.0+")
            return
        }
        try {
            wifiManager.startLocalOnlyHotspot(object : WifiManager.LocalOnlyHotspotCallback() {
                override fun onStarted(res: WifiManager.LocalOnlyHotspotReservation) {
                    reservation = res
                    val cfg = res.softApConfiguration
                    onReady(HotspotInfo(cfg.ssid, cfg.passphrase))
                }

                override fun onFailed(reason: Int) {
                    onError("Hotspot failed (code $reason)")
                }
            }, Handler(Looper.getMainLooper()))
        } catch (ex: SecurityException) {
            onError("Missing Wi-Fi/Nearby permission: ${ex.message}")
        }
    }

    fun stopHotspot() {
        reservation?.close()
        reservation = null
    }
}
