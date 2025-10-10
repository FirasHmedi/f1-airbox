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

        setContentView(R.layout.driver_widget_configure)
        prefs = getSharedPreferences("DriverWidgetPrefs", Context.MODE_PRIVATE)
        loadDriversData()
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
        val appWidgetManager = AppWidgetManager.getInstance(this)
        val launchedFromApp = intent?.getBooleanExtra("LAUNCHED_FROM_APP", false) ?: false
        
        if (launchedFromApp && android.os.Build.VERSION.SDK_INT >= android.os.Build.VERSION_CODES.O) {
            // Launched from app - store selection temporarily, then request pin
            if (appWidgetManager.isRequestPinAppWidgetSupported) {
                
                // Store the selected driver in a TEMPORARY location (not tied to widget ID)
                val tempPrefs = getSharedPreferences("TempDriverSelection", Context.MODE_PRIVATE)
                val editor = tempPrefs.edit()
                editor.putString("temp_driver_id", selectedDriver.id)
                editor.putString("temp_driver_name", "${selectedDriver.firstName} ${selectedDriver.lastName}")
                editor.putString("temp_driver_number", selectedDriver.number)
                editor.putString("temp_driver_team", selectedDriver.team)
                editor.putString("temp_driver_position", selectedDriver.position)
                editor.putString("temp_driver_points", selectedDriver.points)
                editor.putString("temp_driver_wins", selectedDriver.wins)
                editor.putString("temp_driver_podiums", selectedDriver.podiums)
                editor.putString("temp_driver_poles", selectedDriver.poles)
                editor.putInt("temp_driver_image", selectedDriver.imageRes)
                editor.apply()
                
                Log.d("DriverWidgetConfigure", "Stored temp selection: ${selectedDriver.firstName} ${selectedDriver.lastName}")
                
                // Create a callback that will apply the temp selection after widget is pinned
                val callbackIntent = Intent(this, WidgetPinReceiver::class.java)
                callbackIntent.action = AppWidgetManager.ACTION_APPWIDGET_UPDATE
                
                val callbackPendingIntent = android.app.PendingIntent.getBroadcast(
                    this,
                    0,
                    callbackIntent,
                    android.app.PendingIntent.FLAG_UPDATE_CURRENT or android.app.PendingIntent.FLAG_MUTABLE
                )
                
                // Now request to pin the widget with callback
                val myProvider = ComponentName(this, DriverWidget::class.java)
                appWidgetManager.requestPinAppWidget(myProvider, null, callbackPendingIntent)
                
                Toast.makeText(this, "${selectedDriver.firstName} ${selectedDriver.lastName} selected!", Toast.LENGTH_SHORT).show()
                finish()
            } else {
                Toast.makeText(this, "Widget pinning not supported on this device", Toast.LENGTH_SHORT).show()
                finish()
            }
        } else {
            // Normal flow from home screen - manual selection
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
            DriverWidget().onUpdate(this, appWidgetManager, intArrayOf(appWidgetId))

            Toast.makeText(this, "Driver widget configured!", Toast.LENGTH_SHORT).show()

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
