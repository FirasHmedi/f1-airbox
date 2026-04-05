package com.widgis.carswidgis

import android.content.Context
import android.content.SharedPreferences
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import com.facebook.react.bridge.Promise

class AndroidSharedPreferencesModule(reactContext: ReactApplicationContext) : ReactContextBaseJavaModule(reactContext) {
    
    private val prefs: SharedPreferences = reactContext.getSharedPreferences("IAPPrefs", Context.MODE_PRIVATE)
    
    override fun getName(): String {
        return "AndroidSharedPreferences"
    }
    
    @ReactMethod
    fun setBoolean(key: String, value: Boolean, promise: Promise) {
        try {
            // Use commit() instead of apply() for synchronous operation
            val success = prefs.edit().putBoolean(key, value).commit()
            if (success) {
                promise.resolve(null)
            } else {
                promise.reject("SET_BOOLEAN_ERROR", "Failed to commit boolean value")
            }
        } catch (e: Exception) {
            promise.reject("SET_BOOLEAN_ERROR", e.message, e)
        }
    }
    
    @ReactMethod
    fun getBoolean(key: String, defaultValue: Boolean, promise: Promise) {
        try {
            val value = prefs.getBoolean(key, defaultValue)
            promise.resolve(value)
        } catch (e: Exception) {
            promise.reject("GET_BOOLEAN_ERROR", e.message, e)
        }
    }
    
    @ReactMethod
    fun setString(key: String, value: String, promise: Promise) {
        try {
            // Use commit() instead of apply() for synchronous operation
            val success = prefs.edit().putString(key, value).commit()
            if (success) {
                promise.resolve(null)
            } else {
                promise.reject("SET_STRING_ERROR", "Failed to commit string value")
            }
        } catch (e: Exception) {
            promise.reject("SET_STRING_ERROR", e.message, e)
        }
    }
    
    @ReactMethod
    fun getString(key: String, defaultValue: String, promise: Promise) {
        try {
            val value = prefs.getString(key, defaultValue) ?: defaultValue
            promise.resolve(value)
        } catch (e: Exception) {
            promise.reject("GET_STRING_ERROR", e.message, e)
        }
    }
}
