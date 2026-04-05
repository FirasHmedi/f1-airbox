package com.widgis.carswidgis

import android.content.Context
import android.view.LayoutInflater
import android.view.View
import android.view.ViewGroup
import android.widget.BaseAdapter
import android.widget.ImageView
import android.widget.TextView

class LegendTeamAdapter(
    private val context: Context,
    private val legendTeams: List<LegendTeamWidgetConfigureActivity.LegendTeam>,
    private val onTeamSelected: (LegendTeamWidgetConfigureActivity.LegendTeam) -> Unit
) : BaseAdapter() {

    override fun getCount(): Int = legendTeams.size

    override fun getItem(position: Int): LegendTeamWidgetConfigureActivity.LegendTeam = legendTeams[position]

    override fun getItemId(position: Int): Long = position.toLong()

    override fun getView(position: Int, convertView: View?, parent: ViewGroup?): View {
        val view = convertView ?: LayoutInflater.from(context).inflate(R.layout.legend_team_item, parent, false)
        
        val team = legendTeams[position]
        
        val teamImage = view.findViewById<ImageView>(R.id.team_image)
        val teamName = view.findViewById<TextView>(R.id.team_name)
        val teamStats = view.findViewById<TextView>(R.id.team_stats)
        val teamPoints = view.findViewById<TextView>(R.id.team_points)
        val checkmark = view.findViewById<TextView>(R.id.checkmark)
        
        teamImage.setImageResource(team.imageRes)
        teamName.text = team.name
        
        // Show only WDC and WCC with legend color
        try {
            val color = android.graphics.Color.parseColor(team.legendTeamColor)
            val statsText = "${team.wdc} WDC • ${team.wcc} WCC"
            val spannable = android.text.SpannableString(statsText)
            
            // Color WDC
            val wdcStart = 0
            val wdcEnd = statsText.indexOf(" WDC")
            if (wdcEnd > 0) {
                spannable.setSpan(
                    android.text.style.ForegroundColorSpan(color),
                    wdcStart,
                    wdcEnd,
                    android.text.Spanned.SPAN_EXCLUSIVE_EXCLUSIVE
                )
            }
            
            // Color WCC
            val wccStart = statsText.indexOf("• ") + 2
            val wccEnd = statsText.indexOf(" WCC")
            if (wccEnd > wccStart) {
                spannable.setSpan(
                    android.text.style.ForegroundColorSpan(color),
                    wccStart,
                    wccEnd,
                    android.text.Spanned.SPAN_EXCLUSIVE_EXCLUSIVE
                )
            }
            
            teamStats.text = spannable
        } catch (e: IllegalArgumentException) {
            android.util.Log.w("LegendTeamAdapter", "Invalid color format: ${team.legendTeamColor}")
            teamStats.text = "${team.wdc} WDC • ${team.wcc} WCC"
        }
        
        // Hide teamPoints since we're not showing podiums and poles
        teamPoints.visibility = android.view.View.GONE
        
        checkmark.visibility = View.GONE
        
        view.setOnClickListener {
            onTeamSelected(team)
        }
        
        return view
    }
}
