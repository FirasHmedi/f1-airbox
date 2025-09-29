// RaceCountdownCard.tsx
import React from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface RaceCountdownCardProps {
  raceCountdown: {
    readonly race: string;
    readonly location: string;
    readonly dateRange: string;
    readonly raceDay: string;
    readonly raceNumber: string;
    readonly circuitImageUrl: string;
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
  const { race, location, dateRange, raceNumber, raceDay, circuitImageUrl } =
    raceCountdown;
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
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#000000',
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
    alignItems: 'flex-start',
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

  timeContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'flex-end',
    marginBottom: 15,
  },

  timeValue: {
    color: '#FFFFFF',
    fontSize: 40,
    fontWeight: 900,
    marginEnd: 10,
  },
  timeLabel: {
    color: '#FFFFFF',
    fontSize: 25,
    fontWeight: 'bold',
  },
});

export default RaceCountdownCard;
