package com.widgis.carswidgis

import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.ComponentName
import android.content.Context
import android.content.Intent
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

    override fun onReceive(context: Context, intent: Intent) {
        super.onReceive(context, intent)
        
        // Handle manual update broadcasts
        if (intent.action == AppWidgetManager.ACTION_APPWIDGET_UPDATE) {
            val appWidgetManager = AppWidgetManager.getInstance(context)
            val appWidgetIds = intent.getIntArrayExtra(AppWidgetManager.EXTRA_APPWIDGET_IDS)
            if (appWidgetIds != null) {
                for (appWidgetId in appWidgetIds) {
                    updateWidget(context, appWidgetManager, appWidgetId)
                }
            }
        }
        
        // Handle custom force update broadcasts
        if (intent.action == "com.widgis.carswidgis.FORCE_UPDATE_WIDGETS" || 
            intent.action == "com.widgis.carswidgis.SUBSCRIPTION_CHANGED") {
            val appWidgetManager = AppWidgetManager.getInstance(context)
            val allWidgetIds = appWidgetManager.getAppWidgetIds(
                ComponentName(context, TeamWidget::class.java)
            )
            for (appWidgetId in allWidgetIds) {
                updateWidget(context, appWidgetManager, appWidgetId)
            }
        }
    }

    private fun updateWidget(
        context: Context,
        appWidgetManager: AppWidgetManager,
        appWidgetId: Int
    ) {
        try {
            // Check subscription status first
            val isProUser = checkSubscriptionStatus(context)
            
            if (!isProUser) {
                // Show premium prompt layout
                showPremiumPrompt(context, appWidgetManager, appWidgetId)
                return
            }

            val options = appWidgetManager.getAppWidgetOptions(appWidgetId)
            val minWidth = options.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH)
            val minHeight = options.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_HEIGHT)
            
            // Use large layout as default, switch to small layout when resized smaller
            // Small layout for widgets smaller than 250dp x 120dp
            val isSmallLayout = minWidth < 250 || minHeight < 120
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
            val imageRes = ImageResourceUtils.getTeamImageResource(selectedTeamName)
            views.setImageViewResource(R.id.teamImage, imageRes)
        }

        // Set click handler to open the app
        val intent = Intent(context, MainActivity::class.java)
        intent.flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP
        val pendingIntent = android.app.PendingIntent.getActivity(
            context, 
            appWidgetId, 
            intent, 
            android.app.PendingIntent.FLAG_UPDATE_CURRENT or android.app.PendingIntent.FLAG_IMMUTABLE
        )
        views.setOnClickPendingIntent(R.id.widget_root, pendingIntent)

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

    private fun checkSubscriptionStatus(context: Context): Boolean {
        // Check subscription status from SharedPreferences
        // This should be set by the React Native app when subscription status changes
        val prefs = context.getSharedPreferences("IAPPrefs", Context.MODE_PRIVATE)
        val isProUser = prefs.getBoolean("isProUser", false)
        
        // Log subscription status for debugging
        android.util.Log.d("TeamWidget", "Subscription status check: isProUser = $isProUser")
        
        return isProUser
    }

    private fun showPremiumPrompt(
        context: Context,
        appWidgetManager: AppWidgetManager,
        appWidgetId: Int
    ) {
        val views = RemoteViews(context.packageName, R.layout.team_widget_premium)
        
        // Set premium prompt text
        views.setTextViewText(R.id.premiumTitle, "TEAM STATISTICS")
        views.setTextViewText(R.id.premiumSubtitle, "Premium Feature")
        views.setTextViewText(R.id.premiumDescription, "Access comprehensive team data, championship standings, and performance metrics")
        views.setTextViewText(R.id.upgradeButtonText, "UPGRADE TO PRO")
        
        // Set up click intent to open the app to Pro screen
        val intent = android.content.Intent(context, com.widgis.carswidgis.MainActivity::class.java)
        intent.putExtra("navigateTo", "Pro")
        val pendingIntent = android.app.PendingIntent.getActivity(
            context,
            appWidgetId,
            intent,
            android.app.PendingIntent.FLAG_UPDATE_CURRENT or android.app.PendingIntent.FLAG_IMMUTABLE
        )
        views.setOnClickPendingIntent(R.id.upgradeButton, pendingIntent)
        
        appWidgetManager.updateAppWidget(appWidgetId, views)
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

