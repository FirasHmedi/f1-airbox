package com.widgis.carswidgis

import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.Context
import android.content.SharedPreferences
import android.widget.RemoteViews
import com.widgis.carswidgis.R

class LegendWidget : AppWidgetProvider() {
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
        
        val layoutRes = if (isSmallLayout) R.layout.legend_widget_small else R.layout.legend_widget
        val views = RemoteViews(context.packageName, layoutRes)

        // Get saved driver data from SharedPreferences
        val prefs = context.getSharedPreferences("LegendWidgetPrefs", Context.MODE_PRIVATE)
        val driverId = prefs.getString("legend_driver_id_$appWidgetId", "senna")
        
        // Default to Senna if no data is saved
        val firstName = prefs.getString("legend_first_name_$appWidgetId", "Ayrton") ?: "Ayrton"
        val lastName = prefs.getString("legend_last_name_$appWidgetId", "SENNA") ?: "SENNA"
        val wdc = prefs.getString("legend_wdc_$appWidgetId", "3") ?: "3"
        val careerPoints = prefs.getString("legend_career_points_$appWidgetId", "3094") ?: "3094"
        val wins = prefs.getString("legend_wins_$appWidgetId", "53") ?: "53"
        val podiums = prefs.getString("legend_podiums_$appWidgetId", "126") ?: "126"
        val poles = prefs.getString("legend_poles_$appWidgetId", "69") ?: "69"
        val imageRes = prefs.getInt("legend_image_$appWidgetId", R.drawable.senna)

        // Set driver data for both layouts
        views.setTextViewText(R.id.legendFirstName, firstName)
        views.setTextViewText(R.id.legendLastName, lastName)
        views.setTextViewText(R.id.nbWdc, wdc)
        views.setTextViewText(R.id.careerPoints, careerPoints)
        views.setTextViewText(R.id.wins, wins)
        views.setTextViewText(R.id.podiums, podiums)
        views.setTextViewText(R.id.poles, poles)
        views.setTextViewText(R.id.proText, "ULTRA")
        
        // Only set image for large layout
        if (!isSmallLayout) {
            views.setImageViewResource(R.id.legendImage, imageRes)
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

