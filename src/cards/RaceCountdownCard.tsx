// RaceCountdownCard.tsx
import React from 'react';
import {
  Image,
  NativeModules,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useAnalytics } from '../contexts/AnalyticsContext';

const { WidgetLauncher } = NativeModules;

interface RaceCountdownCardProps {
  raceCountdown: {
    readonly race: string;
    readonly location: string;
    readonly dateRange: string;
    readonly raceDay: string;
    readonly raceNumber: string;
    readonly circuitImageUrl: any; // Changed to any to accept require() statements
  };
  countdownData?: {
    days: string;
    hours: string;
    minutes: string;
  } | null;
}

const RaceCountdownCard: React.FC<RaceCountdownCardProps> = ({
  raceCountdown,
  countdownData,
}) => {
  const analytics = useAnalytics();

  const handleCardPress = async () => {
    try {
      await analytics.logWidgetClick('countdown', 'home');
      await WidgetLauncher.openCountdownWidgetPicker();
    } catch (error: any) {
      console.error('Failed to open widget picker:', error);
    }
  };

  const { race, location, dateRange, raceNumber, raceDay, circuitImageUrl } =
    raceCountdown;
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

        {/* Right Part (Countdown) */}
        <View style={styles.right}>
          {countdownData ? (
            <>
              <View style={styles.timeContainer}>
                <Text style={styles.timeValue}>{countdownData.days}</Text>
                <Text style={styles.timeLabel}>Days</Text>
              </View>
              <View style={styles.timeContainer}>
                <Text style={styles.timeValue}>{countdownData.hours}</Text>
                <Text style={styles.timeLabel}>hrs</Text>
              </View>
              <View style={styles.timeContainer}>
                <Text style={styles.timeValue}>{countdownData.minutes}</Text>
                <Text style={styles.timeLabel}>mins</Text>
              </View>
            </>
          ) : (
            <View style={styles.timeContainer}>
              <Text style={styles.timeValue}>--</Text>
              <Text style={styles.timeLabel}>Race Finished</Text>
            </View>
          )}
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
  },
  right: {
    width: '45%',
    flexDirection: 'column',
    alignItems: 'flex-start',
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

  timeContainer: {
    flexDirection: 'row',
    justifyContent: 'flex-start',
    alignItems: 'flex-end',
    marginBottom: 8,
  },

  timeValue: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: 900,
    marginEnd: 6,
  },
  timeLabel: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
  },
});

export default RaceCountdownCard;
