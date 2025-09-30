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
            if (!file.exists()) {
                Log.d(TAG, "📁 drivers.json not found, using fallback data")
                return getFallbackDrivers()
            }
            
            val jsonString = file.readText()
            
            val jsonObject = JSONObject(jsonString)
            val driversArray = jsonObject.getJSONArray("drivers")
            val drivers = mutableListOf<DriverData>()
            for (i in 0 until driversArray.length()) {
                val driverObject = driversArray.getJSONObject(i)
                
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
                return getFallbackTeams()
            }
            
            val jsonString = file.readText()
            val jsonObject = JSONObject(jsonString)
            val teamsArray = jsonObject.getJSONArray("teams")
            
            val teams = mutableListOf<TeamData>()
            for (i in 0 until teamsArray.length()) {
                val teamObject = teamsArray.getJSONObject(i)
                val teamColour = teamObject.optString("team_colour", "#FF0000")
                val teammatesNamesArray = teamObject.optJSONArray("teammates_names")
                val teammatesNamesString = if (teammatesNamesArray != null && teammatesNamesArray.length() > 0) {
                    val driver1 = teammatesNamesArray.optString(0, "")
                    val driver2 = teammatesNamesArray.optString(1, "")
                    if (driver1.isNotEmpty() && driver2.isNotEmpty()) {
                        "$driver1 | $driver2"
                    } else {
                        "Unknown Drivers"
                    }
                } else {
                    "Unknown Drivers"
                }
                
                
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
            DriverData("Oscar Piastri", "McLaren", "324", "1", "🇦🇺", "7", "12", "3", "81", "#F47600"),
            DriverData("Lando Norris", "McLaren", "299", "2", "🇬🇧", "5", "9", "2", "4", "#F47600"),
            DriverData("Max Verstappen", "Red Bull Racing", "255", "3", "🇳🇱", "4", "8", "4", "1", "#4781D7"),
            DriverData("George Russell", "Mercedes", "212", "4", "🇬🇧", "1", "7", "1", "63", "#00D7B6"),
            DriverData("Charles Leclerc", "Ferrari", "165", "5", "🇲🇨", "0", "5", "2", "16", "#ED1131"),
            DriverData("Lewis Hamilton", "Ferrari", "121", "6", "🇬🇧", "0", "0", "0", "44", "#ED1131"),
            DriverData("Kimi Antonelli", "Mercedes", "78", "7", "🇮🇹", "0", "1", "0", "12", "#00D7B6"),
            DriverData("Alexander Albon", "Williams", "70", "8", "🇹🇭", "0", "0", "0", "23", "#1868DB"),
            DriverData("Isack Hadjar", "Racing Bulls", "39", "9", "🇫🇷", "0", "1", "0", "6", "#6C98FF"),
            DriverData("Nico Hulkenberg", "Sauber", "37", "10", "🇩🇪", "0", "1", "0", "27", "#01C00E"),
            DriverData("Lance Stroll", "Aston Martin", "32", "11", "🇨🇦", "0", "0", "0", "18", "#229971"),
            DriverData("Carlos Sainz", "Williams", "31", "12", "🇪🇸", "0", "1", "0", "55", "#1868DB"),
            DriverData("Fernando Alonso", "Aston Martin", "30", "13", "🇪🇸", "0", "0", "0", "14", "#229971"),
            DriverData("Liam Lawson", "Racing Bulls", "30", "14", "🇳🇿", "0", "0", "0", "30", "#6C98FF"),
            DriverData("Esteban Ocon", "Haas", "28", "15", "🇫🇷", "0", "0", "0", "31", "#9C9FA2"),
            DriverData("Pierre Gasly", "Alpine", "20", "16", "🇫🇷", "0", "0", "0", "10", "#00A1E8"),
            DriverData("Yuki Tsunoda", "Red Bull Racing", "20", "17", "🇯🇵", "0", "0", "0", "22", "#4781D7"),
            DriverData("Gabriel Bortoleto", "Sauber", "18", "18", "🇧🇷", "0", "0", "0", "5", "#01C00E"),
            DriverData("Oliver Bearman", "Haas", "16", "19", "🇬🇧", "0", "0", "0", "87", "#9C9FA2"),
            DriverData("Franco Colapinto", "Alpine", "0", "20", "🇦🇷", "0", "0", "0", "43", "#00A1E8"),
            DriverData("Jack Doohan", "Alpine", "0", "21", "🇦🇺", "0", "0", "0", "21", "#00A1E8")
        )
    }
    
    private fun getFallbackRaces(): List<RaceData> {
        return listOf(
            RaceData("SINGAPORE", "03 - 05 OCT", "12:00", "MARINA BAY", "SINGAPORE", "🇸🇬", "18")
        )
    }
    
    private fun getFallbackTeams(): List<TeamData> {
        return listOf(
            TeamData("McLaren", "623", "1", "#F47600", "MCL38", "12", "21", "5"),
            TeamData("Mercedes", "290", "2", "#00D7B6", "W15", "1", "8", "1"),
            TeamData("Ferrari", "286", "3", "#ED1131", "SF-25", "0", "5", "2"),
            TeamData("Red Bull Racing", "275", "4", "#4781D7", "RB21", "4", "8", "4"),
            TeamData("Williams", "101", "5", "#1868DB", "FW47", "0", "1", "0"),
            TeamData("Racing Bulls", "72", "6", "#6C98FF", "VCARB 01", "0", "1", "0"),
            TeamData("Aston Martin", "62", "7", "#229971", "AMR25", "0", "0", "0"),
            TeamData("Sauber", "55", "8", "#01C00E", "C45", "0", "1", "0"),
            TeamData("Haas", "44", "9", "#9C9FA2", "VF-25", "0", "0", "0"),
            TeamData("Alpine", "20", "10", "#00A1E8", "A525", "0", "0", "0")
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
