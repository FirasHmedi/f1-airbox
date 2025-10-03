package com.widgis.carswidgis

import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.Context
import android.content.SharedPreferences
import android.util.Log
import android.widget.RemoteViews
import com.widgis.carswidgis.R

class DriverWidget : AppWidgetProvider() {
    override fun onUpdate(
        context: Context,
        appWidgetManager: AppWidgetManager,
        appWidgetIds: IntArray
    ) {
        try {
            for (appWidgetId in appWidgetIds) {
                try {
                    updateWidget(context, appWidgetManager, appWidgetId)
                } catch (e: Exception) {
                    Log.e("DriverWidget", "Failed to update widget $appWidgetId", e)
                    // Continue with other widgets even if one fails
                }
            }
        } catch (e: Exception) {
            Log.e("DriverWidget", "Critical error in onUpdate", e)
        }
    }

    private fun updateWidget(
        context: Context,
        appWidgetManager: AppWidgetManager,
        appWidgetId: Int
    ) {
        try {
            // Get widget size to determine which layout to use
            val options = appWidgetManager.getAppWidgetOptions(appWidgetId)
            val minWidth = options.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH)
            val minHeight = options.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_HEIGHT)
            
            // Determine if we should use small layout (no image)
            // Small layout for widgets smaller than 350dp x 150dp
            val isSmallLayout = minWidth < 350 || minHeight < 150
            
            val layoutRes = if (isSmallLayout) R.layout.driver_widget_small else R.layout.driver_widget
            val views = RemoteViews(context.packageName, layoutRes)

            // Get driver data from JSON files (fetched from Firebase)
            val dataLoader = UnifiedDataService.getInstance(context)
            val drivers = dataLoader.getDriversData()
            
            // Get saved driver selection from SharedPreferences
            val prefs = context.getSharedPreferences("DriverWidgetPrefs", Context.MODE_PRIVATE)
            val selectedDriverId = prefs.getString("driver_id_$appWidgetId", "0") ?: "0"
            
            // Find driver by name match (stored as driver_name)
            val driverName = prefs.getString("driver_name_$appWidgetId", "") ?: ""
            val selectedDriver = if (driverName.isNotEmpty()) {
                // Find driver by exact name match
            drivers.find { driver -> 
                driver.name.equals(driverName, ignoreCase = true) 
            } ?: drivers.firstOrNull() ?: DriverData("ALEX ALBON", "WILLIAMS", "27", "13", "🇹🇭", "0", "2", "0", "23", "#FFFFFF")
        } else {
            // Fallback to first driver if no name found
            drivers.firstOrNull() ?: DriverData("ALEX ALBON", "WILLIAMS", "27", "13", "🇹🇭", "0", "2", "0", "23", "#FFFFFF")
        }
        
        val selectedDriverName = selectedDriver.name
        val teamName = selectedDriver.team
        val position = selectedDriver.position
        val points = selectedDriver.points
        val flag = selectedDriver.flag
        
        // Get detailed data from the JSON file (not SharedPreferences)
        val driverNumber = selectedDriver.driver_number
        val wins = selectedDriver.wins
        val podiums = selectedDriver.podiums
        val poles = selectedDriver.poles
        val teamColour = selectedDriver.team_colour
        

        // Set driver data for both layouts
        views.setTextViewText(R.id.driverName, selectedDriverName)
        views.setTextViewText(R.id.driverNumber, driverNumber)
        views.setTextViewText(R.id.teamName, teamName)
        views.setTextViewText(R.id.position, position)
        views.setTextViewText(R.id.points, points)
        views.setTextViewText(R.id.wins, wins)
        views.setTextViewText(R.id.podiums, podiums)
        views.setTextViewText(R.id.poles, poles)
        
        // Set team color for points, position, and driver number
        try {
            // Ensure team color has # prefix for Android Color.parseColor()
            val formattedColor = if (teamColour.startsWith("#")) teamColour else "#$teamColour"
            val color = android.graphics.Color.parseColor(formattedColor)
            views.setTextColor(R.id.points, color)
            views.setTextColor(R.id.position, color)
            views.setTextColor(R.id.driverNumber, color)
        } catch (e: Exception) {
            // If color parsing fails, use default color
            Log.w("DriverWidget", "⚠️ Failed to parse team color: $teamColour, using white")
            views.setTextColor(R.id.points, android.graphics.Color.WHITE)
            views.setTextColor(R.id.position, android.graphics.Color.WHITE)
            views.setTextColor(R.id.driverNumber, android.graphics.Color.WHITE)
        }
        
        // Only set image for large layout
        if (!isSmallLayout) {
            val imageRes = getDriverImageResource(selectedDriver.name.lowercase().replace(" ", ""))
            views.setImageViewResource(R.id.driverImage, imageRes)
        }

            appWidgetManager.updateAppWidget(appWidgetId, views)
        } catch (e: Exception) {
            Log.e("DriverWidget", "Failed to update widget $appWidgetId", e)
            // Try to show a basic error state
            try {
                val errorViews = RemoteViews(context.packageName, R.layout.driver_widget_small)
                errorViews.setTextViewText(R.id.driverName, "Error")
                errorViews.setTextViewText(R.id.teamName, "Failed to load")
                appWidgetManager.updateAppWidget(appWidgetId, errorViews)
            } catch (e2: Exception) {
                Log.e("DriverWidget", "Failed to show error state", e2)
            }
        }
    }

    private fun getDriverImageResource(driverId: String?): Int {
        return when (driverId) {
            "albon" -> R.drawable.alex_albon
            "verstappen" -> R.drawable.alex_albon
            "perez" -> R.drawable.alex_albon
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
        try {
            // Handle widget resize by updating the widget
            onUpdate(context, appWidgetManager, intArrayOf(appWidgetId))
        } catch (e: Exception) {
            Log.e("DriverWidget", "Failed to handle widget options change", e)
        }
    }
}

