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

class LegendTeamWidgetConfigureActivity : Activity() {
    private var appWidgetId = AppWidgetManager.INVALID_APPWIDGET_ID
    private lateinit var teamListView: ListView
    private lateinit var prefs: SharedPreferences

    private val legendTeams = mutableListOf<LegendTeam>()

    data class LegendTeam(
        val id: String,
        val name: String,
        val wdc: String,
        val wcc: String,
        val wins: String,
        val podiums: String,
        val poles: String,
        val legendTeamColor: String,
        val imageRes: Int
    )

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        
        setResult(RESULT_CANCELED)
        setContentView(R.layout.legend_team_widget_configure)
        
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

        prefs = getSharedPreferences("LegendTeamWidgetPrefs", Context.MODE_PRIVATE)
        
        // Load legend teams data
        loadLegendTeamsData()
        
        setupUI()
    }

    private fun loadLegendTeamsData() {
        try {
            val legendTeamsData = UnifiedDataService.getInstance(this).getLegendTeamsData()
            legendTeams.clear()
            legendTeams.addAll(legendTeamsData.map { teamData ->
                LegendTeam(
                    id = teamData.id,
                    name = teamData.legendTeamName,
                    wdc = teamData.nbWdc,
                    wcc = teamData.nbWcc,
                    wins = teamData.wins,
                    podiums = teamData.podiums,
                    poles = teamData.poles,
                    legendTeamColor = teamData.legendTeamColor,
                    imageRes = ImageResourceUtils.getLegendTeamImageResource(teamData.id)
                )
            })
            Log.d("LegendTeamWidgetConfigure", "✅ Loaded ${legendTeams.size} legend teams from JSON")
        } catch (e: Exception) {
            Log.e("LegendTeamWidgetConfigure", "❌ Failed to load legend teams data", e)
        }
    }

    private fun setupUI() {
        teamListView = findViewById(R.id.team_list_view)
        val adapter = LegendTeamAdapter(this, legendTeams) { selectedTeam ->
            saveWidgetConfiguration(selectedTeam)
        }
        teamListView.adapter = adapter
    }

    private fun saveWidgetConfiguration(selectedTeam: LegendTeam) {
        val editor = prefs.edit()
        editor.putString("legend_team_id_$appWidgetId", selectedTeam.id)
        editor.putString("legend_team_name_$appWidgetId", selectedTeam.name)
        editor.putString("legend_team_wdc_$appWidgetId", selectedTeam.wdc)
        editor.putString("legend_team_wcc_$appWidgetId", selectedTeam.wcc)
        editor.putString("legend_team_wins_$appWidgetId", selectedTeam.wins)
        editor.putString("legend_team_podiums_$appWidgetId", selectedTeam.podiums)
        editor.putString("legend_team_poles_$appWidgetId", selectedTeam.poles)
        editor.putString("legend_team_color_$appWidgetId", selectedTeam.legendTeamColor)
        editor.putInt("legend_team_image_$appWidgetId", selectedTeam.imageRes)
        editor.apply()

        val appWidgetManager = AppWidgetManager.getInstance(this)
        LegendTeamWidget().onUpdate(this, appWidgetManager, intArrayOf(appWidgetId))

        Toast.makeText(this, "Legend team widget configured!", Toast.LENGTH_SHORT).show()

        val resultValue = Intent()
        resultValue.putExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, appWidgetId)
        setResult(RESULT_OK, resultValue)
        finish()
    }
    
}
