package com.widgis.carswidgis

import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.Context
import android.util.Log
import android.widget.RemoteViews
import com.widgis.carswidgis.R

class RaceScheduleWidget : AppWidgetProvider() {
    override fun onUpdate(
        context: Context,
        appWidgetManager: AppWidgetManager,
        appWidgetIds: IntArray
    ) {
        for (appWidgetId in appWidgetIds) {
            // Get widget size to determine which layout to use
            val options = appWidgetManager.getAppWidgetOptions(appWidgetId)
            val minWidth = options.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH)
            val minHeight = options.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_HEIGHT)
            
            // Determine if we should use small layout (no image)
            // Small layout for widgets smaller than 350dp x 150dp
            val isSmallLayout = minWidth < 350 || minHeight < 150
            
            val layoutRes = if (isSmallLayout) R.layout.race_schedule_widget_small else R.layout.race_schedule_widget
            val views = RemoteViews(context.packageName, layoutRes)

            // Get race schedule data from JSON files (fetched from Firebase)
            val dataLoader = WidgetDataLoader.getInstance(context)
            val races = dataLoader.getRaceScheduleData()
            
            Log.d("RaceScheduleWidget", "📊 Loaded ${races.size} races from data")
            races.forEachIndexed { index, race ->
                Log.d("RaceScheduleWidget", "🏁 Race $index: ${race.name} - Number: ${race.raceNumber} - Date: ${race.date} - Sessions: ${race.sessions.size}")
                race.sessions.forEachIndexed { sessionIndex, session ->
                    Log.d("RaceScheduleWidget", "  📅 Session $sessionIndex: ${session.title} - ${session.dateStart}")
                }
            }
            
            // Get next race or default to first race
            val nextRace = races.firstOrNull() ?: RaceData("BAHRAIN", "03 - 05 MAR", "15:00", "SAKHIR", "BAHRAIN", "🇧🇭", "1")
            
            Log.d("RaceScheduleWidget", "🎯 Selected race: ${nextRace.name} - Number: ${nextRace.raceNumber} - Circuit: ${nextRace.circuit}")
            Log.d("RaceScheduleWidget", "📅 Event interval (dateRange): ${nextRace.date}")
            
            // Set common data for both layouts
            views.setTextViewText(R.id.race, nextRace.name)
            views.setTextViewText(R.id.location, nextRace.circuit)
            views.setTextViewText(R.id.dateRange, nextRace.date)
            views.setTextViewText(R.id.raceNumber, nextRace.raceNumber.padStart(2, '0'))
            
            // Set initial race date/time - will be updated with actual race data if available
            views.setTextViewText(R.id.raceDateTime, "05 SUN 18:00")
            
            Log.d("RaceScheduleWidget", "✅ Set race number to: ${nextRace.raceNumber.padStart(2, '0')}")

            // Use real session data from Firebase
            val sessions = nextRace.sessions
            Log.d("RaceScheduleWidget", "📊 Found ${sessions.size} sessions from Firebase")
            
            if (sessions.isNotEmpty()) {
                // Session 1 (Practice 1)
                if (sessions.size > 0) {
                    val session1 = sessions[0]
                    val date1 = extractDateFromISO(session1.dateStart)
                    val day1 = extractDayFromISO(session1.dateStart)
                    val time1 = extractTimeFromISO(session1.dateStart)
                    
                    views.setTextViewText(R.id.p1Date, date1)
                    views.setTextViewText(R.id.p1Day, day1)
                    views.setTextViewText(R.id.p1Title, session1.title)
                    views.setTextViewText(R.id.p1Time, time1)
                    
                    Log.d("RaceScheduleWidget", "📊 Session 1: ${session1.title} - $date1 $day1 $time1")
                }
                
                // Session 2 (Practice 2)
                if (sessions.size > 1) {
                    val session2 = sessions[1]
                    val date2 = extractDateFromISO(session2.dateStart)
                    val day2 = extractDayFromISO(session2.dateStart)
                    val time2 = extractTimeFromISO(session2.dateStart)
                    
                    views.setTextViewText(R.id.p2Date, date2)
                    views.setTextViewText(R.id.p2Day, day2)
                    views.setTextViewText(R.id.p2Title, session2.title)
                    views.setTextViewText(R.id.p2Time, time2)
                    
                    Log.d("RaceScheduleWidget", "📊 Session 2: ${session2.title} - $date2 $day2 $time2")
                }
                
                // Session 3 (Practice 3)
                if (sessions.size > 2) {
                    val session3 = sessions[2]
                    val date3 = extractDateFromISO(session3.dateStart)
                    val day3 = extractDayFromISO(session3.dateStart)
                    val time3 = extractTimeFromISO(session3.dateStart)
                    
                    views.setTextViewText(R.id.p3Date, date3)
                    views.setTextViewText(R.id.p3Day, day3)
                    views.setTextViewText(R.id.p3Title, session3.title)
                    views.setTextViewText(R.id.p3Time, time3)
                    
                    Log.d("RaceScheduleWidget", "📊 Session 3: ${session3.title} - $date3 $day3 $time3")
                }
                
                // Session 4 (Qualifying)
                if (sessions.size > 3) {
                    val session4 = sessions[3]
                    val date4 = extractDateFromISO(session4.dateStart)
                    val day4 = extractDayFromISO(session4.dateStart)
                    val time4 = extractTimeFromISO(session4.dateStart)
                    
                    views.setTextViewText(R.id.qualDate, date4)
                    views.setTextViewText(R.id.qualDay, day4)
                    views.setTextViewText(R.id.qualTitle, session4.title)
                    views.setTextViewText(R.id.qualTime, time4)
                    
                    Log.d("RaceScheduleWidget", "📊 Session 4: ${session4.title} - $date4 $day4 $time4")
                }
                
                // Session 5 (Race) - if available
                if (sessions.size > 4) {
                    val session5 = sessions[4]
                    val date5 = extractDateFromISO(session5.dateStart)
                    val day5 = extractDayFromISO(session5.dateStart)
                    val time5 = extractTimeFromISO(session5.dateStart)
                    
                    // Update the dedicated race section
                    views.setTextViewText(R.id.raceDate, date5)
                    views.setTextViewText(R.id.raceDay, day5)
                    views.setTextViewText(R.id.raceTitle, session5.title)
                    views.setTextViewText(R.id.raceTime, time5)
                    
                    // Update the left panel race info with actual race time and date
                    val raceDateTime = "$date5 $day5 $time5"
                    views.setTextViewText(R.id.raceDateTime, raceDateTime)
                    
                    // Don't override the dateRange - it should stay as the event_interval (weekend dates)
                    // The dateRange shows the entire weekend (e.g., "03 - 05 OCT"), not just the race day
                    
                    Log.d("RaceScheduleWidget", "📊 Session 5 (Race): ${session5.title} - $date5 $day5 $time5")
                    Log.d("RaceScheduleWidget", "🏁 Left panel updated: $raceDateTime")
                }
            } else {
                Log.d("RaceScheduleWidget", "⚠️ No sessions found, using fallback data")
                // Fallback to hardcoded data if no sessions
                views.setTextViewText(R.id.p1Date, "20")
                views.setTextViewText(R.id.p1Day, "FRI")
                views.setTextViewText(R.id.p1Title, "Practice 1")
                views.setTextViewText(R.id.p1Time, "03:30 AM")
                
                views.setTextViewText(R.id.p2Date, "20")
                views.setTextViewText(R.id.p2Day, "FRI")
                views.setTextViewText(R.id.p2Title, "Qualifying 1")
                views.setTextViewText(R.id.p2Time, "03:30 AM")
                
                views.setTextViewText(R.id.p3Date, "21")
                views.setTextViewText(R.id.p3Day, "SAT")
                views.setTextViewText(R.id.p3Title, "Practice 2")
                views.setTextViewText(R.id.p3Time, "03:30 AM")
                
                views.setTextViewText(R.id.qualDate, "21")
                views.setTextViewText(R.id.qualDay, "SAT")
                views.setTextViewText(R.id.qualTitle, "Sprint")
                views.setTextViewText(R.id.qualTime, "03:30 AM")
                
                // Race fallback data
                views.setTextViewText(R.id.raceDate, "22")
                views.setTextViewText(R.id.raceDay, "SUN")
                views.setTextViewText(R.id.raceTitle, "Race")
                views.setTextViewText(R.id.raceTime, "03:30 AM")
                
                // Left panel race fallback data
                views.setTextViewText(R.id.raceDateTime, "22 SUN 03:30 AM")
            }
            
            // Only set image for large layout
            if (!isSmallLayout) {
                views.setImageViewResource(R.id.circuitImage, R.drawable.bahrain)
            }

            appWidgetManager.updateAppWidget(appWidgetId, views)
        }
    }
    
    override fun onAppWidgetOptionsChanged(
        context: Context,
        appWidgetManager: AppWidgetManager,
        appWidgetId: Int,
        newOptions: android.os.Bundle
    ) {
        // Handle widget resize by updating the widget
        onUpdate(context, appWidgetManager, intArrayOf(appWidgetId))
    }
    
    private fun extractDateFromISO(isoString: String): String {
        return try {
            // Extract day from ISO string like "2025-10-03T09:30:00Z"
            isoString.substring(8, 10) // Extract "03" from "2025-10-03T09:30:00Z"
        } catch (e: Exception) {
            "01"
        }
    }
    
    private fun extractDayFromISO(isoString: String): String {
        return try {
            // Extract day of week from ISO string
            val date = java.time.LocalDate.parse(isoString.substring(0, 10))
            val dayOfWeek = date.dayOfWeek
            when (dayOfWeek) {
                java.time.DayOfWeek.MONDAY -> "MON"
                java.time.DayOfWeek.TUESDAY -> "TUE"
                java.time.DayOfWeek.WEDNESDAY -> "WED"
                java.time.DayOfWeek.THURSDAY -> "THU"
                java.time.DayOfWeek.FRIDAY -> "FRI"
                java.time.DayOfWeek.SATURDAY -> "SAT"
                java.time.DayOfWeek.SUNDAY -> "SUN"
            }
        } catch (e: Exception) {
            "FRI"
        }
    }
    
    private fun extractTimeFromISO(isoString: String): String {
        return try {
            // Extract time from ISO string like "2025-10-03T09:30:00Z"
            val timePart = isoString.substring(11, 16) // Extract "09:30" from "2025-10-03T09:30:00Z"
            timePart
        } catch (e: Exception) {
            "09:30"
        }
    }
}
