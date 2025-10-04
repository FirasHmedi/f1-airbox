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

class LegendWidgetConfigureActivity : Activity() {
    private var appWidgetId = AppWidgetManager.INVALID_APPWIDGET_ID
    private lateinit var driverListView: ListView
    private lateinit var prefs: SharedPreferences

    // Legend driver data - loaded from UnifiedDataService
    private val legendDrivers = mutableListOf<LegendDriver>()

    data class LegendDriver(
        val id: String,
        val firstName: String,
        val lastName: String,
        val wdc: String,
        val careerPoints: String,
        val wins: String,
        val podiums: String,
        val poles: String,
        val legendColor: String,
        val imageRes: Int
    )

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        
        // Set the result to CANCELED initially
        setResult(RESULT_CANCELED)
        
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

        // Check subscription status first
        val isProUser = checkSubscriptionStatus()
        
        if (!isProUser) {
            // User doesn't have subscription, redirect to main app
            redirectToMainApp()
            return
        }

        // User has subscription, proceed with configuration
        // Set the layout
        setContentView(R.layout.legend_widget_configure)
        
        // Initialize SharedPreferences
        prefs = getSharedPreferences("LegendWidgetPrefs", Context.MODE_PRIVATE)

        // Load legend drivers data
        loadLegendDriversData()

        // Setup UI
        setupUI()
    }

    private fun loadLegendDriversData() {
        try {
            val legendDriversData = UnifiedDataService.getInstance(this).getLegendDriversData()
            legendDrivers.clear()
            legendDrivers.addAll(legendDriversData.map { driverData ->
                LegendDriver(
                    id = driverData.id,
                    firstName = driverData.legendFirstName,
                    lastName = driverData.legendLastName,
                    wdc = driverData.nbWdc,
                    careerPoints = driverData.careerPoints,
                    wins = driverData.wins,
                    podiums = driverData.podiums,
                    poles = driverData.poles,
                    legendColor = driverData.legendColor,
                    imageRes = ImageResourceUtils.getLegendDriverImageResource(driverData.id)
                )
            })
            Log.d("LegendWidgetConfigure", "✅ Loaded ${legendDrivers.size} legend drivers from JSON")
        } catch (e: Exception) {
            Log.e("LegendWidgetConfigure", "❌ Failed to load legend drivers data", e)
        }
    }

    private fun setupUI() {
        driverListView = findViewById(R.id.driver_list_view)

        // Create adapter for list view
        val adapter = LegendDriverAdapter(this, legendDrivers) { selectedDriver ->
            saveWidgetConfiguration(selectedDriver)
        }
        driverListView.adapter = adapter
    }

    private fun saveWidgetConfiguration(selectedDriver: LegendDriver) {
        // Save the selected driver data to SharedPreferences
        val editor = prefs.edit()
        editor.putString("legend_driver_id_$appWidgetId", selectedDriver.id)
        editor.putString("legend_first_name_$appWidgetId", selectedDriver.firstName)
        editor.putString("legend_last_name_$appWidgetId", selectedDriver.lastName)
        editor.putString("legend_wdc_$appWidgetId", selectedDriver.wdc)
        editor.putString("legend_career_points_$appWidgetId", selectedDriver.careerPoints)
        editor.putString("legend_wins_$appWidgetId", selectedDriver.wins)
        editor.putString("legend_podiums_$appWidgetId", selectedDriver.podiums)
        editor.putString("legend_poles_$appWidgetId", selectedDriver.poles)
        editor.putString("legend_color_$appWidgetId", selectedDriver.legendColor)
        editor.putInt("legend_image_$appWidgetId", selectedDriver.imageRes)
        editor.apply()

        // Update the widget
        val appWidgetManager = AppWidgetManager.getInstance(this)
        LegendWidget().onUpdate(this, appWidgetManager, intArrayOf(appWidgetId))

        // Show success message
        Toast.makeText(this, "Legend widget configured!", Toast.LENGTH_SHORT).show()

        // Make sure we pass back the original appWidgetId
        val resultValue = Intent()
        resultValue.putExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, appWidgetId)
        setResult(RESULT_OK, resultValue)
        finish()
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
        val builder = android.app.AlertDialog.Builder(this)
        builder.setTitle("Premium Feature")
        builder.setMessage("The F1 Legends widget is a premium feature. Upgrade to Pro to access all F1 widgets and unlock the full experience.")
        
        builder.setPositiveButton("Upgrade to Pro") { _, _ ->
            // Navigate to main app settings
            val intent = Intent(this, MainActivity::class.java)
            intent.flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP
            intent.putExtra("open_settings", true)
            startActivity(intent)
            finish()
        }
        
        builder.setNegativeButton("Maybe Later") { _, _ ->
            finish()
        }
        
        builder.setCancelable(false)
        builder.show()
    }
    
}
