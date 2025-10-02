package com.widgis.carswidgis

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.Context
import android.content.Intent
import android.util.Log
import android.widget.RemoteViews
import com.widgis.carswidgis.R
import java.text.SimpleDateFormat
import java.util.*

class CountdownWidget : AppWidgetProvider() {
    
    companion object {
        private const val TAG = "CountdownWidget"
        private const val ACTION_UPDATE_COUNTDOWN = "com.widgis.carswidgis.UPDATE_COUNTDOWN"
        private const val ACTION_ROTATE_COUNTDOWN = "com.widgis.carswidgis.ROTATE_COUNTDOWN"
        
        // Circuit image mapping for Android drawables
        private fun getCircuitDrawable(circuitShortName: String): Int {
            return when (circuitShortName.lowercase()) {
                "singapore" -> R.drawable.singapore
                "austin" -> R.drawable.austin
                "mexico city" -> R.drawable.mexico
                "interlagos" -> R.drawable.brazil
                "las vegas" -> R.drawable.lasvegas
                "lusail" -> R.drawable.qatar
                "yas marina" -> R.drawable.abudhabi
                else -> R.drawable.singapore // Default fallback
            }
        }
    }
    
    override fun onUpdate(
        context: Context,
        appWidgetManager: AppWidgetManager,
        appWidgetIds: IntArray
    ) {
        
        for (appWidgetId in appWidgetIds) {
            updateCountdownWidget(context, appWidgetManager, appWidgetId)
        }
        
        // Schedule automatic countdown updates every 1 minute
        scheduleCountdownUpdates(context, appWidgetIds)
    }
    
    private fun updateCountdownWidget(
        context: Context,
        appWidgetManager: AppWidgetManager,
        appWidgetId: Int
    ) {
        // Get widget size to determine which layout to use
        val options = appWidgetManager.getAppWidgetOptions(appWidgetId)
        val minWidth = options.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH)
        val minHeight = options.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_HEIGHT)
        
        // Determine if we should use small layout (no image)
        // Small layout for widgets smaller than 350dp x 150dp
        val isSmallLayout = minWidth < 350 || minHeight < 150
        
        val layoutRes = if (isSmallLayout) R.layout.countdown_widget_small else R.layout.countdown_widget
        val views = RemoteViews(context.packageName, layoutRes)

        // Get race schedule data from JSON files (fetched from Firebase)
        val dataLoader = UnifiedDataService.getInstance(context)
        val races = dataLoader.getRaceScheduleData()
        
        // Get next race or default to first race
        val nextRace = races.firstOrNull() ?: RaceData("BAHRAIN", "03 - 05 MAR", "15:00", "SAKHIR", "BAHRAIN", "🇧🇭", "1")
        
        // Set race data
        views.setTextViewText(R.id.race, nextRace.name)
        views.setTextViewText(R.id.location, nextRace.circuit)
        views.setTextViewText(R.id.dateRange, nextRace.date)
        views.setTextViewText(R.id.raceNumber, nextRace.raceNumber.padStart(2, '0'))
        
        // Calculate countdown to race
        val countdown = calculateCountdownToRace(nextRace)
        views.setTextViewText(R.id.days, countdown.days.toString())
        views.setTextViewText(R.id.hours, countdown.hours.toString())
        views.setTextViewText(R.id.minutes, countdown.minutes.toString())
        
        
        // Set up click intent to rotate countdown
        val rotateIntent = Intent(context, CountdownWidget::class.java).apply {
            action = ACTION_ROTATE_COUNTDOWN
            putExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, appWidgetId)
        }
        val rotatePendingIntent = PendingIntent.getBroadcast(
            context, appWidgetId, rotateIntent,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )
        views.setOnClickPendingIntent(R.id.widget_root, rotatePendingIntent)
        
        // Only set image for large layout
        if (!isSmallLayout) {
            val circuitDrawable = getCircuitDrawable(nextRace.circuit)
            views.setImageViewResource(R.id.circuitImage, circuitDrawable)
        }

        appWidgetManager.updateAppWidget(appWidgetId, views)
    }
    
    private fun scheduleCountdownUpdates(context: Context, appWidgetIds: IntArray) {
        
        // Use AlarmManager for reliable updates even when app is closed
        val alarmManager = context.getSystemService(Context.ALARM_SERVICE) as android.app.AlarmManager
        
        // Schedule countdown updates every 1 minute
        val updateIntent = Intent(context, CountdownWidget::class.java).apply {
            action = ACTION_UPDATE_COUNTDOWN
            putExtra(AppWidgetManager.EXTRA_APPWIDGET_IDS, appWidgetIds)
        }
        
        val updatePendingIntent = PendingIntent.getBroadcast(
            context, 
            appWidgetIds.hashCode(), 
            updateIntent, 
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )
        
        alarmManager.setRepeating(
            android.app.AlarmManager.RTC_WAKEUP,
            System.currentTimeMillis() + 60000, // Start after 1 minute
            60000, // Repeat every 1 minute
            updatePendingIntent
        )
        
    }
    
    override fun onReceive(context: Context, intent: Intent) {
        super.onReceive(context, intent)
        
        when (intent.action) {
            ACTION_UPDATE_COUNTDOWN -> {
                val appWidgetIds = intent.getIntArrayExtra(AppWidgetManager.EXTRA_APPWIDGET_IDS)
                if (appWidgetIds != null && appWidgetIds.isNotEmpty()) {
                    val appWidgetManager = AppWidgetManager.getInstance(context)
                    for (appWidgetId in appWidgetIds) {
                        updateCountdownWidget(context, appWidgetManager, appWidgetId)
                    }
                }
            }
            ACTION_ROTATE_COUNTDOWN -> {
                // Handle single widget rotation (manual tap)
                val appWidgetId = intent.getIntExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, AppWidgetManager.INVALID_APPWIDGET_ID)
                if (appWidgetId != AppWidgetManager.INVALID_APPWIDGET_ID) {
                    val appWidgetManager = AppWidgetManager.getInstance(context)
                    updateCountdownWidget(context, appWidgetManager, appWidgetId)
                }
            }
            AppWidgetManager.ACTION_APPWIDGET_UPDATE -> {
                // Handle manual updates
                val appWidgetIds = intent.getIntArrayExtra(AppWidgetManager.EXTRA_APPWIDGET_IDS)
                if (appWidgetIds != null) {
                    onUpdate(context, AppWidgetManager.getInstance(context), appWidgetIds)
                }
            }
        }
    }
    
    override fun onAppWidgetOptionsChanged(
        context: Context,
        appWidgetManager: AppWidgetManager,
        appWidgetId: Int,
        newOptions: android.os.Bundle
    ) {
        // Handle widget resize by updating the widget
        updateCountdownWidget(context, appWidgetManager, appWidgetId)
    }
    
    /**
     * Calculate countdown to race
     */
    private fun calculateCountdownToRace(race: RaceData): CountdownData {
        return try {
            // Find the race session in the race data
            val raceSession = race.sessions.find { it.title.equals("Race", ignoreCase = true) }
            
            if (raceSession != null && raceSession.dateStart.isNotEmpty()) {
                // Parse the race start time
                val raceTime = parseISOTime(raceSession.dateStart)
                val now = Date()
                
                if (raceTime != null && raceTime.after(now)) {
                    val diff = raceTime.time - now.time
                    val days = (diff / (24 * 60 * 60 * 1000)).toInt()
                    val hours = ((diff % (24 * 60 * 60 * 1000)) / (60 * 60 * 1000)).toInt()
                    val minutes = ((diff % (60 * 60 * 1000)) / (60 * 1000)).toInt()
                    
                    CountdownData(days, hours, minutes)
                } else {
                    // Race has already started or is in the past
                    CountdownData(0, 0, 0)
                }
            } else {
                // No race session found, use fallback
                CountdownData(7, 15, 50)
            }
        } catch (e: Exception) {
            Log.e("CountdownWidget", "❌ Failed to calculate countdown", e)
            CountdownData(7, 15, 50) // Fallback values
        }
    }
    
    /**
     * Parse ISO time string to Date
     */
    private fun parseISOTime(isoString: String): Date? {
        return try {
            if (isoString.endsWith("Z")) {
                // Parse as GMT/UTC time first
                val gmtFormat = SimpleDateFormat("yyyy-MM-dd'T'HH:mm:ss'Z'", Locale.getDefault())
                gmtFormat.timeZone = TimeZone.getTimeZone("GMT")
                
                val gmtDate = gmtFormat.parse(isoString)
                if (gmtDate != null) {
                    // Convert to local timezone
                    val localFormat = SimpleDateFormat("yyyy-MM-dd'T'HH:mm:ss", Locale.getDefault())
                    val localTimeString = localFormat.format(gmtDate)
                    localFormat.parse(localTimeString)
                } else {
                    null
                }
            } else {
                // Already in local timezone format, parse directly
                val localFormat = SimpleDateFormat("yyyy-MM-dd'T'HH:mm:ss", Locale.getDefault())
                localFormat.parse(isoString)
            }
        } catch (e: Exception) {
            Log.e("CountdownWidget", "❌ Failed to parse time: $isoString", e)
            null
        }
    }
    
    /**
     * Data class for countdown values
     */
    data class CountdownData(
        val days: Int,
        val hours: Int,
        val minutes: Int
    )
}

