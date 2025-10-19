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
          <View style={styles.raceInfoContainer}>
            <Text style={styles.race}>{race}</Text>
            <Text style={styles.location}>{location}</Text>
          </View>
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
              {/* Day on left */}
              <View style={styles.dateBox}>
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
    paddingHorizontal: 8,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: 140,
    // split into left & right
  },
  left: {
    width: '55%',
    flexDirection: 'column',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    height: '100%',
    paddingLeft: 8,
  },
  right: {
    width: '45%',
    flexDirection: 'column',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    height: '100%',
  },
  raceInfoContainer: {
    alignItems: 'flex-start',
    width: '100%',
  },
  race: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 0,
  },
  location: {
    color: '#FF4D4D',
    fontSize: 8,
    marginBottom: 0,
  },
  dateRange: {
    color: '#AAAAAA',
    fontSize: 8,
    marginBottom: 8,
  },
  circuitImage: {
    width: 45,
    height: 30,
    marginLeft: 9, // 20% of 45px width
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
    fontSize: 16,
    fontWeight: 'bold',
  },
  raceDayText: {
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: 'bold',
  },
  raceDay: {
    color: '#CCCCCC',
    fontSize: 6,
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
    fontSize: 10,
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
    fontSize: 10,
    fontWeight: 'bold',
  },
  time: {
    color: '#CCCCCC',
    fontSize: 6,
  },
});

export default RaceScheduleCard;
