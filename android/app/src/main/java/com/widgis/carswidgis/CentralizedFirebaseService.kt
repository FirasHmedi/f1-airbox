package com.widgis.carswidgis

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.util.Log
import com.google.firebase.database.FirebaseDatabase
import org.json.JSONArray
import org.json.JSONObject
import java.io.File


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
            service.fetchWidgetsData(context, "manual")
        }
        
        /**
         * Test Firebase connection (for debugging)
         */
        fun testFirebaseConnection(context: Context) {
            Log.d(TAG, "🧪 TEST: Testing Firebase connection...")
            val database = FirebaseDatabase.getInstance("https://widgis-default-rtdb.europe-west1.firebasedatabase.app/")
            
            database.reference.get().addOnCompleteListener { task ->
                if (task.isSuccessful) {
                    Log.d(TAG, "✅ TEST: Firebase connection successful!")
                    val snapshot = task.result
                    Log.d(TAG, "📊 TEST: Root data exists: ${snapshot.exists()}")
                    if (snapshot.exists()) {
                        Log.d(TAG, "📋 TEST: Available keys: ${snapshot.children.map { it.key }}")
                    }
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
     * Fetch quotes data only
     */
    private fun fetchQuotesData(context: Context, source: String) {
        if (isFetching) {
            Log.d(TAG, "⏳ Already fetching Firebase data, skipping duplicate request")
            return
        }
        
        isFetching = true
        Log.d(TAG, "📡 [$source] Fetching quotes from Firebase...")
        
        val database = FirebaseDatabase.getInstance("https://widgis-default-rtdb.europe-west1.firebasedatabase.app/")
        val dataService = WidgetDataService.getInstance(context)
        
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
                            Log.d(TAG, "📊 [$source] Processing ${quotesArray.size} quotes from Firebase array...")
                            
                            val processedQuotes = quotesArray.mapNotNull { quoteData ->
                                val quote = quoteData["quote"] as? String
                                val driver = quoteData["driver"] as? String
                                val author = quoteData["author"] as? String
                                
                                if (quote != null) {
                                    Log.d(TAG, "📝 [$source] Added quote: '${quote.take(50)}...' by ${driver ?: author}")
                                    Quote(quote, driver, author)
                                } else null
                            }
                            
                            if (processedQuotes.isNotEmpty()) {
                                // Save to local file using WidgetDataService
                                dataService.saveQuotesToFile(processedQuotes)
                                
                                // Update quote widgets
                                updateQuoteWidgets(context)
                                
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
                                    Log.d(TAG, "📊 [$source] Processing ${quotes.size} quotes from Firebase map...")
                                    
                                    val processedQuotes = quotes.mapNotNull { quoteData ->
                                        val quote = quoteData["quote"] as? String
                                        val driver = quoteData["driver"] as? String
                                        val author = quoteData["author"] as? String
                                        
                                        if (quote != null) {
                                            Log.d(TAG, "📝 [$source] Added quote: '${quote.take(50)}...' by ${driver ?: author}")
                                            Quote(quote, driver, author)
                                        } else null
                                    }
                                    
                                    if (processedQuotes.isNotEmpty()) {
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
     * Fetch widgets data only (drivers, raceSchedule, teams)
     */
    private fun fetchWidgetsData(context: Context, source: String) {
        Log.d(TAG, "📡 [$source] Fetching widgets data from Firebase...")
        
        val database = FirebaseDatabase.getInstance("https://widgis-default-rtdb.europe-west1.firebasedatabase.app/")
        
        // Fetch drivers data
        fetchDriversData(database, context, source)
        
        // Fetch race schedule data
        fetchRaceScheduleData(database, context, source)
        
        // Fetch teams data
        fetchTeamsData(database, context, source)
    }
    
    private fun fetchDriversData(database: FirebaseDatabase, context: Context, source: String) {
        Log.d(TAG, "📡 [$source] Starting Firebase drivers fetch...")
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
                            Log.d(TAG, "📊 [$source] Processing ${driversArray.size} drivers from Firebase array...")
                            saveDriversData(context, driversArray)
                            
                            // Update driver widgets
                            updateDriverWidgets(context)
                            
                            Log.d(TAG, "✅ [$source] SUCCESS: Fetched and saved drivers data!")
                        } else {
                            Log.w(TAG, "⚠️ [$source] No drivers array found in Firebase")
                        }
                    } catch (e: Exception) {
                        Log.e(TAG, "❌ [$source] Failed to parse drivers data", e)
                        Log.d(TAG, "🔍 [$source] Exception details: ${e.message}")
                    }
                } else {
                    Log.w(TAG, "⚠️ [$source] No drivers data found in Firebase")
                }
            } else {
                Log.e(TAG, "❌ [$source] Failed to fetch drivers from Firebase", task.exception)
                Log.e(TAG, "❌ [$source] Exception details: ${task.exception?.message}")
                Log.e(TAG, "❌ [$source] Exception type: ${task.exception?.javaClass?.simpleName}")
            }
        }
    }
    
    private fun fetchRaceScheduleData(database: FirebaseDatabase, context: Context, source: String) {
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
                            
                            // Look for nested races array first
                            val nestedRaces = raceScheduleObject["races"] as? List<Map<String, Any>>
                            if (nestedRaces != null && nestedRaces.isNotEmpty()) {
                                Log.d(TAG, "📊 [$source] Processing ${nestedRaces.size} races from nested structure...")
                                saveRaceScheduleData(context, nestedRaces)
                                
                                // Update race schedule widgets
                                updateRaceScheduleWidgets(context)
                                
                                // Update countdown widgets
                                updateCountdownWidgets(context)
                                
                                Log.d(TAG, "✅ [$source] SUCCESS: Fetched and saved race schedule data from nested structure!")
                            } else {
                                Log.w(TAG, "⚠️ [$source] No nested races array found, treating as single race object...")
                                
                                // Treat the single race object as an array with one item
                                val singleRace = listOf(raceScheduleObject)
                                Log.d(TAG, "📊 [$source] Processing 1 race from single race object...")
                                saveRaceScheduleData(context, singleRace)
                                
                                // Update race schedule widgets
                                updateRaceScheduleWidgets(context)
                                
                                // Update countdown widgets
                                updateCountdownWidgets(context)
                                
                                Log.d(TAG, "✅ [$source] SUCCESS: Fetched and saved single race data!")
                            }
                        } else {
                            Log.w(TAG, "⚠️ [$source] No race schedule object found in Firebase")
                        }
                    } catch (e: Exception) {
                        Log.e(TAG, "❌ [$source] Failed to parse race schedule data", e)
                        Log.d(TAG, "🔍 [$source] Exception details: ${e.message}")
                    }
                } else {
                    Log.w(TAG, "⚠️ [$source] No race schedule data found in Firebase")
                }
            } else {
                Log.e(TAG, "❌ [$source] Failed to fetch race schedule from Firebase", task.exception)
            }
        }
    }
    
    private fun fetchTeamsData(database: FirebaseDatabase, context: Context, source: String) {
        database.reference.child("widgets").child("teams").get().addOnCompleteListener { task ->
            if (task.isSuccessful) {
                val snapshot = task.result
                Log.d(TAG, "📊 [$source] Firebase teams snapshot exists: ${snapshot.exists()}")

                if (snapshot.exists()) {
                    try {
                        // Try to parse as direct array first (teams is ArrayList)
                        val teamsData = snapshot.getValue(object : com.google.firebase.database.GenericTypeIndicator<List<Map<String, Any>>>() {})
                        
                        if (teamsData != null && teamsData.isNotEmpty()) {
                            Log.d(TAG, "📊 [$source] Processing ${teamsData.size} teams from Firebase array...")
                            saveTeamsData(context, teamsData)
                            
                            // Update team widgets
                            updateTeamWidgets(context)
                            
                            Log.d(TAG, "✅ [$source] SUCCESS: Fetched and saved teams data!")
                        } else {
                            Log.w(TAG, "⚠️ [$source] No teams array found in Firebase, trying object structure...")
                            
                            // Try to parse as object with nested teams
                            val teamsObject = snapshot.getValue(object : com.google.firebase.database.GenericTypeIndicator<Map<String, Any>>() {})
                            if (teamsObject != null) {
                                Log.d(TAG, "📊 [$source] Found teams object with keys: ${teamsObject.keys}")
                                
                                // Look for nested teams array
                                val nestedTeams = teamsObject["teams"] as? List<Map<String, Any>>
                                if (nestedTeams != null && nestedTeams.isNotEmpty()) {
                                    Log.d(TAG, "📊 [$source] Processing ${nestedTeams.size} teams from nested structure...")
                                    saveTeamsData(context, nestedTeams)
                                    Log.d(TAG, "✅ [$source] SUCCESS: Fetched and saved teams data from nested structure!")
                                } else {
                                    Log.w(TAG, "⚠️ [$source] No nested teams array found in object")
                                }
                            } else {
                                Log.w(TAG, "⚠️ [$source] No teams object found in Firebase")
                            }
                        }
                    } catch (e: Exception) {
                        Log.e(TAG, "❌ [$source] Failed to parse teams data", e)
                        Log.d(TAG, "🔍 [$source] Exception details: ${e.message}")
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
     * Save drivers data to local storage
     */
    private fun saveDriversData(context: Context, driversData: List<Map<String, Any>>) {
        try {
            val file = File(context.filesDir, "drivers.json")
            val jsonObject = JSONObject()
            val driversArray = JSONArray()
            
            for (driver in driversData) {
                Log.d(TAG, "🔍 Processing driver data: $driver")
                
                val driverObject = JSONObject()
                driverObject.put("name", driver["name"])
                driverObject.put("team", driver["team"])
                driverObject.put("points", driver["points"])
                driverObject.put("position", driver["position"])
                driverObject.put("flag", driver["flag"])
                
                // Add missing fields that exist in Firebase database
                driverObject.put("driver_number", driver["driver_number"])
                driverObject.put("first_name", driver["first_name"])
                driverObject.put("last_name", driver["last_name"])
                driverObject.put("wins", driver["wins"])
                driverObject.put("podiums", driver["podiums"])
                driverObject.put("poles", driver["poles"])
                driverObject.put("team_colour", driver["team_colour"])
                driverObject.put("acronym", driver["acronym"])
                
                Log.d(TAG, "🔍 Saved driver: ${driver["name"]} - Number: ${driver["driver_number"]} - Color: ${driver["team_colour"]}")
                driversArray.put(driverObject)
            }
            
            jsonObject.put("drivers", driversArray)
            file.writeText(jsonObject.toString())
            
            Log.d(TAG, "💾 Saved ${driversData.size} drivers to drivers.json")
        } catch (e: Exception) {
            Log.e(TAG, "❌ Failed to save drivers data", e)
        }
    }
    
    /**
     * Save race schedule data to local storage
     */
    private fun saveRaceScheduleData(context: Context, raceScheduleData: List<Map<String, Any>>) {
        try {
            val file = File(context.filesDir, "raceSchedule.json")
            val jsonObject = JSONObject()
            val racesArray = JSONArray()
            
            for (race in raceScheduleData) {
                Log.d(TAG, "🔍 [startup] Raw race data keys: ${race.keys}")
                Log.d(TAG, "🔍 [startup] Raw race data: $race")
                
                val raceObject = JSONObject()
                raceObject.put("name", race["track_name"] ?: race["name"] ?: "Race")
                raceObject.put("date", race["event_interval"] ?: race["date"] ?: "")
                // Handle race_time as an object with date_start and date_end
                val raceTime = race["race_time"]
                if (raceTime != null && raceTime is Map<*, *>) {
                    val raceTimeMap = raceTime as Map<String, Any>
                    val gmtTime = raceTimeMap["date_start"]?.toString() ?: ""
                    val localTime = convertToLocalTime(gmtTime)
                    raceObject.put("time", localTime)
                    Log.d(TAG, "🔍 [startup] Race time: GMT=$gmtTime -> Local=$localTime")
                } else {
                    val gmtTime = race["race_time"]?.toString() ?: race["time"]?.toString() ?: ""
                    val localTime = convertToLocalTime(gmtTime)
                    raceObject.put("time", localTime)
                    Log.d(TAG, "🔍 [startup] Race time (simple): GMT=$gmtTime -> Local=$localTime")
                }
                raceObject.put("circuit", race["circuit_short_name"] ?: race["circuit"] ?: "")
                raceObject.put("country", race["country"] ?: "")
                raceObject.put("flag", "🏁") // Default flag since not in Firebase
                
                val raceNumber = race["race_number"] ?: "1"
                Log.d(TAG, "🔍 [startup] Race number from Firebase: '$raceNumber'")
                raceObject.put("raceNumber", raceNumber) // Dynamic race number
                
                // Parse practice_times array for sessions
                val practiceTimes = race["practice_times"] as? List<Map<String, Any>>
                if (practiceTimes != null) {
                    Log.d(TAG, "🔍 [startup] Found ${practiceTimes.size} practice sessions")
                    val sessionsArray = JSONArray()
                    
                    for (session in practiceTimes) {
                        val sessionObject = JSONObject()
                        sessionObject.put("title", session["session"] ?: "Session")
                        
                        // Convert GMT times to local time
                        val gmtStart = session["date_start"]?.toString() ?: ""
                        val gmtEnd = session["date_end"]?.toString() ?: ""
                        val localStart = convertToLocalTime(gmtStart)
                        val localEnd = convertToLocalTime(gmtEnd)
                        
                        sessionObject.put("date_start", localStart)
                        sessionObject.put("date_end", localEnd)
                        sessionsArray.put(sessionObject)
                        Log.d(TAG, "🔍 [startup] Session: ${session["session"]} - GMT: $gmtStart -> Local: $localStart")
                    }
                    
                    // Add qualifying time if available
                    val qualiTime = race["quali_time"]
                    if (qualiTime != null) {
                        val qualiObject = JSONObject()
                        qualiObject.put("title", "Qualifying")
                        
                        // Handle quali_time as an object with date_start and date_end
                        if (qualiTime is Map<*, *>) {
                            val qualiTimeMap = qualiTime as Map<String, Any>
                            
                            // Convert GMT times to local time
                            val gmtStart = qualiTimeMap["date_start"]?.toString() ?: ""
                            val gmtEnd = qualiTimeMap["date_end"]?.toString() ?: ""
                            val localStart = convertToLocalTime(gmtStart)
                            val localEnd = convertToLocalTime(gmtEnd)
                            
                            qualiObject.put("date_start", localStart)
                            qualiObject.put("date_end", localEnd)
                            Log.d(TAG, "🔍 [startup] Qualifying: GMT=$gmtStart -> Local=$localStart")
                        } else {
                            // Fallback for simple string value
                            val gmtTime = qualiTime.toString()
                            val localTime = convertToLocalTime(gmtTime)
                            qualiObject.put("date_start", localTime)
                            qualiObject.put("date_end", localTime)
                            Log.d(TAG, "🔍 [startup] Qualifying (simple): GMT=$gmtTime -> Local=$localTime")
                        }
                        
                        sessionsArray.put(qualiObject)
                    }
                    
                    // Add race time as a session if available
                    val raceTime = race["race_time"]
                    if (raceTime != null) {
                        val raceObject_session = JSONObject()
                        raceObject_session.put("title", "Race")
                        
                        // Handle race_time as an object with date_start and date_end
                        if (raceTime is Map<*, *>) {
                            val raceTimeMap = raceTime as Map<String, Any>
                            
                            // Convert GMT times to local time
                            val gmtStart = raceTimeMap["date_start"]?.toString() ?: ""
                            val gmtEnd = raceTimeMap["date_end"]?.toString() ?: ""
                            val localStart = convertToLocalTime(gmtStart)
                            val localEnd = convertToLocalTime(gmtEnd)
                            
                            raceObject_session.put("date_start", localStart)
                            raceObject_session.put("date_end", localEnd)
                            Log.d(TAG, "🔍 [startup] Race: GMT=$gmtStart -> Local=$localStart")
                        } else {
                            // Fallback for simple string value
                            val gmtTime = raceTime.toString()
                            val localTime = convertToLocalTime(gmtTime)
                            raceObject_session.put("date_start", localTime)
                            raceObject_session.put("date_end", localTime)
                            Log.d(TAG, "🔍 [startup] Race (simple): GMT=$gmtTime -> Local=$localTime")
                        }
                        
                        sessionsArray.put(raceObject_session)
                    }
                    
                    raceObject.put("sessions", sessionsArray)
                }
                
                racesArray.put(raceObject)
            }
            
            jsonObject.put("races", racesArray)
            file.writeText(jsonObject.toString())
            
            Log.d(TAG, "💾 Saved ${raceScheduleData.size} races to raceSchedule.json")
        } catch (e: Exception) {
            Log.e(TAG, "❌ Failed to save race schedule data", e)
        }
    }
    
    /**
     * Save teams data to local storage
     */
    private fun saveTeamsData(context: Context, teamsData: List<Map<String, Any>>) {
        try {
            val file = File(context.filesDir, "teams.json")
            val jsonObject = JSONObject()
            val teamsArray = JSONArray()
            
            for (team in teamsData) {
                Log.d(TAG, "🔍 Processing team data: $team")
                Log.d(TAG, "🔍 Team keys: ${team.keys}")
                Log.d(TAG, "🔍 teammates_names raw: ${team["teammates_names"]}")
                
                val teamObject = JSONObject()
                teamObject.put("name", team["name"])
                teamObject.put("points", team["points"])
                teamObject.put("position", team["position"])
                teamObject.put("team_colour", team["team_colour"])
                teamObject.put("car_name", team["car_name"])
                teamObject.put("wins", team["wins"])
                teamObject.put("podiums", team["podiums"])
                teamObject.put("poles", team["poles"])
                teamObject.put("drivers_numbers", team["drivers_numbers"])
                
                // Handle teammates_names - it might be a List or already a JSONArray
                val teammatesNames = team["teammates_names"]
                if (teammatesNames is List<*>) {
                    val teammatesArray = JSONArray()
                    for (name in teammatesNames) {
                        teammatesArray.put(name)
                    }
                    teamObject.put("teammates_names", teammatesArray)
                    Log.d(TAG, "🔍 Converted List to JSONArray: $teammatesArray")
                } else {
                    teamObject.put("teammates_names", teammatesNames)
                    Log.d(TAG, "🔍 Put teammates_names as-is: $teammatesNames")
                }
                
                teamObject.put("logo", team["logo"])
                
                Log.d(TAG, "🔍 Saved team: ${team["name"]} - Points: ${team["points"]} - Color: ${team["team_colour"]}")
                teamsArray.put(teamObject)
            }
            
            jsonObject.put("teams", teamsArray)
            file.writeText(jsonObject.toString())
            
            Log.d(TAG, "💾 Saved ${teamsData.size} teams to teams.json")
        } catch (e: Exception) {
            Log.e(TAG, "❌ Failed to save teams data", e)
        }
    }
    
    
    /**
     * Check Firebase versions and fetch only changed data (both startup and periodic)
     */
    private fun checkVersionAndFetchIfNeeded(context: Context, source: String) {
        // Initialize Firebase with explicit database URL
        val database = FirebaseDatabase.getInstance("https://widgis-default-rtdb.europe-west1.firebasedatabase.app/")
        val prefs = context.getSharedPreferences("f1_widget_data", Context.MODE_PRIVATE)
        
        Log.d(TAG, "🔍 [$source] Checking Firebase versions...")
        Log.d(TAG, "🌐 [$source] Firebase URL: ${database.app.options.databaseUrl}")
        
        // Test Firebase connection first
        testFirebaseConnection(database, source)
        
        // Check quotes version
        checkQuotesVersion(database, prefs, context, source)
        
        // Check widgets version  
        checkWidgetsVersion(database, prefs, context, source)
    }
    
    private fun testFirebaseConnection(database: FirebaseDatabase, source: String) {
        Log.d(TAG, "🧪 [$source] Testing Firebase connection...")
        database.reference.get().addOnCompleteListener { task ->
            if (task.isSuccessful) {
                Log.d(TAG, "✅ [$source] Firebase connection successful!")
                val snapshot = task.result
                Log.d(TAG, "📊 [$source] Root data exists: ${snapshot.exists()}")
                if (snapshot.exists()) {
                    Log.d(TAG, "📋 [$source] Available keys: ${snapshot.children.map { it.key }}")
                }
            } else {
                Log.e(TAG, "❌ [$source] Firebase connection failed", task.exception)
            }
        }
    }
    
    private fun checkQuotesVersion(database: FirebaseDatabase, prefs: android.content.SharedPreferences, context: Context, source: String) {
        Log.d(TAG, "🔍 [$source] Checking quotes version from Firebase...")
        Log.d(TAG, "🌐 [$source] Firebase URL: ${database.app.options.databaseUrl}")
        
        database.reference.child("quotesVersion").get().addOnCompleteListener { task ->
            Log.d(TAG, "📡 [$source] Firebase query completed - Success: ${task.isSuccessful}")
            
            if (task.isSuccessful) {
                val snapshot = task.result
                Log.d(TAG, "📊 [$source] Snapshot exists: ${snapshot.exists()}")
                
                if (snapshot.exists()) {
                    val remoteVersion = snapshot.getValue(String::class.java)
                    val localVersion = prefs.getString("quotes_version", "")
                    
                    Log.d(TAG, "📈 [$source] Quotes - Remote: '$remoteVersion', Local: '$localVersion'")
                    
                    // Check if we need to fetch data (version changed OR no local data file exists)
                    val dataFile = File(context.filesDir, "data.json")
                    val needsDataFetch = remoteVersion != null && (remoteVersion != localVersion || !dataFile.exists())
                    
                    if (needsDataFetch) {
                        if (remoteVersion != localVersion) {
                            Log.d(TAG, "🚀 [$source] QUOTES VERSION CHANGED! Updating from '$localVersion' to '$remoteVersion'")
                        } else {
                            Log.d(TAG, "📥 [$source] No local data file found, fetching initial data...")
                        }
                        
                        // Save version immediately to prevent duplicate fetches
                        prefs.edit().putString("quotes_version", remoteVersion).apply()
                        Log.d(TAG, "🏷️ [$source] Updated quotes version to: $remoteVersion")
                        
                        // Fetch quotes data only
                        fetchQuotesData(context, source)
                    } else {
                        Log.d(TAG, "✅ [$source] Quotes version unchanged and data file exists - using cached data")
                    }
                } else {
                    Log.w(TAG, "⚠️ [$source] No quotesVersion found in Firebase database")
                }
            } else {
                Log.e(TAG, "❌ [$source] Failed to check quotes version", task.exception)
                Log.e(TAG, "❌ [$source] Exception details: ${task.exception?.message}")
            }
        }.addOnFailureListener { exception ->
            Log.e(TAG, "❌ [$source] Firebase query failed", exception)
        }
    }
    
    private fun checkWidgetsVersion(database: FirebaseDatabase, prefs: android.content.SharedPreferences, context: Context, source: String) {
        Log.d(TAG, "🔍 [$source] Checking widgets version from Firebase...")
        
        database.reference.child("widgetsVersion").get().addOnCompleteListener { task ->
            Log.d(TAG, "📡 [$source] Widgets Firebase query completed - Success: ${task.isSuccessful}")
            
            if (task.isSuccessful) {
                val snapshot = task.result
                Log.d(TAG, "📊 [$source] Widgets snapshot exists: ${snapshot.exists()}")
                
                if (snapshot.exists()) {
                    val remoteVersion = snapshot.getValue(String::class.java)
                    val localVersion = prefs.getString("widgets_version", "")
                    
                    Log.d(TAG, "📈 [$source] Widgets - Remote: '$remoteVersion', Local: '$localVersion'")
                    
                    // Check if we need to fetch data (version changed OR no local widget files exist)
                    val driversFile = File(context.filesDir, "drivers.json")
                    val raceScheduleFile = File(context.filesDir, "raceSchedule.json")
                    val teamsFile = File(context.filesDir, "teams.json")
                    val needsDataFetch = remoteVersion != null && (
                        remoteVersion != localVersion || 
                        !driversFile.exists() || 
                        !raceScheduleFile.exists() || 
                        !teamsFile.exists()
                    )
                    
                    if (needsDataFetch) {
                        if (remoteVersion != localVersion) {
                            Log.d(TAG, "🚀 [$source] WIDGETS VERSION CHANGED! Updating from '$localVersion' to '$remoteVersion'")
                        } else {
                            Log.d(TAG, "📥 [$source] Missing widget data files, fetching initial data...")
                            Log.d(TAG, "📁 [$source] Drivers file exists: ${driversFile.exists()}")
                            Log.d(TAG, "📁 [$source] RaceSchedule file exists: ${raceScheduleFile.exists()}")
                            Log.d(TAG, "📁 [$source] Teams file exists: ${teamsFile.exists()}")
                        }
                        
                        // Save version immediately to prevent duplicate fetches
                        prefs.edit().putString("widgets_version", remoteVersion).apply()
                        Log.d(TAG, "🏷️ [$source] Updated widgets version to: $remoteVersion")
                        
                        // Fetch widgets data only
                        fetchWidgetsData(context, source)
                    } else {
                        Log.d(TAG, "✅ [$source] Widgets version unchanged and all files exist - using cached data")
                    }
                } else {
                    Log.w(TAG, "⚠️ [$source] No widgetsVersion found in Firebase database")
                }
            } else {
                Log.e(TAG, "❌ [$source] Failed to check widgets version", task.exception)
                Log.e(TAG, "❌ [$source] Widgets exception details: ${task.exception?.message}")
            }
        }.addOnFailureListener { exception ->
            Log.e(TAG, "❌ [$source] Widgets Firebase query failed", exception)
        }
    }
    
    /**
     * Update all quote widgets when quotes data changes
     */
    private fun updateQuoteWidgets(context: Context) {
        try {
            val appWidgetManager = android.appwidget.AppWidgetManager.getInstance(context)
            val provider = android.content.ComponentName(context, com.widgis.carswidgis.QuoteWidget::class.java)
            val widgetIds = appWidgetManager.getAppWidgetIds(provider)
            
            if (widgetIds.isNotEmpty()) {
                val intent = android.content.Intent(context, com.widgis.carswidgis.QuoteWidget::class.java)
                intent.action = android.appwidget.AppWidgetManager.ACTION_APPWIDGET_UPDATE
                intent.putExtra(android.appwidget.AppWidgetManager.EXTRA_APPWIDGET_IDS, widgetIds)
                context.sendBroadcast(intent)
                Log.d(TAG, "🔄 Updated ${widgetIds.size} quote widgets")
            } else {
                Log.d(TAG, "🔄 No quote widgets found to update")
            }
        } catch (e: Exception) {
            Log.e(TAG, "❌ Failed to update quote widgets", e)
        }
    }
    
    /**
     * Update all driver widgets when drivers data changes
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
     * Update all team widgets when teams data changes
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
     * Convert GMT/UTC time to device local time
     */
    private fun convertToLocalTime(gmtTime: String): String {
        return try {
            if (gmtTime.isEmpty()) return gmtTime
            
            // Parse GMT time (ISO 8601 format)
            val gmtFormat = java.text.SimpleDateFormat("yyyy-MM-dd'T'HH:mm:ss'Z'", java.util.Locale.getDefault())
            gmtFormat.timeZone = java.util.TimeZone.getTimeZone("GMT")
            val gmtDate = gmtFormat.parse(gmtTime)
            
            if (gmtDate != null) {
                // Convert to local time
                val localFormat = java.text.SimpleDateFormat("yyyy-MM-dd'T'HH:mm:ss", java.util.Locale.getDefault())
                localFormat.timeZone = java.util.TimeZone.getDefault()
                localFormat.format(gmtDate)
            } else {
                gmtTime // Return original if parsing fails
            }
        } catch (e: Exception) {
            Log.w(TAG, "⚠️ Failed to convert time '$gmtTime' to local time: ${e.message}")
            gmtTime // Return original if conversion fails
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
}
