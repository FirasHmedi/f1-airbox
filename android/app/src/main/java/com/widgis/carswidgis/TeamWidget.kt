package com.widgis.carswidgis

import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.Context
import android.widget.RemoteViews
import com.widgis.carswidgis.R

class TeamWidget : AppWidgetProvider() {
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
            // Small layout for widgets smaller than 250dp x 120dp
            // This ensures the big layout is used for the starting size and most resizes
            val isSmallLayout = minWidth < 250 || minHeight < 120
            
            val layoutRes = if (isSmallLayout) R.layout.team_widget_small else R.layout.team_widget
            val views = RemoteViews(context.packageName, layoutRes)

            // Set common data for both layouts
            views.setTextViewText(R.id.teamName, "FERRARI")
            views.setTextViewText(R.id.teamCar, "SF-24")
            views.setTextViewText(R.id.drivers, "LEC | SAI")
            views.setTextViewText(R.id.position, "2")
            views.setTextViewText(R.id.points, "406")
            views.setTextViewText(R.id.wins, "1")
            views.setTextViewText(R.id.podiums, "7")
            views.setTextViewText(R.id.poles, "2")
            
            // Only set image for large layout
            if (!isSmallLayout) {
                views.setImageViewResource(R.id.teamImage, R.drawable.ferrari)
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

