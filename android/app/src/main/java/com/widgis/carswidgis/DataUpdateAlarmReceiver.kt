package com.widgis.carswidgis

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.SharedPreferences
import android.util.Log
import com.google.firebase.database.FirebaseDatabase
import org.json.JSONObject
import java.util.*

class DataUpdateAlarmReceiver : BroadcastReceiver() {
    
    companion object {
        private const val TAG = "DataUpdateAlarmReceiver"
    }
    
    private val database: FirebaseDatabase = FirebaseDatabase.getInstance("https://widgis-default-rtdb.europe-west1.firebasedatabase.app/")
    
    override fun onReceive(context: Context, intent: Intent) {
        Log.d(TAG, "⏰ ===== ALARM TRIGGERED =====")
        Log.d(TAG, "🕐 Time: ${java.util.Date()}")
        Log.d(TAG, "📱 Checking for updates directly...")
        
        // Check for updates directly in the receiver to avoid service restrictions
        checkForUpdates(context)
        
        Log.d(TAG, "⏰ ===== ALARM COMPLETE =====")
    }
    
    private fun checkForUpdates(context: Context) {
        Log.d(TAG, "🔄 ===== CHECKING FOR UPDATES =====")
        Log.d(TAG, "🕐 Time: ${java.util.Date()}")
        
        val prefs = context.getSharedPreferences("widget_data", Context.MODE_PRIVATE)
        
        // Check quotes version
        Log.d(TAG, "📊 Checking quotes version...")
        Log.d(TAG, "📊 Firebase database URL: https://widgis-default-rtdb.europe-west1.firebasedatabase.app/")
        
        Log.d(TAG, "📊 Starting Firebase version check...")
        database.reference.child("quotesVersion").get().addOnCompleteListener { task ->
            Log.d(TAG, "📊 Firebase version check completed")
            if (task.isSuccessful) {
                val snapshot = task.result
                Log.d(TAG, "📊 Snapshot exists: ${snapshot.exists()}")
                Log.d(TAG, "📊 Snapshot value: ${snapshot.value}")
                
                val remoteVersion = snapshot.getValue(String::class.java)
                val localVersion = prefs.getString("quotes_version", "")
                
                Log.d(TAG, "📈 Quotes - Remote: '$remoteVersion', Local: '$localVersion'")
                
                if (remoteVersion != null && remoteVersion != localVersion) {
                    Log.d(TAG, "🚀 QUOTES VERSION CHANGED! Updating from '$localVersion' to '$remoteVersion'")
                    updateQuotes(context, prefs)
                } else {
                    Log.d(TAG, "✅ Quotes version unchanged - no update needed")
                }
            } else {
                Log.e(TAG, "❌ Failed to check quotes version", task.exception)
                Log.e(TAG, "❌ Exception details: ${task.exception?.message}")
                Log.e(TAG, "❌ Task result: ${task.result}")
            }
        }.addOnFailureListener { exception ->
            Log.e(TAG, "❌ Firebase query failed", exception)
        }
        
        Log.d(TAG, "🔄 ===== CHECK COMPLETE =====")
    }
    
    private fun updateQuotes(context: Context, prefs: SharedPreferences) {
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
                            saveQuotesToPrefs(quotesList, prefs)
                            
                            // Save to local file using FirebaseWidgetDataService
                            Log.d(TAG, "📁 Saving quotes to local data.json file...")
                            val dataService = FirebaseWidgetDataService.getInstance(context)
                            dataService.saveQuotesToFile(quotesList)
                            
                            // Update version
                            val version = snapshot.child("quotesVersion").getValue(String::class.java) ?: "v1"
                            prefs.edit().putString("quotes_version", version).apply()
                            Log.d(TAG, "🏷️ Updated quotes version to: $version")
                            
                            // Update widgets
                            Log.d(TAG, "🔄 Updating widgets...")
                            updateWidgets(context)
                            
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
    
    private fun saveQuotesToPrefs(quotes: List<FirebaseWidgetDataService.Quote>, prefs: SharedPreferences) {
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
    
    private fun saveQuotesToFile(quotes: List<FirebaseWidgetDataService.Quote>, context: Context) {
        try {
            val file = java.io.File(context.filesDir, "data.json")
            Log.d(TAG, "📁 Saving to file: ${file.absolutePath}")
            Log.d(TAG, "📁 File parent exists: ${file.parentFile?.exists()}")
            Log.d(TAG, "📁 Parent directory: ${file.parentFile?.absolutePath}")
            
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
            
            val jsonString = dataJson.toString()
            Log.d(TAG, "📁 JSON size: ${jsonString.length} characters")
            Log.d(TAG, "📁 JSON preview: ${jsonString.take(200)}...")
            
            file.writeText(jsonString)
            
            // Verify the file was written
            if (file.exists()) {
                val fileSize = file.length()
                Log.d(TAG, "✅ File saved successfully! Size: $fileSize bytes")
                Log.d(TAG, "✅ File exists: ${file.exists()}")
            } else {
                Log.e(TAG, "❌ File was not created!")
            }
        } catch (e: Exception) {
            Log.e(TAG, "❌ Error saving quotes to file", e)
            Log.e(TAG, "❌ Exception details: ${e.message}")
            e.printStackTrace()
        }
    }
    
    private fun updateWidgets(context: Context) {
        try {
            val appWidgetManager = android.appwidget.AppWidgetManager.getInstance(context)
            
            // Update quote widgets
            val quoteWidgetIds = appWidgetManager.getAppWidgetIds(
                android.content.ComponentName(context, QuoteWidget::class.java)
            )
            
            if (quoteWidgetIds.isNotEmpty()) {
                val intent = Intent(context, QuoteWidget::class.java)
                intent.action = android.appwidget.AppWidgetManager.ACTION_APPWIDGET_UPDATE
                intent.putExtra(android.appwidget.AppWidgetManager.EXTRA_APPWIDGET_IDS, quoteWidgetIds)
                context.sendBroadcast(intent)
                Log.d(TAG, "🔄 Updated ${quoteWidgetIds.size} quote widgets")
            }
            
        } catch (e: Exception) {
            Log.e(TAG, "❌ Error updating widgets", e)
        }
    }
}
