package com.widgis.carswidgis

import android.content.Context
import android.content.Intent
import android.util.Log
import androidx.multidex.MultiDexApplication
import com.facebook.react.PackageList
import com.facebook.react.ReactApplication
import com.facebook.react.ReactHost
import com.facebook.react.ReactNativeApplicationEntryPoint.loadReactNative
import com.facebook.react.ReactNativeHost
import com.facebook.react.ReactPackage
import com.facebook.react.defaults.DefaultReactHost.getDefaultReactHost
import com.facebook.react.defaults.DefaultReactNativeHost
import com.google.android.gms.ads.MobileAds
import com.google.firebase.FirebaseApp
import com.google.firebase.crashlytics.FirebaseCrashlytics

class MainApplication : MultiDexApplication(), ReactApplication {

  override val reactNativeHost: ReactNativeHost =
      object : DefaultReactNativeHost(this) {
        override fun getPackages(): List<ReactPackage> =
            PackageList(this).packages.apply {
              // Packages that cannot be autolinked yet can be added manually here, for example:
              // add(MyReactNativePackage())
            }

        override fun getJSMainModuleName(): String = "index"

        override fun getUseDeveloperSupport(): Boolean = BuildConfig.DEBUG

        override val isNewArchEnabled: Boolean = BuildConfig.IS_NEW_ARCHITECTURE_ENABLED
        override val isHermesEnabled: Boolean = BuildConfig.IS_HERMES_ENABLED
      }

  override val reactHost: ReactHost
    get() = getDefaultReactHost(applicationContext, reactNativeHost)

  override fun onCreate() {
    try {
      super.onCreate()
      FirebaseApp.initializeApp(this)
      
      // Initialize Firebase Crashlytics
      FirebaseCrashlytics.getInstance().setCrashlyticsCollectionEnabled(true)
      
      // Explicitly reference raw audio resources to prevent resource shrinking from removing them
      // This ensures getIdentifier can find them in release builds
      // Try both with and without extension since getIdentifier behavior may vary
      try {
        val res = resources
        // Try with extension first
        var wheelgunId = res.getIdentifier("wheelgun.mp3", "raw", packageName)
        var bgId = res.getIdentifier("bg.mp3", "raw", packageName)
        var lightstartId = res.getIdentifier("lightstart.mp3", "raw", packageName)
        var levelId = res.getIdentifier("level.mp3", "raw", packageName)
        
        // If not found with extension, try without
        if (wheelgunId == 0) wheelgunId = res.getIdentifier("wheelgun", "raw", packageName)
        if (bgId == 0) bgId = res.getIdentifier("bg", "raw", packageName)
        if (lightstartId == 0) lightstartId = res.getIdentifier("lightstart", "raw", packageName)
        if (levelId == 0) levelId = res.getIdentifier("level", "raw", packageName)
        
        // Force reference to prevent removal - we don't actually use these IDs, just reference them
        if (wheelgunId == 0 || bgId == 0 || lightstartId == 0 || levelId == 0) {
          Log.w("MainApplication", "Some audio resources not found during initialization")
        } else {
          Log.d("MainApplication", "All audio resources found successfully")
        }
      } catch (e: Exception) {
        Log.e("MainApplication", "Error checking audio resources", e)
      }
      
      // Initialize Google Mobile Ads
      MobileAds.initialize(this) {}
      
      loadReactNative(this)
    } catch (e: Exception) {
      Log.e("MainApplication", "Critical error in onCreate", e)
      // Don't rethrow to prevent app crash
    }
  }
}