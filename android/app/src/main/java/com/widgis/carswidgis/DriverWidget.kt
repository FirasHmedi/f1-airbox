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
            val views = RemoteViews(context.packageName, R.layout.driver_widget)

            // Example static data for Alex Albon
            views.setTextViewText(R.id.driverName, "ALEX ALBON")
            views.setTextViewText(R.id.driverNumber, "23")
            views.setTextViewText(R.id.teamName, "WILLIAMS")
            views.setTextViewText(R.id.position, "13")
            views.setTextViewText(R.id.points, "27")
            views.setTextViewText(R.id.wins, "0")
            views.setTextViewText(R.id.podiums, "2")
            views.setTextViewText(R.id.poles, "0")
            views.setImageViewResource(R.id.driverImage, R.drawable.alex_albon)

            appWidgetManager.updateAppWidget(appWidgetId, views)
        }
    }
}

