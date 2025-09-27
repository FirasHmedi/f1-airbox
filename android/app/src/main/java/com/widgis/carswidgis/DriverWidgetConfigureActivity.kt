package com.widgis.carswidgis

import android.app.Activity
import android.appwidget.AppWidgetManager
import android.content.Context
import android.content.Intent
import android.content.SharedPreferences
import android.os.Bundle
import android.widget.ListView
import android.widget.Toast

class DriverWidgetConfigureActivity : Activity() {
    private var appWidgetId = AppWidgetManager.INVALID_APPWIDGET_ID
    private lateinit var driverListView: ListView
    private lateinit var prefs: SharedPreferences

    // Driver data
    private val drivers = listOf(
        Driver("verstappen", "Max", "Verstappen", "1", "Red Bull Racing", "0", "0", "0", "0", "0"),
        Driver("perez", "Sergio", "Pérez", "11", "Red Bull Racing", "0", "0", "0", "0", "0"),
        Driver("leclerc", "Charles", "Leclerc", "16", "Ferrari", "0", "0", "0", "0", "0"),
        Driver("sainz", "Carlos", "Sainz", "55", "Ferrari", "0", "0", "0", "0", "0"),
        Driver("norris", "Lando", "Norris", "4", "McLaren", "0", "0", "0", "0", "0"),
        Driver("piastri", "Oscar", "Piastri", "81", "McLaren", "0", "0", "0", "0", "0"),
        Driver("hamilton", "Lewis", "Hamilton", "44", "Mercedes", "0", "0", "0", "0", "0"),
        Driver("russell", "George", "Russell", "63", "Mercedes", "0", "0", "0", "0", "0"),
        Driver("alonso", "Fernando", "Alonso", "14", "Aston Martin", "0", "0", "0", "0", "0"),
        Driver("stroll", "Lance", "Stroll", "18", "Aston Martin", "0", "0", "0", "0", "0"),
        Driver("gasly", "Pierre", "Gasly", "10", "Alpine", "0", "0", "0", "0", "0"),
        Driver("ocon", "Esteban", "Ocon", "31", "Alpine", "0", "0", "0", "0", "0"),
        Driver("albon", "Alex", "Albon", "23", "Williams", "0", "0", "0", "0", "0"),
        Driver("sargeant", "Logan", "Sargeant", "2", "Williams", "0", "0", "0", "0", "0"),
        Driver("ricciardo", "Daniel", "Ricciardo", "3", "Racing Bulls", "0", "0", "0", "0", "0"),
        Driver("tsunoda", "Yuki", "Tsunoda", "22", "Racing Bulls", "0", "0", "0", "0", "0"),
        Driver("bottas", "Valtteri", "Bottas", "77", "Sauber", "0", "0", "0", "0", "0"),
        Driver("zhou", "Zhou", "Guanyu", "24", "Sauber", "0", "0", "0", "0", "0"),
        Driver("magnussen", "Kevin", "Magnussen", "20", "Haas", "0", "0", "0", "0", "0"),
        Driver("hulkenberg", "Nico", "Hülkenberg", "27", "Haas", "0", "0", "0", "0", "0")
    )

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
        val poles: String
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

        // Setup UI
        setupUI()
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
