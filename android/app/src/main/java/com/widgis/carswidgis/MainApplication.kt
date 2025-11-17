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
import com.google.firebase.FirebaseApp
import com.google.android.gms.ads.MobileAds

class MainApplication : MultiDexApplication(), ReactApplication {

  override val reactNativeHost: ReactNativeHost =
      object : DefaultReactNativeHost(this) {
        override fun getPackages(): List<ReactPackage> =
            PackageList(this).packages.apply {
              // Packages that cannot be autolinked yet can be added manually here, for example:
              // add(MyReactNativePackage())
              add(AndroidSharedPreferencesPackage())
              add(AndroidWidgetUpdaterPackage())
              add(WidgetLauncherPackage())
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
      
      // Test Firebase connection first
      try {
        CentralizedFirebaseService.testFirebaseConnection(this)
      } catch (e: Exception) {
      }
      
      // Fetch Firebase data immediately on app startup (with version checking)
      try {
        CentralizedFirebaseService.fetchOnStartup(this)
      } catch (e: Exception) {
        Log.e("MainApplication", "Failed to fetch Firebase data on startup", e)
      }
      
      // Schedule Firebase updates for Mondays at 08:00
      try {
        scheduleWeeklyFirebaseUpdates()
      } catch (e: Exception) {
        Log.e("MainApplication", "Failed to schedule weekly updates", e)
      }
    } catch (e: Exception) {
      Log.e("MainApplication", "Critical error in onCreate", e)
      // Don't rethrow to prevent app crash
    }
  }
  
  private fun scheduleWeeklyFirebaseUpdates() {
    try {
      // Check if weekly schedule is already set to prevent duplicates
      val prefs = getSharedPreferences("f1_widget_data", Context.MODE_PRIVATE)
      val isWeeklyScheduleSet = prefs.getBoolean("weekly_schedule_set", false)
      
      if (isWeeklyScheduleSet) {
        Log.d("MainApplication", "✅ Weekly Firebase updates already scheduled, skipping...")
        return
      }
      
      Log.d("MainApplication", "🔄 Scheduling weekly Firebase updates for Mondays at 08:00...")
      
      val alarmManager = getSystemService(Context.ALARM_SERVICE) as android.app.AlarmManager
      val intent = Intent(this, CentralizedFirebaseService::class.java).apply {
        action = "com.widgis.carswidgis.WEEKLY_UPDATE"
      }
      val pendingIntent = android.app.PendingIntent.getBroadcast(
          this, 0, intent, 
          android.app.PendingIntent.FLAG_UPDATE_CURRENT or android.app.PendingIntent.FLAG_IMMUTABLE
      )
      
      // Calculate next Monday at 08:00
      val calendar = java.util.Calendar.getInstance()
      calendar.set(java.util.Calendar.DAY_OF_WEEK, java.util.Calendar.MONDAY)
      calendar.set(java.util.Calendar.HOUR_OF_DAY, 8)
      calendar.set(java.util.Calendar.MINUTE, 0)
      calendar.set(java.util.Calendar.SECOND, 0)
      calendar.set(java.util.Calendar.MILLISECOND, 0)
      
      // If it's already past Monday 08:00 this week, schedule for next Monday
      if (calendar.timeInMillis <= System.currentTimeMillis()) {
        calendar.add(java.util.Calendar.WEEK_OF_YEAR, 1)
      }
      
      // Schedule for next Monday at 08:00, then repeat weekly
      alarmManager.setRepeating(
          android.app.AlarmManager.RTC_WAKEUP,
          calendar.timeInMillis,
          7 * 24 * 60 * 60 * 1000L, // Repeat every 7 days (1 week)
          pendingIntent
      )
      
      val nextTuesday = java.text.SimpleDateFormat("EEEE, MMMM dd, yyyy 'at' HH:mm", java.util.Locale.getDefault()).format(calendar.time)
      Log.d("MainApplication", "✅ Weekly Firebase updates scheduled for: $nextTuesday")
      
      // Calculate and log time remaining until next execution
      val currentTime = System.currentTimeMillis()
      val timeUntilNext = calendar.timeInMillis - currentTime
    val minutesUntilNext = timeUntilNext / (1000 * 60)
    val hoursUntilNext = minutesUntilNext / 60
    val daysUntilNext = hoursUntilNext / 24
    
      val timeString = when {
          daysUntilNext > 0 -> "$daysUntilNext days, ${hoursUntilNext % 24} hours, ${minutesUntilNext % 60} minutes"
          hoursUntilNext > 0 -> "$hoursUntilNext hours, ${minutesUntilNext % 60} minutes"
          else -> "$minutesUntilNext minutes"
      }
      
      Log.d("MainApplication", "⏰ Next periodic task will happen in: $timeString")
      
      // Mark weekly schedule as set to prevent duplicates
      prefs.edit().putBoolean("weekly_schedule_set", true).apply()
      Log.d("MainApplication", "🏷️ Weekly schedule flag set to prevent duplicates")
    } catch (e: Exception) {
      Log.e("MainApplication", "Failed to schedule weekly Firebase updates", e)
      // Don't rethrow to prevent app crash
    }
  }
}