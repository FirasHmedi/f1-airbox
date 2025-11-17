# Add project specific ProGuard rules here.
# By default, the flags in this file are appended to flags specified
# in /usr/local/Cellar/android-sdk/24.3.3/tools/proguard/proguard-android.txt
# You can edit the include path and order by changing the proguardFiles
# directive in build.gradle.
#
# For more details, see
#   http://developer.android.com/guide/developing/tools/proguard.html

# Add any project specific keep options here:

# ===========================================
# React Native ProGuard Rules
# ===========================================

# Keep React Native classes
-keep class com.facebook.react.** { *; }
-keep class com.facebook.jni.** { *; }
-keep class com.facebook.soloader.** { *; }
-keep class com.facebook.yoga.** { *; }
-keep class com.facebook.fbreact.** { *; }
-keep class com.facebook.react.bridge.** { *; }
-keep class com.facebook.react.uimanager.** { *; }
-keep class com.facebook.react.views.** { *; }
-keep class com.facebook.react.modules.** { *; }

# Keep React Native JSC classes
-keep class com.facebook.jsc.** { *; }

# Keep React Native Hermes classes
-keep class com.facebook.hermes.** { *; }

# Keep React Native TurboModules
-keep class com.facebook.react.turbomodule.** { *; }

# Keep React Native Fabric
-keep class com.facebook.react.fabric.** { *; }

# ===========================================
# Firebase ProGuard Rules
# ===========================================

# Firebase Analytics
-keep class com.google.firebase.analytics.** { *; }
-keep class com.google.android.gms.measurement.** { *; }

# Firebase Crashlytics
-keep class com.google.firebase.crashlytics.** { *; }
-keep class com.crashlytics.** { *; }
-keepattributes SourceFile,LineNumber
-keep public class * extends java.lang.Exception

# Firebase Messaging
-keep class com.google.firebase.messaging.** { *; }
-keep class com.google.android.gms.tasks.** { *; }

# Firebase Database
-keep class com.google.firebase.database.** { *; }

# Firebase App
-keep class com.google.firebase.** { *; }
-keep class com.google.android.gms.** { *; }

# ===========================================
# React Native Firebase ProGuard Rules
# ===========================================

# React Native Firebase App
-keep class io.invertase.firebase.** { *; }

# React Native Firebase Analytics
-keep class io.invertase.firebase.analytics.** { *; }

# React Native Firebase Crashlytics
-keep class io.invertase.firebase.crashlytics.** { *; }

# React Native Firebase Messaging
-keep class io.invertase.firebase.messaging.** { *; }

# ===========================================
# React Native IAP ProGuard Rules
# ===========================================

# React Native IAP
-keep class com.margelo.nitro.iap.** { *; }
-keep class com.android.billingclient.** { *; }

# ===========================================
# React Native Async Storage ProGuard Rules
# ===========================================

-keep class com.reactnativecommunity.asyncstorage.** { *; }

# ===========================================
# React Native Safe Area Context ProGuard Rules
# ===========================================

-keep class com.th3rdwave.safeareacontext.** { *; }

# ===========================================
# React Native Screens ProGuard Rules
# ===========================================

-keep class com.swmansion.rnscreens.** { *; }

# ===========================================
# React Native Vector Icons ProGuard Rules
# ===========================================

-keep class com.oblador.vectoricons.** { *; }

# ===========================================
# React Native Nitro Modules ProGuard Rules
# ===========================================

-keep class com.margelo.nitro.** { *; }

# ===========================================
# App Specific ProGuard Rules
# ===========================================

# Keep your app's main classes
-keep class com.widgis.carswidgis.** { *; }

# Keep MainActivity and MainApplication
-keep class com.widgis.carswidgis.MainActivity { *; }
-keep class com.widgis.carswidgis.MainApplication { *; }

# Keep widget classes
-keep class com.widgis.carswidgis.*Widget { *; }

# Keep service classes
-keep class com.widgis.carswidgis.*Service { *; }

# Keep data classes and models
-keep class com.widgis.carswidgis.*Data { *; }
-keep class com.widgis.carswidgis.*Model { *; }

# ===========================================
# General Android ProGuard Rules
# ===========================================

# Keep native methods
-keepclasseswithmembernames class * {
    native <methods>;
}

# Keep enums
-keepclassmembers enum * {
    public static **[] values();
    public static ** valueOf(java.lang.String);
}

# Keep Parcelable classes
-keep class * implements android.os.Parcelable {
    public static final android.os.Parcelable$Creator *;
}

# Keep Serializable classes
-keepclassmembers class * implements java.io.Serializable {
    static final long serialVersionUID;
    private static final java.io.ObjectStreamField[] serialPersistentFields;
    private void writeObject(java.io.ObjectOutputStream);
    private void readObject(java.io.ObjectInputStream);
    java.lang.Object writeReplace();
    java.lang.Object readResolve();
}

# Keep R class
-keep class **.R
-keep class **.R$* {
    <fields>;
}

# Keep custom attributes
-keepattributes *Annotation*
-keepattributes Signature
-keepattributes InnerClasses
-keepattributes EnclosingMethod

# ===========================================
# React Native Specific Optimizations
# ===========================================

# Remove logging in release builds
-assumenosideeffects class android.util.Log {
    public static boolean isLoggable(java.lang.String, int);
    public static int v(...);
    public static int i(...);
    public static int w(...);
    public static int d(...);
    public static int e(...);
}

# Remove console.log in release builds
-assumenosideeffects class com.facebook.react.bridge.ReactBridge {
    public static void log(...);
}

# ===========================================
# Firebase Specific Optimizations
# ===========================================

# Keep Firebase initialization
-keep class com.google.firebase.FirebaseApp { *; }
-keep class com.google.firebase.FirebaseOptions { *; }

# Keep Firebase Analytics events
-keep class com.google.firebase.analytics.FirebaseAnalytics { *; }

# ===========================================
# IAP Specific Optimizations
# ===========================================

# Keep billing client methods
-keep class com.android.billingclient.api.** { *; }

# ===========================================
# Widget Specific Rules
# ===========================================

# Keep widget provider classes
-keep class * extends android.appwidget.AppWidgetProvider { *; }

# Keep widget configuration activities
-keep class * extends android.appwidget.AppWidgetHost { *; }

# ===========================================
# Audio Resources - Keep raw audio files
# ===========================================

# Keep raw audio resources from being removed by resource shrinking
-keep class **.R$raw { *; }

# ===========================================
# Debugging and Development
# ===========================================

# Uncomment these lines for debugging obfuscation issues
# -printmapping mapping.txt
# -printseeds seeds.txt
# -printusage unused.txt

# Keep line numbers for better crash reports
-keepattributes SourceFile,LineNumber

# ===========================================
# Performance Optimizations
# ===========================================

# Optimize code
-optimizations !code/simplification/arithmetic,!code/simplification/cast,!field/*,!class/merging/*

# Allow access modification
-allowaccessmodification

# Merge classes
-mergeinterfacesaggressively

# ===========================================
# React Native Metro Bundler
# ===========================================

# Keep Metro bundler classes
-keep class com.facebook.react.modules.systeminfo.** { *; }
-keep class com.facebook.react.modules.network.** { *; }

# ===========================================
# Additional Safety Rules
# ===========================================

# Don't obfuscate classes that might be accessed via reflection
-keep class * extends java.lang.Exception

# Keep classes that might be used in XML layouts
-keep class * extends android.view.View {
    public <init>(android.content.Context);
    public <init>(android.content.Context, android.util.AttributeSet);
    public <init>(android.content.Context, android.util.AttributeSet, int);
}

# Keep classes that might be used in AndroidManifest.xml
-keep class * extends android.app.Activity
-keep class * extends android.app.Service
-keep class * extends android.content.BroadcastReceiver
-keep class * extends android.content.ContentProvider