// RaceScheduleCard.tsx
import React from 'react';
import {
  Image,
  NativeModules,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

const { WidgetLauncher } = NativeModules;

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
    readonly circuitImageUrl: any; // Changed to any to accept require() statements
  };
}

const RaceScheduleCard: React.FC<RaceScheduleCardProps> = ({
  raceSchedule,
}) => {
  const handleCardPress = async () => {
    try {
      await WidgetLauncher.openRaceScheduleWidgetPicker();
    } catch (error: any) {
      console.error('Failed to open widget picker:', error);
    }
  };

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
    <TouchableOpacity onPress={handleCardPress} activeOpacity={0.8}>
      <View style={styles.card}>
        {/* Left Part (Race info) */}
        <View style={styles.left}>
          <Text style={styles.race}>{race}</Text>
          <Text style={styles.location}>{location}</Text>
          <Text style={styles.dateRange}>{dateRange}</Text>
          <Image source={circuitImageUrl} style={styles.circuitImage} />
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
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#000000',
    borderRadius: 12,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: 180,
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
    fontSize: 18,
    fontWeight: 'bold',
  },
  location: {
    color: '#FF4D4D',
    fontSize: 10,
    marginBottom: 4,
  },
  dateRange: {
    color: '#AAAAAA',
    fontSize: 10,
    marginBottom: 12,
  },
  circuitImage: {
    width: 60,
    height: 40,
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
    fontSize: 21,
    fontWeight: 'bold',
  },
  raceDayText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: 'bold',
  },
  raceDay: {
    color: '#CCCCCC',
    fontSize: 7,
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
    fontSize: 13,
    fontWeight: 'bold',
  },
  day: {
    color: '#CCCCCC',
    fontSize: 7,
  },
  sessionInfo: {
    width: '70%',
    alignItems: 'flex-start',
  },
  sessionTitle: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: 'bold',
  },
  time: {
    color: '#CCCCCC',
    fontSize: 7,
  },
});

export default RaceScheduleCard;
