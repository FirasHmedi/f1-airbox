package com.widgis.carswidgis

import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.Context
import android.content.SharedPreferences
import android.widget.RemoteViews
import com.widgis.carswidgis.R

class LegendTeamWidget : AppWidgetProvider() {
    override fun onUpdate(
        context: Context,
        appWidgetManager: AppWidgetManager,
        appWidgetIds: IntArray
    ) {
        for (appWidgetId in appWidgetIds) {
            updateWidget(context, appWidgetManager, appWidgetId)
        }
    }

    private fun updateWidget(
        context: Context,
        appWidgetManager: AppWidgetManager,
        appWidgetId: Int
    ) {
        val options = appWidgetManager.getAppWidgetOptions(appWidgetId)
        val minWidth = options.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH)
        val minHeight = options.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_HEIGHT)
        
        val isSmallLayout = minWidth < 350 || minHeight < 150
        val layoutRes = if (isSmallLayout) R.layout.legend_team_widget_small else R.layout.legend_team_widget
        val views = RemoteViews(context.packageName, layoutRes)

        // Get saved legend team data from SharedPreferences
        val prefs = context.getSharedPreferences("LegendTeamWidgetPrefs", Context.MODE_PRIVATE)
        
        val teamName = prefs.getString("legend_team_name_$appWidgetId", "FERRARI") ?: "FERRARI"
        val wdc = prefs.getString("legend_team_wdc_$appWidgetId", "15") ?: "15"
        val wcc = prefs.getString("legend_team_wcc_$appWidgetId", "16") ?: "16"
        val wins = prefs.getString("legend_team_wins_$appWidgetId", "250") ?: "250"
        val podiums = prefs.getString("legend_team_podiums_$appWidgetId", "621") ?: "621"
        val poles = prefs.getString("legend_team_poles_$appWidgetId", "590") ?: "590"
        val imageRes = prefs.getInt("legend_team_image_$appWidgetId", R.drawable.ferrari)

        views.setTextViewText(R.id.legendTeamName, teamName)
        views.setTextViewText(R.id.nbWdc, wdc)
        views.setTextViewText(R.id.nbWcc, wcc)
        views.setTextViewText(R.id.wins, wins)
        views.setTextViewText(R.id.podiums, podiums)
        views.setTextViewText(R.id.poles, poles)
        views.setTextViewText(R.id.proText, "ULTRA")
        
        if (!isSmallLayout) {
            views.setImageViewResource(R.id.legendTeamImage, imageRes)
        }

        appWidgetManager.updateAppWidget(appWidgetId, views)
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

