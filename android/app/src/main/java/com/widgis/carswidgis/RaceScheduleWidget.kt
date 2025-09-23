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
            val views = RemoteViews(context.packageName, R.layout.race_schedule_widget)

            // Example static data
            views.setTextViewText(R.id.race, "BAHRAIN")
            views.setTextViewText(R.id.location, "SAKHIR")
            views.setTextViewText(R.id.dateRange, "03 - 05 MAR")
            views.setImageViewResource(R.id.circuitImage, R.drawable.bahrain)

            appWidgetManager.updateAppWidget(appWidgetId, views)
        }
    }
}
