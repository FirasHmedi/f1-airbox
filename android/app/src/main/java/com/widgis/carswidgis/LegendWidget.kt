package com.widgis.carswidgis

import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.widget.RemoteViews
import com.widgis.carswidgis.R

class LegendWidget : AppWidgetProvider() {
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
                    android.util.Log.e("LegendWidget", "Failed to update widget $appWidgetId", e)
                }
            }
        } catch (e: Exception) {
            android.util.Log.e("LegendWidget", "Critical error in onUpdate", e)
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
                ComponentName(context, LegendWidget::class.java)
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
            android.util.Log.d("LegendWidget", "Updating widget $appWidgetId")

            // Get widget size to determine which layout to use
            val options = appWidgetManager.getAppWidgetOptions(appWidgetId)
            val minWidth = options.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH)
            val minHeight = options.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_HEIGHT)
            
            // Use small layout for widgets smaller than 250dp x 120dp
            val isSmallLayout = minWidth < 250 || minHeight < 120
            val layoutRes = if (isSmallLayout) R.layout.legend_widget_small else R.layout.legend_widget
            val views = RemoteViews(context.packageName, layoutRes)

            // Get legend data
            val dataLoader = UnifiedDataService.getInstance(context)
            val legends = dataLoader.getLegendDriversData()
            
            // Get saved legend selection from SharedPreferences
            val prefs = context.getSharedPreferences("LegendWidgetPrefs", Context.MODE_PRIVATE)
            val legendId = prefs.getString("legend_driver_id_$appWidgetId", "") ?: ""
            val legendFirstName = prefs.getString("legend_first_name_$appWidgetId", "") ?: ""
            val legendLastName = prefs.getString("legend_last_name_$appWidgetId", "") ?: ""
            val legendWdc = prefs.getString("legend_wdc_$appWidgetId", "") ?: ""
            val legendCareerPoints = prefs.getString("legend_career_points_$appWidgetId", "") ?: ""
            val legendWins = prefs.getString("legend_wins_$appWidgetId", "") ?: ""
            val legendPodiums = prefs.getString("legend_podiums_$appWidgetId", "") ?: ""
            val legendPoles = prefs.getString("legend_poles_$appWidgetId", "") ?: ""
            val legendColor = prefs.getString("legend_color_$appWidgetId", "") ?: ""
            val legendImageRes = prefs.getInt("legend_image_$appWidgetId", R.drawable.legend_senna)
            
            // Find legend by ID or use first available
            val selectedLegend = if (legendId.isNotEmpty()) {
                legends.find { legend -> 
                    legend.id.equals(legendId, ignoreCase = true) 
                } ?: legends.firstOrNull()
            } else {
                legends.firstOrNull()
            }
            
            if (legendId.isNotEmpty()) {
                // Use saved data from SharedPreferences
                views.setTextViewText(R.id.legendFirstName, legendFirstName)
                views.setTextViewText(R.id.legendLastName, legendLastName)
                views.setTextViewText(R.id.nbWdc, legendWdc)
                views.setTextViewText(R.id.careerPoints, legendCareerPoints)
                views.setTextViewText(R.id.wins, legendWins)
                views.setTextViewText(R.id.podiums, legendPodiums)
                views.setTextViewText(R.id.poles, legendPoles)
                
                // Set the legend image
                if (!isSmallLayout) {
                    views.setImageViewResource(R.id.legendImage, legendImageRes)
                }
                
                // Apply legend color
                try {
                    val formattedColor = if (legendColor.startsWith("#")) legendColor else "#$legendColor"
                    val color = android.graphics.Color.parseColor(formattedColor)
                    views.setTextColor(R.id.careerPoints, color)
                    views.setTextColor(R.id.nbWdc, color)
                    android.util.Log.d("LegendWidget", "Applied legend color $formattedColor to $legendFirstName $legendLastName")
                } catch (e: Exception) {
                    android.util.Log.w("LegendWidget", "⚠️ Failed to parse legend color: $legendColor, using default")
                    views.setTextColor(R.id.careerPoints, android.graphics.Color.parseColor("#FF0000"))
                    views.setTextColor(R.id.nbWdc, android.graphics.Color.parseColor("#FF0000"))
                }
                
                android.util.Log.d("LegendWidget", "Using saved legend: $legendFirstName $legendLastName, Wins: $legendWins")
            } else if (selectedLegend != null) {
                // Fallback to data from service
                views.setTextViewText(R.id.legendFirstName, selectedLegend.legendFirstName)
                views.setTextViewText(R.id.legendLastName, selectedLegend.legendLastName)
                views.setTextViewText(R.id.nbWdc, selectedLegend.nbWdc)
                views.setTextViewText(R.id.careerPoints, selectedLegend.careerPoints)
                views.setTextViewText(R.id.wins, selectedLegend.wins)
                views.setTextViewText(R.id.podiums, selectedLegend.podiums)
                views.setTextViewText(R.id.poles, selectedLegend.poles)
                
                // Set the legend image
                if (!isSmallLayout) {
                    val imageRes = ImageResourceUtils.getLegendDriverImageResource(selectedLegend.id)
                    views.setImageViewResource(R.id.legendImage, imageRes)
                }
                
                // Apply legend color
                try {
                    val formattedColor = if (selectedLegend.legendColor.startsWith("#")) selectedLegend.legendColor else "#${selectedLegend.legendColor}"
                    val color = android.graphics.Color.parseColor(formattedColor)
                    views.setTextColor(R.id.careerPoints, color)
                    views.setTextColor(R.id.nbWdc, color)
                    android.util.Log.d("LegendWidget", "Applied service legend color $formattedColor to ${selectedLegend.legendFirstName} ${selectedLegend.legendLastName}")
                } catch (e: Exception) {
                    android.util.Log.w("LegendWidget", "⚠️ Failed to parse service legend color: ${selectedLegend.legendColor}, using default")
                    views.setTextColor(R.id.careerPoints, android.graphics.Color.parseColor("#FF0000"))
                    views.setTextColor(R.id.nbWdc, android.graphics.Color.parseColor("#FF0000"))
                }
                
                android.util.Log.d("LegendWidget", "Using service legend: ${selectedLegend.legendFirstName} ${selectedLegend.legendLastName}, Wins: ${selectedLegend.wins}")
            } else {
                // Show default data if no legend found
                views.setTextViewText(R.id.legendFirstName, "Ayrton")
                views.setTextViewText(R.id.legendLastName, "SENNA")
                views.setTextViewText(R.id.nbWdc, "3")
                views.setTextViewText(R.id.careerPoints, "610")
                views.setTextViewText(R.id.wins, "41")
                views.setTextViewText(R.id.podiums, "80")
                views.setTextViewText(R.id.poles, "65")
                
                // Set default image
                if (!isSmallLayout) {
                    views.setImageViewResource(R.id.legendImage, R.drawable.legend_senna)
                }
                
                // Set default color
                views.setTextColor(R.id.careerPoints, android.graphics.Color.parseColor("#FF0000"))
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
            android.util.Log.e("LegendWidget", "Failed to update widget $appWidgetId", e)
            // Try to show a basic error state
            try {
                val errorViews = RemoteViews(context.packageName, R.layout.legend_widget_small)
                errorViews.setTextViewText(R.id.legendFirstName, "Error")
                errorViews.setTextViewText(R.id.legendLastName, "Failed to load")
                appWidgetManager.updateAppWidget(appWidgetId, errorViews)
            } catch (e2: Exception) {
                android.util.Log.e("LegendWidget", "Failed to show error state", e2)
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
            android.util.Log.e("LegendWidget", "Failed to handle widget options change", e)
        }
    }
}