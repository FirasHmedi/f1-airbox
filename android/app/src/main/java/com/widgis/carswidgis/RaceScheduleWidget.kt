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
            views.setTextViewText(R.id.raceNumber, "01")
            views.setTextViewText(R.id.raceDay, "SUNDAY")
            views.setImageViewResource(R.id.circuitImage, R.drawable.bahrain)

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

            appWidgetManager.updateAppWidget(appWidgetId, views)
        }
    }
}
