package com.widgis.carswidgis

import android.appwidget.AppWidgetManager
import android.content.ComponentName
import android.content.Intent
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import com.facebook.react.bridge.Promise

class WidgetLauncherModule(reactContext: ReactApplicationContext) : ReactContextBaseJavaModule(reactContext) {
    
    override fun getName(): String {
        return "WidgetLauncher"
    }
    
    @ReactMethod
    fun openDriverWidgetPicker(promise: Promise) {
        try {
            val context = reactApplicationContext
            val currentActivity = reactApplicationContext.currentActivity
            
            if (currentActivity == null) {
                promise.reject("NO_ACTIVITY", "No activity available")
                return
            }
            
            // Directly launch the configuration activity
            // It will handle the widget creation after selection
            val configIntent = Intent(context, DriverWidgetConfigureActivity::class.java)
            configIntent.flags = Intent.FLAG_ACTIVITY_NEW_TASK
            configIntent.putExtra("LAUNCHED_FROM_APP", true) // Flag to indicate app launch
            
            currentActivity.startActivity(configIntent)
            promise.resolve("Driver selection opened")
            
        } catch (e: Exception) {
            android.util.Log.e("WidgetLauncher", "Error: ${e.message}", e)
            promise.reject("ERROR", e.message, e)
        }
    }
    
    @ReactMethod
    fun openTeamWidgetPicker(promise: Promise) {
        try {
            val context = reactApplicationContext
            val currentActivity = reactApplicationContext.currentActivity
            
            if (currentActivity == null) {
                promise.reject("NO_ACTIVITY", "No activity available")
                return
            }
            
            val configIntent = Intent(context, TeamWidgetConfigureActivity::class.java)
            configIntent.flags = Intent.FLAG_ACTIVITY_NEW_TASK
            configIntent.putExtra("LAUNCHED_FROM_APP", true)
            
            currentActivity.startActivity(configIntent)
            promise.resolve("Team selection opened")
            
        } catch (e: Exception) {
            android.util.Log.e("WidgetLauncher", "Error: ${e.message}", e)
            promise.reject("ERROR", e.message, e)
        }
    }
    
    @ReactMethod
    fun openLegendDriverWidgetPicker(promise: Promise) {
        try {
            val context = reactApplicationContext
            val currentActivity = reactApplicationContext.currentActivity
            
            if (currentActivity == null) {
                promise.reject("NO_ACTIVITY", "No activity available")
                return
            }
            
            val configIntent = Intent(context, LegendWidgetConfigureActivity::class.java)
            configIntent.flags = Intent.FLAG_ACTIVITY_NEW_TASK
            configIntent.putExtra("LAUNCHED_FROM_APP", true)
            
            currentActivity.startActivity(configIntent)
            promise.resolve("Legend driver selection opened")
            
        } catch (e: Exception) {
            android.util.Log.e("WidgetLauncher", "Error: ${e.message}", e)
            promise.reject("ERROR", e.message, e)
        }
    }
    
    @ReactMethod
    fun openLegendTeamWidgetPicker(promise: Promise) {
        try {
            val context = reactApplicationContext
            val currentActivity = reactApplicationContext.currentActivity
            
            if (currentActivity == null) {
                promise.reject("NO_ACTIVITY", "No activity available")
                return
            }
            
            val configIntent = Intent(context, LegendTeamWidgetConfigureActivity::class.java)
            configIntent.flags = Intent.FLAG_ACTIVITY_NEW_TASK
            configIntent.putExtra("LAUNCHED_FROM_APP", true)
            
            currentActivity.startActivity(configIntent)
            promise.resolve("Legend team selection opened")
            
        } catch (e: Exception) {
            android.util.Log.e("WidgetLauncher", "Error: ${e.message}", e)
            promise.reject("ERROR", e.message, e)
        }
    }
    
    @ReactMethod
    fun openRaceScheduleWidgetPicker(promise: Promise) {
        try {
            val context = reactApplicationContext
            val appWidgetManager = AppWidgetManager.getInstance(context)
            
            if (android.os.Build.VERSION.SDK_INT >= android.os.Build.VERSION_CODES.O) {
                if (appWidgetManager.isRequestPinAppWidgetSupported) {
                    val myProvider = ComponentName(context, RaceScheduleWidget::class.java)
                    appWidgetManager.requestPinAppWidget(myProvider, null, null)
                    promise.resolve("Race schedule widget picker opened")
                } else {
                    promise.reject("NOT_SUPPORTED", "Widget pinning not supported")
                }
            } else {
                promise.reject("NOT_SUPPORTED", "Requires Android 8.0+")
            }
        } catch (e: Exception) {
            android.util.Log.e("WidgetLauncher", "Error: ${e.message}", e)
            promise.reject("ERROR", e.message, e)
        }
    }
    
    @ReactMethod
    fun openCountdownWidgetPicker(promise: Promise) {
        try {
            val context = reactApplicationContext
            val appWidgetManager = AppWidgetManager.getInstance(context)
            
            if (android.os.Build.VERSION.SDK_INT >= android.os.Build.VERSION_CODES.O) {
                if (appWidgetManager.isRequestPinAppWidgetSupported) {
                    val myProvider = ComponentName(context, CountdownWidget::class.java)
                    appWidgetManager.requestPinAppWidget(myProvider, null, null)
                    promise.resolve("Countdown widget picker opened")
                } else {
                    promise.reject("NOT_SUPPORTED", "Widget pinning not supported")
                }
            } else {
                promise.reject("NOT_SUPPORTED", "Requires Android 8.0+")
            }
        } catch (e: Exception) {
            android.util.Log.e("WidgetLauncher", "Error: ${e.message}", e)
            promise.reject("ERROR", e.message, e)
        }
    }
    
    @ReactMethod
    fun openQuoteWidgetPicker(promise: Promise) {
        try {
            val context = reactApplicationContext
            val appWidgetManager = AppWidgetManager.getInstance(context)
            
            if (android.os.Build.VERSION.SDK_INT >= android.os.Build.VERSION_CODES.O) {
                if (appWidgetManager.isRequestPinAppWidgetSupported) {
                    val myProvider = ComponentName(context, QuoteWidget::class.java)
                    appWidgetManager.requestPinAppWidget(myProvider, null, null)
                    promise.resolve("Quote widget picker opened")
                } else {
                    promise.reject("NOT_SUPPORTED", "Widget pinning not supported")
                }
            } else {
                promise.reject("NOT_SUPPORTED", "Requires Android 8.0+")
            }
        } catch (e: Exception) {
            android.util.Log.e("WidgetLauncher", "Error: ${e.message}", e)
            promise.reject("ERROR", e.message, e)
        }
    }
    
    @ReactMethod
    fun openImageWidgetPicker(promise: Promise) {
        try {
            val context = reactApplicationContext
            val appWidgetManager = AppWidgetManager.getInstance(context)
            
            if (android.os.Build.VERSION.SDK_INT >= android.os.Build.VERSION_CODES.O) {
                if (appWidgetManager.isRequestPinAppWidgetSupported) {
                    val myProvider = ComponentName(context, ImageWidget::class.java)
                    appWidgetManager.requestPinAppWidget(myProvider, null, null)
                    promise.resolve("Image widget picker opened")
                } else {
                    promise.reject("NOT_SUPPORTED", "Widget pinning not supported")
                }
            } else {
                promise.reject("NOT_SUPPORTED", "Requires Android 8.0+")
            }
        } catch (e: Exception) {
            android.util.Log.e("WidgetLauncher", "Error: ${e.message}", e)
            promise.reject("ERROR", e.message, e)
        }
    }
    
    @ReactMethod
    fun openNewsWidgetPicker(promise: Promise) {
        try {
            val context = reactApplicationContext
            val appWidgetManager = AppWidgetManager.getInstance(context)
            
            if (android.os.Build.VERSION.SDK_INT >= android.os.Build.VERSION_CODES.O) {
                if (appWidgetManager.isRequestPinAppWidgetSupported) {
                    val myProvider = ComponentName(context, NewsWidget::class.java)
                    appWidgetManager.requestPinAppWidget(myProvider, null, null)
                    promise.resolve("News widget picker opened")
                } else {
                    promise.reject("NOT_SUPPORTED", "Widget pinning not supported")
                }
            } else {
                promise.reject("NOT_SUPPORTED", "Requires Android 8.0+")
            }
        } catch (e: Exception) {
            android.util.Log.e("WidgetLauncher", "Error: ${e.message}", e)
            promise.reject("ERROR", e.message, e)
        }
    }
}

