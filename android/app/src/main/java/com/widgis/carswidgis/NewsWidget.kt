package com.widgis.carswidgis

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.util.Log
import android.widget.RemoteViews
import java.text.SimpleDateFormat
import java.util.*

class NewsWidget : AppWidgetProvider() {
    
    companion object {
        private const val TAG = "NewsWidget"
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
        
        // Get news data from data service
        val dataService = UnifiedDataService.getInstance(context)
        val news = dataService.getNewsData()
        
        if (news != null) {
            views.setTextViewText(R.id.newsTitle, news.title)
            views.setTextViewText(R.id.newsDate, formatDate(news.date))
            views.setTextViewText(R.id.newsContent, news.content)
            Log.d(TAG, "Updated widget with news: ${news.title}")
        } else {
            // Fallback to default news if no data
            views.setTextViewText(R.id.newsTitle, "FIA Announces New Regulations")
            views.setTextViewText(R.id.newsDate, "October 11, 2025")
            views.setTextViewText(R.id.newsContent, "The FIA has revealed significant updates to technical regulations for the upcoming season.")
            Log.w(TAG, "No news data available, using fallback")
        }
        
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
    
    /**
     * Format date string from "2025-10-11" to "October 11, 2025"
     */
    private fun formatDate(dateString: String): String {
        return try {
            val inputFormat = SimpleDateFormat("yyyy-MM-dd", Locale.getDefault())
            val outputFormat = SimpleDateFormat("MMMM dd, yyyy", Locale.getDefault())
            val date = inputFormat.parse(dateString)
            if (date != null) {
                outputFormat.format(date)
            } else {
                dateString
            }
        } catch (e: Exception) {
            Log.e(TAG, "Failed to format date: $dateString", e)
            dateString
        }
    }
    
    override fun onReceive(context: Context, intent: Intent) {
        super.onReceive(context, intent)
        
        when (intent.action) {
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
    }
}

