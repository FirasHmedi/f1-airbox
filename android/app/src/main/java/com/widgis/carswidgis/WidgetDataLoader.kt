package com.widgis.carswidgis

import android.content.Context
import android.util.Log
import org.json.JSONArray
import org.json.JSONObject
import java.io.File

/**
 * Service to load widget data from JSON files saved by CentralizedFirebaseService
 */
class WidgetDataLoader private constructor(private val context: Context) {
    
    companion object {
        private const val TAG = "WidgetDataLoader"
        private var instance: WidgetDataLoader? = null
        
        fun getInstance(context: Context): WidgetDataLoader {
            return instance ?: synchronized(this) {
                instance ?: WidgetDataLoader(context.applicationContext).also { instance = it }
            }
        }
    }
    
    /**
     * Get drivers data from drivers.json
     */
    fun getDriversData(): List<DriverData> {
        return try {
            val file = File(context.filesDir, "drivers.json")
            Log.d(TAG, "📁 Looking for drivers.json at: ${file.absolutePath}")
            Log.d(TAG, "📁 File exists: ${file.exists()}")
            
            if (!file.exists()) {
                Log.d(TAG, "📁 drivers.json not found, using fallback data")
                return getFallbackDrivers()
            }
            
            val jsonString = file.readText()
            Log.d(TAG, "📁 JSON content length: ${jsonString.length}")
            Log.d(TAG, "📁 JSON content preview: ${jsonString.take(200)}...")
            
            val jsonObject = JSONObject(jsonString)
            val driversArray = jsonObject.getJSONArray("drivers")
            Log.d(TAG, "📁 Found ${driversArray.length()} drivers in JSON")
            
            val drivers = mutableListOf<DriverData>()
            for (i in 0 until driversArray.length()) {
                val driverObject = driversArray.getJSONObject(i)
                Log.d(TAG, "📁 Driver $i: ${driverObject.optString("name", "Unknown")} - Number: ${driverObject.optString("driver_number", "0")}")
                
                // Handle both JSON structures: with first_name/last_name or just name
                val fullName = driverObject.optString("name", "")
                val firstName = driverObject.optString("first_name", "")
                val lastName = driverObject.optString("last_name", "")
                
                // Use full name if available, otherwise build from first/last
                val driverName = if (fullName.isNotEmpty()) {
                    fullName
                } else if (firstName.isNotEmpty() && lastName.isNotEmpty()) {
                    "$firstName $lastName"
                } else {
                    "Unknown Driver"
                }
                
                val teamColour = driverObject.optString("team_colour", "#FFFFFF")
                Log.d(TAG, "🎨 Driver: $driverName - Team Color: $teamColour")
                
                val driver = DriverData(
                    name = driverName,
                    team = driverObject.optString("team", ""),
                    points = driverObject.optString("points", "0"),
                    position = driverObject.optString("position", "0"),
                    flag = driverObject.optString("flag", "🏁"),
                    wins = driverObject.optString("wins", "0"),
                    podiums = driverObject.optString("podiums", "0"),
                    poles = driverObject.optString("poles", "0"),
                    driverNumber = driverObject.optString("driver_number", "0"),
                    teamColour = teamColour
                )
                if (driver.name.isNotEmpty()) {
                    drivers.add(driver)
                }
            }
            
            Log.d(TAG, "📁 Loaded ${drivers.size} drivers from drivers.json")
            drivers
            
        } catch (e: Exception) {
            Log.e(TAG, "❌ Failed to load drivers data", e)
            getFallbackDrivers()
        }
    }
    
    /**
     * Get race schedule data from raceSchedule.json
     */
    fun getRaceScheduleData(): List<RaceData> {
        return try {
            val file = File(context.filesDir, "raceSchedule.json")
            if (!file.exists()) {
                Log.d(TAG, "📁 raceSchedule.json not found, using fallback data")
                return getFallbackRaces()
            }
            
            val jsonString = file.readText()
            val jsonObject = JSONObject(jsonString)
            val racesArray = jsonObject.getJSONArray("races")
            
            val races = mutableListOf<RaceData>()
            for (i in 0 until racesArray.length()) {
                val raceObject = racesArray.getJSONObject(i)
                // Parse sessions array
                val sessionsList = mutableListOf<SessionData>()
                val sessionsArray = raceObject.optJSONArray("sessions")
                sessionsArray?.let {
                    for (i in 0 until it.length()) {
                        val sessionObject = it.optJSONObject(i)
                        sessionObject?.let { session ->
                            sessionsList.add(
                                SessionData(
                                    title = session.optString("title", ""),
                                    dateStart = session.optString("date_start", ""),
                                    dateEnd = session.optString("date_end", "")
                                )
                            )
                        }
                    }
                }
                
                val race = RaceData(
                    name = raceObject.optString("name", ""),
                    date = raceObject.optString("date", ""),
                    time = raceObject.optString("time", ""),
                    circuit = raceObject.optString("circuit", ""),
                    country = raceObject.optString("country", ""),
                    flag = raceObject.optString("flag", "🏁"),
                    raceNumber = raceObject.optString("raceNumber", "1"),
                    sessions = sessionsList
                )
                if (race.name.isNotEmpty()) {
                    races.add(race)
                }
            }
            
            Log.d(TAG, "📁 Loaded ${races.size} races from raceSchedule.json")
            races
            
        } catch (e: Exception) {
            Log.e(TAG, "❌ Failed to load race schedule data", e)
            getFallbackRaces()
        }
    }
    
    /**
     * Get teams data from teams.json
     */
    fun getTeamsData(): List<TeamData> {
        return try {
            val file = File(context.filesDir, "teams.json")
            if (!file.exists()) {
                Log.d(TAG, "📁 teams.json not found, using fallback data")
                return getFallbackTeams()
            }
            
            val jsonString = file.readText()
            val jsonObject = JSONObject(jsonString)
            val teamsArray = jsonObject.getJSONArray("teams")
            
            val teams = mutableListOf<TeamData>()
            for (i in 0 until teamsArray.length()) {
                val teamObject = teamsArray.getJSONObject(i)
                val teamColour = teamObject.optString("team_colour", "#FF0000")
                Log.d(TAG, "🎨 Team: ${teamObject.optString("name", "")} - Team Color: $teamColour")
                
                // Parse teammates names from JSON array
                Log.d(TAG, "🔍 Team ${teamObject.optString("name", "")} - All keys: ${teamObject.keys().asSequence().toList()}")
                Log.d(TAG, "🔍 Team ${teamObject.optString("name", "")} - teammates_names raw: ${teamObject.opt("teammates_names")}")
                
                val teammatesNamesArray = teamObject.optJSONArray("teammates_names")
                val teammatesNamesString = if (teammatesNamesArray != null && teammatesNamesArray.length() > 0) {
                    Log.d(TAG, "🔍 Found teammates_names array with ${teammatesNamesArray.length()} items")
                    val driver1 = teammatesNamesArray.optString(0, "")
                    val driver2 = teammatesNamesArray.optString(1, "")
                    Log.d(TAG, "🔍 Driver 1: '$driver1', Driver 2: '$driver2'")
                    if (driver1.isNotEmpty() && driver2.isNotEmpty()) {
                        "$driver1 | $driver2"
                    } else {
                        "Unknown Drivers"
                    }
                } else {
                    Log.d(TAG, "🔍 No teammates_names array found or empty")
                    "Unknown Drivers"
                }
                
                Log.d(TAG, "🏎️ Team: ${teamObject.optString("name", "")} - Drivers: $teammatesNamesString")
                
                val team = TeamData(
                    name = teamObject.optString("name", ""),
                    points = teamObject.optString("points", "0"),
                    position = teamObject.optString("position", "0"),
                    color = teamColour,
                    logo = teamObject.optString("logo", ""),
                    wins = teamObject.optString("wins", "0"),
                    podiums = teamObject.optString("podiums", "0"),
                    poles = teamObject.optString("poles", "0"),
                    carName = teamObject.optString("car_name", ""),
                    driversNumbers = teamObject.optString("drivers_numbers", ""),
                    teammatesNames = teammatesNamesString
                )
                if (team.name.isNotEmpty()) {
                    teams.add(team)
                }
            }
            
            Log.d(TAG, "📁 Loaded ${teams.size} teams from teams.json")
            teams
            
        } catch (e: Exception) {
            Log.e(TAG, "❌ Failed to load teams data", e)
            getFallbackTeams()
        }
    }
    
    // Fallback data methods
    private fun getFallbackDrivers(): List<DriverData> {
        return listOf(
            DriverData("Max Verstappen", "Red Bull Racing", "575", "1", "🇳🇱", "19", "35", "12", "1", "#1E41FF"),
            DriverData("Sergio Pérez", "Red Bull Racing", "285", "2", "🇲🇽", "2", "15", "3", "11", "#1E41FF"),
            DriverData("Charles Leclerc", "Ferrari", "406", "3", "🇲🇨", "3", "20", "5", "16", "#DC143C"),
            DriverData("Carlos Sainz", "Ferrari", "302", "4", "🇪🇸", "2", "18", "4", "55", "#DC143C"),
            DriverData("Lando Norris", "McLaren", "302", "5", "🇬🇧", "2", "18", "4", "4", "#FF8700"),
            DriverData("Oscar Piastri", "McLaren", "302", "6", "🇦🇺", "2", "18", "4", "81", "#FF8700"),
            DriverData("Lewis Hamilton", "Mercedes", "302", "7", "🇬🇧", "2", "18", "4", "44", "#00D2BE"),
            DriverData("George Russell", "Mercedes", "302", "8", "🇬🇧", "2", "18", "4", "63", "#00D2BE"),
            DriverData("Fernando Alonso", "Aston Martin", "302", "9", "🇪🇸", "2", "18", "4", "14", "#006F62"),
            DriverData("Lance Stroll", "Aston Martin", "302", "10", "🇨🇦", "2", "18", "4", "18", "#006F62"),
            DriverData("Pierre Gasly", "Alpine", "302", "11", "🇫🇷", "2", "18", "4", "10", "#0090FF"),
            DriverData("Esteban Ocon", "Alpine", "302", "12", "🇫🇷", "2", "18", "4", "31", "#0090FF"),
            DriverData("Alex Albon", "Williams", "302", "13", "🇹🇭", "2", "18", "4", "23", "#005AFF"),
            DriverData("Logan Sargeant", "Williams", "302", "14", "🇺🇸", "2", "18", "4", "2", "#005AFF"),
            DriverData("Daniel Ricciardo", "Racing Bulls", "302", "15", "🇦🇺", "2", "18", "4", "3", "#1E41FF"),
            DriverData("Yuki Tsunoda", "Racing Bulls", "302", "16", "🇯🇵", "2", "18", "4", "22", "#1E41FF"),
            DriverData("Valtteri Bottas", "Sauber", "302", "17", "🇫🇮", "2", "18", "4", "77", "#9B0000"),
            DriverData("Zhou Guanyu", "Sauber", "302", "18", "🇨🇳", "2", "18", "4", "24", "#9B0000"),
            DriverData("Kevin Magnussen", "Haas", "302", "19", "🇩🇰", "2", "18", "4", "20", "#FFFFFF"),
            DriverData("Nico Hülkenberg", "Haas", "302", "20", "🇩🇪", "2", "18", "4", "27", "#FFFFFF")
        )
    }
    
    private fun getFallbackRaces(): List<RaceData> {
        return listOf(
            RaceData("BAHRAIN", "03 - 05 MAR", "15:00", "SAKHIR", "BAHRAIN", "🇧🇭", "1"),
            RaceData("SAUDI ARABIA", "07 - 09 MAR", "18:00", "JEDDAH", "SAUDI ARABIA", "🇸🇦", "2"),
            RaceData("AUSTRALIA", "21 - 24 MAR", "05:00", "MELBOURNE", "AUSTRALIA", "🇦🇺", "3")
        )
    }
    
    private fun getFallbackTeams(): List<TeamData> {
        return listOf(
            TeamData("RED BULL RACING", "860", "1", "#1E41FF", "", "19", "35", "12"),
            TeamData("FERRARI", "406", "2", "#DC143C", "", "3", "20", "5"),
            TeamData("MCLAREN", "302", "3", "#FF8700", "", "2", "18", "4")
        )
    }
}

// Data classes
data class DriverData(
    val name: String,
    val team: String,
    val points: String,
    val position: String,
    val flag: String,
    val wins: String = "0",
    val podiums: String = "0",
    val poles: String = "0",
    val driverNumber: String = "0",
    val teamColour: String = "#FFFFFF"
)

data class RaceData(
    val name: String,
    val date: String,
    val time: String,
    val circuit: String,
    val country: String,
    val flag: String,
    val raceNumber: String,
    val sessions: List<SessionData> = emptyList()
)

data class SessionData(
    val title: String,
    val dateStart: String,
    val dateEnd: String
)

data class TeamData(
    val name: String,
    val points: String,
    val position: String,
    val color: String,
    val logo: String,
    val wins: String = "0",
    val podiums: String = "0",
    val poles: String = "0",
    val carName: String = "",
    val driversNumbers: String = "",
    val teammatesNames: String = ""
)
