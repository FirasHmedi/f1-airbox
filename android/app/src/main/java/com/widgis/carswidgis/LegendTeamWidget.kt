package com.widgis.carswidgis

import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.widget.RemoteViews
import com.widgis.carswidgis.R

class LegendTeamWidget : AppWidgetProvider() {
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
                    android.util.Log.e("LegendTeamWidget", "Failed to update widget $appWidgetId", e)
                }
            }
        } catch (e: Exception) {
            android.util.Log.e("LegendTeamWidget", "Critical error in onUpdate", e)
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
            intent.action == "com.widgis.carswidgis.SUBSCRIPTION_CHANGED" ||
            intent.action == "com.widgis.carswidgis.PRO_ACTIVATED") {
            val appWidgetManager = AppWidgetManager.getInstance(context)
            val allWidgetIds = appWidgetManager.getAppWidgetIds(
                ComponentName(context, LegendTeamWidget::class.java)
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
            android.util.Log.d("LegendTeamWidget", "Updating widget $appWidgetId")

            val options = appWidgetManager.getAppWidgetOptions(appWidgetId)
            val minWidth = options.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH)
            val minHeight = options.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_HEIGHT)
            
            // Use small layout for widgets smaller than 250dp x 120dp
            val isSmallLayout = minWidth < 250 || minHeight < 120
            val layoutRes = if (isSmallLayout) R.layout.legend_team_widget_small else R.layout.legend_team_widget
            val views = RemoteViews(context.packageName, layoutRes)

            // Get legend team data
            val dataLoader = UnifiedDataService.getInstance(context)
            val legendTeams = dataLoader.getLegendTeamsData()
            
            // Get saved team selection from SharedPreferences
            val prefs = context.getSharedPreferences("LegendTeamWidgetPrefs", Context.MODE_PRIVATE)
            val teamName = prefs.getString("legend_team_name_$appWidgetId", "") ?: ""
            
            // Find team by name or use first available
            val selectedTeam = if (teamName.isNotEmpty()) {
                legendTeams.find { team -> 
                    team.legendTeamName.equals(teamName, ignoreCase = true) 
                } ?: legendTeams.firstOrNull()
            } else {
                legendTeams.firstOrNull()
            }
            
            if (selectedTeam != null) {
                // Set team data
                views.setTextViewText(R.id.legendTeamName, selectedTeam.legendTeamName)
                views.setTextViewText(R.id.nbWdc, selectedTeam.nbWdc)
                views.setTextViewText(R.id.nbWcc, selectedTeam.nbWcc)
                views.setTextViewText(R.id.wins, selectedTeam.wins)
                views.setTextViewText(R.id.podiums, selectedTeam.podiums)
                views.setTextViewText(R.id.poles, selectedTeam.poles)
                
                // Set legend team image
                val imageResId = prefs.getInt("legend_team_image_$appWidgetId", ImageResourceUtils.getLegendTeamImageResource(selectedTeam.id))
                views.setImageViewResource(R.id.legendTeamImage, imageResId)
                
                // Set legend team color on nbWdc and nbWcc TextViews
                val legendTeamColor = prefs.getString("legend_team_color_$appWidgetId", selectedTeam.legendTeamColor) ?: selectedTeam.legendTeamColor
                try {
                    // Parse hex color directly (e.g., "#ED1131")
                    val colorInt = android.graphics.Color.parseColor(legendTeamColor)
                    views.setTextColor(R.id.nbWdc, colorInt)
                    views.setTextColor(R.id.nbWcc, colorInt)
                } catch (e: Exception) {
                    android.util.Log.e("LegendTeamWidget", "Failed to parse color: $legendTeamColor", e)
                    // Default to Ferrari red if parsing fails
                    views.setTextColor(R.id.nbWdc, android.graphics.Color.parseColor("#ED1131"))
                    views.setTextColor(R.id.nbWcc, android.graphics.Color.parseColor("#ED1131"))
                }
                
                android.util.Log.d("LegendTeamWidget", "Team: ${selectedTeam.legendTeamName}, Image: $imageResId, Color: $legendTeamColor")
            } else {
                // Show default data if no team found
                views.setTextViewText(R.id.legendTeamName, "FERRARI")
                views.setTextViewText(R.id.nbWdc, "15")
                views.setTextViewText(R.id.nbWcc, "16")
                views.setTextViewText(R.id.wins, "243")
                views.setTextViewText(R.id.podiums, "800+")
                views.setTextViewText(R.id.poles, "243")
                // Set default Ferrari image and Ferrari red color (#ED1131 from JSON)
                views.setImageViewResource(R.id.legendTeamImage, R.drawable.legend_ferrari)
                views.setTextColor(R.id.nbWdc, android.graphics.Color.parseColor("#ED1131"))
                views.setTextColor(R.id.nbWcc, android.graphics.Color.parseColor("#ED1131"))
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
            android.util.Log.e("LegendTeamWidget", "Failed to update widget $appWidgetId", e)
            // Try to show a basic error state
            try {
                val errorViews = RemoteViews(context.packageName, R.layout.legend_team_widget_small)
                errorViews.setTextViewText(R.id.legendTeamName, "Error")
                errorViews.setTextViewText(R.id.wins, "Failed to load")
                appWidgetManager.updateAppWidget(appWidgetId, errorViews)
            } catch (e2: Exception) {
                android.util.Log.e("LegendTeamWidget", "Failed to show error state", e2)
            }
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
            android.util.Log.e("LegendTeamWidget", "Failed to handle widget options change", e)
        }
    }
}