package com.widgis.carswidgis

import android.appwidget.AppWidgetManager
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.util.Log

class WidgetPinReceiver : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent) {
        Log.d("WidgetPinReceiver", "Widget pinned! Action: ${intent.action}")
        
        val appWidgetId = intent.getIntExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, AppWidgetManager.INVALID_APPWIDGET_ID)
        
        if (appWidgetId != AppWidgetManager.INVALID_APPWIDGET_ID) {
            Log.d("WidgetPinReceiver", "Widget ID: $appWidgetId")
            val appWidgetManager = AppWidgetManager.getInstance(context)
            
            // Check for driver temp selection
            val driverTempPrefs = context.getSharedPreferences("TempDriverSelection", Context.MODE_PRIVATE)
            if (driverTempPrefs.contains("temp_driver_name")) {
                Log.d("WidgetPinReceiver", "Applying temp driver selection to widget $appWidgetId")
                
                val prefs = context.getSharedPreferences("DriverWidgetPrefs", Context.MODE_PRIVATE)
                val editor = prefs.edit()
                editor.putString("driver_id_$appWidgetId", driverTempPrefs.getString("temp_driver_id", ""))
                editor.putString("driver_name_$appWidgetId", driverTempPrefs.getString("temp_driver_name", ""))
                editor.putString("driver_number_$appWidgetId", driverTempPrefs.getString("temp_driver_number", ""))
                editor.putString("driver_team_$appWidgetId", driverTempPrefs.getString("temp_driver_team", ""))
                editor.putString("driver_position_$appWidgetId", driverTempPrefs.getString("temp_driver_position", ""))
                editor.putString("driver_points_$appWidgetId", driverTempPrefs.getString("temp_driver_points", ""))
                editor.putString("driver_wins_$appWidgetId", driverTempPrefs.getString("temp_driver_wins", ""))
                editor.putString("driver_podiums_$appWidgetId", driverTempPrefs.getString("temp_driver_podiums", ""))
                editor.putString("driver_poles_$appWidgetId", driverTempPrefs.getString("temp_driver_poles", ""))
                editor.putInt("driver_image_$appWidgetId", driverTempPrefs.getInt("temp_driver_image", R.drawable.charles))
                editor.apply()
                driverTempPrefs.edit().clear().apply()
                
                DriverWidget().onUpdate(context, appWidgetManager, intArrayOf(appWidgetId))
            }
            
            // Check for team temp selection
            val teamTempPrefs = context.getSharedPreferences("TempTeamSelection", Context.MODE_PRIVATE)
            if (teamTempPrefs.contains("temp_team_name")) {
                Log.d("WidgetPinReceiver", "Applying temp team selection to widget $appWidgetId")
                
                val prefs = context.getSharedPreferences("TeamWidgetPrefs", Context.MODE_PRIVATE)
                val editor = prefs.edit()
                editor.putString("team_id_$appWidgetId", teamTempPrefs.getString("temp_team_id", ""))
                editor.putString("team_name_$appWidgetId", teamTempPrefs.getString("temp_team_name", ""))
                editor.putString("team_car_$appWidgetId", teamTempPrefs.getString("temp_team_car", ""))
                editor.putString("team_drivers_$appWidgetId", teamTempPrefs.getString("temp_team_drivers", ""))
                editor.putString("team_position_$appWidgetId", teamTempPrefs.getString("temp_team_position", ""))
                editor.putString("team_points_$appWidgetId", teamTempPrefs.getString("temp_team_points", ""))
                editor.putString("team_wins_$appWidgetId", teamTempPrefs.getString("temp_team_wins", ""))
                editor.putString("team_podiums_$appWidgetId", teamTempPrefs.getString("temp_team_podiums", ""))
                editor.putString("team_poles_$appWidgetId", teamTempPrefs.getString("temp_team_poles", ""))
                editor.putString("team_colour_$appWidgetId", teamTempPrefs.getString("temp_team_colour", ""))
                editor.putInt("team_image_$appWidgetId", teamTempPrefs.getInt("temp_team_image", R.drawable.ferrari))
                editor.apply()
                teamTempPrefs.edit().clear().apply()
                
                TeamWidget().onUpdate(context, appWidgetManager, intArrayOf(appWidgetId))
            }
            
            // Check for legend driver temp selection
            val legendDriverTempPrefs = context.getSharedPreferences("TempLegendDriverSelection", Context.MODE_PRIVATE)
            if (legendDriverTempPrefs.contains("temp_legend_first_name")) {
                Log.d("WidgetPinReceiver", "Applying temp legend driver selection to widget $appWidgetId")
                
                val prefs = context.getSharedPreferences("LegendWidgetPrefs", Context.MODE_PRIVATE)
                val editor = prefs.edit()
                editor.putString("legend_driver_id_$appWidgetId", legendDriverTempPrefs.getString("temp_legend_id", ""))
                editor.putString("legend_first_name_$appWidgetId", legendDriverTempPrefs.getString("temp_legend_first_name", ""))
                editor.putString("legend_last_name_$appWidgetId", legendDriverTempPrefs.getString("temp_legend_last_name", ""))
                editor.putString("legend_wdc_$appWidgetId", legendDriverTempPrefs.getString("temp_legend_wdc", ""))
                editor.putString("legend_career_points_$appWidgetId", legendDriverTempPrefs.getString("temp_legend_career_points", ""))
                editor.putString("legend_wins_$appWidgetId", legendDriverTempPrefs.getString("temp_legend_wins", ""))
                editor.putString("legend_podiums_$appWidgetId", legendDriverTempPrefs.getString("temp_legend_podiums", ""))
                editor.putString("legend_poles_$appWidgetId", legendDriverTempPrefs.getString("temp_legend_poles", ""))
                editor.putString("legend_color_$appWidgetId", legendDriverTempPrefs.getString("temp_legend_color", ""))
                editor.putInt("legend_image_$appWidgetId", legendDriverTempPrefs.getInt("temp_legend_image", R.drawable.legend_senna))
                editor.apply()
                legendDriverTempPrefs.edit().clear().apply()
                
                LegendWidget().onUpdate(context, appWidgetManager, intArrayOf(appWidgetId))
            }
            
            // Check for legend team temp selection
            val legendTeamTempPrefs = context.getSharedPreferences("TempLegendTeamSelection", Context.MODE_PRIVATE)
            if (legendTeamTempPrefs.contains("temp_legend_team_name")) {
                Log.d("WidgetPinReceiver", "Applying temp legend team selection to widget $appWidgetId")
                
                val prefs = context.getSharedPreferences("LegendTeamWidgetPrefs", Context.MODE_PRIVATE)
                val editor = prefs.edit()
                editor.putString("legend_team_id_$appWidgetId", legendTeamTempPrefs.getString("temp_legend_team_id", ""))
                editor.putString("legend_team_name_$appWidgetId", legendTeamTempPrefs.getString("temp_legend_team_name", ""))
                editor.putString("legend_team_wdc_$appWidgetId", legendTeamTempPrefs.getString("temp_legend_team_wdc", ""))
                editor.putString("legend_team_wcc_$appWidgetId", legendTeamTempPrefs.getString("temp_legend_team_wcc", ""))
                editor.putString("legend_team_wins_$appWidgetId", legendTeamTempPrefs.getString("temp_legend_team_wins", ""))
                editor.putString("legend_team_podiums_$appWidgetId", legendTeamTempPrefs.getString("temp_legend_team_podiums", ""))
                editor.putString("legend_team_poles_$appWidgetId", legendTeamTempPrefs.getString("temp_legend_team_poles", ""))
                editor.putString("legend_team_color_$appWidgetId", legendTeamTempPrefs.getString("temp_legend_team_color", ""))
                editor.putInt("legend_team_image_$appWidgetId", legendTeamTempPrefs.getInt("temp_legend_team_image", R.drawable.legend_ferrari))
                editor.apply()
                legendTeamTempPrefs.edit().clear().apply()
                
                LegendTeamWidget().onUpdate(context, appWidgetManager, intArrayOf(appWidgetId))
            }
        }
    }
}


