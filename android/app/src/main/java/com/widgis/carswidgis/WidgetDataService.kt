package com.widgis.carswidgis

import android.content.Context
import android.util.Log
import org.json.JSONArray
import org.json.JSONObject
import java.io.File


/**
 * Simplified data service that only handles local data management
 * Firebase fetching is now handled by CentralizedFirebaseService
 */
class WidgetDataService private constructor(private val context: Context) {
    
    companion object {
        private const val TAG = "WidgetDataService"
        private var instance: WidgetDataService? = null
        
        fun getInstance(context: Context): WidgetDataService {
            return instance ?: synchronized(this) {
                instance ?: WidgetDataService(context.applicationContext).also { instance = it }
            }
        }
    }
    
    private var cachedQuotes: List<Quote>? = null
    private val prefs = context.getSharedPreferences("f1_widget_data", Context.MODE_PRIVATE)
    
    // Initialize data service (load from cache or file only)
    fun initializeData() {
        Log.d(TAG, "🔄 Initializing data service")
        
        // Only load if not already cached
        if (cachedQuotes == null) {
            val quotesFromFile = loadQuotesFromFile()
            if (quotesFromFile.isNotEmpty()) {
                Log.d(TAG, "📁 Loaded ${quotesFromFile.size} quotes from local file")
                cachedQuotes = quotesFromFile
            } else {
                Log.d(TAG, "⚠️ No local data found, using fallback quotes")
                cachedQuotes = getFallbackQuotes()
            }
        } else {
            Log.d(TAG, "💾 Data already cached (${cachedQuotes!!.size} quotes)")
        }
    }
    
    // Get random quote (prioritizes cache, then file)
    fun getRandomQuote(): Quote? {
        Log.d(TAG, "🎲 Getting random quote...")
        
        // Try cache first
        if (cachedQuotes != null && cachedQuotes!!.isNotEmpty()) {
            Log.d(TAG, "💾 Using cached quotes (${cachedQuotes!!.size} quotes)")
            val randomQuote = cachedQuotes!!.random()
            Log.d(TAG, "🎯 Selected quote: '${randomQuote.text.take(50)}...' by ${randomQuote.driver ?: randomQuote.author}")
            return randomQuote
        }
        
        // Fallback to file if no cache
        val quotesFromFile = loadQuotesFromFile()
        if (quotesFromFile.isNotEmpty()) {
            Log.d(TAG, "📁 Loaded ${quotesFromFile.size} quotes from local file")
            cachedQuotes = quotesFromFile
            val randomQuote = quotesFromFile.random()
            Log.d(TAG, "🎯 Selected quote: '${randomQuote.text.take(50)}...' by ${randomQuote.driver ?: randomQuote.author}")
            return randomQuote
        }
        
        // Final fallback
        Log.d(TAG, "⚠️ Using hardcoded fallback quotes")
        val fallbackQuotes = getFallbackQuotes()
        cachedQuotes = fallbackQuotes
        val randomQuote = fallbackQuotes.random()
        Log.d(TAG, "🎯 Selected quote: '${randomQuote.text.take(50)}...' by ${randomQuote.driver ?: randomQuote.author}")
        return randomQuote
    }
    
    // Save quotes to local file (called by CentralizedFirebaseService)
    fun saveQuotesToFile(quotes: List<Quote>) {
        try {
            val file = File(context.filesDir, "data.json")
            val jsonObject = JSONObject()
            val quotesArray = JSONArray()
            
            for (quote in quotes) {
                val quoteObject = JSONObject()
                quoteObject.put("quote", quote.text)
                quoteObject.put("driver", quote.driver)
                quoteObject.put("author", quote.author)
                quotesArray.put(quoteObject)
            }
            
            jsonObject.put("quotes", quotesArray)
            
            file.writeText(jsonObject.toString())
            Log.d(TAG, "✅ Saved ${quotes.size} quotes to local data.json file")
            
            // Clear cache to force reload from file
            cachedQuotes = null
            
        } catch (e: Exception) {
            Log.e(TAG, "❌ Failed to save quotes to file", e)
        }
    }
    
    // Load quotes from local file
    private fun loadQuotesFromFile(): List<Quote> {
        return try {
            val file = File(context.filesDir, "data.json")
            if (!file.exists()) {
                Log.d(TAG, "📁 File exists: false")
                return emptyList()
            }
            
            val jsonString = file.readText()
            val jsonObject = JSONObject(jsonString)
            val quotesArray = jsonObject.getJSONArray("quotes")
            
            val quotes = mutableListOf<Quote>()
            for (i in 0 until quotesArray.length()) {
                val quoteObject = quotesArray.getJSONObject(i)
                val quote = Quote(
                    text = quoteObject.optString("quote", ""),
                    driver = quoteObject.optString("driver", ""),
                    author = quoteObject.optString("author", "")
                )
                if (quote.text.isNotEmpty()) {
                    quotes.add(quote)
                }
            }
            
            Log.d(TAG, "📁 Loaded ${quotes.size} quotes from local file")
            quotes
            
        } catch (e: Exception) {
            Log.e(TAG, "❌ Failed to load quotes from file", e)
            emptyList()
        }
    }
    
    // Get fallback quotes when no data is available
    private fun getFallbackQuotes(): List<Quote> {
        return listOf(
            Quote("If you no longer go for a gap that exists, you're no longer a racing driver.", "Ayrton Senna", "Ayrton Senna"),
            Quote("Being second is to be the first of the ones who lose.", "Ayrton Senna", "Ayrton Senna"),
            Quote("You commit yourself to such a level where there is no compromise.", "Ayrton Senna", "Ayrton Senna")
        )
    }
}
