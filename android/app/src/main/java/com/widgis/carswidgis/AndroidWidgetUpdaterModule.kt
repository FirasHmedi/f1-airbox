package com.widgis.carswidgis

import android.appwidget.AppWidgetManager
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import com.facebook.react.bridge.Promise

class AndroidWidgetUpdaterModule(reactContext: ReactApplicationContext) : ReactContextBaseJavaModule(reactContext) {
    
    override fun getName(): String {
        return "AndroidWidgetUpdater"
    }
    
    @ReactMethod
    fun forceUpdateAllWidgets(promise: Promise) {
        try {
            val context = reactApplicationContext
            val appWidgetManager = AppWidgetManager.getInstance(context)
            
            // Get all widget IDs for each widget type
            val driverWidgetIds = appWidgetManager.getAppWidgetIds(
                ComponentName(context, DriverWidget::class.java)
            )
            val teamWidgetIds = appWidgetManager.getAppWidgetIds(
                ComponentName(context, TeamWidget::class.java)
            )
            val raceScheduleWidgetIds = appWidgetManager.getAppWidgetIds(
                ComponentName(context, RaceScheduleWidget::class.java)
            )
            val countdownWidgetIds = appWidgetManager.getAppWidgetIds(
                ComponentName(context, CountdownWidget::class.java)
            )
            val quoteWidgetIds = appWidgetManager.getAppWidgetIds(
                ComponentName(context, QuoteWidget::class.java)
            )
            val legendWidgetIds = appWidgetManager.getAppWidgetIds(
                ComponentName(context, LegendWidget::class.java)
            )
            val legendTeamWidgetIds = appWidgetManager.getAppWidgetIds(
                ComponentName(context, LegendTeamWidget::class.java)
            )
            val imageWidgetIds = appWidgetManager.getAppWidgetIds(
                ComponentName(context, ImageWidget::class.java)
            )
            
            // Force update all widget types
            val allWidgetTypes = listOf(
                Pair(DriverWidget::class.java, driverWidgetIds),
                Pair(TeamWidget::class.java, teamWidgetIds),
                Pair(RaceScheduleWidget::class.java, raceScheduleWidgetIds),
                Pair(CountdownWidget::class.java, countdownWidgetIds),
                Pair(QuoteWidget::class.java, quoteWidgetIds),
                Pair(LegendWidget::class.java, legendWidgetIds),
                Pair(LegendTeamWidget::class.java, legendTeamWidgetIds),
                Pair(ImageWidget::class.java, imageWidgetIds)
            )
            
            for ((widgetClass, widgetIds) in allWidgetTypes) {
                if (widgetIds.isNotEmpty()) {
                    // Method 1: Direct broadcast intent
                    val intent1 = Intent(context, widgetClass)
                    intent1.action = AppWidgetManager.ACTION_APPWIDGET_UPDATE
                    intent1.putExtra(AppWidgetManager.EXTRA_APPWIDGET_IDS, widgetIds)
                    context.sendBroadcast(intent1)
                    
                    // Method 2: Request update from AppWidgetManager
                    appWidgetManager.notifyAppWidgetViewDataChanged(widgetIds, android.R.id.list)
                    
                    // Method 3: Force update each widget individually
                    for (widgetId in widgetIds) {
                        val intent = Intent(context, widgetClass)
                        intent.action = AppWidgetManager.ACTION_APPWIDGET_UPDATE
                        intent.putExtra(AppWidgetManager.EXTRA_APPWIDGET_IDS, intArrayOf(widgetId))
                        context.sendBroadcast(intent)
                    }
                }
            }
            
            promise.resolve(null)
        } catch (e: Exception) {
            promise.reject("WIDGET_UPDATE_ERROR", e.message, e)
        }
    }
    
    @ReactMethod
    fun sendWidgetUpdateBroadcast(promise: Promise) {
        try {
            val context = reactApplicationContext
            val intent = Intent("com.widgis.carswidgis.FORCE_UPDATE_WIDGETS")
            context.sendBroadcast(intent)
            promise.resolve(null)
        } catch (e: Exception) {
            promise.reject("BROADCAST_ERROR", e.message, e)
        }
    }
    
    @ReactMethod
    fun forceUpdateWidgetsOnSubscriptionChange(promise: Promise) {
        try {
            val context = reactApplicationContext
            val appWidgetManager = AppWidgetManager.getInstance(context)
            
            // Get all widget IDs for each widget type
            val allWidgetTypes = listOf(
                DriverWidget::class.java,
                TeamWidget::class.java,
                RaceScheduleWidget::class.java,
                CountdownWidget::class.java,
                QuoteWidget::class.java,
                LegendWidget::class.java,
                LegendTeamWidget::class.java,
                ImageWidget::class.java
            )
            
            for (widgetClass in allWidgetTypes) {
                val widgetIds = appWidgetManager.getAppWidgetIds(ComponentName(context, widgetClass))
                if (widgetIds.isNotEmpty()) {
                    // Send subscription change broadcast
                    val intent = Intent(context, widgetClass)
                    intent.action = "com.widgis.carswidgis.SUBSCRIPTION_CHANGED"
                    intent.putExtra(AppWidgetManager.EXTRA_APPWIDGET_IDS, widgetIds)
                    context.sendBroadcast(intent)
                    
                    // Also send regular update
                    val updateIntent = Intent(context, widgetClass)
                    updateIntent.action = AppWidgetManager.ACTION_APPWIDGET_UPDATE
                    updateIntent.putExtra(AppWidgetManager.EXTRA_APPWIDGET_IDS, widgetIds)
                    context.sendBroadcast(updateIntent)
                    
                    // Force update each widget individually for better reliability
                    for (widgetId in widgetIds) {
                        val individualIntent = Intent(context, widgetClass)
                        individualIntent.action = "com.widgis.carswidgis.SUBSCRIPTION_CHANGED"
                        individualIntent.putExtra(AppWidgetManager.EXTRA_APPWIDGET_IDS, intArrayOf(widgetId))
                        context.sendBroadcast(individualIntent)
                        
                        // Also force a direct widget update
                        appWidgetManager.notifyAppWidgetViewDataChanged(widgetId, android.R.id.list)
                    }
                }
            }
            
            promise.resolve(null)
        } catch (e: Exception) {
            promise.reject("SUBSCRIPTION_UPDATE_ERROR", e.message, e)
        }
    }
}