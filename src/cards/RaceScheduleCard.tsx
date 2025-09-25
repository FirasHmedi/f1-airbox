// RaceScheduleCard.tsx
import React from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface Session {
  readonly date: string;
  readonly day: string;
  readonly title: string;
  readonly time: string;
}

interface RaceScheduleCardProps {
  raceSchedule: {
    readonly race: string;
    readonly location: string;
    readonly dateRange: string;
    readonly sessions: readonly Session[];
    readonly raceDay: string;
    readonly raceNumber: string;
    readonly circuitImageUrl: string;
  };
}

const RaceScheduleCard: React.FC<RaceScheduleCardProps> = ({
  raceSchedule,
}) => {
  const {
    race,
    location,
    dateRange,
    sessions,
    raceNumber,
    raceDay,
    circuitImageUrl,
  } = raceSchedule;
  return (
    <TouchableOpacity style={styles.card}>
      {/* Left Part (Race info) */}
      <View style={styles.left}>
        <Text style={styles.race}>{race}</Text>
        <Text style={styles.location}>{location}</Text>
        <Text style={styles.dateRange}>{dateRange}</Text>
        <Image
          source={require('../assets/img/bahrain.png')}
          style={styles.circuitImage}
        />
        <View style={styles.raceDayContainer}>
          <View style={styles.leftRaceDay}>
            <Text style={styles.raceNumber}>{raceNumber}</Text>
          </View>
          <View style={styles.rightRaceDay}>
            <Text style={styles.raceDayText}>Race</Text>
            <Text style={styles.raceDay}>{raceDay}</Text>
          </View>
        </View>
      </View>

      {/* Right Part (Sessions) */}
      <View style={styles.right}>
        {sessions.map((session, index) => (
          <View key={index} style={styles.sessionRow}>
            {/* Date + Day on left */}
            <View style={styles.dateBox}>
              <Text style={styles.date}>{session.date}</Text>
              <Text style={styles.day}>{session.day}</Text>
            </View>
            {/* Session title + time on right */}
            <View style={styles.sessionInfo}>
              <Text style={styles.sessionTitle}>{session.title}</Text>
              <Text style={styles.time}>{session.time}</Text>
            </View>
          </View>
        ))}
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#1C1C1E',
    borderRadius: 15,
    padding: 15,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: 250,
    // split into left & right
  },
  left: {
    width: '55%',
    flexDirection: 'column',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    height: '100%',
  },
  right: {
    width: '45%',
    flexDirection: 'column',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    height: '100%',
  },
  race: {
    color: '#FFFFFF',
    fontSize: 25,
    fontWeight: 'bold',
  },
  location: {
    color: '#FF4D4D',
    fontSize: 14,
    marginBottom: 4,
  },
  dateRange: {
    color: '#AAAAAA',
    fontSize: 14,
    marginBottom: 12,
  },
  circuitImage: {
    width: '70%',
    height: 80,
  },
  raceDayContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'center',
  },
  leftRaceDay: {
    width: '25%',
  },
  rightRaceDay: {
    width: '60%',
  },
  raceNumber: {
    color: '#AAAAAA',
    fontSize: 30,
    fontWeight: 'bold',
  },
  raceDayText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  raceDay: {
    color: '#CCCCCC',
    fontSize: 10,
    fontWeight: 'bold',
  },
  sessionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  dateBox: {
    width: '30%',
    alignItems: 'flex-start',
  },
  date: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  day: {
    color: '#CCCCCC',
    fontSize: 10,
  },
  sessionInfo: {
    width: '70%',
    alignItems: 'flex-start',
  },
  sessionTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  time: {
    color: '#CCCCCC',
    fontSize: 10,
  },
});

export default RaceScheduleCard;
