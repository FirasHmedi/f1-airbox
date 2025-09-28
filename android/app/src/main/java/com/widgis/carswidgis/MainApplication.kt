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
    
    // Check for updates immediately on app startup
    checkForUpdatesImmediately()
    
    // Start periodic data update checks
    startPeriodicDataChecks()
  }
  
  private fun checkForUpdatesImmediately() {
    Log.d("MainApplication", "🚀 Checking for updates immediately on app startup...")
    
    val intent = Intent(this, DataUpdateAlarmReceiver::class.java)
    sendBroadcast(intent)
  }
  
    private fun startPeriodicDataChecks() {
        Log.d("MainApplication", "🚀 ===== SETTING UP PERIODIC CHECKS =====")
        
        val alarmManager = getSystemService(Context.ALARM_SERVICE) as android.app.AlarmManager
        val intent = Intent(this, DataUpdateAlarmReceiver::class.java)
        val pendingIntent = android.app.PendingIntent.getBroadcast(
            this, 0, intent, 
            android.app.PendingIntent.FLAG_UPDATE_CURRENT or android.app.PendingIntent.FLAG_IMMUTABLE
        )
        
        // Check for updates - TESTING MODE: Every 2 minutes
        val interval = 2 * 60 * 1000L        // Every 2 minutes (TESTING)
        // val interval = 5 * 60 * 1000L    // Every 5 minutes
        // val interval = 15 * 60 * 1000L   // Every 15 minutes  
        // val interval = 30 * 60 * 1000L      // Every 30 minutes (production)
        // val interval = 60 * 60 * 1000L  // Every 1 hour
        // val interval = 2 * 60 * 60 * 1000L // Every 2 hours
        
        Log.d("MainApplication", "⏰ Setting alarm for every ${interval / 1000 / 60} minutes")
        Log.d("MainApplication", "🕐 First check in: ${interval / 1000} seconds")
        
        alarmManager.setRepeating(
            android.app.AlarmManager.RTC_WAKEUP,
            System.currentTimeMillis() + interval,
            interval,
            pendingIntent
        )
        
        Log.d("MainApplication", "✅ Alarm set successfully!")
        Log.d("MainApplication", "🚀 ===== PERIODIC CHECKS SETUP COMPLETE =====")
    }
}
