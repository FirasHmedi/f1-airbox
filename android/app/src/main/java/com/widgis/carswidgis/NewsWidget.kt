package com.widgis.carswidgis

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.util.Log
import android.widget.RemoteViews

class NewsWidget : AppWidgetProvider() {
    
    companion object {
        private const val TAG = "NewsWidget"
        private const val ACTION_UPDATE_NEWS = "com.widgis.carswidgis.UPDATE_NEWS"
        private const val ACTION_ROTATE_NEWS = "com.widgis.carswidgis.ROTATE_NEWS"
    }
    
    override fun onUpdate(
        context: Context,
        appWidgetManager: AppWidgetManager,
        appWidgetIds: IntArray
    ) {
        Log.d(TAG, "Updating ${appWidgetIds.size} news widgets")
        
        for (appWidgetId in appWidgetIds) {
            updateNewsWidget(context, appWidgetManager, appWidgetId)
        }
        
        // Schedule automatic news rotation every 1 minute
        scheduleNewsRotation(context, appWidgetIds)
    }
    
    private fun updateNewsWidget(
        context: Context,
        appWidgetManager: AppWidgetManager,
        appWidgetId: Int
    ) {
        // Get widget size to determine which layout to use
        val options = appWidgetManager.getAppWidgetOptions(appWidgetId)
        val minWidth = options.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH)
        val minHeight = options.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_HEIGHT)
        
        // Use large layout as default, switch to small layout when resized smaller
        // Small layout for widgets smaller than 250dp x 120dp
        val isSmallLayout = minWidth < 250 || minHeight < 120
        val layoutRes = if (isSmallLayout) R.layout.news_widget_small else R.layout.news_widget
        val views = RemoteViews(context.packageName, layoutRes)
        
        // Get random news from data service
        val dataService = UnifiedDataService.getInstance(context)
        val news = dataService.getRandomNews()
        
        views.setTextViewText(R.id.newsTitle, news.title)
        views.setTextViewText(R.id.newsAuthor, news.author.uppercase())
        views.setTextViewText(R.id.newsDate, news.date)
        Log.d(TAG, "Updated widget with news: ${news.title}")
        
        // Set click handler to open the app
        val intent = Intent(context, MainActivity::class.java)
        intent.flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP
        val pendingIntent = PendingIntent.getActivity(
            context, 
            appWidgetId, 
            intent, 
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )
        views.setOnClickPendingIntent(R.id.widget_root, pendingIntent)
        
        appWidgetManager.updateAppWidget(appWidgetId, views)
    }
    
    private fun scheduleNewsRotation(context: Context, appWidgetIds: IntArray) {
        Log.d(TAG, "🔄 Scheduling news rotation for ${appWidgetIds.size} widgets")
        
        // Use AlarmManager for reliable rotation even when app is closed
        val alarmManager = context.getSystemService(Context.ALARM_SERVICE) as android.app.AlarmManager
        
        // Schedule news rotation every 1 minute
        val rotationIntent = Intent(context, NewsWidget::class.java).apply {
            action = ACTION_ROTATE_NEWS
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
            System.currentTimeMillis() + 60000, // Start after 1 minute
            60000, // Repeat every 1 minute
            rotationPendingIntent
        )
        
        Log.d(TAG, "✅ News rotation scheduled every 1 minute")
    }
    
    override fun onReceive(context: Context, intent: Intent) {
        super.onReceive(context, intent)
        
        when (intent.action) {
            ACTION_ROTATE_NEWS -> {
                val appWidgetIds = intent.getIntArrayExtra(AppWidgetManager.EXTRA_APPWIDGET_IDS)
                if (appWidgetIds != null && appWidgetIds.isNotEmpty()) {
                    Log.d(TAG, "🔄 Rotating news for ${appWidgetIds.size} widgets")
                    val appWidgetManager = AppWidgetManager.getInstance(context)
                    for (appWidgetId in appWidgetIds) {
                        updateNewsWidget(context, appWidgetManager, appWidgetId)
                    }
                    Log.d(TAG, "✅ Rotated news for ${appWidgetIds.size} widgets")
                } else {
                    // Handle single widget rotation (manual tap)
                    val appWidgetId = intent.getIntExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, AppWidgetManager.INVALID_APPWIDGET_ID)
                    if (appWidgetId != AppWidgetManager.INVALID_APPWIDGET_ID) {
                        val appWidgetManager = AppWidgetManager.getInstance(context)
                        updateNewsWidget(context, appWidgetManager, appWidgetId)
                        Log.d(TAG, "Manually rotated news for widget $appWidgetId")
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
            "com.widgis.carswidgis.FORCE_UPDATE_WIDGETS",
            "com.widgis.carswidgis.SUBSCRIPTION_CHANGED",
            "com.widgis.carswidgis.PRO_ACTIVATED" -> {
                // Handle subscription changes and Pro activation
                val appWidgetManager = AppWidgetManager.getInstance(context)
                val allWidgetIds = appWidgetManager.getAppWidgetIds(
                    ComponentName(context, NewsWidget::class.java)
                )
                for (appWidgetId in allWidgetIds) {
                    updateNewsWidget(context, appWidgetManager, appWidgetId)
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
        updateNewsWidget(context, appWidgetManager, appWidgetId)
    }
    
    override fun onDeleted(context: Context, appWidgetIds: IntArray) {
        super.onDeleted(context, appWidgetIds)
        Log.d(TAG, "Deleted ${appWidgetIds.size} news widgets")
        
        // Clean up any timers if needed
        val prefs = context.getSharedPreferences("widget_timers", Context.MODE_PRIVATE)
        val editor = prefs.edit()
        for (appWidgetId in appWidgetIds) {
            editor.remove("news_timer_$appWidgetId")
        }
        editor.apply()
    }
}

