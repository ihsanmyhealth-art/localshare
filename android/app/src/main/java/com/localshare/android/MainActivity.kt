package com.localshare.android

import android.annotation.SuppressLint
import android.os.Bundle
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.appcompat.app.AppCompatActivity

class MainActivity : AppCompatActivity() {
    private lateinit var webView: WebView
    private lateinit var transferServer: LocalTransferServer
    private lateinit var hotspotManager: LocalHotspotManager

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        webView = WebView(this)
        setContentView(webView)

        val settings: WebSettings = webView.settings
        settings.javaScriptEnabled = true
        settings.domStorageEnabled = true
        settings.allowFileAccess = true

        webView.webViewClient = WebViewClient()
        webView.loadUrl("file:///android_asset/web/index.html")

        transferServer = LocalTransferServer(8989)
        transferServer.start {}

        hotspotManager = LocalHotspotManager(this)
    }

    override fun onDestroy() {
        hotspotManager.stopHotspot()
        transferServer.stop()
        super.onDestroy()
    }
}
