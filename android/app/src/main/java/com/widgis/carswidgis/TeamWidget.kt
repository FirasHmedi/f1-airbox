package com.widgis.carswidgis

import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.Context
import android.content.SharedPreferences
import android.widget.RemoteViews
import com.widgis.carswidgis.R

class TeamWidget : AppWidgetProvider() {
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
        val layoutRes = if (isSmallLayout) R.layout.team_widget_small else R.layout.team_widget
        val views = RemoteViews(context.packageName, layoutRes)

        // Get saved team data from SharedPreferences
        val prefs = context.getSharedPreferences("TeamWidgetPrefs", Context.MODE_PRIVATE)
        
        val teamName = prefs.getString("team_name_$appWidgetId", "FERRARI") ?: "FERRARI"
        val teamCar = prefs.getString("team_car_$appWidgetId", "SF-24") ?: "SF-24"
        val drivers = prefs.getString("team_drivers_$appWidgetId", "LEC | SAI") ?: "LEC | SAI"
        val position = prefs.getString("team_position_$appWidgetId", "2") ?: "2"
        val points = prefs.getString("team_points_$appWidgetId", "406") ?: "406"
        val wins = prefs.getString("team_wins_$appWidgetId", "1") ?: "1"
        val podiums = prefs.getString("team_podiums_$appWidgetId", "7") ?: "7"
        val poles = prefs.getString("team_poles_$appWidgetId", "2") ?: "2"

        views.setTextViewText(R.id.teamName, teamName)
        views.setTextViewText(R.id.teamCar, teamCar)
        views.setTextViewText(R.id.drivers, drivers)
        views.setTextViewText(R.id.position, position)
        views.setTextViewText(R.id.points, points)
        views.setTextViewText(R.id.wins, wins)
        views.setTextViewText(R.id.podiums, podiums)
        views.setTextViewText(R.id.poles, poles)
        
        if (!isSmallLayout) {
            val teamId = prefs.getString("team_id_$appWidgetId", "ferrari")
            val imageRes = getTeamImageResource(teamId)
            views.setImageViewResource(R.id.teamImage, imageRes)
        }

        appWidgetManager.updateAppWidget(appWidgetId, views)
    }

    private fun getTeamImageResource(teamId: String?): Int {
        return when (teamId) {
            "ferrari" -> R.drawable.ferrari
            "redbull" -> R.drawable.senna // Using Senna as placeholder for Red Bull
            "mclaren" -> R.drawable.alex_albon // Using Alex Albon as placeholder for McLaren
            "mercedes" -> R.drawable.ferrari
            "astonmartin" -> R.drawable.senna
            "alpine" -> R.drawable.alex_albon
            "williams" -> R.drawable.ferrari
            "racingbulls" -> R.drawable.senna
            "sauber" -> R.drawable.alex_albon
            "haas" -> R.drawable.ferrari
            else -> R.drawable.ferrari // Default to Ferrari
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

