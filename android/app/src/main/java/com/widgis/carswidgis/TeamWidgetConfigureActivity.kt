package com.widgis.carswidgis

import android.app.Activity
import android.appwidget.AppWidgetManager
import android.content.Context
import android.content.Intent
import android.content.SharedPreferences
import android.os.Bundle
import android.util.Log
import android.widget.ListView
import android.widget.Toast
import org.json.JSONArray
import org.json.JSONObject
import java.io.File

class TeamWidgetConfigureActivity : Activity() {
    private var appWidgetId = AppWidgetManager.INVALID_APPWIDGET_ID
    private lateinit var teamListView: ListView
    private lateinit var prefs: SharedPreferences

    // Team data - will be loaded from JSON files
    private var teams = mutableListOf<Team>()

    data class Team(
        val id: String,
        val name: String,
        val car: String,
        val drivers: String,
        val position: String,
        val points: String,
        val wins: String,
        val podiums: String,
        val poles: String,
        val teamColour: String = "#FFFFFF"
    )

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        
        setResult(RESULT_CANCELED)
        setContentView(R.layout.team_widget_configure)
        
        val intent = intent
        val extras = intent.extras
        if (extras != null) {
            appWidgetId = extras.getInt(
                AppWidgetManager.EXTRA_APPWIDGET_ID,
                AppWidgetManager.INVALID_APPWIDGET_ID
            )
        }

        if (appWidgetId == AppWidgetManager.INVALID_APPWIDGET_ID) {
            finish()
            return
        }

        prefs = getSharedPreferences("TeamWidgetPrefs", Context.MODE_PRIVATE)
        
        // Load teams data from JSON files
        loadTeamsData()
        
        setupUI()
    }

    private fun loadTeamsData() {
        try {
            // Load from teams.json (saved by CentralizedFirebaseService)
            val teamsFile = File(filesDir, "teams.json")
            Log.d("TeamWidgetConfigure", "Looking for teams.json at: ${teamsFile.absolutePath}")
            Log.d("TeamWidgetConfigure", "File exists: ${teamsFile.exists()}")
            
            if (teamsFile.exists()) {
                val jsonString = teamsFile.readText()
                val jsonObject = JSONObject(jsonString)
                
                Log.d("TeamWidgetConfigure", "📄 Teams JSON keys: ${jsonObject.keys().asSequence().toList()}")
                
                if (jsonObject.has("teams")) {
                    val teamsArray = jsonObject.getJSONArray("teams")
                    teams.clear()
                    
                    Log.d("TeamWidgetConfigure", "Found ${teamsArray.length()} teams in teams.json")
                    
                    for (i in 0 until teamsArray.length()) {
                        val team = teamsArray.getJSONObject(i)
                        Log.d("TeamWidgetConfigure", "Team $i keys: ${team.keys().asSequence().toList()}")
                        Log.d("TeamWidgetConfigure", "Team $i: name=${team.optString("name", "NULL")}, car_name=${team.optString("car_name", "NULL")}")
                        
                        // Parse teammates names from Firebase array and format as 3-letter codes
                        val teammatesNames = team.optJSONArray("teammates_names")
                        val driversString = if (teammatesNames != null && teammatesNames.length() > 0) {
                            val driver1 = teammatesNames.optString(0, "")
                            val driver2 = teammatesNames.optString(1, "")
                            if (driver1.isNotEmpty() && driver2.isNotEmpty()) {
                                // Extract last name and get first 3 letters
                                val driver1Code = driver1.split(" ").lastOrNull()?.take(3)?.uppercase() ?: "UNK"
                                val driver2Code = driver2.split(" ").lastOrNull()?.take(3)?.uppercase() ?: "UNK"
                                "$driver1Code | $driver2Code"
                            } else {
                                "UNK | UNK"
                            }
                        } else {
                            "UNK | UNK"
                        }
                        
                        val teamColour = team.optString("team_colour", "#FFFFFF")
                        Log.d("TeamWidgetConfigure", "🎨 Team: ${team.optString("name", "")} - Team Color: $teamColour - Drivers: $driversString")
                        
                        teams.add(Team(
                            id = "team_$i",
                            name = team.optString("name", "Unknown Team"),
                            car = team.optString("car_name", "Unknown Car"),
                            drivers = driversString,
                            position = team.optString("position", "0"),
                            points = team.optString("points", "0"),
                            wins = team.optString("wins", "0"),
                            podiums = team.optString("podiums", "0"),
                            poles = team.optString("poles", "0"),
                            teamColour = teamColour
                        ))
                    }
                    Log.d("TeamWidgetConfigure", "✅ Loaded ${teams.size} teams from teams.json")
                    return
                }
            }
            
            // Fallback to hardcoded data if no JSON file
            Log.w("TeamWidgetConfigure", "⚠️ No teams.json found, using fallback data")
            teams.addAll(listOf(
                Team("redbull", "Red Bull Racing", "RB20", "VER | PER", "1", "0", "0", "0", "0"),
                Team("ferrari", "Ferrari", "SF-24", "LEC | SAI", "2", "0", "0", "0", "0"),
                Team("mclaren", "McLaren", "MCL38", "NOR | PIA", "3", "0", "0", "0", "0"),
                Team("mercedes", "Mercedes", "W15", "HAM | RUS", "4", "0", "0", "0", "0"),
                Team("astonmartin", "Aston Martin", "AMR24", "ALO | STR", "5", "0", "0", "0", "0"),
                Team("alpine", "Alpine", "A524", "GAS | OCO", "6", "0", "0", "0", "0"),
                Team("williams", "Williams", "FW46", "ALB | SAR", "7", "0", "0", "0", "0"),
                Team("racingbulls", "Racing Bulls", "VCARB 01", "RIC | TSU", "8", "0", "0", "0", "0"),
                Team("sauber", "Sauber", "C44", "BOT | ZHO", "9", "0", "0", "0", "0"),
                Team("haas", "Haas", "VF-24", "MAG | HUL", "10", "0", "0", "0", "0")
            ))
        } catch (e: Exception) {
            Log.e("TeamWidgetConfigure", "Failed to load teams data", e)
            // Use empty list, will show error in UI
        }
    }

    private fun setupUI() {
        teamListView = findViewById(R.id.team_list_view)
        val adapter = TeamAdapter(this, teams) { selectedTeam ->
            saveWidgetConfiguration(selectedTeam)
        }
        teamListView.adapter = adapter
    }

    private fun saveWidgetConfiguration(selectedTeam: Team) {
        val editor = prefs.edit()
        editor.putString("team_id_$appWidgetId", selectedTeam.id)
        editor.putString("team_name_$appWidgetId", selectedTeam.name)
        editor.putString("team_car_$appWidgetId", selectedTeam.car)
        editor.putString("team_drivers_$appWidgetId", selectedTeam.drivers)
        editor.putString("team_position_$appWidgetId", selectedTeam.position)
        editor.putString("team_points_$appWidgetId", selectedTeam.points)
        editor.putString("team_wins_$appWidgetId", selectedTeam.wins)
        editor.putString("team_podiums_$appWidgetId", selectedTeam.podiums)
        editor.putString("team_poles_$appWidgetId", selectedTeam.poles)
        editor.apply()

        val appWidgetManager = AppWidgetManager.getInstance(this)
        TeamWidget().onUpdate(this, appWidgetManager, intArrayOf(appWidgetId))

        Toast.makeText(this, "Team widget configured!", Toast.LENGTH_SHORT).show()

        val resultValue = Intent()
        resultValue.putExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, appWidgetId)
        setResult(RESULT_OK, resultValue)
        finish()
    }
}
