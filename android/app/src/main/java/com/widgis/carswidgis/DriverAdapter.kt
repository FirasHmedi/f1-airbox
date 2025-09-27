package com.widgis.carswidgis

import android.content.Context
import android.view.LayoutInflater
import android.view.View
import android.view.ViewGroup
import android.widget.BaseAdapter
import android.widget.ImageView
import android.widget.TextView

class DriverAdapter(
    private val context: Context,
    private val drivers: List<DriverWidgetConfigureActivity.Driver>,
    private val onDriverSelected: (DriverWidgetConfigureActivity.Driver) -> Unit
) : BaseAdapter() {

    override fun getCount(): Int = drivers.size

    override fun getItem(position: Int): DriverWidgetConfigureActivity.Driver = drivers[position]

    override fun getItemId(position: Int): Long = position.toLong()

    override fun getView(position: Int, convertView: View?, parent: ViewGroup?): View {
        val view = convertView ?: LayoutInflater.from(context).inflate(R.layout.driver_item, parent, false)
        
        val driver = drivers[position]
        
        // Get views
        val driverImage = view.findViewById<ImageView>(R.id.driver_image)
        val driverName = view.findViewById<TextView>(R.id.driver_name)
        val driverTeam = view.findViewById<TextView>(R.id.driver_team)
        val driverPoints = view.findViewById<TextView>(R.id.driver_points)
        val checkmark = view.findViewById<TextView>(R.id.checkmark)
        
        // Set data
        driverImage.setImageResource(getDriverImageResource(driver.id))
        driverName.text = "${driver.firstName} ${driver.lastName}"
        driverTeam.text = driver.team
        driverPoints.text = "${driver.points} pts"
        
        // Hide checkmark initially
        checkmark.visibility = View.GONE
        
        // Set click listener
        view.setOnClickListener {
            onDriverSelected(driver)
        }
        
        return view
    }

    private fun getDriverImageResource(driverId: String): Int {
        return when (driverId) {
            "albon" -> R.drawable.alex_albon
            "verstappen" -> R.drawable.senna // Using Senna as placeholder for Verstappen
            "perez" -> R.drawable.ferrari // Using Ferrari as placeholder
            "leclerc" -> R.drawable.senna // Ferrari driver
            "sainz" -> R.drawable.ferrari // Ferrari driver
            "norris" -> R.drawable.senna // McLaren driver
            "piastri" -> R.drawable.ferrari // McLaren driver
            "hamilton" -> R.drawable.senna // Mercedes driver
            "russell" -> R.drawable.ferrari // Mercedes driver
            "alonso" -> R.drawable.senna // Aston Martin driver
            "stroll" -> R.drawable.ferrari // Aston Martin driver
            "gasly" -> R.drawable.senna // Alpine driver
            "ocon" -> R.drawable.ferrari // Alpine driver
            "sargeant" -> R.drawable.senna // Williams driver
            "ricciardo" -> R.drawable.ferrari // Racing Bulls driver
            "tsunoda" -> R.drawable.senna // Racing Bulls driver
            "bottas" -> R.drawable.ferrari // Sauber driver
            "zhou" -> R.drawable.senna // Sauber driver
            "magnussen" -> R.drawable.ferrari // Haas driver
            "hulkenberg" -> R.drawable.senna // Haas driver
            else -> R.drawable.alex_albon // Default to Alex Albon
        }
    }
}
