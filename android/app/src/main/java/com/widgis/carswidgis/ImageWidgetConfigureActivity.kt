package com.widgis.carswidgis

import android.app.Activity
import android.appwidget.AppWidgetManager
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.os.Bundle

class ImageWidgetConfigureActivity : Activity() {
    private var appWidgetId = AppWidgetManager.INVALID_APPWIDGET_ID

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        
        setResult(RESULT_CANCELED)
        
        // Get widget ID from intent
        val intent = intent
        val extras = intent.extras
        if (extras != null) {
            appWidgetId = extras.getInt(
                AppWidgetManager.EXTRA_APPWIDGET_ID,
                AppWidgetManager.INVALID_APPWIDGET_ID
            )
        }

        // If no valid widget ID, finish
        if (appWidgetId == AppWidgetManager.INVALID_APPWIDGET_ID) {
            finish()
            return
        }

        val isProUser = checkSubscriptionStatus()
        
        if (!isProUser) {
            redirectToMainApp()
            return
        }

        // User is PRO, proceed to add the widget
        addImageWidget()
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

    private fun addImageWidget() {
        // Update the widget
        val appWidgetManager = AppWidgetManager.getInstance(this)
        ImageWidget().onUpdate(this, appWidgetManager, intArrayOf(appWidgetId))
        
        // Return result
        val resultValue = Intent()
        resultValue.putExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, appWidgetId)
        setResult(RESULT_OK, resultValue)
        finish()
    }
}

