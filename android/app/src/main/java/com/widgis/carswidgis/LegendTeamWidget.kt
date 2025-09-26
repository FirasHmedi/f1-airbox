package com.widgis.carswidgis

import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.Context
import android.widget.RemoteViews
import com.widgis.carswidgis.R

class LegendTeamWidget : AppWidgetProvider() {
    override fun onUpdate(
        context: Context,
        appWidgetManager: AppWidgetManager,
        appWidgetIds: IntArray
    ) {
        for (appWidgetId in appWidgetIds) {
            val views = RemoteViews(context.packageName, R.layout.legend_team_widget)

            // Example static data for Ferrari
            views.setTextViewText(R.id.legendTeamName, "FERRARI")
            views.setTextViewText(R.id.nbWdc, "15")
            views.setTextViewText(R.id.nbWcc, "16")
            views.setTextViewText(R.id.wins, "243")
            views.setTextViewText(R.id.podiums, "807")
            views.setTextViewText(R.id.poles, "249")
            views.setImageViewResource(R.id.legendTeamImage, R.drawable.ferrari)

            appWidgetManager.updateAppWidget(appWidgetId, views)
        }
    }
}

