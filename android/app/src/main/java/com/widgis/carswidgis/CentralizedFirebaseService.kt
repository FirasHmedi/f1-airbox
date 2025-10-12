package com.widgis.carswidgis

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.util.Log
import com.google.firebase.database.FirebaseDatabase
import org.json.JSONArray
import org.json.JSONObject
import java.io.File
import java.text.SimpleDateFormat
import java.util.Locale
import java.util.TimeZone


/**
 * Centralized Firebase data service that handles all Firebase data fetching
 * - On app startup: fetch data immediately
 * - Every 2 minutes: check for updates and fetch if needed
 */
class CentralizedFirebaseService : BroadcastReceiver() {

    companion object {
        private const val TAG = "CentralizedFirebase"
        private const val ACTION_STARTUP_FETCH = "com.widgis.carswidgis.STARTUP_FETCH"
        private const val ACTION_WEEKLY_UPDATE = "com.widgis.carswidgis.WEEKLY_UPDATE"
        private const val FIREBASE_URL = "https://widgis-default-rtdb.europe-west1.firebasedatabase.app/"
        
        private var isFetching = false
        
        /**
         * Check version and fetch Firebase data on app startup
         */
        fun fetchOnStartup(context: Context) {
            Log.d(TAG, "🚀 STARTUP: Checking Firebase version on app startup...")
            val service = CentralizedFirebaseService()
            service.checkVersionAndFetchIfNeeded(context, "startup")
        }
        
        /**
         * Force fetch all data from Firebase (for debugging)
         */
        fun forceFetchAllData(context: Context) {
            Log.d(TAG, "🔄 FORCE: Manually fetching all Firebase data...")
            val service = CentralizedFirebaseService()
            service.forceFetchAllDataInternal(context, "manual")
        }
        
        /**
         * Test Firebase connection (for debugging)
         */
        fun testFirebaseConnection(context: Context) {
            Log.d(TAG, "🧪 TEST: Testing Firebase connection...")
            val database = FirebaseDatabase.getInstance(FIREBASE_URL)
            
            database.reference.get().addOnCompleteListener { task ->
                if (task.isSuccessful) {
                    Log.d(TAG, "✅ TEST: Firebase connection successful!")
                    val snapshot = task.result
                    Log.d(TAG, "📊 TEST: Root data exists: ${snapshot.exists()}")
                } else {
                    Log.e(TAG, "❌ TEST: Firebase connection failed", task.exception)
                }
            }
        }
        
        /**
         * Check for updates and fetch if needed (every 2 minutes)
         */
        fun checkAndUpdate(context: Context) {
            Log.d(TAG, "🔄 PERIODIC: Checking Firebase for updates...")
            val service = CentralizedFirebaseService()
            service.checkVersionAndFetchIfNeeded(context, "periodic")
        }
    }

    override fun onReceive(context: Context, intent: Intent) {
        when (intent.action) {
            ACTION_STARTUP_FETCH -> {
                Log.d(TAG, "📱 Received startup fetch request")
                fetchOnStartup(context)
            }
            ACTION_WEEKLY_UPDATE -> {
                Log.d(TAG, "⏰ Received weekly update request (Monday 08:00)")
                checkAndUpdate(context)
            }
        }
    }
    
    /**
     * Force fetch all data (bypasses version checking)
     */
    private fun forceFetchAllDataInternal(context: Context, source: String) {
        Log.d(TAG, "🔄 [$source] Force fetching all Firebase data (bypassing version check)...")
        fetchQuotesData(context, source)
        fetchWidgetsData(context, source)
    }
    
    /**
     * Fetch quotes data only
     */
    private fun fetchQuotesData(context: Context, source: String) {
        if (isFetching) {
            Log.d(TAG, "⏳ Already fetching Firebase data, skipping duplicate request")
            return
        }
        
        isFetching = true
        Log.d(TAG, "📡 [$source] Fetching quotes from Firebase...")
        
        val database = FirebaseDatabase.getInstance(FIREBASE_URL)
        
        database.reference.child("quotes").get().addOnCompleteListener { task ->
            isFetching = false
            
            if (task.isSuccessful) {
                val snapshot = task.result
                Log.d(TAG, "📊 [$source] Firebase quotes snapshot exists: ${snapshot.exists()}")
                
                if (snapshot.exists()) {
                    try {
                        // Try to read as Array first (since Firebase has it as ArrayList)
                        val quotesArray = snapshot.getValue(object : com.google.firebase.database.GenericTypeIndicator<List<Map<String, Any>>>() {})
                        
                        if (quotesArray != null && quotesArray.isNotEmpty()) {
                            val processedQuotes = quotesArray.mapNotNull { quoteData ->
                                val quote = quoteData["quote"] as? String
                                val driver = quoteData["driver"] as? String
                                val author = quoteData["author"] as? String

                                if (quote != null) {
                                    Quote(quote, driver, author)
                                } else null
                            }
                            
                            if (processedQuotes.isNotEmpty()) {
                                val dataService = UnifiedDataService.getInstance(context)
                                dataService.saveQuotesToFile(processedQuotes)
                                Log.d(TAG, "✅ [$source] SUCCESS: Fetched and saved ${processedQuotes.size} quotes from Firebase!")
                            } else {
                                Log.w(TAG, "⚠️ [$source] No valid quotes found in Firebase array")
                            }
                        } else {
                            Log.w(TAG, "⚠️ [$source] No quotes array found in Firebase")
                        }
                    } catch (e: Exception) {
                        Log.e(TAG, "❌ [$source] Failed to parse quotes data", e)
                        Log.d(TAG, "🔍 [$source] Trying alternative parsing...")
                        
                        // Fallback: try to read as Map structure
                        try {
                            val quotesData = snapshot.getValue(object : com.google.firebase.database.GenericTypeIndicator<Map<String, Any>>() {})
                            if (quotesData != null) {
                                val quotes = quotesData["quotes"] as? List<Map<String, Any>>
                                if (quotes != null && quotes.isNotEmpty()) {
                                    val processedQuotes = quotes.mapNotNull { quoteData ->
                                        val quote = quoteData["quote"] as? String
                                        val driver = quoteData["driver"] as? String
                                        val author = quoteData["author"] as? String

                                        if (quote != null) {
                                            Quote(quote, driver, author)
                                        } else null
                                    }
                                    
                                    if (processedQuotes.isNotEmpty()) {
                                        val dataService = UnifiedDataService.getInstance(context)
                                        dataService.saveQuotesToFile(processedQuotes)
                                        Log.d(TAG, "✅ [$source] SUCCESS: Fetched and saved ${processedQuotes.size} quotes from Firebase map!")
                                    }
                                }
                            }
                        } catch (e2: Exception) {
                            Log.e(TAG, "❌ [$source] Both parsing methods failed", e2)
                        }
                    }
                } else {
                    Log.w(TAG, "⚠️ [$source] No quotes data found in Firebase")
                }
            } else {
                Log.e(TAG, "❌ [$source] Failed to fetch quotes from Firebase", task.exception)
            }
        }
    }
    
    /**
     * Check Firebase versions and fetch data if needed
     */
    private fun checkVersionAndFetchIfNeeded(context: Context, source: String) {
        Log.d(TAG, "🔍 [$source] Checking Firebase versions...")
        
        val database = FirebaseDatabase.getInstance(FIREBASE_URL)
        
        // Check quotes version
        database.reference.child("quotesVersion").get().addOnCompleteListener { quotesTask ->
            if (quotesTask.isSuccessful) {
                val firebaseQuotesVersion = quotesTask.result?.getValue(String::class.java)
                Log.d(TAG, "📊 [$source] Firebase quotes version: $firebaseQuotesVersion")
                
                // Get local quotes version
                val prefs = context.getSharedPreferences("firebase_versions", Context.MODE_PRIVATE)
                val localQuotesVersion = prefs.getString("quotesVersion", null)
                Log.d(TAG, "📊 [$source] Local quotes version: $localQuotesVersion")
                
                // Compare versions and fetch only if different
                if (firebaseQuotesVersion != localQuotesVersion) {
                    Log.d(TAG, "🔄 [$source] Quotes version changed: $localQuotesVersion -> $firebaseQuotesVersion")
                    fetchQuotesData(context, source)
                    // Save new version after successful fetch
                    prefs.edit().putString("quotesVersion", firebaseQuotesVersion).apply()
                } else {
                    Log.d(TAG, "✅ [$source] Quotes version unchanged, skipping fetch")
                }
            } else {
                Log.e(TAG, "❌ [$source] Failed to get quotes version", quotesTask.exception)
            }
        }
        
        // Check widgets version
        database.reference.child("widgetsVersion").get().addOnCompleteListener { widgetsTask ->
            if (widgetsTask.isSuccessful) {
                val firebaseWidgetsVersion = widgetsTask.result?.getValue(String::class.java)
                Log.d(TAG, "📊 [$source] Firebase widgets version: $firebaseWidgetsVersion")
                
                // Get local widgets version
                val prefs = context.getSharedPreferences("firebase_versions", Context.MODE_PRIVATE)
                val localWidgetsVersion = prefs.getString("widgetsVersion", null)
                Log.d(TAG, "📊 [$source] Local widgets version: $localWidgetsVersion")
                
                // Compare versions and fetch only if different
                if (firebaseWidgetsVersion != localWidgetsVersion) {
                    Log.d(TAG, "🔄 [$source] Widgets version changed: $localWidgetsVersion -> $firebaseWidgetsVersion")
                    fetchWidgetsData(context, source)
                    // Save new version after successful fetch
                    prefs.edit().putString("widgetsVersion", firebaseWidgetsVersion).apply()
                } else {
                    Log.d(TAG, "✅ [$source] Widgets version unchanged, skipping fetch")
                }
            } else {
                Log.e(TAG, "❌ [$source] Failed to get widgets version", widgetsTask.exception)
            }
        }
    }
    
    /**
     * Fetch all widgets data (drivers, teams, race schedule, news)
     */
    private fun fetchWidgetsData(context: Context, source: String) {
        Log.d(TAG, "📡 [$source] Fetching widgets data from Firebase...")
        
        // Fetch drivers data
        fetchDriversFromFirebase(context, source)
        
        // Fetch race schedule data
        fetchRaceScheduleFromFirebase(context, source)
        
        // Fetch teams data
        fetchTeamsFromFirebase(context, source)
        
        // Fetch news data
        fetchNewsFromFirebase(context, source)
    }
    
    /**
     * Wrapper method for drivers fetching
     */
    private fun fetchDriversFromFirebase(context: Context, source: String) {
        val database = FirebaseDatabase.getInstance(FIREBASE_URL)
        
        database.reference.child("widgets").child("drivers").get().addOnCompleteListener { task ->
            Log.d(TAG, "📡 [$source] Firebase drivers fetch completed - Success: ${task.isSuccessful}")
            
            if (task.isSuccessful) {
                val snapshot = task.result
                Log.d(TAG, "📊 [$source] Firebase drivers snapshot exists: ${snapshot.exists()}")

                if (snapshot.exists()) {
                    try {
                        // Parse as ArrayList (Firebase returns ArrayList, not Map)
                        val driversArray = snapshot.getValue(object : com.google.firebase.database.GenericTypeIndicator<List<Map<String, Any>>>() {})
                        
                        if (driversArray != null && driversArray.isNotEmpty()) {
                            val dataService = UnifiedDataService.getInstance(context)
                            dataService.saveDriversToFile(driversArray)
                            
                            // Update driver widgets
                            updateDriverWidgets(context)
                            
                            Log.d(TAG, "✅ [$source] SUCCESS: Fetched and saved drivers data!")
                        } else {
                            Log.w(TAG, "⚠️ [$source] No drivers array found in Firebase")
                        }
                    } catch (e: Exception) {
                        Log.e(TAG, "❌ [$source] Failed to parse drivers data", e)
                    }
                } else {
                    Log.w(TAG, "⚠️ [$source] No drivers data found in Firebase")
                }
            } else {
                Log.e(TAG, "❌ [$source] Failed to fetch drivers from Firebase", task.exception)
            }
        }
    }
    
    /**
     * Wrapper method for race schedule fetching
     */
    private fun fetchRaceScheduleFromFirebase(context: Context, source: String) {
        val database = FirebaseDatabase.getInstance(FIREBASE_URL)
        
        database.reference.child("widgets").child("raceSchedule").get().addOnCompleteListener { task ->
            if (task.isSuccessful) {
                val snapshot = task.result
                Log.d(TAG, "📊 [$source] Firebase raceSchedule snapshot exists: ${snapshot.exists()}")

                if (snapshot.exists()) {
                    try {
                        // Try to parse as object first (raceSchedule is HashMap)
                        val raceScheduleObject = snapshot.getValue(object : com.google.firebase.database.GenericTypeIndicator<Map<String, Any>>() {})
                        
                        if (raceScheduleObject != null) {
                            Log.d(TAG, "📊 [$source] Found raceSchedule object with keys: ${raceScheduleObject.keys}")
                            
                            val dataService = UnifiedDataService.getInstance(context)
                            dataService.saveRaceScheduleToFile(raceScheduleObject)
                            
                            // Update race schedule widgets
                            updateRaceScheduleWidgets(context)
                            
                            // Update countdown widgets
                            updateCountdownWidgets(context)
                            
                            Log.d(TAG, "✅ [$source] SUCCESS: Fetched and saved race schedule data!")
                        } else {
                            Log.w(TAG, "⚠️ [$source] No race schedule object found in Firebase")
                        }
                    } catch (e: Exception) {
                        Log.e(TAG, "❌ [$source] Failed to parse race schedule data", e)
                    }
                } else {
                    Log.w(TAG, "⚠️ [$source] No race schedule data found in Firebase")
                }
            } else {
                Log.e(TAG, "❌ [$source] Failed to fetch race schedule from Firebase", task.exception)
            }
        }
    }
    
    /**
     * Wrapper method for teams fetching
     */
    private fun fetchTeamsFromFirebase(context: Context, source: String) {
        val database = FirebaseDatabase.getInstance(FIREBASE_URL)
        
        database.reference.child("widgets").child("teams").get().addOnCompleteListener { task ->
            if (task.isSuccessful) {
                val snapshot = task.result
                Log.d(TAG, "📊 [$source] Firebase teams snapshot exists: ${snapshot.exists()}")

                if (snapshot.exists()) {
                    try {
                        // Try to parse as direct array first (teams is ArrayList)
                        val teamsData = snapshot.getValue(object : com.google.firebase.database.GenericTypeIndicator<List<Map<String, Any>>>() {})
                        
                        if (teamsData != null && teamsData.isNotEmpty()) {
                            val dataService = UnifiedDataService.getInstance(context)
                            dataService.saveTeamsToFile(teamsData)
                            
                            // Update team widgets
                            updateTeamWidgets(context)
                            
                            Log.d(TAG, "✅ [$source] SUCCESS: Fetched and saved teams data!")
                        } else {
                            Log.w(TAG, "⚠️ [$source] No teams array found in Firebase")
                        }
                    } catch (e: Exception) {
                        Log.e(TAG, "❌ [$source] Failed to parse teams data", e)
                    }
                } else {
                    Log.w(TAG, "⚠️ [$source] No teams data found in Firebase")
                }
            } else {
                Log.e(TAG, "❌ [$source] Failed to fetch teams from Firebase", task.exception)
            }
        }
    }
    
    /**
     * Update all driver widgets when driver data changes
     */
    private fun updateDriverWidgets(context: Context) {
        try {
            val appWidgetManager = android.appwidget.AppWidgetManager.getInstance(context)
            val provider = android.content.ComponentName(context, com.widgis.carswidgis.DriverWidget::class.java)
            val widgetIds = appWidgetManager.getAppWidgetIds(provider)
            
            if (widgetIds.isNotEmpty()) {
                val intent = android.content.Intent(context, com.widgis.carswidgis.DriverWidget::class.java)
                intent.action = android.appwidget.AppWidgetManager.ACTION_APPWIDGET_UPDATE
                intent.putExtra(android.appwidget.AppWidgetManager.EXTRA_APPWIDGET_IDS, widgetIds)
                context.sendBroadcast(intent)
                Log.d(TAG, "🔄 Updated ${widgetIds.size} driver widgets")
            } else {
                Log.d(TAG, "🔄 No driver widgets found to update")
            }
        } catch (e: Exception) {
            Log.e(TAG, "❌ Failed to update driver widgets", e)
        }
    }
    
    /**
     * Update all team widgets when team data changes
     */
    private fun updateTeamWidgets(context: Context) {
        try {
            val appWidgetManager = android.appwidget.AppWidgetManager.getInstance(context)
            val provider = android.content.ComponentName(context, com.widgis.carswidgis.TeamWidget::class.java)
            val widgetIds = appWidgetManager.getAppWidgetIds(provider)
            
            if (widgetIds.isNotEmpty()) {
                val intent = android.content.Intent(context, com.widgis.carswidgis.TeamWidget::class.java)
                intent.action = android.appwidget.AppWidgetManager.ACTION_APPWIDGET_UPDATE
                intent.putExtra(android.appwidget.AppWidgetManager.EXTRA_APPWIDGET_IDS, widgetIds)
                context.sendBroadcast(intent)
                Log.d(TAG, "🔄 Updated ${widgetIds.size} team widgets")
            } else {
                Log.d(TAG, "🔄 No team widgets found to update")
            }
        } catch (e: Exception) {
            Log.e(TAG, "❌ Failed to update team widgets", e)
        }
    }
    
    /**
     * Update all countdown widgets when race schedule data changes
     */
    private fun updateCountdownWidgets(context: Context) {
        try {
            val appWidgetManager = android.appwidget.AppWidgetManager.getInstance(context)
            val provider = android.content.ComponentName(context, com.widgis.carswidgis.CountdownWidget::class.java)
            val widgetIds = appWidgetManager.getAppWidgetIds(provider)
            
            if (widgetIds.isNotEmpty()) {
                val intent = android.content.Intent(context, com.widgis.carswidgis.CountdownWidget::class.java)
                intent.action = android.appwidget.AppWidgetManager.ACTION_APPWIDGET_UPDATE
                intent.putExtra(android.appwidget.AppWidgetManager.EXTRA_APPWIDGET_IDS, widgetIds)
                context.sendBroadcast(intent)
                Log.d(TAG, "🔄 Updated ${widgetIds.size} countdown widgets")
            } else {
                Log.d(TAG, "🔄 No countdown widgets found to update")
            }
        } catch (e: Exception) {
            Log.e(TAG, "❌ Failed to update countdown widgets", e)
        }
    }
    
    /**
     * Update all race schedule widgets when race schedule data changes
     */
    private fun updateRaceScheduleWidgets(context: Context) {
        try {
            val appWidgetManager = android.appwidget.AppWidgetManager.getInstance(context)
            val provider = android.content.ComponentName(context, com.widgis.carswidgis.RaceScheduleWidget::class.java)
            val widgetIds = appWidgetManager.getAppWidgetIds(provider)
            
            if (widgetIds.isNotEmpty()) {
                val intent = android.content.Intent(context, com.widgis.carswidgis.RaceScheduleWidget::class.java)
                intent.action = android.appwidget.AppWidgetManager.ACTION_APPWIDGET_UPDATE
                intent.putExtra(android.appwidget.AppWidgetManager.EXTRA_APPWIDGET_IDS, widgetIds)
                context.sendBroadcast(intent)
                Log.d(TAG, "🔄 Updated ${widgetIds.size} race schedule widgets")
            } else {
                Log.d(TAG, "🔄 No race schedule widgets found to update")
            }
        } catch (e: Exception) {
            Log.e(TAG, "❌ Failed to update race schedule widgets", e)
        }
    }
    
    /**
     * Wrapper method for news fetching
     */
    private fun fetchNewsFromFirebase(context: Context, source: String) {
        val database = FirebaseDatabase.getInstance(FIREBASE_URL)
        
        database.reference.child("news").get().addOnCompleteListener { task ->
            if (task.isSuccessful) {
                val snapshot = task.result
                Log.d(TAG, "📊 [$source] Firebase news snapshot exists: ${snapshot.exists()}")

                if (snapshot.exists()) {
                    try {
                        // Parse as object (news is HashMap with keys as news IDs)
                        val newsObject = snapshot.getValue(object : com.google.firebase.database.GenericTypeIndicator<Map<String, Map<String, Any>>>() {})
                        
                        if (newsObject != null && newsObject.isNotEmpty()) {
                            Log.d(TAG, "📊 [$source] Found ${newsObject.size} news items")
                            
                            // Convert to list of NewsData
                            val dataService = UnifiedDataService.getInstance(context)
                            val newsList = mutableListOf<NewsData>()
                            
                            for ((key, newsItem) in newsObject) {
                                val title = newsItem["title"] as? String ?: ""
                                if (title.isEmpty()) continue
                                
                                val publishedAt = newsItem["publishedAt"] as? String ?: newsItem["date"] as? String ?: ""
                                val formattedDate = formatNewsDate(publishedAt)
                                val author = newsItem["author"] as? String ?: "F1 News Team"
                                val content = newsItem["content"] as? String ?: ""
                                
                                newsList.add(NewsData(
                                    title = title,
                                    date = formattedDate,
                                    author = author,
                                    content = content
                                ))
                            }
                            
                            dataService.saveNewsToFile(newsList)
                            
                            // Update news widgets
                            updateNewsWidgets(context)
                            
                            Log.d(TAG, "✅ [$source] SUCCESS: Fetched and saved ${newsList.size} news items!")
                        } else {
                            Log.w(TAG, "⚠️ [$source] No news object found in Firebase")
                        }
                    } catch (e: Exception) {
                        Log.e(TAG, "❌ [$source] Failed to parse news data", e)
                    }
                } else {
                    Log.w(TAG, "⚠️ [$source] No news data found in Firebase")
                }
            } else {
                Log.e(TAG, "❌ [$source] Failed to fetch news from Firebase", task.exception)
            }
        }
    }
    
    /**
     * Format ISO timestamp to readable date string
     */
    private fun formatNewsDate(isoDate: String): String {
        if (isoDate.isEmpty()) return ""
        
        return try {
            // Parse ISO date format "2025-10-11T16:30:00Z"
            val sdf = java.text.SimpleDateFormat("yyyy-MM-dd'T'HH:mm:ss'Z'", java.util.Locale.US)
            sdf.timeZone = java.util.TimeZone.getTimeZone("UTC")
            val date = sdf.parse(isoDate)
            
            // Format to readable date like "October 11, 2025"
            val outputFormat = java.text.SimpleDateFormat("MMMM dd, yyyy", java.util.Locale.US)
            date?.let { outputFormat.format(it) } ?: isoDate
        } catch (e: Exception) {
            Log.e(TAG, "Failed to parse date: $isoDate", e)
            // If it's already formatted, return as is
            isoDate
        }
    }
    
    /**
     * Update all news widgets when news data changes
     */
    private fun updateNewsWidgets(context: Context) {
        try {
            val appWidgetManager = android.appwidget.AppWidgetManager.getInstance(context)
            val provider = android.content.ComponentName(context, com.widgis.carswidgis.NewsWidget::class.java)
            val widgetIds = appWidgetManager.getAppWidgetIds(provider)
            
            if (widgetIds.isNotEmpty()) {
                val intent = android.content.Intent(context, com.widgis.carswidgis.NewsWidget::class.java)
                intent.action = android.appwidget.AppWidgetManager.ACTION_APPWIDGET_UPDATE
                intent.putExtra(android.appwidget.AppWidgetManager.EXTRA_APPWIDGET_IDS, widgetIds)
                context.sendBroadcast(intent)
                Log.d(TAG, "🔄 Updated ${widgetIds.size} news widgets")
            } else {
                Log.d(TAG, "🔄 No news widgets found to update")
            }
        } catch (e: Exception) {
            Log.e(TAG, "❌ Failed to update news widgets", e)
        }
    }
}