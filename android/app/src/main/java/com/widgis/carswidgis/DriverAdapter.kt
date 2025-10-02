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
        val driverNumber = view.findViewById<TextView>(R.id.driver_number)
        val checkmark = view.findViewById<TextView>(R.id.checkmark)
        
        // Set data
        driverImage.setImageResource(ImageResourceUtils.getDriverImageResource(driver.name))
        driverName.text = "${driver.firstName} ${driver.lastName}"
        driverTeam.text = driver.team
        driverPoints.text = "${driver.points} pts"
        driverNumber.text = driver.number
        
        // Set team color for points and driver number
        try {
            // Ensure team color has # prefix for Android Color.parseColor()
            val formattedColor = if (driver.teamColour.startsWith("#")) driver.teamColour else "#${driver.teamColour}"
            val color = android.graphics.Color.parseColor(formattedColor)
            driverPoints.setTextColor(color)
            driverNumber.setTextColor(color)
            android.util.Log.d("DriverAdapter", "🎨 Applied team color $formattedColor to ${driver.firstName} ${driver.lastName}")
        } catch (e: Exception) {
            // If color parsing fails, use default color
            android.util.Log.w("DriverAdapter", "⚠️ Failed to parse team color: ${driver.teamColour}, using white")
            driverPoints.setTextColor(android.graphics.Color.WHITE)
            driverNumber.setTextColor(android.graphics.Color.WHITE)
        }
        
        // Hide checkmark initially
        checkmark.visibility = View.GONE
        
        // Set click listener
        view.setOnClickListener {
            onDriverSelected(driver)
        }
        
        return view
    }

}
