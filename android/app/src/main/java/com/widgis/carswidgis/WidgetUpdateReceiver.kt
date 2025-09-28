package com.widgis.carswidgis

import android.appwidget.AppWidgetManager
import android.content.BroadcastReceiver
import android.content.ComponentName
import android.content.Context
import android.content.Intent

class WidgetUpdateReceiver : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent) {
        if (intent.action == "com.widgis.carswidgis.FORCE_UPDATE_WIDGETS") {
            val appWidgetManager = AppWidgetManager.getInstance(context)
            
            // Get all widget IDs for each widget type
            val legendWidgetIds = appWidgetManager.getAppWidgetIds(
                ComponentName(context, LegendWidget::class.java)
            )
            val legendTeamWidgetIds = appWidgetManager.getAppWidgetIds(
                ComponentName(context, LegendTeamWidget::class.java)
            )
            val quoteWidgetIds = appWidgetManager.getAppWidgetIds(
                ComponentName(context, QuoteWidget::class.java)
            )
            
            // Force update Legend widgets
            if (legendWidgetIds.isNotEmpty()) {
                val intent = Intent(context, LegendWidget::class.java)
                intent.action = AppWidgetManager.ACTION_APPWIDGET_UPDATE
                intent.putExtra(AppWidgetManager.EXTRA_APPWIDGET_IDS, legendWidgetIds)
                context.sendBroadcast(intent)
            }
            
            // Force update Legend Team widgets
            if (legendTeamWidgetIds.isNotEmpty()) {
                val intent = Intent(context, LegendTeamWidget::class.java)
                intent.action = AppWidgetManager.ACTION_APPWIDGET_UPDATE
                intent.putExtra(AppWidgetManager.EXTRA_APPWIDGET_IDS, legendTeamWidgetIds)
                context.sendBroadcast(intent)
            }
            
            // Force update Quote widgets
            if (quoteWidgetIds.isNotEmpty()) {
                val intent = Intent(context, QuoteWidget::class.java)
                intent.action = AppWidgetManager.ACTION_APPWIDGET_UPDATE
                intent.putExtra(AppWidgetManager.EXTRA_APPWIDGET_IDS, quoteWidgetIds)
                context.sendBroadcast(intent)
            }
            
        }
    }
}
