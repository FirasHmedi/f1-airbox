package com.widgis.carswidgis

import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.Context
import android.widget.RemoteViews
import com.widgis.carswidgis.R

class LegendWidget : AppWidgetProvider() {
    override fun onUpdate(
        context: Context,
        appWidgetManager: AppWidgetManager,
        appWidgetIds: IntArray
    ) {
        for (appWidgetId in appWidgetIds) {
            val views = RemoteViews(context.packageName, R.layout.legend_widget)

            // Example static data for Ayrton Senna
            views.setTextViewText(R.id.legendFirstName, "AYRTON")
            views.setTextViewText(R.id.legendLastName, "SENNA")
            views.setTextViewText(R.id.nbWdc, "3")
            views.setTextViewText(R.id.careerPoints, "610")
            views.setTextViewText(R.id.wins, "41")
            views.setTextViewText(R.id.podiums, "80")
            views.setTextViewText(R.id.poles, "65")
            views.setImageViewResource(R.id.legendImage, R.drawable.senna)

            appWidgetManager.updateAppWidget(appWidgetId, views)
        }
    }
}

