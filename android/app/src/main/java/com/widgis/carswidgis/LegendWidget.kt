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
            val legendName = prefs.getString("legend_last_name_$appWidgetId", "") ?: ""
            
            // Find legend by name or use first available
            val selectedLegend = if (legendName.isNotEmpty()) {
                legends.find { legend -> 
                    legend.legendLastName.equals(legendName, ignoreCase = true) 
                } ?: legends.firstOrNull()
            } else {
                legends.firstOrNull()
            }
            
            if (selectedLegend != null) {
                // Set legend data
                views.setTextViewText(R.id.legendFirstName, selectedLegend.legendFirstName)
                views.setTextViewText(R.id.legendLastName, selectedLegend.legendLastName)
                views.setTextViewText(R.id.nbWdc, selectedLegend.nbWdc)
                views.setTextViewText(R.id.careerPoints, selectedLegend.careerPoints)
                views.setTextViewText(R.id.wins, selectedLegend.wins)
                views.setTextViewText(R.id.podiums, selectedLegend.podiums)
                views.setTextViewText(R.id.poles, selectedLegend.poles)
                
                // Set legend image
                val imageResId = prefs.getInt("legend_image_$appWidgetId", ImageResourceUtils.getLegendDriverImageResource(selectedLegend.id))
                views.setImageViewResource(R.id.legendImage, imageResId)
                
                // Set legend color on nbWdc and careerPoints TextViews
                val legendColor = prefs.getString("legend_color_$appWidgetId", selectedLegend.legendColor) ?: selectedLegend.legendColor
                try {
                    // Parse hex color directly (e.g., "#FFFF00")
                    val colorInt = android.graphics.Color.parseColor(legendColor)
                    views.setTextColor(R.id.nbWdc, colorInt)
                    views.setTextColor(R.id.careerPoints, colorInt)
                } catch (e: Exception) {
                    android.util.Log.e("LegendWidget", "Failed to parse color: $legendColor", e)
                    // Default to yellow if parsing fails
                    views.setTextColor(R.id.nbWdc, android.graphics.Color.parseColor("#FFFF00"))
                    views.setTextColor(R.id.careerPoints, android.graphics.Color.parseColor("#FFFF00"))
                }
                
                android.util.Log.d("LegendWidget", "Legend: ${selectedLegend.legendFirstName} ${selectedLegend.legendLastName}, Image: $imageResId, Color: $legendColor")
            } else {
                // Show default data if no legend found
                views.setTextViewText(R.id.legendFirstName, "Ayrton")
                views.setTextViewText(R.id.legendLastName, "SENNA")
                views.setTextViewText(R.id.nbWdc, "3")
                views.setTextViewText(R.id.careerPoints, "610")
                views.setTextViewText(R.id.wins, "41")
                views.setTextViewText(R.id.podiums, "80")
                views.setTextViewText(R.id.poles, "65")
                // Set default Senna image and yellow color (#FFFF00 from JSON)
                views.setImageViewResource(R.id.legendImage, R.drawable.legend_senna)
                views.setTextColor(R.id.nbWdc, android.graphics.Color.parseColor("#FFFF00"))
                views.setTextColor(R.id.careerPoints, android.graphics.Color.parseColor("#FFFF00"))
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