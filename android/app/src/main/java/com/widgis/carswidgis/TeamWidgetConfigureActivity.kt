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
        
        val intent = intent
        val extras = intent.extras
        
        // Check if launched from app (no widget ID yet)
        val launchedFromApp = extras?.getBoolean("LAUNCHED_FROM_APP", false) ?: false
        
        if (!launchedFromApp) {
            // Normal flow from home screen - widget ID must exist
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

        setContentView(R.layout.team_widget_configure)
        prefs = getSharedPreferences("TeamWidgetPrefs", Context.MODE_PRIVATE)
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
        val appWidgetManager = AppWidgetManager.getInstance(this)
        val launchedFromApp = intent?.getBooleanExtra("LAUNCHED_FROM_APP", false) ?: false
        
        if (launchedFromApp && android.os.Build.VERSION.SDK_INT >= android.os.Build.VERSION_CODES.O) {
            // Launched from app - store selection temporarily, then request pin
            if (appWidgetManager.isRequestPinAppWidgetSupported) {
                
                val tempPrefs = getSharedPreferences("TempTeamSelection", Context.MODE_PRIVATE)
                val editor = tempPrefs.edit()
                editor.putString("temp_team_id", selectedTeam.id)
                editor.putString("temp_team_name", selectedTeam.name)
                editor.putString("temp_team_car", selectedTeam.car)
                editor.putString("temp_team_drivers", selectedTeam.drivers)
                editor.putString("temp_team_position", selectedTeam.position)
                editor.putString("temp_team_points", selectedTeam.points)
                editor.putString("temp_team_wins", selectedTeam.wins)
                editor.putString("temp_team_podiums", selectedTeam.podiums)
                editor.putString("temp_team_poles", selectedTeam.poles)
                editor.putString("temp_team_colour", selectedTeam.teamColour)
                editor.putInt("temp_team_image", selectedTeam.imageRes)
                editor.apply()
                
                Log.d("TeamWidgetConfigure", "Stored temp selection: ${selectedTeam.name}")
                
                val callbackIntent = Intent(this, WidgetPinReceiver::class.java)
                callbackIntent.action = AppWidgetManager.ACTION_APPWIDGET_UPDATE
                
                val callbackPendingIntent = android.app.PendingIntent.getBroadcast(
                    this,
                    0,
                    callbackIntent,
                    android.app.PendingIntent.FLAG_UPDATE_CURRENT or android.app.PendingIntent.FLAG_MUTABLE
                )
                
                val myProvider = ComponentName(this, TeamWidget::class.java)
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

            TeamWidget().onUpdate(this, appWidgetManager, intArrayOf(appWidgetId))

            Toast.makeText(this, "Team widget configured!", Toast.LENGTH_SHORT).show()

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
