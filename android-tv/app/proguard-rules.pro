# Keep VoraAndroid JavascriptInterface methods intact in release builds
-keepclassmembers class com.vorascreen.tv.VoraWebHelper$VoraJsBridge {
    @android.webkit.JavascriptInterface <methods>;
}
