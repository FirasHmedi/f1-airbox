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
            val legendWidgetIds = appWidgetManager.getAppWidgetIds(
                ComponentName(context, LegendWidget::class.java)
            )
            val legendTeamWidgetIds = appWidgetManager.getAppWidgetIds(
                ComponentName(context, LegendTeamWidget::class.java)
            )
            
            // Force update Legend widgets with multiple approaches
            if (legendWidgetIds.isNotEmpty()) {
                // Method 1: Direct broadcast intent
                val intent1 = Intent(context, LegendWidget::class.java)
                intent1.action = AppWidgetManager.ACTION_APPWIDGET_UPDATE
                intent1.putExtra(AppWidgetManager.EXTRA_APPWIDGET_IDS, legendWidgetIds)
                context.sendBroadcast(intent1)
                
                // Method 2: Request update from AppWidgetManager
                appWidgetManager.notifyAppWidgetViewDataChanged(legendWidgetIds, android.R.id.list)
                
                // Method 3: Force update each widget individually
                for (widgetId in legendWidgetIds) {
                    val intent = Intent(context, LegendWidget::class.java)
                    intent.action = AppWidgetManager.ACTION_APPWIDGET_UPDATE
                    intent.putExtra(AppWidgetManager.EXTRA_APPWIDGET_IDS, intArrayOf(widgetId))
                    context.sendBroadcast(intent)
                }
            }
            
            // Force update Legend Team widgets with multiple approaches
            if (legendTeamWidgetIds.isNotEmpty()) {
                // Method 1: Direct broadcast intent
                val intent1 = Intent(context, LegendTeamWidget::class.java)
                intent1.action = AppWidgetManager.ACTION_APPWIDGET_UPDATE
                intent1.putExtra(AppWidgetManager.EXTRA_APPWIDGET_IDS, legendTeamWidgetIds)
                context.sendBroadcast(intent1)
                
                // Method 2: Request update from AppWidgetManager
                appWidgetManager.notifyAppWidgetViewDataChanged(legendTeamWidgetIds, android.R.id.list)
                
                // Method 3: Force update each widget individually
                for (widgetId in legendTeamWidgetIds) {
                    val intent = Intent(context, LegendTeamWidget::class.java)
                    intent.action = AppWidgetManager.ACTION_APPWIDGET_UPDATE
                    intent.putExtra(AppWidgetManager.EXTRA_APPWIDGET_IDS, intArrayOf(widgetId))
                    context.sendBroadcast(intent)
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
}
