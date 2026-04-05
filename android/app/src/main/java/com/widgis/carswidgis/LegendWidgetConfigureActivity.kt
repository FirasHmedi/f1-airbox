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

        setContentView(R.layout.legend_widget_configure)
        prefs = getSharedPreferences("LegendWidgetPrefs", Context.MODE_PRIVATE)
        loadLegendDriversData()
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
        val appWidgetManager = AppWidgetManager.getInstance(this)
        val launchedFromApp = intent?.getBooleanExtra("LAUNCHED_FROM_APP", false) ?: false
        
        if (launchedFromApp && android.os.Build.VERSION.SDK_INT >= android.os.Build.VERSION_CODES.O) {
            if (appWidgetManager.isRequestPinAppWidgetSupported) {
                
                val tempPrefs = getSharedPreferences("TempLegendDriverSelection", Context.MODE_PRIVATE)
                val editor = tempPrefs.edit()
                editor.putString("temp_legend_id", selectedDriver.id)
                editor.putString("temp_legend_first_name", selectedDriver.firstName)
                editor.putString("temp_legend_last_name", selectedDriver.lastName)
                editor.putString("temp_legend_wdc", selectedDriver.wdc)
                editor.putString("temp_legend_career_points", selectedDriver.careerPoints)
                editor.putString("temp_legend_wins", selectedDriver.wins)
                editor.putString("temp_legend_podiums", selectedDriver.podiums)
                editor.putString("temp_legend_poles", selectedDriver.poles)
                editor.putString("temp_legend_color", selectedDriver.legendColor)
                editor.putInt("temp_legend_image", selectedDriver.imageRes)
                editor.apply()
                
                Log.d("LegendWidgetConfigure", "Stored temp selection: ${selectedDriver.firstName} ${selectedDriver.lastName}")
                
                val callbackIntent = Intent(this, WidgetPinReceiver::class.java)
                callbackIntent.action = AppWidgetManager.ACTION_APPWIDGET_UPDATE
                
                val callbackPendingIntent = android.app.PendingIntent.getBroadcast(
                    this,
                    0,
                    callbackIntent,
                    android.app.PendingIntent.FLAG_UPDATE_CURRENT or android.app.PendingIntent.FLAG_MUTABLE
                )
                
                val myProvider = ComponentName(this, LegendWidget::class.java)
                appWidgetManager.requestPinAppWidget(myProvider, null, callbackPendingIntent)
                
                Toast.makeText(this, "${selectedDriver.firstName} ${selectedDriver.lastName} selected!", Toast.LENGTH_SHORT).show()
                finish()
            } else {
                Toast.makeText(this, "Widget pinning not supported on this device", Toast.LENGTH_SHORT).show()
                finish()
            }
        } else {
            // Normal flow from home screen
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

            val appWidgetManager = AppWidgetManager.getInstance(this)
            LegendWidget().onUpdate(this, appWidgetManager, intArrayOf(appWidgetId))

            Toast.makeText(this, "Legend widget configured!", Toast.LENGTH_SHORT).show()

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
