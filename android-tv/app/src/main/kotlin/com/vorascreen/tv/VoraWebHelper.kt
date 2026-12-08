package com.vorascreen.tv

import android.annotation.SuppressLint
import android.content.Context
import android.content.Intent
import android.graphics.Color
import android.net.Uri
import android.os.Build
import android.provider.Settings
import android.view.View
import android.webkit.JavascriptInterface
import android.webkit.WebChromeClient
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.webkit.WebViewAssetLoader
import java.io.ByteArrayInputStream
import java.net.HttpURLConnection
import java.net.URL

object VoraWebHelper {

    private val ALLOWED_PROXY_HOSTS = setOf(
        "itunes.apple.com",
        "api.tvmaze.com",
        "api.github.com"
    )

    class VoraJsBridge(
        private val context: Context,
        private val onExitDream: (() -> Unit)? = null
    ) {
        @JavascriptInterface
        fun isAndroidTv(): Boolean = true

        @JavascriptInterface
        fun getAppVersion(): String = BuildConfig.VERSION_NAME

        @JavascriptInterface
        fun openScreensaverSettings() {
            val intent = Intent(Settings.ACTION_DREAM_SETTINGS).apply {
                addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            }
            runCatching { context.startActivity(intent) }
        }

        @JavascriptInterface
        fun openOverlaySettings() {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                val intent = Intent(
                    Settings.ACTION_MANAGE_OVERLAY_PERMISSION,
                    Uri.parse("package:${context.packageName}")
                ).apply {
                    addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                }
                runCatching { context.startActivity(intent) }
            }
        }

        @JavascriptInterface
        fun exitScreensaver() {
            onExitDream?.invoke()
        }
    }

    @SuppressLint("SetJavaScriptEnabled")
    fun configureWebView(
        webView: WebView,
        context: Context,
        chromeClient: WebChromeClient? = null,
        onExitDream: (() -> Unit)? = null
    ) {
        webView.setBackgroundColor(Color.parseColor("#05070A"))
        webView.isFocusable = true
        webView.isFocusableInTouchMode = true
        webView.setLayerType(View.LAYER_TYPE_HARDWARE, null)

        with(webView.settings) {
            javaScriptEnabled = true
            domStorageEnabled = true
            databaseEnabled = true
            allowFileAccess = true
            allowContentAccess = true
            mediaPlaybackRequiresUserGesture = false
            mixedContentMode = WebSettings.MIXED_CONTENT_ALWAYS_ALLOW
            useWideViewPort = true
            loadWithOverviewMode = true
            setSupportZoom(false)
            builtInZoomControls = false
            displayZoomControls = false
        }

        val assetLoader = WebViewAssetLoader.Builder()
            .addPathHandler("/", WebViewAssetLoader.AssetsPathHandler(context))
            .build()

        webView.webViewClient = object : WebViewClient() {
            override fun shouldInterceptRequest(
                view: WebView?,
                request: WebResourceRequest?
            ): WebResourceResponse? {
                val uri = request?.url ?: return null
                if (uri.host == "appassets.androidplatform.net" && uri.path == "/api/proxy") {
                    val target = uri.getQueryParameter("url")
                    if (!target.isNullOrBlank()) {
                        return handleProxyRequest(target)
                    }
                }
                return assetLoader.shouldInterceptRequest(uri)
            }

            override fun shouldOverrideUrlLoading(
                view: WebView?,
                request: WebResourceRequest?
            ): Boolean {
                val uri = request?.url ?: return false
                val host = uri.host ?: return false
                if (host == "appassets.androidplatform.net") {
                    return false
                }
                if (uri.scheme == "http" || uri.scheme == "https") {
                    runCatching {
                        context.startActivity(
                            Intent(Intent.ACTION_VIEW, uri).apply {
                                addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                            }
                        )
                    }
                    return true
                }
                return false
            }
        }

        if (chromeClient != null) {
            webView.webChromeClient = chromeClient
        }

        webView.addJavascriptInterface(VoraJsBridge(context, onExitDream), "VoraAndroid")
    }

    private fun handleProxyRequest(targetUrl: String): WebResourceResponse {
        return try {
            val parsed = URL(targetUrl)
            if (parsed.protocol != "https" || !ALLOWED_PROXY_HOSTS.contains(parsed.host.lowercase())) {
                return jsonErrorResponse(403, "Forbidden host")
            }

            val conn = (parsed.openConnection() as HttpURLConnection).apply {
                requestMethod = "GET"
                connectTimeout = 8000
                readTimeout = 8000
                setRequestProperty("Accept", "application/json")
                setRequestProperty("User-Agent", "VoraScreen-TV/1.0")
            }

            val code = conn.responseCode
            val stream = if (code in 200..299) conn.inputStream else conn.errorStream
            val bodyBytes = stream?.use { it.readBytes() } ?: ByteArray(0)
            conn.disconnect()

            val headers = mapOf(
                "Access-Control-Allow-Origin" to "*",
                "Cache-Control" to "no-store"
            )
            WebResourceResponse(
                "application/json",
                "utf-8",
                code,
                if (code in 200..299) "OK" else "Error",
                headers,
                ByteArrayInputStream(bodyBytes)
            )
        } catch (e: Exception) {
            jsonErrorResponse(502, e.message ?: "Upstream error")
        }
    }

    private fun jsonErrorResponse(code: Int, message: String): WebResourceResponse {
        val safeMsg = message.replace("\"", "'")
        val payload = """{"error":"$safeMsg"}""".toByteArray(Charsets.UTF_8)
        return WebResourceResponse(
            "application/json",
            "utf-8",
            code,
            "Error",
            mapOf("Access-Control-Allow-Origin" to "*"),
            ByteArrayInputStream(payload)
        )
    }
}
