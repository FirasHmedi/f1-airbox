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

        // Get driver data from JSON files (fetched from Firebase)
        val dataLoader = UnifiedDataService.getInstance(context)
        val drivers = dataLoader.getDriversData()
        
        // Get saved driver selection from SharedPreferences
        val prefs = context.getSharedPreferences("DriverWidgetPrefs", Context.MODE_PRIVATE)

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
            val imageRes = ImageResourceUtils.getDriverImageResource(selectedDriver.name)
            views.setImageViewResource(R.id.driverImage, imageRes)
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

