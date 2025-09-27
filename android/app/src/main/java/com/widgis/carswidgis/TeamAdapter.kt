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
        
        checkmark.visibility = View.GONE
        
        view.setOnClickListener {
            onTeamSelected(team)
        }
        
        return view
    }

    private fun getTeamImageResource(teamId: String): Int {
        return when (teamId) {
            "ferrari" -> R.drawable.ferrari
            "redbull" -> R.drawable.senna // Using Senna as placeholder for Red Bull
            "mclaren" -> R.drawable.alex_albon // Using Alex Albon as placeholder for McLaren
            "mercedes" -> R.drawable.ferrari
            "astonmartin" -> R.drawable.senna
            "alpine" -> R.drawable.alex_albon
            "williams" -> R.drawable.ferrari
            "racingbulls" -> R.drawable.senna
            "sauber" -> R.drawable.alex_albon
            "haas" -> R.drawable.ferrari
            else -> R.drawable.ferrari // Default to Ferrari
        }
    }
}
