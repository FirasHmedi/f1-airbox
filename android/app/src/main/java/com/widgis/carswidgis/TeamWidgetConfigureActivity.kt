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
        val teamColour: String = "#FFFFFF",
        val imageRes: Int = R.drawable.ferrari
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
            // Use UnifiedDataService to load teams data (internal storage first, then backup)
            Log.d("TeamWidgetConfigure", "📁 Loading teams from UnifiedDataService...")
            val teamsData = UnifiedDataService.getInstance(this).getTeamsData()
            teams.clear()
            
            teams.addAll(teamsData.map { teamData ->
                // Format driver names to 3-letter codes
                val driversString = if (teamData.teammates_names.isNotEmpty()) {
                    if (teamData.teammates_names.size >= 2) {
                        val driver1Code = teamData.teammates_names[0].split(" ").lastOrNull()?.take(3)?.uppercase() ?: "UNK"
                        val driver2Code = teamData.teammates_names[1].split(" ").lastOrNull()?.take(3)?.uppercase() ?: "UNK"
                        "$driver1Code | $driver2Code"
                    } else {
                        teamData.teammates_names.joinToString(" | ")
                    }
                } else {
                    "UNK | UNK"
                }
                
                Log.d("TeamWidgetConfigure", "🎨 Team: ${teamData.name} - Team Color: ${teamData.team_colour} - Drivers: $driversString")
                
                Team(
                    id = teamData.name.lowercase().replace(" ", "").replace("-", ""),
                    name = teamData.name,
                    car = teamData.car_name,
                    drivers = driversString,
                    position = teamData.position,
                    points = teamData.points,
                    wins = teamData.wins,
                    podiums = teamData.podiums,
                    poles = teamData.poles,
                    teamColour = teamData.team_colour,
                    imageRes = ImageResourceUtils.getTeamImageResource(teamData.name)
                )
            })
            
            Log.d("TeamWidgetConfigure", "✅ Loaded ${teams.size} teams from UnifiedDataService")
            
        } catch (e: Exception) {
            Log.e("TeamWidgetConfigure", "❌ Failed to load teams data", e)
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
        editor.putString("team_colour_$appWidgetId", selectedTeam.teamColour)
        editor.putInt("team_image_$appWidgetId", selectedTeam.imageRes)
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
