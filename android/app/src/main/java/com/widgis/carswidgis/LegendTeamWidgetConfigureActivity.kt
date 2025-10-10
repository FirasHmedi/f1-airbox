package com.widgis.carswidgis

import android.app.Activity
import android.appwidget.AppWidgetManager
import android.content.ComponentName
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
        
        val intent = intent
        val extras = intent.extras
        
        val launchedFromApp = extras?.getBoolean("LAUNCHED_FROM_APP", false) ?: false
        
        if (!launchedFromApp) {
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
        }

        val isProUser = checkSubscriptionStatus()
        
        if (!isProUser) {
            redirectToMainApp()
            return
        }

        setContentView(R.layout.legend_team_widget_configure)
        prefs = getSharedPreferences("LegendTeamWidgetPrefs", Context.MODE_PRIVATE)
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
        val appWidgetManager = AppWidgetManager.getInstance(this)
        val launchedFromApp = intent?.getBooleanExtra("LAUNCHED_FROM_APP", false) ?: false
        
        if (launchedFromApp && android.os.Build.VERSION.SDK_INT >= android.os.Build.VERSION_CODES.O) {
            if (appWidgetManager.isRequestPinAppWidgetSupported) {
                
                val tempPrefs = getSharedPreferences("TempLegendTeamSelection", Context.MODE_PRIVATE)
                val editor = tempPrefs.edit()
                editor.putString("temp_legend_team_id", selectedTeam.id)
                editor.putString("temp_legend_team_name", selectedTeam.name)
                editor.putString("temp_legend_team_wdc", selectedTeam.wdc)
                editor.putString("temp_legend_team_wcc", selectedTeam.wcc)
                editor.putString("temp_legend_team_wins", selectedTeam.wins)
                editor.putString("temp_legend_team_podiums", selectedTeam.podiums)
                editor.putString("temp_legend_team_poles", selectedTeam.poles)
                editor.putString("temp_legend_team_color", selectedTeam.legendTeamColor)
                editor.putInt("temp_legend_team_image", selectedTeam.imageRes)
                editor.apply()
                
                Log.d("LegendTeamWidgetConfigure", "Stored temp selection: ${selectedTeam.name}")
                
                val callbackIntent = Intent(this, WidgetPinReceiver::class.java)
                callbackIntent.action = AppWidgetManager.ACTION_APPWIDGET_UPDATE
                
                val callbackPendingIntent = android.app.PendingIntent.getBroadcast(
                    this,
                    0,
                    callbackIntent,
                    android.app.PendingIntent.FLAG_UPDATE_CURRENT or android.app.PendingIntent.FLAG_MUTABLE
                )
                
                val myProvider = ComponentName(this, LegendTeamWidget::class.java)
                appWidgetManager.requestPinAppWidget(myProvider, null, callbackPendingIntent)
                
                Toast.makeText(this, "${selectedTeam.name} selected!", Toast.LENGTH_SHORT).show()
                finish()
            } else {
                Toast.makeText(this, "Widget pinning not supported on this device", Toast.LENGTH_SHORT).show()
                finish()
            }
        } else {
            // Normal flow from home screen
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

            LegendTeamWidget().onUpdate(this, appWidgetManager, intArrayOf(appWidgetId))

            Toast.makeText(this, "Legend team widget configured!", Toast.LENGTH_SHORT).show()

            val resultValue = Intent()
            resultValue.putExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, appWidgetId)
            setResult(RESULT_OK, resultValue)
            finish()
        }
    }

    private fun checkSubscriptionStatus(): Boolean {
        // Check subscription status from SharedPreferences
        val prefs = getSharedPreferences("IAPPrefs", Context.MODE_PRIVATE)
        return prefs.getBoolean("isProUser", false)
    }

    private fun redirectToMainApp() {
        // Show native Android dialog for subscription required
        showSubscriptionRequiredDialog()
    }

    private fun showSubscriptionRequiredDialog() {
        val builder = android.app.AlertDialog.Builder(this, android.R.style.Theme_Material_Dialog_Alert)
        
        // Create custom layout for the dialog
        val inflater = layoutInflater
        val dialogView = inflater.inflate(R.layout.subscription_required_dialog, null)
        
        // Set custom view
        builder.setView(dialogView)
        
        // Customize the dialog appearance
        builder.setCancelable(false)
        
        val dialog = builder.create()
        
        // Set custom window properties for better styling
        dialog.window?.let { window ->
            window.setBackgroundDrawableResource(android.R.color.transparent)
            window.setDimAmount(0.8f)
        }
        
        // Update the widget type badge for Legend Teams
        dialogView.findViewById<android.widget.TextView>(R.id.widget_type_badge)?.text = "F1 LEGEND TEAMS WIDGET"
        
        // Set up custom buttons
        dialogView.findViewById<android.widget.Button>(R.id.btn_upgrade)?.setOnClickListener {
            // Navigate to main app settings
            val intent = Intent(this, MainActivity::class.java)
            intent.flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP
            intent.putExtra("open_settings", true)
            startActivity(intent)
            dialog.dismiss()
            finish()
        }
        
        dialogView.findViewById<android.widget.Button>(R.id.btn_later)?.setOnClickListener {
            dialog.dismiss()
            finish()
        }
        
        dialog.show()
    }
    
}
