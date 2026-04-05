package com.widgis.carswidgis

import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.util.Log
import android.widget.RemoteViews
import com.widgis.carswidgis.R


import android.app.PendingIntent

class DriverWidget : AppWidgetProvider() {

    override fun onUpdate(
        context: Context,
        appWidgetManager: AppWidgetManager,
        appWidgetIds: IntArray
    ) {
        for (appWidgetId in appWidgetIds) {
            updateWidget(context, appWidgetManager, appWidgetId)
        }
    }

    override fun onReceive(context: Context, intent: Intent) {
        super.onReceive(context, intent)
        
        // Handle manual update broadcasts
        if (intent.action == AppWidgetManager.ACTION_APPWIDGET_UPDATE) {
            val appWidgetManager = AppWidgetManager.getInstance(context)
            val appWidgetIds = intent.getIntArrayExtra(AppWidgetManager.EXTRA_APPWIDGET_IDS)
            if (appWidgetIds != null) {
                for (appWidgetId in appWidgetIds) {
                    updateWidget(context, appWidgetManager, appWidgetId)
                }
            }
        }
        
        // Handle custom force update broadcasts
        if (intent.action == "com.widgis.carswidgis.FORCE_UPDATE_WIDGETS" || 
            intent.action == "com.widgis.carswidgis.SUBSCRIPTION_CHANGED" ||
            intent.action == "com.widgis.carswidgis.PRO_ACTIVATED") {
            val appWidgetManager = AppWidgetManager.getInstance(context)
            val allWidgetIds = appWidgetManager.getAppWidgetIds(
                ComponentName(context, DriverWidget::class.java)
            )
            for (appWidgetId in allWidgetIds) {
                updateWidget(context, appWidgetManager, appWidgetId)
            }
        }
    }



    private fun updateWidget(
        context: Context,
        appWidgetManager: AppWidgetManager,
        appWidgetId: Int
    ) {

        // Get widget size
        val options = appWidgetManager.getAppWidgetOptions(appWidgetId)
        val minWidth = options.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH)
        val minHeight = options.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_HEIGHT)

        // Switch to small layout if resized below threshold
        val isSmallLayout = minWidth < 250 || minHeight < 120
        val layoutRes = if (isSmallLayout) R.layout.driver_widget_small else R.layout.driver_widget
        val views = RemoteViews(context.packageName, layoutRes)

        // --- Load drivers from your service ---
        val dataLoader = UnifiedDataService.getInstance(context)
        val drivers = dataLoader.getDriversData()

        // --- Get saved selection from SharedPreferences ---
        val prefs = context.getSharedPreferences("DriverWidgetPrefs", Context.MODE_PRIVATE)
        val driverName = prefs.getString("driver_name_$appWidgetId", "") ?: ""

        val selectedDriver = if (driverName.isNotEmpty()) {
            drivers.find { it.name.equals(driverName, ignoreCase = true) }
                ?: drivers.firstOrNull()
                ?: DriverData("ALEX ALBON", "WILLIAMS", "27", "13", "🇹🇭", "0", "2", "0", "23", "#FFFFFF")
        } else {
            drivers.firstOrNull()
                ?: DriverData("ALEX ALBON", "WILLIAMS", "27", "13", "🇹🇭", "0", "2", "0", "23", "#FFFFFF")
        }

        // --- Fill widget UI ---
        views.setTextViewText(R.id.driverName, selectedDriver.name)
        views.setTextViewText(R.id.driverNumber, selectedDriver.driver_number)
        views.setTextViewText(R.id.teamName, selectedDriver.team)
        views.setTextViewText(R.id.position, selectedDriver.position)
        views.setTextViewText(R.id.points, selectedDriver.points)
        views.setTextViewText(R.id.wins, selectedDriver.wins)
        views.setTextViewText(R.id.podiums, selectedDriver.podiums)
        views.setTextViewText(R.id.poles, selectedDriver.poles)

        // --- Apply team color safely ---
        try {
            val formattedColor = if (selectedDriver.team_colour.startsWith("#"))
                selectedDriver.team_colour else "#${selectedDriver.team_colour}"
            val color = android.graphics.Color.parseColor(formattedColor)
            views.setTextColor(R.id.points, color)
            views.setTextColor(R.id.position, color)
            views.setTextColor(R.id.driverNumber, color)
        } catch (e: Exception) {
            Log.w("DriverWidget", "⚠️ Failed to parse team color: ${selectedDriver.team_colour}, using white")
            views.setTextColor(R.id.points, android.graphics.Color.WHITE)
            views.setTextColor(R.id.position, android.graphics.Color.WHITE)
            views.setTextColor(R.id.driverNumber, android.graphics.Color.WHITE)
        }

        // --- Only show image if large layout ---
        if (!isSmallLayout) {
            val imageRes = ImageResourceUtils.getDriverImageResource(selectedDriver.name)
            views.setImageViewResource(R.id.driverImage, imageRes)
        }

        // --- Click opens MainActivity ---
        val intent = Intent(context, MainActivity::class.java).apply {
            flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP
        }
        val pendingIntent = PendingIntent.getActivity(
            context,
            appWidgetId,
            intent,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )
        views.setOnClickPendingIntent(R.id.widget_root, pendingIntent)

        // --- Update the widget ---
        appWidgetManager.updateAppWidget(appWidgetId, views)
    }


    
    override fun onAppWidgetOptionsChanged(
        context: Context,
        appWidgetManager: AppWidgetManager,
        appWidgetId: Int,
        newOptions: android.os.Bundle
    ) {
        // Handle widget resize by updating the widget
        onUpdate(context, appWidgetManager, intArrayOf(appWidgetId))
    }
}
