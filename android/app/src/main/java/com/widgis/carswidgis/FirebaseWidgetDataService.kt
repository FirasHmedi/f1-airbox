package com.widgis.carswidgis

import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.content.SharedPreferences
import android.appwidget.AppWidgetManager
import android.util.Log
import com.google.firebase.database.*
import org.json.JSONArray
import org.json.JSONObject
import java.util.*

class FirebaseWidgetDataService private constructor(context: Context) {
    
    private val context: Context = context
    private val prefs: SharedPreferences = context.getSharedPreferences("widget_data", Context.MODE_PRIVATE)
    private val database: FirebaseDatabase = FirebaseDatabase.getInstance("https://widgis-default-rtdb.europe-west1.firebasedatabase.app/")
    
    // Cache quotes in memory to avoid reading file every time
    private var cachedQuotes: List<Quote>? = null
    private var lastFileCheck: Long = 0
    private var isFetchingFromFirebase: Boolean = false
    
    companion object {
        private const val TAG = "FirebaseWidgetData"
        private const val QUOTES_KEY = "quotes_data"
        private const val LAST_UPDATE_KEY = "last_update"
        
        @Volatile
        private var INSTANCE: FirebaseWidgetDataService? = null
        
        fun getInstance(context: Context): FirebaseWidgetDataService {
            return INSTANCE ?: synchronized(this) {
                INSTANCE ?: FirebaseWidgetDataService(context).also { INSTANCE = it }
            }
        }
    }
    
    // Quote data structure
    data class Quote(
        val text: String,
        val author: String,
        val driver: String? = null
    )
    
    
    // Initialize Firebase data with version checking
    fun initializeFirebaseData() {
        Log.d(TAG, "🔄 Initializing Firebase data service")
        
        // Only load if not already cached
        if (cachedQuotes == null) {
            val quotesFromFile = loadQuotesFromFile()
            if (quotesFromFile.isNotEmpty()) {
                Log.d(TAG, "📁 Loaded ${quotesFromFile.size} quotes from local file")
                cachedQuotes = quotesFromFile
            } else {
                Log.d(TAG, "⚠️ No local data found, fetching from Firebase...")
                // Save a placeholder version to prevent duplicate fetches
                prefs.edit().putString("quotes_version", "fetching").apply()
                fetchQuotesFromFirebase()
            }
        } else {
            Log.d(TAG, "💾 Data already cached (${cachedQuotes!!.size} quotes)")
        }
    }
    
    // Fetch and save Firebase data on app startup
    fun fetchAndSaveFirebaseData() {
        Log.d(TAG, "🚀 Fetching Firebase data on app startup...")
        fetchQuotesFromFirebase()
    }
    
    // Check Firebase version and update if changed
    fun checkVersionAndUpdate() {
        Log.d(TAG, "🔍 Checking Firebase version...")
        
        database.reference.child("quotesVersion").get().addOnCompleteListener { task ->
            if (task.isSuccessful) {
                val snapshot = task.result
                val remoteVersion = snapshot.getValue(String::class.java)
                val localVersion = prefs.getString("quotes_version", "")
                
                Log.d(TAG, "📈 Quotes - Remote: '$remoteVersion', Local: '$localVersion'")
                
                if (remoteVersion != null && remoteVersion != localVersion) {
                    Log.d(TAG, "🚀 VERSION CHANGED! Updating from '$localVersion' to '$remoteVersion'")
                    
                    // Save version immediately to prevent duplicate fetches
                    prefs.edit().putString("quotes_version", remoteVersion).apply()
                    Log.d(TAG, "🏷️ Updated local version to: $remoteVersion")
                    
                    fetchQuotesFromFirebase()
                } else {
                    Log.d(TAG, "✅ Version unchanged - using cached data")
                }
            } else {
                Log.e(TAG, "❌ Failed to check version", task.exception)
            }
        }
    }
    
    // Fetch quotes from Firebase and save to local file
    private fun fetchQuotesFromFirebase() {
        if (isFetchingFromFirebase) {
            Log.d(TAG, "⏳ Already fetching from Firebase, skipping duplicate request")
            return
        }
        
        isFetchingFromFirebase = true
        Log.d(TAG, "📥 Fetching quotes from Firebase...")
        
        database.reference.child("quotes").get().addOnCompleteListener { task ->
            if (task.isSuccessful) {
                val snapshot = task.result
                if (snapshot.exists()) {
                    try {
                        val quotesData = snapshot.value as? List<Map<String, Any>>
                        if (quotesData != null) {
                            val quotesList = mutableListOf<Quote>()
                            
                            Log.d(TAG, "📊 Processing ${quotesData.size} quotes from Firebase...")
                            
                            for (quoteData in quotesData) {
                                if (quoteData.containsKey("quote")) { // Skip version field
                                    val quote = Quote(
                                        text = quoteData["quote"] as? String ?: "",
                                        author = quoteData["driver"] as? String ?: "",
                                        driver = quoteData["driver"] as? String
                                    )
                                    quotesList.add(quote)
                                    Log.d(TAG, "📝 Added quote: '${quote.text.take(50)}...' by ${quote.driver}")
                                }
                            }
                            
                            // Save to local file
                            saveQuotesToFile(quotesList)
                            
                            // Save to SharedPreferences
                            saveQuotesToPrefs(quotesList)
                            
                            // Get and save the current version from Firebase
                            database.reference.child("quotesVersion").get().addOnCompleteListener { versionTask ->
                                if (versionTask.isSuccessful) {
                                    val versionSnapshot = versionTask.result
                                    val currentVersion = versionSnapshot.getValue(String::class.java)
                                    if (currentVersion != null) {
                                        prefs.edit().putString("quotes_version", currentVersion).apply()
                                        Log.d(TAG, "🏷️ Updated local version to: $currentVersion")
                                    }
                                }
                            }
                            
                            Log.d(TAG, "✅ SUCCESS: Fetched and saved ${quotesList.size} quotes from Firebase!")
                        }
                    } catch (e: Exception) {
                        Log.e(TAG, "❌ Error processing Firebase quotes", e)
                    }
                }
            } else {
                Log.e(TAG, "❌ Failed to fetch quotes from Firebase", task.exception)
            }
            
            // Reset the fetching flag
            isFetchingFromFirebase = false
        }
    }
    
    // Fallback method for quotes if Firebase fails - using data.json structure
    private fun loadFallbackQuotes(): List<Quote> {
        return try {
            // Load quotes from your data.json structure
            val quotesList = mutableListOf<Quote>()
            
            // Parse your actual Firebase quotes structure as fallback
            // This matches the structure from your data.json file
            quotesList.add(Quote("If you no longer go for a gap that exists, you're no longer a racing driver.", "Ayrton Senna", "Ayrton Senna"))
            quotesList.add(Quote("Being second is to be the first of the ones who lose.", "Ayrton Senna", "Ayrton Senna"))
            quotesList.add(Quote("You commit yourself to such a level where there is no compromise.", "Ayrton Senna", "Ayrton Senna"))
            quotesList.add(Quote("The car is the star.", "Enzo Ferrari", "Enzo Ferrari"))
            quotesList.add(Quote("I don't drive to come second.", "Lewis Hamilton", "Lewis Hamilton"))
            
            Log.d(TAG, "Loaded ${quotesList.size} fallback quotes from data.json structure")
            quotesList
        } catch (e: Exception) {
            Log.e(TAG, "Error loading fallback quotes", e)
            emptyList()
        }
    }
    
    // Save quotes to SharedPreferences
    private fun saveQuotesToPrefs(quotes: List<Quote>) {
        val quotesJson = JSONArray()
        quotes.forEach { quote ->
            val quoteObj = JSONObject().apply {
                put("text", quote.text)
                put("author", quote.author)
                put("driver", quote.driver ?: "")
            }
            quotesJson.put(quoteObj)
        }
        
        prefs.edit()
            .putString(QUOTES_KEY, quotesJson.toString())
            .putLong(LAST_UPDATE_KEY, System.currentTimeMillis())
            .apply()
    }
    
    
    // Get random quote for widget
    fun getRandomQuote(): Quote? {
        Log.d(TAG, "🎲 Getting random quote...")
        
        // Use cached quotes if available (no file checking during rotation)
        if (cachedQuotes != null) {
            Log.d(TAG, "💾 Using cached quotes (${cachedQuotes!!.size} quotes)")
            val randomIndex = Random().nextInt(cachedQuotes!!.size)
            val selectedQuote = cachedQuotes!![randomIndex]
            Log.d(TAG, "🎯 Selected quote: '${selectedQuote.text.take(50)}...' by ${selectedQuote.driver}")
            return selectedQuote
        }
        
        // Only load from file if cache is empty (avoid repeated file reads)
        Log.d(TAG, "📁 Cache empty, loading from file...")
        val quotesFromFile = loadQuotesFromFile()
        if (quotesFromFile.isNotEmpty()) {
            Log.d(TAG, "📁 Loaded ${quotesFromFile.size} quotes from local file (caching)")
            cachedQuotes = quotesFromFile
            
            val randomIndex = Random().nextInt(quotesFromFile.size)
            val selectedQuote = quotesFromFile[randomIndex]
            Log.d(TAG, "🎯 Selected quote: '${selectedQuote.text.take(50)}...' by ${selectedQuote.driver}")
            return selectedQuote
        }
        
        // Fallback to SharedPreferences (updated by DataUpdateAlarmReceiver)
        val quotesJson = prefs.getString(QUOTES_KEY, null)
        if (quotesJson != null) {
            Log.d(TAG, "💾 Loading quotes from SharedPreferences...")
            return try {
                val quotesArray = JSONArray(quotesJson)
                if (quotesArray.length() > 0) {
                    Log.d(TAG, "📊 Found ${quotesArray.length()} quotes in SharedPreferences")
                    val randomIndex = Random().nextInt(quotesArray.length())
                    val quoteObj = quotesArray.getJSONObject(randomIndex)
                    val quote = Quote(
                        text = quoteObj.getString("text"),
                        author = quoteObj.getString("author"),
                        driver = if (quoteObj.has("driver")) quoteObj.getString("driver") else null
                    )
                    Log.d(TAG, "🎯 Selected quote: '${quote.text.take(50)}...' by ${quote.driver}")
                    quote
                } else null
            } catch (e: Exception) {
                Log.e(TAG, "❌ Error parsing quotes from prefs", e)
                null
            }
        }
        
        // Final fallback to hardcoded quotes
        Log.d(TAG, "⚠️ Using hardcoded fallback quotes")
        return loadFallbackQuotes().randomOrNull()
    }
    
    
    
    // Save quotes to local file
    fun saveQuotesToFile(quotes: List<Quote>) {
        try {
            val file = java.io.File(context.filesDir, "data.json")
            val quotesJson = JSONArray()
            quotes.forEach { quote ->
                val quoteObj = JSONObject().apply {
                    put("quote", quote.text)
                    put("driver", quote.driver)
                    put("author", quote.author)
                }
                quotesJson.put(quoteObj)
            }
            
            val dataJson = JSONObject().apply {
                put("quotes", quotesJson)
            }
            
            file.writeText(dataJson.toString())
            Log.d(TAG, "Saved quotes to local data.json file")
            
            // Clear cache so next getRandomQuote() will reload from file
            clearCache()
        } catch (e: Exception) {
            Log.e(TAG, "Error saving quotes to file", e)
        }
    }
    
    // Clear cached quotes to force reload from file
    private fun clearCache() {
        cachedQuotes = null
        lastFileCheck = 0
        Log.d(TAG, "🗑️ Cleared quotes cache")
    }
    
    
    // Load quotes from local file
    fun loadQuotesFromFile(): List<Quote> {
        try {
            val file = java.io.File(context.filesDir, "data.json")
            Log.d(TAG, "📁 Checking local file: ${file.absolutePath}")
            Log.d(TAG, "📁 File exists: ${file.exists()}")
            
            if (file.exists()) {
                val fileContent = file.readText()
                Log.d(TAG, "📁 File size: ${fileContent.length} characters")
                Log.d(TAG, "📁 File content preview: ${fileContent.take(200)}...")
                
                val dataJson = JSONObject(fileContent)
                val quotesArray = dataJson.getJSONArray("quotes")
                val quotesList = mutableListOf<Quote>()
                
                Log.d(TAG, "📊 Found ${quotesArray.length()} quotes in file")
                
                for (i in 0 until quotesArray.length()) {
                    val quoteObj = quotesArray.getJSONObject(i)
                    val quote = Quote(
                        text = quoteObj.getString("quote"),
                        author = quoteObj.getString("driver"),
                        driver = quoteObj.getString("driver")
                    )
                    quotesList.add(quote)
                }
                
                Log.d(TAG, "✅ Loaded ${quotesList.size} quotes from local data.json file")
                return quotesList
            } else {
                Log.d(TAG, "⚠️ Local data.json file does not exist")
                return emptyList() // Return empty list when no file exists
            }
        } catch (e: Exception) {
            Log.e(TAG, "❌ Error loading quotes from file", e)
            Log.e(TAG, "❌ Exception details: ${e.message}")
            return emptyList() // Return empty list on error
        }
        
        // This should never be reached now
        Log.d(TAG, "⚠️ Using hardcoded fallback quotes")
        return listOf(
            Quote("If you no longer go for a gap that exists, you're no longer a racing driver.", "Ayrton Senna", "Ayrton Senna"),
            Quote("Being second is to be the first of the ones who lose.", "Ayrton Senna", "Ayrton Senna"),
            Quote("You commit yourself to such a level where there is no compromise.", "Ayrton Senna", "Ayrton Senna")
        )
    }
    
}
