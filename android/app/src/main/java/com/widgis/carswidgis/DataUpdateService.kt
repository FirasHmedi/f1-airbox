package com.widgis.carswidgis

import android.app.Service
import android.content.Context
import android.content.Intent
import android.content.SharedPreferences
import android.os.IBinder
import android.util.Log
import android.appwidget.AppWidgetManager
import com.google.firebase.database.*
import org.json.JSONObject
import java.util.*

class DataUpdateService : Service() {
    
    companion object {
        private const val TAG = "DataUpdateService"
        
        fun startService(context: Context) {
            val intent = Intent(context, DataUpdateService::class.java)
            context.startService(intent)
        }
        
        // Manual trigger methods
        fun checkNow(context: Context) {
            Log.d(TAG, "Manual check triggered")
            startService(context)
        }
        
        fun forceUpdate(context: Context) {
            Log.d(TAG, "Force update triggered")
            startService(context)
        }
    }
    
    private lateinit var database: FirebaseDatabase
    private lateinit var prefs: SharedPreferences
    
    override fun onCreate() {
        super.onCreate()
        
        // Initialize database and preferences
        database = FirebaseDatabase.getInstance("https://widgis-default-rtdb.europe-west1.firebasedatabase.app/")
        prefs = getSharedPreferences("widget_data", Context.MODE_PRIVATE)
        
        Log.d(TAG, "🔄 DataUpdateService created")
    }
    
    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        Log.d(TAG, "🔄 DataUpdateService started")
        
        // Perform the update check
        checkForUpdates()
        
        // Stop the service after completion
        stopSelf()
        
        return START_NOT_STICKY
    }
    
    override fun onBind(intent: Intent?): IBinder? = null
    
    private fun checkForUpdates() {
        Log.d(TAG, "🔄 ===== CHECKING FOR UPDATES =====")
        Log.d(TAG, "🕐 Time: ${java.util.Date()}")
        Log.d(TAG, "📱 Service running: ${isServiceRunning()}")
        
        // Check quotes version
        Log.d(TAG, "📊 Checking quotes version...")
        database.reference.child("quotes").child("quotesVersion").get().addOnCompleteListener { task ->
            if (task.isSuccessful) {
                val snapshot = task.result
                val remoteVersion = snapshot.getValue(String::class.java)
                val localVersion = prefs.getString("quotes_version", "")
                
                Log.d(TAG, "📈 Quotes - Remote: '$remoteVersion', Local: '$localVersion'")
                
                if (remoteVersion != null && remoteVersion != localVersion) {
                    Log.d(TAG, "🚀 QUOTES VERSION CHANGED! Updating from '$localVersion' to '$remoteVersion'")
                    updateQuotes()
                } else {
                    Log.d(TAG, "✅ Quotes version unchanged - no update needed")
                }
            } else {
                Log.e(TAG, "❌ Failed to check quotes version", task.exception)
            }
        }
        
        Log.d(TAG, "🔄 ===== CHECK COMPLETE =====")
    }
    
    private fun isServiceRunning(): Boolean {
        return try {
            val activityManager = getSystemService(Context.ACTIVITY_SERVICE) as android.app.ActivityManager
            val runningServices = activityManager.getRunningServices(Integer.MAX_VALUE)
            runningServices.any { it.service.className == this::class.java.name }
        } catch (e: Exception) {
            false
        }
    }
    
    private fun updateQuotes() {
        Log.d(TAG, "📥 DOWNLOADING QUOTES FROM FIREBASE...")
        database.reference.child("quotes").get().addOnCompleteListener { task ->
            if (task.isSuccessful) {
                val snapshot = task.result
                if (snapshot.exists()) {
                    try {
                        val quotesData = snapshot.value as? List<Map<String, Any>>
                        if (quotesData != null) {
                            val quotesList = mutableListOf<FirebaseWidgetDataService.Quote>()
                            
                            Log.d(TAG, "📊 Processing ${quotesData.size} quotes from Firebase...")
                            
                            for (quoteData in quotesData) {
                                if (quoteData.containsKey("quote")) { // Skip version field
                                    val quote = FirebaseWidgetDataService.Quote(
                                        text = quoteData["quote"] as? String ?: "",
                                        author = quoteData["driver"] as? String ?: "",
                                        driver = quoteData["driver"] as? String
                                    )
                                    quotesList.add(quote)
                                    Log.d(TAG, "📝 Added quote: '${quote.text.take(50)}...' by ${quote.driver}")
                                }
                            }
                            
                            // Save to SharedPreferences
                            Log.d(TAG, "💾 Saving quotes to SharedPreferences...")
                            saveQuotesToPrefs(quotesList)
                            
                            // Save to local file
                            Log.d(TAG, "📁 Saving quotes to local data.json file...")
                            saveQuotesToFile(quotesList)
                            
                            // Update version
                            val version = snapshot.child("quotesVersion").getValue(String::class.java) ?: "v1"
                            prefs.edit().putString("quotes_version", version).apply()
                            Log.d(TAG, "🏷️ Updated quotes version to: $version")
                            
                            // Update widgets
                            Log.d(TAG, "🔄 Updating widgets...")
                            updateWidgets()
                            
                            Log.d(TAG, "✅ SUCCESS: Updated ${quotesList.size} quotes from Firebase!")
                        }
                    } catch (e: Exception) {
                        Log.e(TAG, "❌ Error updating quotes", e)
                    }
                }
            } else {
                Log.e(TAG, "❌ Failed to fetch quotes", task.exception)
            }
        }
    }
    
    private fun saveQuotesToPrefs(quotes: List<FirebaseWidgetDataService.Quote>) {
        val quotesJson = org.json.JSONArray()
        quotes.forEach { quote ->
            val quoteObj = org.json.JSONObject().apply {
                put("text", quote.text)
                put("author", quote.author)
                put("driver", quote.driver ?: "")
            }
            quotesJson.put(quoteObj)
        }
        
        prefs.edit()
            .putString("quotes_data", quotesJson.toString())
            .putLong("last_update", System.currentTimeMillis())
            .apply()
    }
    
    private fun saveQuotesToFile(quotes: List<FirebaseWidgetDataService.Quote>) {
        try {
            val file = java.io.File(filesDir, "data.json")
            val quotesJson = org.json.JSONArray()
            quotes.forEach { quote ->
                val quoteObj = org.json.JSONObject().apply {
                    put("quote", quote.text)
                    put("driver", quote.driver)
                    put("author", quote.author)
                }
                quotesJson.put(quoteObj)
            }
            
            val dataJson = org.json.JSONObject().apply {
                put("quotes", quotesJson)
            }
            
            file.writeText(dataJson.toString())
            Log.d(TAG, "📁 Saved quotes to local data.json file")
        } catch (e: Exception) {
            Log.e(TAG, "❌ Error saving quotes to file", e)
        }
    }
    
    private fun updateWidgets() {
        try {
            val appWidgetManager = AppWidgetManager.getInstance(this)
            
            // Update quote widgets
            val quoteWidgetIds = appWidgetManager.getAppWidgetIds(
                android.content.ComponentName(this, QuoteWidget::class.java)
            )
            
            if (quoteWidgetIds.isNotEmpty()) {
                val intent = Intent(this, QuoteWidget::class.java)
                intent.action = AppWidgetManager.ACTION_APPWIDGET_UPDATE
                intent.putExtra(AppWidgetManager.EXTRA_APPWIDGET_IDS, quoteWidgetIds)
                sendBroadcast(intent)
                Log.d(TAG, "🔄 Updated ${quoteWidgetIds.size} quote widgets")
            }
            
            // Update other widgets if needed
            // Add more widget types here as needed
            
        } catch (e: Exception) {
            Log.e(TAG, "❌ Error updating widgets", e)
        }
    }
}