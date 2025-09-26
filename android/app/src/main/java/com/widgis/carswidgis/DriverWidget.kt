package com.widgis.carswidgis

import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.Context
import android.widget.RemoteViews
import com.widgis.carswidgis.R

class DriverWidget : AppWidgetProvider() {
    override fun onUpdate(
        context: Context,
        appWidgetManager: AppWidgetManager,
        appWidgetIds: IntArray
    ) {
        for (appWidgetId in appWidgetIds) {
            // Get widget size to determine which layout to use
            val options = appWidgetManager.getAppWidgetOptions(appWidgetId)
            val minWidth = options.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH)
            val minHeight = options.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_HEIGHT)
            
            // Determine if we should use small layout (no image)
            // Small layout for widgets smaller than 350dp x 150dp
            val isSmallLayout = minWidth < 350 || minHeight < 150
            
            val layoutRes = if (isSmallLayout) R.layout.driver_widget_small else R.layout.driver_widget
            val views = RemoteViews(context.packageName, layoutRes)

            // Set common data for both layouts
            views.setTextViewText(R.id.driverName, "ALEX ALBON")
            views.setTextViewText(R.id.driverNumber, "23")
            views.setTextViewText(R.id.teamName, "WILLIAMS")
            views.setTextViewText(R.id.position, "13")
            views.setTextViewText(R.id.points, "27")
            views.setTextViewText(R.id.wins, "0")
            views.setTextViewText(R.id.podiums, "2")
            views.setTextViewText(R.id.poles, "0")
            
            // Only set image for large layout
            if (!isSmallLayout) {
                views.setImageViewResource(R.id.driverImage, R.drawable.alex_albon)
            }

            appWidgetManager.updateAppWidget(appWidgetId, views)
        }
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

