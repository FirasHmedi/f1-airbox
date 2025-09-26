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
            val views = RemoteViews(context.packageName, R.layout.countdown_widget)

            // Example static data for Bahrain GP
            views.setTextViewText(R.id.race, "BAHRAIN")
            views.setTextViewText(R.id.location, "SAKHIR")
            views.setTextViewText(R.id.dateRange, "03 - 05 MAR")
            views.setTextViewText(R.id.raceNumber, "01")
            views.setTextViewText(R.id.raceDay, "SUNDAY")
            views.setImageViewResource(R.id.circuitImage, R.drawable.bahrain)

            // Countdown values
            views.setTextViewText(R.id.days, "07")
            views.setTextViewText(R.id.hours, "15")
            views.setTextViewText(R.id.minutes, "50")

            appWidgetManager.updateAppWidget(appWidgetId, views)
        }
    }
}

