package com.widgis.carswidgis

import android.content.Context
import android.util.Log
import org.json.JSONArray
import org.json.JSONObject
import java.io.File
import java.io.InputStream
import java.text.SimpleDateFormat
import java.util.*

/**
 * Unified service to handle all widget data operations
 * Combines functionality from WidgetDataLoader and WidgetDataService
 */
class UnifiedDataService private constructor(private val context: Context) {
    
    companion object {
        private const val TAG = "UnifiedDataService"
        private var instance: UnifiedDataService? = null
        
        fun getInstance(context: Context): UnifiedDataService {
            return instance ?: synchronized(this) {
                instance ?: UnifiedDataService(context.applicationContext).also { instance = it }
            }
        }
    }
    
    // Cache for quotes
    private var cachedQuotes: List<Quote>? = null
    
    // Cache for news
    private var cachedNews: List<NewsData>? = null
    
    /**
     * DRIVERS DATA METHODS
     */
    fun getDriversData(): List<DriverData> {
        return try {
            // First try to load from internal storage (fresh data)
            val file = File(context.filesDir, "drivers.json")
            if (file.exists()) {
                val jsonString = file.readText()
                val jsonArray = JSONArray(jsonString)
                
                val drivers = mutableListOf<DriverData>()
                for (i in 0 until jsonArray.length()) {
                    val driverObject = jsonArray.getJSONObject(i)
                    
                    val driver = DriverData(
                        name = driverObject.getString("name"),
                        team = driverObject.getString("team"),
                        points = driverObject.getString("points"),
                        position = driverObject.getString("position"),
                        flag = driverObject.getString("flag"),
                        wins = driverObject.getString("wins"),
                        podiums = driverObject.getString("podiums"),
                        poles = driverObject.getString("poles"),
                        driver_number = driverObject.getString("driver_number"),
                        team_colour = driverObject.getString("team_colour")
                    )
                    drivers.add(driver)
                }
                
                return drivers
            }
            
            // Fallback to backup file in res/raw
            Log.d(TAG, "📁 drivers.json not found in internal storage, using backup file")
            val inputStream = context.resources.openRawResource(
                context.resources.getIdentifier("drivers_backup", "raw", context.packageName)
            )
            val jsonString = inputStream.bufferedReader().use { it.readText() }
            val jsonArray = JSONArray(jsonString)
            
            val drivers = mutableListOf<DriverData>()
            for (i in 0 until jsonArray.length()) {
                val driverObject = jsonArray.getJSONObject(i)
                
                val fullName = driverObject.optString("name", "")
                val firstName = driverObject.optString("first_name", "")
                val lastName = driverObject.optString("last_name", "")
                
                val driverName = if (fullName.isNotEmpty()) {
                    fullName
                } else {
                    "$firstName $lastName".trim()
                }
                
                val driver = DriverData(
                    name = driverName,
                    team = driverObject.getString("team"),
                    points = driverObject.getString("points"),
                    position = driverObject.getString("position"),
                    flag = "", // No flag in current data
                    wins = driverObject.getString("wins"),
                    podiums = driverObject.getString("podiums"),
                    poles = driverObject.getString("poles"),
                    driver_number = driverObject.getString("driver_number"),
                    team_colour = driverObject.getString("team_colour")
                )
                drivers.add(driver)
            }
            
            drivers
            
        } catch (e: Exception) {
            Log.e(TAG, "❌ Failed to load drivers data")
            getFallbackDrivers()
        }
    }
    
    /**
     * TEAMS DATA METHODS
     */
    fun getTeamsData(): List<TeamData> {
        return try {
            // First try to load from internal storage (fresh data)
            val file = File(context.filesDir, "teams.json")
            if (file.exists()) {
                val jsonString = file.readText()
                val jsonArray = JSONArray(jsonString)
                
                val teams = mutableListOf<TeamData>()
                for (i in 0 until jsonArray.length()) {
                    val teamObject = jsonArray.getJSONObject(i)
                    
                    // Parse teammates_names array
                    val teammatesNames = mutableListOf<String>()
                    if (teamObject.has("teammates_names")) {
                        val teammatesArray = teamObject.getJSONArray("teammates_names")
                        for (j in 0 until teammatesArray.length()) {
                            teammatesNames.add(teammatesArray.getString(j))
                        }
                    }
                    
                    val team = TeamData(
                        name = teamObject.getString("name"),
                        points = teamObject.getString("points"),
                        position = teamObject.getString("position"),
                        team_colour = teamObject.getString("team_colour"),
                        car_name = teamObject.getString("car_name"),
                        wins = teamObject.getString("wins"),
                        podiums = teamObject.getString("podiums"),
                        poles = teamObject.getString("poles"),
                        teammates_names = teammatesNames
                    )
                    teams.add(team)
                }
                
                return teams
            }
            
            // Fallback to backup file in res/raw
            Log.d(TAG, "📁 teams.json not found in internal storage, using backup file")
            val inputStream = context.resources.openRawResource(
                context.resources.getIdentifier("teams_backup", "raw", context.packageName)
            )
            val jsonString = inputStream.bufferedReader().use { it.readText() }
            val jsonArray = JSONArray(jsonString)
            
            val teams = mutableListOf<TeamData>()
            for (i in 0 until jsonArray.length()) {
                val teamObject = jsonArray.getJSONObject(i)
                
                // Parse teammates_names array
                val teammatesNames = mutableListOf<String>()
                if (teamObject.has("teammates_names")) {
                    val teammatesArray = teamObject.getJSONArray("teammates_names")
                    for (j in 0 until teammatesArray.length()) {
                        teammatesNames.add(teammatesArray.getString(j))
                    }
                }
                
                val team = TeamData(
                    name = teamObject.getString("name"),
                    points = teamObject.getString("points"),
                    position = teamObject.getString("position"),
                    team_colour = teamObject.getString("team_colour"),
                    car_name = teamObject.getString("car_name"),
                    wins = teamObject.getString("wins"),
                    podiums = teamObject.getString("podiums"),
                    poles = teamObject.getString("poles"),
                    teammates_names = teammatesNames
                )
                teams.add(team)
            }
            
            teams
            
        } catch (e: Exception) {
            Log.e(TAG, "❌ Failed to load teams data")
            getFallbackTeams()
        }
    }
    
    /**
     * NEWS DATA METHODS
     */
    fun getRandomNews(): NewsData {
        val newsList = getAllNews()
        return if (newsList.isNotEmpty()) {
            val randomNews = newsList.random()
            Log.d(TAG, "🎯 Selected news: '${randomNews.title}'")
            randomNews
        } else {
            val randomNews = getFallbackNewsList().random()
            Log.d(TAG, "🎯 Selected fallback news: '${randomNews.title}'")
            randomNews
        }
    }
    
    private fun getAllNews(): List<NewsData> {
        // Return cached news if available
        if (cachedNews != null) {
            return cachedNews!!
        }
        
        // Load news from file
        val news = loadNewsFromFile()
        
        // Cache the result
        cachedNews = news
        
        return news
    }
    
    fun getNewsData(): NewsData? {
        val newsList = getAllNews()
        return if (newsList.isNotEmpty()) {
            newsList.random()
        } else {
            getFallbackNews()
        }
    }
    
    // Load news from internal storage or Android resource files
    private fun loadNewsFromFile(): List<NewsData> {
        return try {
            // First try to load from internal storage (fresh data)
            val localFile = File(context.filesDir, "news.json")
            if (localFile.exists()) {
                val jsonString = localFile.readText()
                val newsArray = JSONArray(jsonString)
                
                val newsList = mutableListOf<NewsData>()
                for (i in 0 until newsArray.length()) {
                    val newsObject = newsArray.getJSONObject(i)
                    
                    // Get date from either 'date' or 'publishedAt' field
                    val dateStr = newsObject.optString("date", "")
                    val publishedAt = newsObject.optString("publishedAt", "")
                    val finalDate = if (dateStr.isNotEmpty()) dateStr else formatPublishedDate(publishedAt)
                    
                    val news = NewsData(
                        title = newsObject.optString("title", ""),
                        date = finalDate,
                        author = newsObject.optString("author", "F1 News Team"),
                        content = newsObject.optString("content", "")
                    )
                    if (news.title.isNotEmpty()) {
                        newsList.add(news)
                    }
                }
                
                return newsList
            }
            
            // Fallback to backup file in res/raw
            Log.d(TAG, "📁 news.json not found in internal storage, using backup file")
            val inputStream = context.resources.openRawResource(
                context.resources.getIdentifier("news_backup", "raw", context.packageName)
            )
            val jsonString = inputStream.bufferedReader().use { it.readText() }
            val newsArray = JSONArray(jsonString)
            
            val newsList = mutableListOf<NewsData>()
            for (i in 0 until newsArray.length()) {
                val newsObject = newsArray.getJSONObject(i)
                
                // Get date from either 'date' or 'publishedAt' field
                val dateStr = newsObject.optString("date", "")
                val publishedAt = newsObject.optString("publishedAt", "")
                val finalDate = if (dateStr.isNotEmpty()) dateStr else formatPublishedDate(publishedAt)
                
                val news = NewsData(
                    title = newsObject.optString("title", ""),
                    date = finalDate,
                    author = newsObject.optString("author", "F1 News Team"),
                    content = newsObject.optString("content", "")
                )
                if (news.title.isNotEmpty()) {
                    newsList.add(news)
                }
            }
            
            newsList
            
        } catch (e: Exception) {
            Log.e(TAG, "❌ Failed to load news from files")
            emptyList()
        }
    }
    
    // Format publishedAt timestamp to readable date
    private fun formatPublishedDate(publishedAt: String): String {
        if (publishedAt.isEmpty()) return ""
        
        return try {
            val sdf = SimpleDateFormat("yyyy-MM-dd'T'HH:mm:ss'Z'", Locale.US)
            sdf.timeZone = TimeZone.getTimeZone("UTC")
            val date = sdf.parse(publishedAt)
            
            val outputFormat = SimpleDateFormat("MMMM dd, yyyy", Locale.US)
            date?.let { outputFormat.format(it) } ?: publishedAt
        } catch (e: Exception) {
            Log.e(TAG, "Failed to parse publishedAt: $publishedAt", e)
            publishedAt
        }
    }
    
    // Save news to internal storage (called by CentralizedFirebaseService)
    fun saveNewsToFile(newsList: List<NewsData>) {
        try {
            val file = File(context.filesDir, "news.json")
            val newsArray = JSONArray()
            
            for (news in newsList) {
                val newsObject = JSONObject()
                newsObject.put("title", news.title)
                newsObject.put("date", news.date)
                newsObject.put("author", news.author)
                newsObject.put("content", news.content)
                newsArray.put(newsObject)
            }
            
            file.writeText(newsArray.toString())
            
            // Clear cache to force reload from file
            cachedNews = null
            
        } catch (e: Exception) {
            Log.e(TAG, "❌ Failed to save news to file")
        }
    }
    
    /**
     * RACE SCHEDULE DATA METHODS
     */
    fun getRaceScheduleData(): List<RaceData> {
        return try {
            // First try to load from internal storage (fresh data)
            val file = File(context.filesDir, "race_schedule.json")
            if (file.exists()) {
                val jsonString = file.readText()
                val jsonObject = JSONObject(jsonString)
                
                try {
                    // Parse sessions from practice_times, quali_time, and race_time
                    val sessions = mutableListOf<SessionData>()
                
                // Add practice sessions (regular weekends have 3, sprint weekends have 1)
                if (jsonObject.has("practice_times")) {
                    val practiceArray = jsonObject.getJSONArray("practice_times")
                    for (i in 0 until practiceArray.length()) {
                        val practice = practiceArray.getJSONObject(i)
                        sessions.add(SessionData(
                            title = practice.getString("session"),
                            dateStart = convertGMTToLocal(practice.getString("date_start"))
                        ))
                    }
                }
                
                // Add sprint qualifying session if available (for sprint weekends only)
                if (jsonObject.has("sprint_quali_time")) {
                    val sprintQuali = jsonObject.getJSONObject("sprint_quali_time")
                    sessions.add(SessionData(
                        title = "Sprint Qualifying",
                        dateStart = convertGMTToLocal(sprintQuali.getString("date_start"))
                    ))
                }
                
                // Add sprint session if available (for sprint weekends only)
                if (jsonObject.has("sprint_time") && !jsonObject.isNull("sprint_time")) {
                    val sprint = jsonObject.getJSONObject("sprint_time")
                    sessions.add(SessionData(
                        title = "Sprint",
                        dateStart = convertGMTToLocal(sprint.getString("date_start"))
                    ))
                }
                
                // Add qualifying session
                if (jsonObject.has("quali_time")) {
                    val quali = jsonObject.getJSONObject("quali_time")
                    sessions.add(SessionData(
                        title = "Qualifying",
                        dateStart = convertGMTToLocal(quali.getString("date_start"))
                    ))
                }
                
                // Add race session
                if (jsonObject.has("race_time")) {
                    val race = jsonObject.getJSONObject("race_time")
                    sessions.add(SessionData(
                        title = "Race",
                        dateStart = convertGMTToLocal(race.getString("date_start"))
                    ))
                }
                
                val race = RaceData(
                    circuit = jsonObject.getString("circuit_short_name"),
                    interval = jsonObject.getString("event_interval"),
                    time = jsonObject.optString("time", ""),
                    track = jsonObject.optString("track_name", ""),
                    country = jsonObject.getString("country"),
                    flag = jsonObject.optString("flag", "🏁"),
                    number = jsonObject.optString("race_number", "1"),
                    sessions = sessions
                )
                
                    return listOf(race)
                } catch (e: Exception) {
                    Log.e(TAG, "❌ Failed to parse race schedule from internal storage", e)
                    Log.e(TAG, "❌ Error details: ${e.message}")
                    // Fall through to backup file
                }
            } else {
                Log.d(TAG, "📁 race_schedule.json not found in internal storage")
            }
            
            // Fallback to backup file in res/raw
            Log.d(TAG, "📁 race_schedule.json not found in internal storage, using backup file")
            val inputStream = context.resources.openRawResource(
                context.resources.getIdentifier("race_schedule_backup", "raw", context.packageName)
            )
            val jsonString = inputStream.bufferedReader().use { it.readText() }
            val jsonObject = JSONObject(jsonString)
            
            // Parse sessions from practice_times, quali_time, and race_time
            val sessions = mutableListOf<SessionData>()
            
            // Add practice sessions (regular weekends have 3, sprint weekends have 1)
            if (jsonObject.has("practice_times")) {
                val practiceArray = jsonObject.getJSONArray("practice_times")
                for (i in 0 until practiceArray.length()) {
                    val practice = practiceArray.getJSONObject(i)
                    sessions.add(SessionData(
                        title = practice.getString("session"),
                        dateStart = convertGMTToLocal(practice.getString("date_start"))
                    ))
                }
            }
            
            // Add sprint qualifying session if available (for sprint weekends only)
            if (jsonObject.has("sprint_quali_time")) {
                val sprintQuali = jsonObject.getJSONObject("sprint_quali_time")
                sessions.add(SessionData(
                    title = "Sprint Qualifying",
                    dateStart = convertGMTToLocal(sprintQuali.getString("date_start"))
                ))
            }
            
            // Add sprint session if available (for sprint weekends only)
            if (jsonObject.has("sprint_time") && !jsonObject.isNull("sprint_time")) {
                val sprint = jsonObject.getJSONObject("sprint_time")
                sessions.add(SessionData(
                    title = "Sprint",
                    dateStart = convertGMTToLocal(sprint.getString("date_start"))
                ))
            }
            
            // Add qualifying session
            if (jsonObject.has("quali_time")) {
                val qualiTime = jsonObject.getJSONObject("quali_time")
                sessions.add(SessionData(
                    title = "Qualifying",
                    dateStart = convertGMTToLocal(qualiTime.getString("date_start"))
                ))
            }
            
            // Add race session
            if (jsonObject.has("race_time")) {
                val raceTime = jsonObject.getJSONObject("race_time")
                sessions.add(SessionData(
                    title = "Race",
                    dateStart = convertGMTToLocal(raceTime.getString("date_start"))
                ))
            }
            
            val race = RaceData(
                circuit = jsonObject.getString("circuit_short_name"),
                interval = jsonObject.getString("event_interval"),
                time = "12:00", // Default time
                track = jsonObject.getString("track_name"),
                country = jsonObject.getString("country"),
                flag = "🇸🇬", // Default flag
                number = jsonObject.getString("race_number"),
                sessions = sessions
            )
            
            listOf(race)
            
        } catch (e: Exception) {
            Log.e(TAG, "❌ Failed to load race schedule data")
            getFallbackRaces()
        }
    }
    
    /**
     * QUOTES DATA METHODS
     */
    fun getRandomQuote(): Quote {
        val quotes = getAllQuotes()
        return if (quotes.isNotEmpty()) {
            val randomQuote = quotes.random()
            Log.d(TAG, "🎯 Selected quote: '${randomQuote.text.take(50)}...' by ${randomQuote.driver ?: randomQuote.author}")
            randomQuote
        } else {
            val randomQuote = getFallbackQuotes().random()
            Log.d(TAG, "🎯 Selected quote: '${randomQuote.text.take(50)}...' by ${randomQuote.driver ?: randomQuote.author}")
            randomQuote
        }
    }
    
    private fun getAllQuotes(): List<Quote> {
        // Return cached quotes if available
        if (cachedQuotes != null) {
            return cachedQuotes!!
        }
        
        // Load quotes from file
        val quotes = loadQuotesFromFile()
        
        // Cache the result
        cachedQuotes = quotes
        
        return quotes
    }
    
    // Save quotes to internal storage (called by CentralizedFirebaseService)
    fun saveQuotesToFile(quotes: List<Quote>) {
        try {
            val file = File(context.filesDir, "quotes.json")
            val quotesArray = JSONArray()
            
            for (quote in quotes) {
                val quoteObject = JSONObject()
                quoteObject.put("quote", quote.text)
                quoteObject.put("driver", quote.driver)
                quoteObject.put("author", quote.author)
                quotesArray.put(quoteObject)
            }
            
            file.writeText(quotesArray.toString())
            
            // Clear cache to force reload from file
            cachedQuotes = null
            
        } catch (e: Exception) {
            Log.e(TAG, "❌ Failed to save quotes to file")
        }
    }
    
    // Save drivers to internal storage (called by CentralizedFirebaseService)
    fun saveDriversToFile(drivers: List<Map<String, Any>>) {
        try {
            val file = File(context.filesDir, "drivers.json")
            val driversArray = JSONArray()
            
            for (driver in drivers) {
                val driverObject = JSONObject()
                driverObject.put("name", driver["name"] ?: "")
                driverObject.put("team", driver["team"] ?: "")
                driverObject.put("points", driver["points"] ?: "")
                driverObject.put("position", driver["position"] ?: "")
                driverObject.put("flag", driver["flag"] ?: "")
                driverObject.put("wins", driver["wins"] ?: "")
                driverObject.put("podiums", driver["podiums"] ?: "")
                driverObject.put("poles", driver["poles"] ?: "")
                driverObject.put("driver_number", driver["driver_number"] ?: "")
                driverObject.put("team_colour", driver["team_colour"] ?: "")
                driversArray.put(driverObject)
            }
            
            file.writeText(driversArray.toString())
            
        } catch (e: Exception) {
            Log.e(TAG, "❌ Failed to save drivers to file")
        }
    }
    
    // Save teams to internal storage (called by CentralizedFirebaseService)
    fun saveTeamsToFile(teams: List<Map<String, Any>>) {
        try {
            val file = File(context.filesDir, "teams.json")
            val teamsArray = JSONArray()
            
            for (team in teams) {
                val teamObject = JSONObject()
                teamObject.put("name", team["name"] ?: "")
                teamObject.put("points", team["points"] ?: "")
                teamObject.put("position", team["position"] ?: "")
                teamObject.put("team_colour", team["team_colour"] ?: "")
                teamObject.put("car_name", team["car_name"] ?: "")
                teamObject.put("wins", team["wins"] ?: "")
                teamObject.put("podiums", team["podiums"] ?: "")
                teamObject.put("poles", team["poles"] ?: "")
                
                // Handle teammates_names array
                val teammates = team["teammates_names"] as? List<String> ?: emptyList()
                val teammatesArray = JSONArray()
                for (teammate in teammates) {
                    teammatesArray.put(teammate)
                }
                teamObject.put("teammates_names", teammatesArray)
                
                teamsArray.put(teamObject)
            }
            
            file.writeText(teamsArray.toString())
            
        } catch (e: Exception) {
            Log.e(TAG, "❌ Failed to save teams to file")
        }
    }
    
    // Save race schedule to internal storage (called by CentralizedFirebaseService)
    fun saveRaceScheduleToFile(raceSchedule: Map<String, Any>) {
        try {
            val file = File(context.filesDir, "race_schedule.json")
            val raceObject = JSONObject()
            
            // Copy all fields from the map
            for ((key, value) in raceSchedule) {
                when (value) {
                    is String -> raceObject.put(key, value)
                    is Number -> raceObject.put(key, value)
                    is Boolean -> raceObject.put(key, value)
                    is List<*> -> {
                        val array = JSONArray()
                        for (item in value) {
                            when (item) {
                                is Map<*, *> -> {
                                    val obj = JSONObject()
                                    for ((subKey, subValue) in item as Map<String, Any>) {
                                        obj.put(subKey, subValue)
                                    }
                                    array.put(obj)
                                }
                                else -> array.put(item)
                            }
                        }
                        raceObject.put(key, array)
                    }
                    is Map<*, *> -> {
                        val obj = JSONObject()
                        for ((subKey, subValue) in value as Map<String, Any>) {
                            obj.put(subKey, subValue)
                        }
                        raceObject.put(key, obj)
                    }
                }
            }
            
            file.writeText(raceObject.toString())
            
        } catch (e: Exception) {
            Log.e(TAG, "❌ Failed to save race schedule to file")
        }
    }
    
    // Load quotes from internal storage or Android resource files
    private fun loadQuotesFromFile(): List<Quote> {
        return try {
            // First try to load from internal storage (fresh data)
            val localFile = File(context.filesDir, "quotes.json")
            if (localFile.exists()) {
                val jsonString = localFile.readText()
                val quotesArray = JSONArray(jsonString)
                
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
                
                return quotes
            }
            
            // Fallback to backup file in res/raw
            Log.d(TAG, "📁 quotes.json not found in internal storage, using backup file")
            val inputStream = context.resources.openRawResource(
                context.resources.getIdentifier("quotes_backup", "raw", context.packageName)
            )
            val jsonString = inputStream.bufferedReader().use { it.readText() }
            val quotesArray = JSONArray(jsonString)
            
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
            
            quotes
            
        } catch (e: Exception) {
            // Fallback to backup file
            try {
                Log.d(TAG, "📁 quotes.json not found, trying backup file")
                val backupInputStream = context.resources.openRawResource(
                    context.resources.getIdentifier("quotes_backup", "raw", context.packageName)
                )
                val backupJsonString = backupInputStream.bufferedReader().use { it.readText() }
                val backupQuotesArray = JSONArray(backupJsonString)
                
                val quotes = mutableListOf<Quote>()
                for (i in 0 until backupQuotesArray.length()) {
                    val quoteObject = backupQuotesArray.getJSONObject(i)
                    val quote = Quote(
                        text = quoteObject.optString("quote", ""),
                        driver = quoteObject.optString("driver", ""),
                        author = quoteObject.optString("author", "")
                    )
                    if (quote.text.isNotEmpty()) {
                        quotes.add(quote)
                    }
                }
                
                quotes
                
            } catch (e2: Exception) {
                Log.e(TAG, "❌ Failed to load quotes from files")
                emptyList()
            }
        }
    }
    
    // Get fallback quotes when no data is available
    private fun getFallbackQuotes(): List<Quote> {
        return listOf(
            Quote("If you no longer go for a gap that exists, you're no longer a racing driver.", "Ayrton Senna", "Ayrton Senna"),
            Quote("Still I Rise.", "Lewis Hamilton", "Lewis Hamilton"),
            Quote("Just leave me alone, I know what I'm doing", "Kimi Räikkönen", "Kimi Räikkönen")
        )
    }
    
    /**
     * FALLBACK DATA METHODS
     */
    private fun getFallbackDrivers(): List<DriverData> {
        return try {
            // Load from backup resource file
            val inputStream = context.resources.openRawResource(
                context.resources.getIdentifier("drivers_backup", "raw", context.packageName)
            )
            val jsonString = inputStream.bufferedReader().use { it.readText() }
            val jsonArray = JSONArray(jsonString)
            
            val drivers = mutableListOf<DriverData>()
            for (i in 0 until jsonArray.length()) {
                val driverObject = jsonArray.getJSONObject(i)
                val driver = DriverData(
                    name = driverObject.getString("name"),
                    team = driverObject.getString("team"),
                    points = driverObject.getString("points"),
                    position = driverObject.getString("position"),
                    flag = "", // No flag in backup data
                    wins = driverObject.getString("wins"),
                    podiums = driverObject.getString("podiums"),
                    poles = driverObject.getString("poles"),
                    driver_number = driverObject.getString("driver_number"),
                    team_colour = driverObject.getString("team_colour")
                )
                drivers.add(driver)
            }
            drivers
        } catch (e: Exception) {
            Log.e(TAG, "Error loading backup drivers data")
            emptyList()
        }
    }
    
    private fun getFallbackRaces(): List<RaceData> {
        return try {
            // Load from backup resource file
            val inputStream = context.resources.openRawResource(
                context.resources.getIdentifier("race_schedule_backup", "raw", context.packageName)
            )
            val jsonString = inputStream.bufferedReader().use { it.readText() }
            val jsonObject = JSONObject(jsonString)
            
            // Parse sessions from backup data too
            val sessions = mutableListOf<SessionData>()
            
            // Add practice sessions (regular weekends have 3, sprint weekends have 1)
            if (jsonObject.has("practice_times")) {
                val practiceArray = jsonObject.getJSONArray("practice_times")
                for (i in 0 until practiceArray.length()) {
                    val practice = practiceArray.getJSONObject(i)
                    sessions.add(SessionData(
                        title = practice.getString("session"),
                        dateStart = convertGMTToLocal(practice.getString("date_start"))
                    ))
                }
            }
            
            // Add sprint qualifying session if available (for sprint weekends only)
            if (jsonObject.has("sprint_quali_time")) {
                val sprintQuali = jsonObject.getJSONObject("sprint_quali_time")
                sessions.add(SessionData(
                    title = "Sprint Qualifying",
                    dateStart = convertGMTToLocal(sprintQuali.getString("date_start"))
                ))
            }
            
            // Add sprint session if available (for sprint weekends only)
            if (jsonObject.has("sprint_time") && !jsonObject.isNull("sprint_time")) {
                val sprint = jsonObject.getJSONObject("sprint_time")
                sessions.add(SessionData(
                    title = "Sprint",
                    dateStart = convertGMTToLocal(sprint.getString("date_start"))
                ))
            }
            
            // Add qualifying session
            if (jsonObject.has("quali_time")) {
                val qualiTime = jsonObject.getJSONObject("quali_time")
                sessions.add(SessionData(
                    title = "Qualifying",
                    dateStart = convertGMTToLocal(qualiTime.getString("date_start"))
                ))
            }
            
            // Add race session
            if (jsonObject.has("race_time")) {
                val raceTime = jsonObject.getJSONObject("race_time")
                sessions.add(SessionData(
                    title = "Race",
                    dateStart = convertGMTToLocal(raceTime.getString("date_start"))
                ))
            }
            
            val race = RaceData(
                circuit = jsonObject.getString("circuit_short_name"),
                interval = jsonObject.getString("event_interval"),
                time = "12:00", // Default time
                track = jsonObject.getString("track_name"),
                country = jsonObject.getString("country"),
                flag = "🇸🇬", // Default flag
                number = jsonObject.getString("race_number"),
                sessions = sessions
            )
            listOf(race)
        } catch (e: Exception) {
            Log.e(TAG, "Error loading backup race data")
            emptyList()
        }
    }
    
    private fun getFallbackTeams(): List<TeamData> {
        return try {
            // Load from backup resource file
            val inputStream = context.resources.openRawResource(
                context.resources.getIdentifier("teams_backup", "raw", context.packageName)
            )
            val jsonString = inputStream.bufferedReader().use { it.readText() }
            val jsonArray = JSONArray(jsonString)
            
            val teams = mutableListOf<TeamData>()
            for (i in 0 until jsonArray.length()) {
                val teamObject = jsonArray.getJSONObject(i)
                val team = TeamData(
                    name = teamObject.getString("name"),
                    points = teamObject.getString("points"),
                    position = teamObject.getString("position"),
                    team_colour = teamObject.getString("team_colour"),
                    car_name = teamObject.getString("car_name"),
                    wins = teamObject.getString("wins"),
                    podiums = teamObject.getString("podiums"),
                    poles = teamObject.getString("poles"),
                    teammates_names = emptyList()
                )
                teams.add(team)
            }
            teams
        } catch (e: Exception) {
            Log.e(TAG, "Error loading backup teams data")
            emptyList()
        }
    }
    
    private fun getFallbackNews(): NewsData {
        return NewsData(
            title = "FIA Announces New Regulations",
            date = "2025-10-11",
            author = "F1 News Team",
            content = "The FIA has revealed significant updates to technical regulations for the upcoming season."
        )
    }
    
    private fun getFallbackNewsList(): List<NewsData> {
        return listOf(
            NewsData(
                title = "FIA Announces New Regulations",
                date = "October 11, 2025",
                author = "F1 News Team",
                content = "The FIA has revealed significant updates to technical regulations for the upcoming season."
            ),
            NewsData(
                title = "Season Review: A Historic Championship",
                date = "October 10, 2025",
                author = "F1 News Team",
                content = "Looking back at one of the most competitive seasons in Formula 1 history."
            ),
            NewsData(
                title = "Driver Market Moves",
                date = "October 9, 2025",
                author = "F1 Insider",
                content = "Latest updates on driver transfers and contract negotiations for the upcoming season."
            )
        )
    }
    
    /**
     * LEGEND DRIVERS DATA METHODS
     */
    fun getLegendDriversData(): List<LegendDriverData> {
        return try {
            val inputStream = context.resources.openRawResource(
                context.resources.getIdentifier("legend_drivers", "raw", context.packageName)
            )
            val jsonString = inputStream.bufferedReader().use { it.readText() }
            val jsonArray = JSONArray(jsonString)
            
            val legendDrivers = mutableListOf<LegendDriverData>()
            for (i in 0 until jsonArray.length()) {
                val driverObject = jsonArray.getJSONObject(i)
                val legendDriver = LegendDriverData(
                    id = driverObject.getString("id"),
                    legendFirstName = driverObject.getString("legendFirstName"),
                    legendLastName = driverObject.getString("legendLastName"),
                    nbWdc = driverObject.getString("nbWdc"),
                    careerPoints = driverObject.getString("careerPoints"),
                    wins = driverObject.getString("wins"),
                    podiums = driverObject.getString("podiums"),
                    poles = driverObject.getString("poles"),
                    legendColor = driverObject.getString("legendColor")
                )
                legendDrivers.add(legendDriver)
            }
            legendDrivers
        } catch (e: Exception) {
            Log.e(TAG, "Error loading legend drivers data")
            emptyList()
        }
    }
    
    /**
     * LEGEND TEAMS DATA METHODS
     */
    fun getLegendTeamsData(): List<LegendTeamData> {
        return try {
            val inputStream = context.resources.openRawResource(
                context.resources.getIdentifier("legend_teams", "raw", context.packageName)
            )
            val jsonString = inputStream.bufferedReader().use { it.readText() }
            val jsonArray = JSONArray(jsonString)
            
            val legendTeams = mutableListOf<LegendTeamData>()
            for (i in 0 until jsonArray.length()) {
                val teamObject = jsonArray.getJSONObject(i)
                val legendTeam = LegendTeamData(
                    id = teamObject.getString("id"),
                    legendTeamName = teamObject.getString("legendTeamName"),
                    nbWdc = teamObject.getString("nbWdc"),
                    nbWcc = teamObject.getString("nbWcc"),
                    wins = teamObject.getString("wins"),
                    podiums = teamObject.getString("podiums"),
                    poles = teamObject.getString("poles"),
                    legendTeamColor = teamObject.getString("legendTeamColor")
                )
                legendTeams.add(legendTeam)
            }
            legendTeams
        } catch (e: Exception) {
            Log.e(TAG, "Error loading legend teams data")
            emptyList()
        }
    }

    /**
     * Convert GMT/UTC time string to local timezone
     */
    private fun convertGMTToLocal(gmtTimeString: String): String {
        return try {
            // Parse as GMT/UTC time first
            val gmtFormat = SimpleDateFormat("yyyy-MM-dd'T'HH:mm:ss'Z'", Locale.getDefault())
            gmtFormat.timeZone = TimeZone.getTimeZone("GMT")
            
            val gmtDate = gmtFormat.parse(gmtTimeString)
            if (gmtDate != null) {
                // Convert to local timezone
                val localFormat = SimpleDateFormat("yyyy-MM-dd'T'HH:mm:ss", Locale.getDefault())
                localFormat.format(gmtDate)
            } else {
                gmtTimeString // Fallback to original
            }
        } catch (e: Exception) {
            Log.e(TAG, "❌ Failed to convert GMT time: $gmtTimeString", e)
            gmtTimeString // Fallback to original
        }
    }
}

// Data classes
data class DriverData(
    val name: String,
    val team: String,
    val points: String,
    val position: String,
    val flag: String,
    val wins: String,
    val podiums: String,
    val poles: String,
    val driver_number: String,
    val team_colour: String
)

data class TeamData(
    val name: String,
    val points: String,
    val position: String,
    val team_colour: String,
    val car_name: String,
    val wins: String,
    val podiums: String,
    val poles: String,
    val teammates_names: List<String>
)

data class Quote(
    val text: String,
    val driver: String?,
    val author: String?
)

data class LegendDriverData(
    val id: String,
    val legendFirstName: String,
    val legendLastName: String,
    val nbWdc: String,
    val careerPoints: String,
    val wins: String,
    val podiums: String,
    val poles: String,
    val legendColor: String
)

data class LegendTeamData(
    val id: String,
    val legendTeamName: String,
    val nbWdc: String,
    val nbWcc: String,
    val wins: String,
    val podiums: String,
    val poles: String,
    val legendTeamColor: String
)

data class RaceData(
    val circuit: String,
    val interval: String,
    val time: String,
    val track: String,
    val country: String,
    val flag: String,
    val number: String,
    val sessions: List<SessionData> = emptyList()
) {
    // Computed properties for widget compatibility
    val name: String get() = circuit
    val date: String get() = interval
    val raceNumber: String get() = number
    val circuitName: String get() = track
    val location: String get() = country
}

data class SessionData(
    val title: String,
    val dateStart: String
)

data class NewsData(
    val title: String,
    val date: String,
    val author: String,
    val content: String
)
