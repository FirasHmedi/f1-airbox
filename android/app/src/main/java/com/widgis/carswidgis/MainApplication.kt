package com.widgis.carswidgis

import android.app.Application
import android.content.Context
import android.content.Intent
import android.util.Log
import com.facebook.react.PackageList
import com.facebook.react.ReactApplication
import com.facebook.react.ReactHost
import com.facebook.react.ReactNativeApplicationEntryPoint.loadReactNative
import com.facebook.react.ReactNativeHost
import com.facebook.react.ReactPackage
import com.facebook.react.defaults.DefaultReactHost.getDefaultReactHost
import com.facebook.react.defaults.DefaultReactNativeHost
import com.google.firebase.FirebaseApp

class MainApplication : Application(), ReactApplication {

  override val reactNativeHost: ReactNativeHost =
      object : DefaultReactNativeHost(this) {
        override fun getPackages(): List<ReactPackage> =
            PackageList(this).packages.apply {
              // Packages that cannot be autolinked yet can be added manually here, for example:
              // add(MyReactNativePackage())
              add(AndroidSharedPreferencesPackage())
              add(AndroidWidgetUpdaterPackage())
            }

        override fun getJSMainModuleName(): String = "index"

        override fun getUseDeveloperSupport(): Boolean = BuildConfig.DEBUG

        override val isNewArchEnabled: Boolean = BuildConfig.IS_NEW_ARCHITECTURE_ENABLED
        override val isHermesEnabled: Boolean = BuildConfig.IS_HERMES_ENABLED
      }

  override val reactHost: ReactHost
    get() = getDefaultReactHost(applicationContext, reactNativeHost)

  override fun onCreate() {
    super.onCreate()
    FirebaseApp.initializeApp(this)
    loadReactNative(this)
    
    // Load Firebase data on app startup (even if no widgets added yet)
    loadFirebaseDataOnStartup()
    
    // Schedule Firebase updates for all widgets
    scheduleFirebaseUpdates()
  }
  
  private fun loadFirebaseDataOnStartup() {
    Log.d("MainApplication", "🚀 Loading Firebase data on app startup...")
    
    // Initialize Firebase data service and load data
    val dataService = FirebaseWidgetDataService.getInstance(this)
    dataService.initializeFirebaseData()
    
    Log.d("MainApplication", "✅ Firebase data loading initiated")
  }
  
  private fun scheduleFirebaseUpdates() {
    Log.d("MainApplication", "🔄 Scheduling Firebase updates for all widgets...")
    
    val alarmManager = getSystemService(Context.ALARM_SERVICE) as android.app.AlarmManager
    val intent = Intent(this, FirebaseUpdateService::class.java)
    val pendingIntent = android.app.PendingIntent.getBroadcast(
        this, 0, intent, 
        android.app.PendingIntent.FLAG_UPDATE_CURRENT or android.app.PendingIntent.FLAG_IMMUTABLE
    )
    
    // Check Firebase updates every 2 minutes
    alarmManager.setRepeating(
        android.app.AlarmManager.RTC_WAKEUP,
        System.currentTimeMillis() + 120000, // Start after 2 minutes
        120000, // Repeat every 2 minutes
        pendingIntent
    )
    
    Log.d("MainApplication", "✅ Firebase updates scheduled every 2 minutes")
  }
}
