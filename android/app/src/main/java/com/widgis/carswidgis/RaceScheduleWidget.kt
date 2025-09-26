package com.widgis.carswidgis

import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.Context
import android.widget.RemoteViews
import com.widgis.carswidgis.R

class RaceScheduleWidget : AppWidgetProvider() {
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
            
            val layoutRes = if (isSmallLayout) R.layout.race_schedule_widget_small else R.layout.race_schedule_widget
            val views = RemoteViews(context.packageName, layoutRes)

            // Set common data for both layouts
            views.setTextViewText(R.id.race, "BAHRAIN")
            views.setTextViewText(R.id.location, "SAKHIR")
            views.setTextViewText(R.id.dateRange, "03 - 05 MAR")
            views.setTextViewText(R.id.raceNumber, "01")
            views.setTextViewText(R.id.raceDay, "SUNDAY")

            // Practice 1
            views.setTextViewText(R.id.p1Date, "01")
            views.setTextViewText(R.id.p1Day, "FRI")
            views.setTextViewText(R.id.p1Title, "Practice 1")
            views.setTextViewText(R.id.p1Time, "14:30")

            // Practice 2
            views.setTextViewText(R.id.p2Date, "02")
            views.setTextViewText(R.id.p2Day, "SAT")
            views.setTextViewText(R.id.p2Title, "Practice 2")
            views.setTextViewText(R.id.p2Time, "18:00")

            // Practice 3
            views.setTextViewText(R.id.p3Date, "02")
            views.setTextViewText(R.id.p3Day, "SAT")
            views.setTextViewText(R.id.p3Title, "Practice 3")
            views.setTextViewText(R.id.p3Time, "15:00")

            // Qualifying
            views.setTextViewText(R.id.qualDate, "02")
            views.setTextViewText(R.id.qualDay, "SAT")
            views.setTextViewText(R.id.qualTitle, "Qualifying")
            views.setTextViewText(R.id.qualTime, "18:00")

            // Race
            views.setTextViewText(R.id.raceDate, "03")
            views.setTextViewText(R.id.raceDay, "SUN")
            views.setTextViewText(R.id.raceTitle, "Race")
            views.setTextViewText(R.id.raceTime, "18:00")
            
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
