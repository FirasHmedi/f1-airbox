package com.widgis.carswidgis

import android.app.Activity
import android.appwidget.AppWidgetManager
import android.content.Context
import android.content.Intent
import android.content.SharedPreferences
import android.os.Bundle
import android.widget.ListView
import android.widget.Toast

class TeamWidgetConfigureActivity : Activity() {
    private var appWidgetId = AppWidgetManager.INVALID_APPWIDGET_ID
    private lateinit var teamListView: ListView
    private lateinit var prefs: SharedPreferences

    // Team data
    private val teams = listOf(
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
    )

    data class Team(
        val id: String,
        val name: String,
        val car: String,
        val drivers: String,
        val position: String,
        val points: String,
        val wins: String,
        val podiums: String,
        val poles: String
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
        setupUI()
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
