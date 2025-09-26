// LegendWidgetCard.tsx
import React from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface LegendCardProps {
  legendDriver: {
    readonly legendFirstName: string;
    readonly legendLastName: string;
    readonly nbWdc: string;
    readonly careerPoints: string;
    readonly wins: string;
    readonly podiums: string;
    readonly poles: string;
    readonly legendColor: string;
    readonly legendImageUrl: any; // Changed to any to accept require() statements
  };
}

const LegendCard: React.FC<LegendCardProps> = ({ legendDriver }) => {
  const {
    legendFirstName,
    legendLastName,
    nbWdc,
    careerPoints,
    wins,
    podiums,
    poles,
    legendColor,
    legendImageUrl,
  } = legendDriver;
  return (
    <TouchableOpacity style={styles.card}>
      <View style={styles.left}>
        <Image
          source={legendDriver.legendImageUrl}
          style={styles.LegendImage}
        />
      </View>
      <View style={styles.right}>
        <View>
          <Text style={styles.LegendFirstName}>{legendFirstName}</Text>
          <Text style={styles.LegendLastName}>{legendLastName}</Text>
        </View>
        <View style={styles.statsRow}>
          <View style={styles.statContainer}>
            <Text style={styles.statValue}>{nbWdc}</Text>
            <Text style={styles.statLabel}>WDC</Text>
          </View>
          <View style={styles.statContainer}>
            <Text style={[styles.statValue, { color: legendColor }]}>
              {careerPoints}
            </Text>
            <Text style={styles.statLabel}>CareerPoints</Text>
          </View>
        </View>
        <View style={styles.achievementsRow}>
          <View style={styles.achievementContainer}>
            <Text style={styles.achievementValue}>{wins}</Text>
            <Text style={styles.achievementLabel}>Wins</Text>
          </View>
          <View style={styles.achievementContainer}>
            <Text style={styles.achievementValue}>{podiums}</Text>
            <Text style={styles.achievementLabel}>Podiums</Text>
          </View>
          <View style={styles.achievementContainer}>
            <Text style={styles.achievementValue}>{poles}</Text>
            <Text style={styles.achievementLabel}>Poles</Text>
          </View>
        </View>
      </View>
      <View style={styles.proTag}>
        <Text style={styles.proText}>ULTRA</Text>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#000000',
    borderRadius: 15,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: 250,
    overflow: 'hidden',
  },
  left: {
    width: '55%',
    flexDirection: 'column',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    height: '100%',
  },
  right: {
    width: '50%',
    flexDirection: 'column',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    height: '100%',
    paddingRight: 30,
    paddingBottom: 10,
    paddingLeft: 10,
  },
  LegendImage: {
    width: '100%',
    height: '100%',
    borderTopLeftRadius: 10,
    borderBottomLeftRadius: 10,
  },
  LegendFirstName: {
    color: '#FFFFFF',
    fontSize: 15,
    marginBottom: 1,
  },
  LegendLastName: {
    color: '#FFFFFF',
    fontSize: 25,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  Legends: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  CarName: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
    marginRight: 5,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '60%',
    marginBottom: 15,
  },
  statContainer: {
    alignItems: 'flex-start',
    marginEnd: 15,
  },
  statValue: {
    color: '#FFFFFF',
    fontSize: 30,
    fontWeight: 'bold',
    marginBottom: 2,
  },
  statLabel: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '500',
  },
  achievementsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
  },
  achievementContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  achievementValue: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 2,
  },
  achievementLabel: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '500',
  },
  proTag: {
    position: 'absolute',
    top: '6%', // Adjust this value to move the tag up or down
    right: '-10%', // Adjust this value to move the tag left or right
    backgroundColor: 'red', // Gold color
    paddingHorizontal: 30,
    transform: [{ rotate: '45deg' }], // Rotate the tag by 45 degrees
  },
  proText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 18,
  },
});

export default LegendCard;
