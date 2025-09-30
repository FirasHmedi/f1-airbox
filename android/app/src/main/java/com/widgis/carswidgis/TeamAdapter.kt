package com.widgis.carswidgis

import android.content.Context
import android.view.LayoutInflater
import android.view.View
import android.view.ViewGroup
import android.widget.BaseAdapter
import android.widget.ImageView
import android.widget.TextView

class TeamAdapter(
    private val context: Context,
    private val teams: List<TeamWidgetConfigureActivity.Team>,
    private val onTeamSelected: (TeamWidgetConfigureActivity.Team) -> Unit
) : BaseAdapter() {

    override fun getCount(): Int = teams.size

    override fun getItem(position: Int): TeamWidgetConfigureActivity.Team = teams[position]

    override fun getItemId(position: Int): Long = position.toLong()

    override fun getView(position: Int, convertView: View?, parent: ViewGroup?): View {
        val view = convertView ?: LayoutInflater.from(context).inflate(R.layout.team_item, parent, false)
        
        val team = teams[position]
        
        val teamImage = view.findViewById<ImageView>(R.id.team_image)
        val teamName = view.findViewById<TextView>(R.id.team_name)
        val teamCar = view.findViewById<TextView>(R.id.team_car)
        val teamPoints = view.findViewById<TextView>(R.id.team_points)
        val checkmark = view.findViewById<TextView>(R.id.checkmark)
        
        teamImage.setImageResource(getTeamImageResource(team.id))
        teamName.text = team.name
        teamCar.text = team.car
        teamPoints.text = "${team.points} pts"
        
        // Set team color for points
        try {
            // Ensure team color has # prefix for Android Color.parseColor()
            val formattedColor = if (team.teamColour.startsWith("#")) team.teamColour else "#${team.teamColour}"
            val color = android.graphics.Color.parseColor(formattedColor)
            teamPoints.setTextColor(color)
            android.util.Log.d("TeamAdapter", "🎨 Applied team color $formattedColor to ${team.name}")
        } catch (e: Exception) {
            // If color parsing fails, use default color
            android.util.Log.w("TeamAdapter", "⚠️ Failed to parse team color: ${team.teamColour}, using white")
            teamPoints.setTextColor(android.graphics.Color.WHITE)
        }
        
        checkmark.visibility = View.GONE
        
        view.setOnClickListener {
            onTeamSelected(team)
        }
        
        return view
    }

    private fun getTeamImageResource(teamId: String): Int {
        return when (teamId) {
            "ferrari" -> R.drawable.ferrari
            "redbull" -> R.drawable.ferrari // Using Senna as placeholder for Red Bull
            "mclaren" -> R.drawable.ferrari // Using Alex Albon as placeholder for McLaren
            "mercedes" -> R.drawable.ferrari
            "astonmartin" -> R.drawable.ferrari
            "alpine" -> R.drawable.ferrari
            "williams" -> R.drawable.ferrari
            "racingbulls" -> R.drawable.ferrari
            "sauber" -> R.drawable.ferrari
            "haas" -> R.drawable.ferrari
            else -> R.drawable.ferrari // Default to Ferrari
        }
    }
}
