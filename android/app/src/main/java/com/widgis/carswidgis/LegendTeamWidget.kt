package com.widgis.carswidgis

import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.content.SharedPreferences
import android.widget.RemoteViews
import com.widgis.carswidgis.R

class LegendTeamWidget : AppWidgetProvider() {
    override fun onUpdate(
        context: Context,
        appWidgetManager: AppWidgetManager,
        appWidgetIds: IntArray
    ) {
        for (appWidgetId in appWidgetIds) {
            updateWidget(context, appWidgetManager, appWidgetId)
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
        // Check if we should force update (clear flag if present)
        val shouldForce = shouldForceUpdate(context)
        if (shouldForce) {
            clearForceUpdateFlag(context)
        }
        
        // Check if subscription timestamp has changed
        val timestampChanged = checkSubscriptionTimestamp(context, appWidgetId)
        
        // Check subscription status first
        val isProUser = checkSubscriptionStatus(context)
        
        // Log the subscription status for debugging
        android.util.Log.d("LegendTeamWidget", "Widget $appWidgetId - isProUser: $isProUser, shouldForce: $shouldForce, timestampChanged: $timestampChanged")
        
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
        val layoutRes = if (isSmallLayout) R.layout.legend_team_widget_small else R.layout.legend_team_widget
        val views = RemoteViews(context.packageName, layoutRes)

        // Get saved legend team data from SharedPreferences
        val prefs = context.getSharedPreferences("LegendTeamWidgetPrefs", Context.MODE_PRIVATE)
        
        val teamId = prefs.getString("legend_team_id_$appWidgetId", "ferrari")
        val teamName = prefs.getString("legend_team_name_$appWidgetId", "FERRARI") ?: "FERRARI"
        val wdc = prefs.getString("legend_team_wdc_$appWidgetId", "15") ?: "15"
        val wcc = prefs.getString("legend_team_wcc_$appWidgetId", "16") ?: "16"
        val wins = prefs.getString("legend_team_wins_$appWidgetId", "250") ?: "250"
        val podiums = prefs.getString("legend_team_podiums_$appWidgetId", "621") ?: "621"
        val poles = prefs.getString("legend_team_poles_$appWidgetId", "590") ?: "590"
        val legendTeamColor = prefs.getString("legend_team_color_$appWidgetId", "#ED1131") ?: "#ED1131"
        
        // Get dynamic image based on team ID
        val imageRes = ImageResourceUtils.getLegendTeamImageResource(teamId)

        views.setTextViewText(R.id.legendTeamName, teamName)
        views.setTextViewText(R.id.nbWdc, wdc)
        views.setTextViewText(R.id.nbWcc, wcc)
        views.setTextViewText(R.id.wins, wins)
        views.setTextViewText(R.id.podiums, podiums)
        views.setTextViewText(R.id.poles, poles)
        
        // Apply legend team color to WDC and WCC
        try {
            val color = android.graphics.Color.parseColor(legendTeamColor)
            views.setTextColor(R.id.nbWdc, color)
            views.setTextColor(R.id.nbWcc, color)
        } catch (e: IllegalArgumentException) {
            android.util.Log.w("LegendTeamWidget", "Invalid color format: $legendTeamColor")
        }
        
        // Set wins, podiums and poles numbers to white
        views.setTextColor(R.id.wins, android.graphics.Color.WHITE)
        views.setTextColor(R.id.podiums, android.graphics.Color.WHITE)
        views.setTextColor(R.id.poles, android.graphics.Color.WHITE)
        
        if (!isSmallLayout) {
            views.setImageViewResource(R.id.legendTeamImage, imageRes)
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
    }

    private fun checkSubscriptionStatus(context: Context): Boolean {
        // Check subscription status from SharedPreferences
        // This should be set by the React Native app when subscription status changes
        val prefs = context.getSharedPreferences("IAPPrefs", Context.MODE_PRIVATE)
        return prefs.getBoolean("isProUser", false)
    }

    private fun shouldForceUpdate(context: Context): Boolean {
        // Check if there's a force update flag set
        val prefs = context.getSharedPreferences("IAPPrefs", Context.MODE_PRIVATE)
        val forceUpdateFlag = prefs.getString("widget_force_update", null)
        val immediateUpdateFlag = prefs.getString("immediate_widget_update", null)
        return forceUpdateFlag != null || immediateUpdateFlag != null
    }

    private fun clearForceUpdateFlag(context: Context) {
        // Clear the force update flag after processing
        val prefs = context.getSharedPreferences("IAPPrefs", Context.MODE_PRIVATE)
        prefs.edit().remove("widget_force_update").apply()
        prefs.edit().remove("immediate_widget_update").apply()
    }

    private fun checkSubscriptionTimestamp(context: Context, appWidgetId: Int): Boolean {
        // Check if subscription status has been updated since last widget update
        val prefs = context.getSharedPreferences("IAPPrefs", Context.MODE_PRIVATE)
        val lastUpdated = prefs.getString("subscription_last_updated", "0")
        val lastWidgetUpdate = prefs.getString("widget_last_update_$appWidgetId", "0")
        val subscriptionChanged = prefs.getString("widget_subscription_changed", null)
        
        val shouldUpdate = lastUpdated != lastWidgetUpdate || subscriptionChanged != null
        if (shouldUpdate) {
            // Update the widget's last update timestamp
            prefs.edit().putString("widget_last_update_$appWidgetId", lastUpdated).apply()
            // Clear the subscription changed flag
            prefs.edit().remove("widget_subscription_changed").apply()
        }
        
        return shouldUpdate
    }

    private fun showPremiumPrompt(
        context: Context,
        appWidgetManager: AppWidgetManager,
        appWidgetId: Int
    ) {
        val views = RemoteViews(context.packageName, R.layout.legend_team_widget_premium)
        
        // Set premium prompt text
        views.setTextViewText(R.id.premiumTitle, "LEGENDARY TEAMS")
        views.setTextViewText(R.id.premiumSubtitle, "Premium Feature")
        views.setTextViewText(R.id.premiumDescription, "Discover iconic F1 teams and their championship history")
        views.setTextViewText(R.id.upgradeButtonText, "UPGRADE TO PRO")
        
        // Set up click intent to open the app to Pro screen
        val intent = android.content.Intent(context, com.widgis.carswidgis.MainActivity::class.java)
        intent.putExtra("navigateTo", "Pro")
        intent.flags = android.content.Intent.FLAG_ACTIVITY_NEW_TASK or android.content.Intent.FLAG_ACTIVITY_CLEAR_TOP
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
        // Handle widget resize by updating the widget
        onUpdate(context, appWidgetManager, intArrayOf(appWidgetId))
    }
    
}

