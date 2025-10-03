package com.widgis.carswidgis

/**
 * Centralized utility class for mapping driver and team names to their image resources.
 * This eliminates code duplication across multiple widget classes.
 */
object ImageResourceUtils {
    
    /**
     * Maps driver names to their corresponding image resources
     */
    fun getDriverImageResource(driverName: String): Int {
        return when (driverName) {
            "Oscar Piastri" -> R.drawable.oscar
            "Lando Norris" -> R.drawable.norris
            "Max Verstappen" -> R.drawable.max
            "George Russell" -> R.drawable.russel
            "Charles Leclerc" -> R.drawable.charles
            "Lewis Hamilton" -> R.drawable.lewis
            "Kimi Antonelli" -> R.drawable.kimi_
            "Alexander Albon" -> R.drawable.albon
            "Isack Hadjar" -> R.drawable.isack
            "Nico Hulkenberg" -> R.drawable.nico
            "Lance Stroll" -> R.drawable.stroll
            "Carlos Sainz" -> R.drawable.carlos
            "Fernando Alonso" -> R.drawable.alonso
            "Liam Lawson" -> R.drawable.liam
            "Esteban Ocon" -> R.drawable.ocon
            "Pierre Gasly" -> R.drawable.gasly
            "Yuki Tsunoda" -> R.drawable.yuki
            "Gabriel Bortoleto" -> R.drawable.gabriel
            "Oliver Bearman" -> R.drawable.ollie
            "Franco Colapinto" -> R.drawable.colapinto
            "Jack Doohan" -> R.drawable.jack
            else -> R.drawable.charles
        }
    }
    
    /**
     * Maps team names to their corresponding image resources
     */
    fun getTeamImageResource(teamName: String): Int {
        return when (teamName) {
            "McLaren" -> R.drawable.mclearn
            "Mercedes" -> R.drawable.mercedes
            "Red Bull Racing" -> R.drawable.redbull
            "Ferrari" -> R.drawable.ferrari
            "Williams" -> R.drawable.williams
            "Racing Bulls" -> R.drawable.rb
            "Aston Martin" -> R.drawable.aston
            "Sauber" -> R.drawable.sauber
            "Haas" -> R.drawable.haas
            "Alpine" -> R.drawable.alpine
            else -> R.drawable.ferrari
        }
    }
    
    /**
     * Maps legend driver IDs to their corresponding image resources
     */
    fun getLegendDriverImageResource(driverId: String?): Int {
        return when (driverId?.lowercase()) {
            "senna" -> R.drawable.legend_senna
            "schumacher" -> R.drawable.legend_sch
            "hamilton" -> R.drawable.legend_hamilton
            "prost" -> R.drawable.legend_prost
            "fangio" -> R.drawable.legend_fangio
            "hakkinen" -> R.drawable.legend_hakkinen
            "clark" -> R.drawable.legend_clark
            "verstappen" -> R.drawable.legend_verstappen
            "stewart" -> R.drawable.legend_stewart
            "alonso" -> R.drawable.legend_alonso
            "vettel" -> R.drawable.legend_vettel
            "lauda" -> R.drawable.legend_lauda
            else -> R.drawable.legend_senna
        }
    }
    
    /**
     * Maps legend team IDs to their corresponding image resources
     */
    fun getLegendTeamImageResource(teamId: String?): Int {
        return when (teamId?.lowercase()) {
            "ferrari" -> R.drawable.legend_ferrari
            "mclaren" -> R.drawable.legend_mclaren
            "williams" -> R.drawable.legend_williams
            "mercedes" -> R.drawable.legend_mercedes
            "redbull" -> R.drawable.legend_redbull
            "lotus" -> R.drawable.legend_lotus
            "benetton" -> R.drawable.legend_benetton
            "renault" -> R.drawable.legend_renault
            else -> R.drawable.legend_ferrari // Default to Ferrari
        }
    }
    
    /**
     * Maps circuit names to their corresponding image resources
     */
    fun getCircuitImageResource(circuitName: String): Int {
        return when (circuitName) {
            "18" -> R.drawable.singapore
            "19" -> R.drawable.austin
            "20" -> R.drawable.mexico
            "21" -> R.drawable.brazil
            "22" -> R.drawable.lasvegas
            "23" -> R.drawable.qatar
            "24" -> R.drawable.abudhabi
            else -> R.drawable.mexico // Default fallback
        }
    }
    
    /**
     * Gets a list of specific circuit images for rotation (5 images only)
     */
    fun wallpapers(): List<Int> {
        return listOf(
            R.drawable.wall1,
            R.drawable.wall2,
            R.drawable.wall3,
            R.drawable.wall4
        )
    }
  
    fun getRotatedImage(images: List<Int>, widgetId: Int): Int {
        val currentTime = System.currentTimeMillis()
        val rotationInterval = 60000L // 1 minute in milliseconds
        val rotationIndex = ((currentTime / rotationInterval) + widgetId) % images.size
        return images[rotationIndex.toInt()]
    }
}
