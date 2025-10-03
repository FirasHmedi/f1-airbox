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

class DriverWidgetConfigureActivity : Activity() {
    private var appWidgetId = AppWidgetManager.INVALID_APPWIDGET_ID
    private lateinit var driverListView: ListView
    private lateinit var prefs: SharedPreferences

    // Driver data - will be loaded from JSON files
    private var drivers = mutableListOf<Driver>()

    data class Driver(
        val id: String,
        val firstName: String,
        val lastName: String,
        val name: String,
        val number: String,
        val team: String,
        val position: String,
        val points: String,
        val wins: String,
        val podiums: String,
        val poles: String,
        val teamColour: String = "#FFFFFF",
        val imageRes: Int = R.drawable.charles
    )

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        
        // Set the result to CANCELED initially
        setResult(RESULT_CANCELED)
        
        // Set the layout
        setContentView(R.layout.driver_widget_configure)
        
        // Find the widget id from the intent
        val intent = intent
        val extras = intent.extras
        if (extras != null) {
            appWidgetId = extras.getInt(
                AppWidgetManager.EXTRA_APPWIDGET_ID,
                AppWidgetManager.INVALID_APPWIDGET_ID
            )
        }

        // If this activity was started with an intent without an app widget ID, finish with an error
        if (appWidgetId == AppWidgetManager.INVALID_APPWIDGET_ID) {
            finish()
            return
        }

        // Initialize SharedPreferences
        prefs = getSharedPreferences("DriverWidgetPrefs", Context.MODE_PRIVATE)

        // Load drivers data from JSON files
        loadDriversData()
        
        // Setup UI
        setupUI()
    }

    private fun loadDriversData() {
        try {
            // Use UnifiedDataService to load drivers data (internal storage first, then backup)
            Log.d("DriverWidgetConfigure", "📁 Loading drivers from UnifiedDataService...")
            val driversData = UnifiedDataService.getInstance(this).getDriversData()
            drivers.clear()
            
            drivers.addAll(driversData.map { driverData ->
                // Split full name into first and last name
                val nameParts = driverData.name.split(" ")
                val firstName = nameParts.firstOrNull() ?: ""
                val lastName = nameParts.drop(1).joinToString(" ")
                
                Log.d("DriverWidgetConfigure", "🎨 Driver: ${driverData.name} - Team: ${driverData.team} - Color: ${driverData.team_colour}")
                
                Driver(
                    id = driverData.name.lowercase().replace(" ", "").replace("-", ""),
                    firstName = firstName,
                    lastName = lastName,
                    name = driverData.name,
                    number = driverData.driver_number,
                    team = driverData.team,
                    position = driverData.position,
                    points = driverData.points,
                    wins = driverData.wins,
                    podiums = driverData.podiums,
                    poles = driverData.poles,
                    teamColour = driverData.team_colour,
                    imageRes = ImageResourceUtils.getDriverImageResource(driverData.name)
                )
            })
            
            Log.d("DriverWidgetConfigure", "✅ Loaded ${drivers.size} drivers from UnifiedDataService")
            
        } catch (e: Exception) {
            Log.e("DriverWidgetConfigure", "❌ Failed to load drivers data", e)
            // Use empty list, will show error in UI
        }
    }
    

    private fun setupUI() {
        driverListView = findViewById(R.id.driver_list_view)

        // Create adapter for list view
        val adapter = DriverAdapter(this, drivers) { selectedDriver ->
            saveWidgetConfiguration(selectedDriver)
        }
        driverListView.adapter = adapter
    }

    private fun saveWidgetConfiguration(selectedDriver: Driver) {
        // Save the selected driver data to SharedPreferences
        val editor = prefs.edit()
        editor.putString("driver_id_$appWidgetId", selectedDriver.id)
        editor.putString("driver_name_$appWidgetId", "${selectedDriver.firstName} ${selectedDriver.lastName}")
        editor.putString("driver_number_$appWidgetId", selectedDriver.number)
        editor.putString("driver_team_$appWidgetId", selectedDriver.team)
        editor.putString("driver_position_$appWidgetId", selectedDriver.position)
        editor.putString("driver_points_$appWidgetId", selectedDriver.points)
        editor.putString("driver_wins_$appWidgetId", selectedDriver.wins)
        editor.putString("driver_podiums_$appWidgetId", selectedDriver.podiums)
        editor.putString("driver_poles_$appWidgetId", selectedDriver.poles)
        editor.putInt("driver_image_$appWidgetId", selectedDriver.imageRes)
        editor.apply()

        // Update the widget
        val appWidgetManager = AppWidgetManager.getInstance(this)
        DriverWidget().onUpdate(this, appWidgetManager, intArrayOf(appWidgetId))

        // Show success message
        Toast.makeText(this, "Driver widget configured!", Toast.LENGTH_SHORT).show()

        // Make sure we pass back the original appWidgetId
        val resultValue = Intent()
        resultValue.putExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, appWidgetId)
        setResult(RESULT_OK, resultValue)
        finish()
    }
    
}
