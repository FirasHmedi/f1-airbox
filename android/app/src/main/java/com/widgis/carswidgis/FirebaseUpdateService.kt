package com.widgis.carswidgis

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.util.Log

class FirebaseUpdateService : BroadcastReceiver() {
    
    companion object {
        private const val TAG = "FirebaseUpdateService"
    }
    
    override fun onReceive(context: Context, intent: Intent) {
        Log.d(TAG, "🔍 Firebase update check triggered")
        
        // Check Firebase version and update if changed
        val dataService = FirebaseWidgetDataService.getInstance(context)
        dataService.checkVersionAndUpdate()
        
        Log.d(TAG, "✅ Firebase update check completed")
    }
}


