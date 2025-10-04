package com.widgis.carswidgis

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.Context
import android.content.Intent
import android.util.Log
import android.widget.RemoteViews
import com.widgis.carswidgis.R

class ImageWidget : AppWidgetProvider() {
    
    companion object {
        private const val TAG = "ImageWidget"
        private const val ACTION_UPDATE_IMAGE = "com.widgis.carswidgis.UPDATE_IMAGE"
        private const val ACTION_ROTATE_IMAGE = "com.widgis.carswidgis.ROTATE_IMAGE"
    }
    
    override fun onUpdate(
        context: Context,
        appWidgetManager: AppWidgetManager,
        appWidgetIds: IntArray
    ) {
        Log.d(TAG, "Updating ${appWidgetIds.size} image widgets")
        
        for (appWidgetId in appWidgetIds) {
            updateImageWidget(context, appWidgetManager, appWidgetId)
        }
        
        // Schedule automatic image rotation every 1 minute
        scheduleImageRotation(context, appWidgetIds)
    }
    
    private fun updateImageWidget(
        context: Context,
        appWidgetManager: AppWidgetManager,
        appWidgetId: Int
    ) {
        val views = RemoteViews(context.packageName, R.layout.image_widget)

        // Get rotated circuit image instead of static Spa image
        val circuitImages = ImageResourceUtils.wallpapers()
        val rotatedImage = ImageResourceUtils.getRotatedImage(circuitImages, appWidgetId)
        views.setImageViewResource(R.id.imageWidget, rotatedImage)
        
        // Set up click intent to rotate image manually
        // Set click handler to open the app
        val intent = Intent(context, MainActivity::class.java)
        intent.flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP
        val pendingIntent = PendingIntent.getActivity(
            context, 
            appWidgetId, 
            intent, 
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )
        views.setOnClickPendingIntent(R.id.imageWidget, pendingIntent)

        appWidgetManager.updateAppWidget(appWidgetId, views)
        Log.d(TAG, "Updated image widget $appWidgetId with rotated image")
    }
    
    private fun scheduleImageRotation(context: Context, appWidgetIds: IntArray) {
        Log.d(TAG, "🔄 Scheduling image rotation for ${appWidgetIds.size} widgets")
        
        // Use AlarmManager for reliable rotation even when app is closed
        val alarmManager = context.getSystemService(Context.ALARM_SERVICE) as android.app.AlarmManager
        
        // Schedule image rotation every 1 minute
        val rotationIntent = Intent(context, ImageWidget::class.java).apply {
            action = ACTION_ROTATE_IMAGE
            putExtra(AppWidgetManager.EXTRA_APPWIDGET_IDS, appWidgetIds)
        }
        
        val rotationPendingIntent = PendingIntent.getBroadcast(
            context, 
            appWidgetIds.hashCode(), 
            rotationIntent, 
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )
        
        alarmManager.setRepeating(
            android.app.AlarmManager.RTC_WAKEUP,
            System.currentTimeMillis() + 60000, // Start after 1 minute
            60000, // Repeat every 1 minute
            rotationPendingIntent
        )
        
        Log.d(TAG, "✅ Image rotation scheduled every 1 minute")
    }
    
    override fun onReceive(context: Context, intent: Intent) {
        super.onReceive(context, intent)
        
        when (intent.action) {
            ACTION_ROTATE_IMAGE -> {
                val appWidgetIds = intent.getIntArrayExtra(AppWidgetManager.EXTRA_APPWIDGET_IDS)
                if (appWidgetIds != null && appWidgetIds.isNotEmpty()) {
                    Log.d(TAG, "🔄 Rotating images for ${appWidgetIds.size} widgets")
                    val appWidgetManager = AppWidgetManager.getInstance(context)
                    for (appWidgetId in appWidgetIds) {
                        updateImageWidget(context, appWidgetManager, appWidgetId)
                    }
                    Log.d(TAG, "✅ Rotated images for ${appWidgetIds.size} widgets")
                } else {
                    // Handle single widget rotation (manual tap)
                    val appWidgetId = intent.getIntExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, AppWidgetManager.INVALID_APPWIDGET_ID)
                    if (appWidgetId != AppWidgetManager.INVALID_APPWIDGET_ID) {
                        val appWidgetManager = AppWidgetManager.getInstance(context)
                        updateImageWidget(context, appWidgetManager, appWidgetId)
                        Log.d(TAG, "Manually rotated image for widget $appWidgetId")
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
        updateImageWidget(context, appWidgetManager, appWidgetId)
    }
    
    override fun onDeleted(context: Context, appWidgetIds: IntArray) {
        super.onDeleted(context, appWidgetIds)
        Log.d(TAG, "Deleted ${appWidgetIds.size} image widgets")
    }
}

