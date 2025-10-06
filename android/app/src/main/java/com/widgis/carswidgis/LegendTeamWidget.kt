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
            val teamId = prefs.getString("legend_team_id_$appWidgetId", "") ?: ""
            val teamName = prefs.getString("legend_team_name_$appWidgetId", "") ?: ""
            val teamWdc = prefs.getString("legend_team_wdc_$appWidgetId", "") ?: ""
            val teamWcc = prefs.getString("legend_team_wcc_$appWidgetId", "") ?: ""
            val teamWins = prefs.getString("legend_team_wins_$appWidgetId", "") ?: ""
            val teamPodiums = prefs.getString("legend_team_podiums_$appWidgetId", "") ?: ""
            val teamPoles = prefs.getString("legend_team_poles_$appWidgetId", "") ?: ""
            val teamColor = prefs.getString("legend_team_color_$appWidgetId", "") ?: ""
            val teamImageRes = prefs.getInt("legend_team_image_$appWidgetId", R.drawable.legend_ferrari)
            
            // Find team by ID or use first available
            val selectedTeam = if (teamId.isNotEmpty()) {
                legendTeams.find { team -> 
                    team.id.equals(teamId, ignoreCase = true) 
                } ?: legendTeams.firstOrNull()
            } else {
                legendTeams.firstOrNull()
            }
            
            if (teamId.isNotEmpty()) {
                // Use saved data from SharedPreferences
                views.setTextViewText(R.id.legendTeamName, teamName)
                views.setTextViewText(R.id.nbWdc, teamWdc)
                views.setTextViewText(R.id.nbWcc, teamWcc)
                views.setTextViewText(R.id.wins, teamWins)
                views.setTextViewText(R.id.podiums, teamPodiums)
                views.setTextViewText(R.id.poles, teamPoles)
                
                // Set the team image
                if (!isSmallLayout) {
                    views.setImageViewResource(R.id.legendTeamImage, teamImageRes)
                }
                
                // Apply team color
                try {
                    val formattedColor = if (teamColor.startsWith("#")) teamColor else "#$teamColor"
                    val color = android.graphics.Color.parseColor(formattedColor)
                    views.setTextColor(R.id.nbWcc, color)
                    views.setTextColor(R.id.nbWdc, color)
                    android.util.Log.d("LegendTeamWidget", "Applied saved team color $formattedColor to $teamName")
                } catch (e: Exception) {
                    android.util.Log.w("LegendTeamWidget", "⚠️ Failed to parse saved team color: $teamColor, using default")
                    views.setTextColor(R.id.nbWcc, android.graphics.Color.parseColor("#FF0000"))
                    views.setTextColor(R.id.nbWdc, android.graphics.Color.parseColor("#FF0000"))
                }
                
                android.util.Log.d("LegendTeamWidget", "Using saved team: $teamName, WDC: $teamWdc, WCC: $teamWcc")
            } else if (selectedTeam != null) {
                // Fallback to data from service
                views.setTextViewText(R.id.legendTeamName, selectedTeam.legendTeamName)
                views.setTextViewText(R.id.nbWdc, selectedTeam.nbWdc)
                views.setTextViewText(R.id.nbWcc, selectedTeam.nbWcc)
                views.setTextViewText(R.id.wins, selectedTeam.wins)
                views.setTextViewText(R.id.podiums, selectedTeam.podiums)
                views.setTextViewText(R.id.poles, selectedTeam.poles)
                
                // Set the team image
                if (!isSmallLayout) {
                    val imageRes = ImageResourceUtils.getLegendTeamImageResource(selectedTeam.id)
                    views.setImageViewResource(R.id.legendTeamImage, imageRes)
                }
                
                // Apply team color
                try {
                    val formattedColor = if (selectedTeam.legendTeamColor.startsWith("#")) selectedTeam.legendTeamColor else "#${selectedTeam.legendTeamColor}"
                    val color = android.graphics.Color.parseColor(formattedColor)
                    views.setTextColor(R.id.nbWcc, color)
                    views.setTextColor(R.id.nbWdc, color)
                    android.util.Log.d("LegendTeamWidget", "Applied service team color $formattedColor to ${selectedTeam.legendTeamName}")
                } catch (e: Exception) {
                    android.util.Log.w("LegendTeamWidget", "⚠️ Failed to parse service team color: ${selectedTeam.legendTeamColor}, using default")
                    views.setTextColor(R.id.nbWcc, android.graphics.Color.parseColor("#FF0000"))
                    views.setTextColor(R.id.nbWdc, android.graphics.Color.parseColor("#FF0000"))
                }
                
                android.util.Log.d("LegendTeamWidget", "Using service team: ${selectedTeam.legendTeamName}, WDC: ${selectedTeam.nbWdc}, WCC: ${selectedTeam.nbWcc}")
            } else {
                // Show default data if no team found
                views.setTextViewText(R.id.legendTeamName, "FERRARI")
                views.setTextViewText(R.id.nbWdc, "15")
                views.setTextViewText(R.id.nbWcc, "16")
                views.setTextViewText(R.id.wins, "243")
                views.setTextViewText(R.id.podiums, "800+")
                views.setTextViewText(R.id.poles, "243")
                
                // Set default image
                if (!isSmallLayout) {
                    views.setImageViewResource(R.id.legendTeamImage, R.drawable.legend_ferrari)
                }
                
                // Set default color
                views.setTextColor(R.id.nbWcc, android.graphics.Color.parseColor("#FF0000"))
                views.setTextColor(R.id.nbWdc, android.graphics.Color.parseColor("#FF0000"))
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