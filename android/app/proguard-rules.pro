# Capacitor core & WebView JS bridge (R8 release protection)
-keepattributes *Annotation*,SourceFile,LineNumberTable
-keepclassmembers class * {
    @android.webkit.JavascriptInterface <methods>;
}
-keep class com.getcapacitor.** { *; }
-keep class com.capacitorjs.plugins.** { *; }
-keep class id.my.audira.qsh.NativeTtsPlugin { *; }
-keep class id.my.audira.qsh.SystemThemePlugin { *; }
