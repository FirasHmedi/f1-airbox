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
        val number: String,
        val team: String,
        val position: String,
        val points: String,
        val wins: String,
        val podiums: String,
        val poles: String,
        val teamColour: String = "#FFFFFF"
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
            // Load from drivers.json (saved by CentralizedFirebaseService)
            val driversFile = File(filesDir, "drivers.json")
            Log.d("DriverWidgetConfigure", "Looking for drivers.json at: ${driversFile.absolutePath}")
            Log.d("DriverWidgetConfigure", "File exists: ${driversFile.exists()}")
            
            if (driversFile.exists()) {
                val jsonString = driversFile.readText()
                val jsonObject = JSONObject(jsonString)
                
                Log.d("DriverWidgetConfigure", "📄 Drivers JSON keys: ${jsonObject.keys().asSequence().toList()}")
                
                // Try to load drivers array
                if (jsonObject.has("drivers")) {
                    val driversArray = jsonObject.getJSONArray("drivers")
                    drivers.clear()
                    
                    Log.d("DriverWidgetConfigure", "Found ${driversArray.length()} drivers in drivers.json")
                    
                    for (i in 0 until driversArray.length()) {
                        val driver = driversArray.getJSONObject(i)
                        Log.d("DriverWidgetConfigure", "Driver $i keys: ${driver.keys().asSequence().toList()}")
                        Log.d("DriverWidgetConfigure", "Driver $i: first_name=${driver.optString("first_name", "NULL")}, last_name=${driver.optString("last_name", "NULL")}, team=${driver.optString("team", "NULL")}")
                        
                        // Handle both JSON structures: with first_name/last_name or just name
                        val fullName = driver.optString("name", "")
                        val firstName = driver.optString("first_name", "")
                        val lastName = driver.optString("last_name", "")
                        
                        // Use full name if available, otherwise build from first/last
                        val driverName = if (fullName.isNotEmpty()) {
                            fullName
                        } else if (firstName.isNotEmpty() && lastName.isNotEmpty()) {
                            "$firstName $lastName"
                        } else {
                            "Unknown Driver"
                        }
                        
                        // Split the full name for firstName/lastName if needed
                        val nameParts = driverName.split(" ")
                        val finalFirstName = if (firstName.isNotEmpty()) firstName else nameParts.firstOrNull() ?: "Unknown"
                        val finalLastName = if (lastName.isNotEmpty()) lastName else nameParts.drop(1).joinToString(" ")
                        
                        val teamColour = driver.optString("team_colour", "#FFFFFF")
                        Log.d("DriverWidgetConfigure", "🎨 Driver: $driverName - Team Color: $teamColour")
                        
                        drivers.add(Driver(
                            id = driver.optString("acronym", "UNK"),
                            firstName = finalFirstName,
                            lastName = finalLastName,
                            number = driver.optString("driver_number", "0"),
                            team = driver.optString("team", "Unknown Team"),
                            position = driver.optString("position", "0"),
                            points = driver.optString("points", "0"),
                            wins = driver.optString("wins", "0"),
                            podiums = driver.optString("podiums", "0"),
                            poles = driver.optString("poles", "0"),
                            teamColour = teamColour
                        ))
                    }
                    Log.d("DriverWidgetConfigure", "✅ Loaded ${drivers.size} drivers from drivers.json")
                    return
                }
            }
            
            // Fallback to hardcoded data if no JSON file
            Log.w("DriverWidgetConfigure", "⚠️ No drivers.json found, using fallback data")
            drivers.addAll(listOf(
                Driver("verstappen", "Max", "Verstappen", "1", "Red Bull Racing", "1", "575", "19", "35", "12", "#1E41FF"),
                Driver("perez", "Sergio", "Pérez", "11", "Red Bull Racing", "2", "285", "2", "15", "3", "#1E41FF"),
                Driver("leclerc", "Charles", "Leclerc", "16", "Ferrari", "3", "406", "3", "20", "5", "#DC143C"),
                Driver("sainz", "Carlos", "Sainz", "55", "Ferrari", "4", "302", "2", "18", "4", "#DC143C"),
                Driver("norris", "Lando", "Norris", "4", "McLaren", "5", "302", "2", "18", "4", "#FF8700"),
                Driver("piastri", "Oscar", "Piastri", "81", "McLaren", "6", "302", "2", "18", "4", "#FF8700"),
                Driver("hamilton", "Lewis", "Hamilton", "44", "Mercedes", "7", "302", "2", "18", "4", "#00D2BE"),
                Driver("russell", "George", "Russell", "63", "Mercedes", "8", "302", "2", "18", "4", "#00D2BE"),
                Driver("alonso", "Fernando", "Alonso", "14", "Aston Martin", "9", "302", "2", "18", "4", "#006F62"),
                Driver("stroll", "Lance", "Stroll", "18", "Aston Martin", "10", "302", "2", "18", "4", "#006F62"),
                Driver("gasly", "Pierre", "Gasly", "10", "Alpine", "11", "302", "2", "18", "4", "#0090FF"),
                Driver("ocon", "Esteban", "Ocon", "31", "Alpine", "12", "302", "2", "18", "4", "#0090FF"),
                Driver("albon", "Alex", "Albon", "23", "Williams", "13", "302", "2", "18", "4", "#005AFF"),
                Driver("sargeant", "Logan", "Sargeant", "2", "Williams", "14", "302", "2", "18", "4", "#005AFF"),
                Driver("ricciardo", "Daniel", "Ricciardo", "3", "Racing Bulls", "15", "302", "2", "18", "4", "#1E41FF"),
                Driver("tsunoda", "Yuki", "Tsunoda", "22", "Racing Bulls", "16", "302", "2", "18", "4", "#1E41FF"),
                Driver("bottas", "Valtteri", "Bottas", "77", "Sauber", "17", "302", "2", "18", "4", "#9B0000"),
                Driver("zhou", "Zhou", "Guanyu", "24", "Sauber", "18", "302", "2", "18", "4", "#9B0000"),
                Driver("magnussen", "Kevin", "Magnussen", "20", "Haas", "19", "302", "2", "18", "4", "#FFFFFF"),
                Driver("hulkenberg", "Nico", "Hülkenberg", "27", "Haas", "20", "302", "2", "18", "4", "#FFFFFF")
            ))
        } catch (e: Exception) {
            Log.e("DriverWidgetConfigure", "❌ Failed to load drivers data", e)
            // Use empty list, will show error in UI
        }
        
        Log.d("DriverWidgetConfigure", "📊 Final result: Loaded ${drivers.size} drivers")
        if (drivers.isNotEmpty()) {
            Log.d("DriverWidgetConfigure", "First driver: ${drivers[0].firstName} ${drivers[0].lastName} (${drivers[0].team})")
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
