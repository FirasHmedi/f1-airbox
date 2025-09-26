package com.widgis.carswidgis

import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.Context
import android.widget.RemoteViews
import com.widgis.carswidgis.R

class CountdownWidget : AppWidgetProvider() {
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
            
            val layoutRes = if (isSmallLayout) R.layout.countdown_widget_small else R.layout.countdown_widget
            val views = RemoteViews(context.packageName, layoutRes)

            // Set common data for both layouts
            views.setTextViewText(R.id.race, "BAHRAIN")
            views.setTextViewText(R.id.location, "SAKHIR")
            views.setTextViewText(R.id.dateRange, "03 - 05 MAR")
            views.setTextViewText(R.id.raceNumber, "01")
            views.setTextViewText(R.id.raceDay, "SUNDAY")
            
            // Countdown values
            views.setTextViewText(R.id.days, "07")
            views.setTextViewText(R.id.hours, "15")
            views.setTextViewText(R.id.minutes, "50")
            
            // Only set image for large layout
            if (!isSmallLayout) {
                views.setImageViewResource(R.id.circuitImage, R.drawable.bahrain)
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

