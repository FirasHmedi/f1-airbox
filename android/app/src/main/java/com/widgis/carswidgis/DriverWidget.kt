package com.widgis.carswidgis

import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.Context
import android.content.SharedPreferences
import android.widget.RemoteViews
import com.widgis.carswidgis.R

class DriverWidget : AppWidgetProvider() {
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
        // Get widget size to determine which layout to use
        val options = appWidgetManager.getAppWidgetOptions(appWidgetId)
        val minWidth = options.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH)
        val minHeight = options.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_HEIGHT)
        
        // Determine if we should use small layout (no image)
        // Small layout for widgets smaller than 350dp x 150dp
        val isSmallLayout = minWidth < 350 || minHeight < 150
        
        val layoutRes = if (isSmallLayout) R.layout.driver_widget_small else R.layout.driver_widget
        val views = RemoteViews(context.packageName, layoutRes)

        // Get saved driver data from SharedPreferences
        val prefs = context.getSharedPreferences("DriverWidgetPrefs", Context.MODE_PRIVATE)
        val driverId = prefs.getString("driver_id_$appWidgetId", "albon")
        
        // Default to Alex Albon if no data is saved
        val driverName = prefs.getString("driver_name_$appWidgetId", "ALEX ALBON") ?: "ALEX ALBON"
        val driverNumber = prefs.getString("driver_number_$appWidgetId", "23") ?: "23"
        val teamName = prefs.getString("driver_team_$appWidgetId", "WILLIAMS") ?: "WILLIAMS"
        val position = prefs.getString("driver_position_$appWidgetId", "13") ?: "13"
        val points = prefs.getString("driver_points_$appWidgetId", "27") ?: "27"
        val wins = prefs.getString("driver_wins_$appWidgetId", "0") ?: "0"
        val podiums = prefs.getString("driver_podiums_$appWidgetId", "2") ?: "2"
        val poles = prefs.getString("driver_poles_$appWidgetId", "0") ?: "0"

        // Set driver data for both layouts
        views.setTextViewText(R.id.driverName, driverName)
        views.setTextViewText(R.id.driverNumber, driverNumber)
        views.setTextViewText(R.id.teamName, teamName)
        views.setTextViewText(R.id.position, position)
        views.setTextViewText(R.id.points, points)
        views.setTextViewText(R.id.wins, wins)
        views.setTextViewText(R.id.podiums, podiums)
        views.setTextViewText(R.id.poles, poles)
        
        // Only set image for large layout
        if (!isSmallLayout) {
            val imageRes = getDriverImageResource(driverId)
            views.setImageViewResource(R.id.driverImage, imageRes)
        }

        appWidgetManager.updateAppWidget(appWidgetId, views)
    }

    private fun getDriverImageResource(driverId: String?): Int {
        return when (driverId) {
            "albon" -> R.drawable.alex_albon
            "verstappen" -> R.drawable.alex_albon // Using Senna as placeholder for Verstappen
            "perez" -> R.drawable.alex_albon // Using Ferrari as placeholder
            "leclerc" -> R.drawable.alex_albon // Ferrari driver
            "sainz" -> R.drawable.alex_albon // Ferrari driver
            "norris" -> R.drawable.alex_albon // McLaren driver
            "piastri" -> R.drawable.alex_albon // McLaren driver
            "hamilton" -> R.drawable.alex_albon // Mercedes driver
            "russell" -> R.drawable.alex_albon // Mercedes driver
            "alonso" -> R.drawable.alex_albon // Aston Martin driver
            "stroll" -> R.drawable.alex_albon // Aston Martin driver
            "gasly" -> R.drawable.alex_albon // Alpine driver
            "ocon" -> R.drawable.alex_albon // Alpine driver
            "sargeant" -> R.drawable.alex_albon // Williams driver
            "ricciardo" -> R.drawable.alex_albon // Racing Bulls driver
            "tsunoda" -> R.drawable.alex_albon // Racing Bulls driver
            "bottas" -> R.drawable.alex_albon // Sauber driver
            "zhou" -> R.drawable.alex_albon // Sauber driver
            "magnussen" -> R.drawable.alex_albon // Haas driver
            "hulkenberg" -> R.drawable.alex_albon // Haas driver
            else -> R.drawable.alex_albon // Default to Alex Albon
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

