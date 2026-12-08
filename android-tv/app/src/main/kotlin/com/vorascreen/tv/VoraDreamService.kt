package com.vorascreen.tv

import android.os.Handler
import android.os.Looper
import android.service.dreams.DreamService
import android.view.KeyEvent
import android.webkit.WebView

class VoraDreamService : DreamService() {

    private var webView: WebView? = null
    private val mainHandler = Handler(Looper.getMainLooper())

    override fun onAttachedToWindow() {
        super.onAttachedToWindow()
        isInteractive = true
        isFullscreen = true
        isScreenBright = true

        val wv = WebView(this)
        VoraWebHelper.configureWebView(
            webView = wv,
            context = this,
            onExitDream = {
                mainHandler.post { finish() }
            }
        )
        setContentView(wv)
        wv.loadUrl("https://appassets.androidplatform.net/index.html?dream=1")
        wv.requestFocus()
        webView = wv
    }

    override fun dispatchKeyEvent(event: KeyEvent): Boolean {
        if (event.action == KeyEvent.ACTION_DOWN) {
            finish()
            return true
        }
        return super.dispatchKeyEvent(event)
    }

    override fun onDetachedFromWindow() {
        webView?.destroy()
        webView = null
        super.onDetachedFromWindow()
    }
}
