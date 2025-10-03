package com.widgis.carswidgis

import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.Context
import android.content.SharedPreferences
import android.util.Log
import android.widget.RemoteViews
import com.widgis.carswidgis.R

class TeamWidget : AppWidgetProvider() {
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
                    Log.e("TeamWidget", "Failed to update widget $appWidgetId", e)
                    // Continue with other widgets even if one fails
                }
            }
        } catch (e: Exception) {
            Log.e("TeamWidget", "Critical error in onUpdate", e)
        }
    }

    private fun updateWidget(
        context: Context,
        appWidgetManager: AppWidgetManager,
        appWidgetId: Int
    ) {
        try {
            val options = appWidgetManager.getAppWidgetOptions(appWidgetId)
            val minWidth = options.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH)
            val minHeight = options.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_HEIGHT)
            
            val isSmallLayout = minWidth < 350 || minHeight < 150
            val layoutRes = if (isSmallLayout) R.layout.team_widget_small else R.layout.team_widget
            val views = RemoteViews(context.packageName, layoutRes)

            // Get team data from JSON files (fetched from Firebase)
            val dataLoader = UnifiedDataService.getInstance(context)
            val teams = dataLoader.getTeamsData()
            
            // Get saved team selection from SharedPreferences
            val prefs = context.getSharedPreferences("TeamWidgetPrefs", Context.MODE_PRIVATE)
            val teamName = prefs.getString("team_name_$appWidgetId", "") ?: ""
            
            // Find team by name match (stored as team_name)
            val selectedTeam = if (teamName.isNotEmpty()) {
                // Find team by exact name match
            teams.find { team -> 
                team.name.equals(teamName, ignoreCase = true) 
            } ?: teams.firstOrNull() ?: TeamData("McLaren", "623", "1", "#F47600", "MCL38", "12", "21", "5", listOf("Oscar Piastri", "Lando Norris"))
        } else {
            // Fallback to first team if no name found
            teams.firstOrNull() ?: TeamData("McLaren", "623", "1", "#F47600", "MCL38", "12", "21", "5", listOf("Oscar Piastri", "Lando Norris"))
        }
        
        val selectedTeamName = selectedTeam.name
        val position = selectedTeam.position
        val points = selectedTeam.points
        val teamColour = selectedTeam.team_colour
        val wins = selectedTeam.wins
        val podiums = selectedTeam.podiums
        val poles = selectedTeam.poles
        val carName = selectedTeam.car_name
        
        Log.d("TeamWidget", "🎨 Team: $selectedTeamName, Position: $position, Points: $points, Wins: $wins, Podiums: $podiums, Poles: $poles, Color: $teamColour")

        // Format driver names to 3-letter codes
        val formattedDrivers = if (selectedTeam.teammates_names.isNotEmpty()) {
            if (selectedTeam.teammates_names.size >= 2) {
                val driver1Code = selectedTeam.teammates_names[0].split(" ").lastOrNull()?.take(3)?.uppercase() ?: "UNK"
                val driver2Code = selectedTeam.teammates_names[1].split(" ").lastOrNull()?.take(3)?.uppercase() ?: "UNK"
                "$driver1Code | $driver2Code"
            } else {
                selectedTeam.teammates_names.joinToString(" | ")
            }
        } else {
            "UNK | UNK"
        }
        
        Log.d("TeamWidget", "🏎️ Original drivers: ${selectedTeam.teammates_names} -> Formatted: $formattedDrivers")
        
        // Set team data
        views.setTextViewText(R.id.teamName, selectedTeamName)
        views.setTextViewText(R.id.teamCar, carName)
        views.setTextViewText(R.id.drivers, formattedDrivers)
        views.setTextViewText(R.id.position, position)
        views.setTextViewText(R.id.points, points)
        views.setTextViewText(R.id.wins, wins)
        views.setTextViewText(R.id.podiums, podiums)
        views.setTextViewText(R.id.poles, poles)
        
        // Set team color for car name, points, and position
        try {
            // Ensure team color has # prefix for Android Color.parseColor()
            val formattedColor = if (teamColour.startsWith("#")) teamColour else "#$teamColour"
            val color = android.graphics.Color.parseColor(formattedColor)
            views.setTextColor(R.id.teamCar, color)
            views.setTextColor(R.id.points, color)
            views.setTextColor(R.id.position, color)
            Log.d("TeamWidget", "🎨 Applied team color $formattedColor to team $selectedTeamName")
        } catch (e: Exception) {
            // If color parsing fails, use default color
            Log.w("TeamWidget", "⚠️ Failed to parse team color: $teamColour, using white")
            views.setTextColor(R.id.teamCar, android.graphics.Color.WHITE)
            views.setTextColor(R.id.points, android.graphics.Color.WHITE)
            views.setTextColor(R.id.position, android.graphics.Color.WHITE)
        }
        
        if (!isSmallLayout) {
            val teamId = prefs.getString("team_id_$appWidgetId", "ferrari")
            val imageRes = getTeamImageResource(teamId)
            views.setImageViewResource(R.id.teamImage, imageRes)
        }

            appWidgetManager.updateAppWidget(appWidgetId, views)
        } catch (e: Exception) {
            Log.e("TeamWidget", "Failed to update widget $appWidgetId", e)
            // Try to show a basic error state
            try {
                val errorViews = RemoteViews(context.packageName, R.layout.team_widget_small)
                errorViews.setTextViewText(R.id.teamName, "Error")
                errorViews.setTextViewText(R.id.teamCar, "Failed to load")
                appWidgetManager.updateAppWidget(appWidgetId, errorViews)
            } catch (e2: Exception) {
                Log.e("TeamWidget", "Failed to show error state", e2)
            }
        }
    }

    private fun getTeamImageResource(teamId: String?): Int {
        return when (teamId) {
            "ferrari" -> R.drawable.ferrari
            "redbull" -> R.drawable.ferrari
            "mclaren" -> R.drawable.ferrari
            "mercedes" -> R.drawable.ferrari
            "astonmartin" -> R.drawable.ferrari
            "alpine" -> R.drawable.ferrari
            "williams" -> R.drawable.ferrari
            "racingbulls" -> R.drawable.ferrari
            "sauber" -> R.drawable.ferrari
            "haas" -> R.drawable.ferrari
            else -> R.drawable.ferrari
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
            Log.e("TeamWidget", "Failed to handle widget options change", e)
        }
    }
}

