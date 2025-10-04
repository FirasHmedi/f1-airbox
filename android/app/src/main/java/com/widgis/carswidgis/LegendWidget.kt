package com.widgis.carswidgis

import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.ComponentName
import android.content.Context
import android.content.Intent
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
        android.util.Log.d("LegendWidget", "Widget $appWidgetId - isProUser: $isProUser, shouldForce: $shouldForce, timestampChanged: $timestampChanged")
        
        // Always update if subscription status has changed or if we're forcing an update
        val shouldUpdate = shouldForce || timestampChanged
        
        // Log update decision for debugging
        android.util.Log.d("LegendWidget", "Update decision - shouldUpdate: $shouldUpdate, isProUser: $isProUser, shouldForce: $shouldForce, timestampChanged: $timestampChanged")
        
        if (!isProUser) {
            // Show premium prompt layout
            showPremiumPrompt(context, appWidgetManager, appWidgetId)
            return
        }

        // Get widget size to determine which layout to use
        val options = appWidgetManager.getAppWidgetOptions(appWidgetId)
        val minWidth = options.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH)
        val minHeight = options.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_HEIGHT)
        
        // Use large layout as default, switch to small layout when resized smaller
        // Small layout for widgets smaller than 250dp x 120dp
        val isSmallLayout = minWidth < 250 || minHeight < 120
        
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
        val legendColor = prefs.getString("legend_color_$appWidgetId", "#FFFF00") ?: "#FFFF00"
        
        // Get dynamic image based on driver ID
        val imageRes = ImageResourceUtils.getLegendDriverImageResource(driverId)

        // Set driver data for both layouts
        views.setTextViewText(R.id.legendFirstName, firstName)
        views.setTextViewText(R.id.legendLastName, lastName)
        views.setTextViewText(R.id.nbWdc, wdc)
        views.setTextViewText(R.id.careerPoints, careerPoints)
        views.setTextViewText(R.id.wins, wins)
        views.setTextViewText(R.id.podiums, podiums)
        views.setTextViewText(R.id.poles, poles)
        
        // Apply legend color only to career points
        try {
            val color = android.graphics.Color.parseColor(legendColor)
            views.setTextColor(R.id.careerPoints, color)
        } catch (e: IllegalArgumentException) {
            android.util.Log.w("LegendWidget", "Invalid color format: $legendColor")
        }
        
        // Set wins, podiums, and poles numbers to white
        views.setTextColor(R.id.wins, android.graphics.Color.WHITE)
        views.setTextColor(R.id.podiums, android.graphics.Color.WHITE)
        views.setTextColor(R.id.poles, android.graphics.Color.WHITE)
        
        // Only set image for large layout
        if (!isSmallLayout) {
            views.setImageViewResource(R.id.legendImage, imageRes)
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
        val isProUser = prefs.getBoolean("isProUser", false)
        
        // Log subscription status for debugging
        android.util.Log.d("LegendWidget", "Subscription status check: isProUser = $isProUser")
        
        return isProUser
    }

    private fun shouldForceUpdate(context: Context): Boolean {
        // Check if there's a force update flag set
        val prefs = context.getSharedPreferences("IAPPrefs", Context.MODE_PRIVATE)
        val forceUpdateFlag = prefs.getString("widget_force_update", null)
        val immediateUpdateFlag = prefs.getString("immediate_widget_update", null)
        val forceRefreshFlag = prefs.getString("widget_force_refresh", null)
        val subscriptionChangedFlag = prefs.getString("widget_subscription_changed", null)
        
        val shouldForce = forceUpdateFlag != null || immediateUpdateFlag != null || 
                         forceRefreshFlag != null || subscriptionChangedFlag != null
        
        // Log the flags for debugging
        android.util.Log.d("LegendWidget", "Force update flags - forceUpdate: $forceUpdateFlag, immediate: $immediateUpdateFlag, forceRefresh: $forceRefreshFlag, subscriptionChanged: $subscriptionChangedFlag")
        
        return shouldForce
    }

    private fun clearForceUpdateFlag(context: Context) {
        // Clear all force update flags after processing
        val prefs = context.getSharedPreferences("IAPPrefs", Context.MODE_PRIVATE)
        prefs.edit().remove("widget_force_update").apply()
        prefs.edit().remove("immediate_widget_update").apply()
        prefs.edit().remove("widget_force_refresh").apply()
        prefs.edit().remove("widget_subscription_changed").apply()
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
        val views = RemoteViews(context.packageName, R.layout.legend_widget_premium)
        
        // Set premium prompt text
        views.setTextViewText(R.id.premiumTitle, "F1 LEGENDS")
        views.setTextViewText(R.id.premiumSubtitle, "Premium Feature")
        views.setTextViewText(R.id.premiumDescription, "Unlock legendary drivers and teams with detailed statistics")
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
        android.util.Log.d("LegendWidget", "Widget options changed - forcing update")
        onUpdate(context, appWidgetManager, intArrayOf(appWidgetId))
    }
    
    override fun onEnabled(context: Context) {
        super.onEnabled(context)
        android.util.Log.d("LegendWidget", "Widget enabled - checking for updates")
        // Force update all widgets when enabled
        val appWidgetManager = AppWidgetManager.getInstance(context)
        val widgetIds = appWidgetManager.getAppWidgetIds(ComponentName(context, LegendWidget::class.java))
        if (widgetIds.isNotEmpty()) {
            onUpdate(context, appWidgetManager, widgetIds)
        }
    }
    
    override fun onDisabled(context: Context) {
        super.onDisabled(context)
        android.util.Log.d("LegendWidget", "Widget disabled")
    }
    
}

