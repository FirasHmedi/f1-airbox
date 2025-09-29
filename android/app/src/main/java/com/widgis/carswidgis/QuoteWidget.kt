package com.widgis.carswidgis

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.Context
import android.content.Intent
import android.util.Log
import android.widget.RemoteViews
import com.widgis.carswidgis.R
import java.util.*

class QuoteWidget : AppWidgetProvider() {
    
    companion object {
        private const val TAG = "QuoteWidget"
        private const val ACTION_UPDATE_QUOTE = "com.widgis.carswidgis.UPDATE_QUOTE"
        private const val ACTION_ROTATE_QUOTE = "com.widgis.carswidgis.ROTATE_QUOTE"
    }
    
    override fun onUpdate(
        context: Context,
        appWidgetManager: AppWidgetManager,
        appWidgetIds: IntArray
    ) {
        Log.d(TAG, "Updating ${appWidgetIds.size} quote widgets")
        
        // Initialize Firebase data service (will use cached data if available)
        val dataService = FirebaseWidgetDataService.getInstance(context)
        dataService.initializeFirebaseData()
        
        for (appWidgetId in appWidgetIds) {
            updateQuoteWidget(context, appWidgetManager, appWidgetId)
        }
        
        // Schedule automatic quote rotation every 30 seconds
        scheduleQuoteRotation(context, appWidgetIds)
    }
    
    private fun updateQuoteWidget(
        context: Context,
        appWidgetManager: AppWidgetManager,
        appWidgetId: Int
    ) {
        // Get widget size to determine which layout to use
        val options = appWidgetManager.getAppWidgetOptions(appWidgetId)
        val minWidth = options.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH)
        val minHeight = options.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_HEIGHT)
        
        // Determine if we should use small layout
        val isSmallLayout = minWidth < 350 || minHeight < 150
        val layoutRes = if (isSmallLayout) R.layout.quote_widget_small else R.layout.quote_widget
        val views = RemoteViews(context.packageName, layoutRes)
        
        // Get random quote from Firebase data
        val dataService = FirebaseWidgetDataService.getInstance(context)
        val quote = dataService.getRandomQuote()
        
        if (quote != null) {
            views.setTextViewText(R.id.quoteText, quote.text)
            views.setTextViewText(R.id.driverName, quote.driver ?: quote.author)
            Log.d(TAG, "Updated widget with quote: ${quote.text.take(50)}...")
        } else {
            // Fallback to default quote if no Firebase data
            views.setTextViewText(R.id.quoteText, "The best way to predict the future is to create it.")
            views.setTextViewText(R.id.driverName, "Ayrton Senna")
            Log.w(TAG, "No Firebase data available, using fallback quote")
        }
        
        // Set up click intent to rotate quote
        val rotateIntent = Intent(context, QuoteWidget::class.java).apply {
            action = ACTION_ROTATE_QUOTE
            putExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, appWidgetId)
        }
        val rotatePendingIntent = PendingIntent.getBroadcast(
            context, appWidgetId, rotateIntent,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )
        views.setOnClickPendingIntent(R.id.widget_root, rotatePendingIntent)
        
        appWidgetManager.updateAppWidget(appWidgetId, views)
    }
    
    private fun scheduleQuoteRotation(context: Context, appWidgetIds: IntArray) {
        Log.d(TAG, "🔄 Scheduling quote rotation for ${appWidgetIds.size} widgets")
        
        // Use AlarmManager for reliable rotation even when app is closed
        val alarmManager = context.getSystemService(Context.ALARM_SERVICE) as android.app.AlarmManager
        
        // Schedule quote rotation every 30 seconds
        val rotationIntent = Intent(context, QuoteWidget::class.java).apply {
            action = ACTION_ROTATE_QUOTE
            putExtra(AppWidgetManager.EXTRA_APPWIDGET_IDS, appWidgetIds)
        }
        
        val rotationPendingIntent = android.app.PendingIntent.getBroadcast(
            context, 
            appWidgetIds.hashCode(), 
            rotationIntent, 
            android.app.PendingIntent.FLAG_UPDATE_CURRENT or android.app.PendingIntent.FLAG_IMMUTABLE
        )
        
        alarmManager.setRepeating(
            android.app.AlarmManager.RTC_WAKEUP,
            System.currentTimeMillis() + 30000, // Start after 30 seconds
            30000, // Repeat every 30 seconds
            rotationPendingIntent
        )
        
        Log.d(TAG, "✅ Quote rotation scheduled every 30 seconds")
    }
    
    override fun onReceive(context: Context, intent: Intent) {
        super.onReceive(context, intent)
        
        when (intent.action) {
            ACTION_ROTATE_QUOTE -> {
                val appWidgetIds = intent.getIntArrayExtra(AppWidgetManager.EXTRA_APPWIDGET_IDS)
                if (appWidgetIds != null && appWidgetIds.isNotEmpty()) {
                    Log.d(TAG, "🔄 Rotating quotes for ${appWidgetIds.size} widgets")
                    val appWidgetManager = AppWidgetManager.getInstance(context)
                    for (appWidgetId in appWidgetIds) {
                        updateQuoteWidget(context, appWidgetManager, appWidgetId)
                    }
                    Log.d(TAG, "✅ Rotated quotes for ${appWidgetIds.size} widgets")
                } else {
                    // Handle single widget rotation (manual tap)
                    val appWidgetId = intent.getIntExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, AppWidgetManager.INVALID_APPWIDGET_ID)
                    if (appWidgetId != AppWidgetManager.INVALID_APPWIDGET_ID) {
                        val appWidgetManager = AppWidgetManager.getInstance(context)
                        updateQuoteWidget(context, appWidgetManager, appWidgetId)
                        Log.d(TAG, "Manually rotated quote for widget $appWidgetId")
                    }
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
        updateQuoteWidget(context, appWidgetManager, appWidgetId)
    }
    
    override fun onDeleted(context: Context, appWidgetIds: IntArray) {
        super.onDeleted(context, appWidgetIds)
        Log.d(TAG, "Deleted ${appWidgetIds.size} quote widgets")
        
        // Clean up any timers if needed
        val prefs = context.getSharedPreferences("widget_timers", Context.MODE_PRIVATE)
        val editor = prefs.edit()
        for (appWidgetId in appWidgetIds) {
            editor.remove("quote_timer_$appWidgetId")
        }
        editor.apply()
    }
}

