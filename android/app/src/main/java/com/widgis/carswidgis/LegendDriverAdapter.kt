package com.widgis.carswidgis

import android.content.Context
import android.view.LayoutInflater
import android.view.View
import android.view.ViewGroup
import android.widget.BaseAdapter
import android.widget.ImageView
import android.widget.TextView

class LegendDriverAdapter(
    private val context: Context,
    private val legendDrivers: List<LegendWidgetConfigureActivity.LegendDriver>,
    private val onDriverSelected: (LegendWidgetConfigureActivity.LegendDriver) -> Unit
) : BaseAdapter() {

    override fun getCount(): Int = legendDrivers.size

    override fun getItem(position: Int): LegendWidgetConfigureActivity.LegendDriver = legendDrivers[position]

    override fun getItemId(position: Int): Long = position.toLong()

    override fun getView(position: Int, convertView: View?, parent: ViewGroup?): View {
        val view = convertView ?: LayoutInflater.from(context).inflate(R.layout.legend_driver_item, parent, false)
        
        val driver = legendDrivers[position]
        
        // Get views
        val driverImage = view.findViewById<ImageView>(R.id.driver_image)
        val driverName = view.findViewById<TextView>(R.id.driver_name)
        val driverStats = view.findViewById<TextView>(R.id.driver_stats)
        val driverPoints = view.findViewById<TextView>(R.id.driver_points)
        val checkmark = view.findViewById<TextView>(R.id.checkmark)
        
        // Set data
        driverImage.setImageResource(driver.imageRes)
        driverName.text = "${driver.firstName} ${driver.lastName}"
        driverStats.text = "${driver.wdc} WDC • ${driver.wins} Wins • ${driver.podiums} Podiums"
        driverPoints.text = "${driver.careerPoints} Career Points"
        
        // Hide checkmark initially (you can show it based on selection state if needed)
        checkmark.visibility = View.GONE
        
        // Set click listener
        view.setOnClickListener {
            onDriverSelected(driver)
        }
        
        return view
    }
}
