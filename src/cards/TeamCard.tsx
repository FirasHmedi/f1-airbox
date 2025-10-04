// TeamWidgetCard.tsx
import React from 'react';
import { ActivityIndicator, Image, StyleSheet, Text, View } from 'react-native';
import { WIDGET_TEAM_IMAGES } from '../utils/constants';

interface Driver {
  readonly name: string;
  readonly code: string;
}

interface TeamCardProps {
  teamData: {
    readonly teamName: string;
    readonly teamCar: string;
    readonly drivers: readonly Driver[];
    readonly position: string;
    readonly points: string;
    readonly wins: string;
    readonly podiums: string;
    readonly poles: string;
    readonly teamColor: string;
    readonly teamImageUrl: any; // Changed to any to accept require() statements
  };
  isLoading?: boolean;
}

const TeamCard: React.FC<TeamCardProps> = ({ teamData, isLoading = false }) => {
  const {
    teamName,
    teamCar,
    drivers,
    position,
    points,
    wins,
    podiums,
    poles,
    teamColor,
    teamImageUrl,
  } = teamData;

  if (isLoading) {
    return (
      <View style={[styles.card, styles.loadingCard]}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#E10600" />
          <Text style={styles.loadingText}>Loading team data...</Text>
        </View>
      </View>
    );
  }

  // Get dynamic team image
  const teamImage = WIDGET_TEAM_IMAGES[teamName] || teamData.teamImageUrl;

  return (
    <View style={styles.card}>
      <View style={styles.left}>
        <Image source={teamImage} style={styles.TeamImage} />
      </View>
      <View style={styles.right}>
        <View>
          <Text style={styles.teamName}>{teamName}</Text>
          <View style={styles.drivers}>
            <Text style={[styles.CarName, { color: teamColor }]}>
              {teamCar}
            </Text>
            <Text style={styles.CarName}>
              {drivers.map(driver => driver.code).join(' | ')}{' '}
            </Text>
          </View>
        </View>
        <View style={styles.statsRow}>
          <View style={styles.statContainer}>
            <Text style={styles.statValue}>{position}</Text>
            <Text style={styles.statLabel}>POS</Text>
          </View>
          <View style={styles.statContainer}>
            <Text style={[styles.statValue, { color: teamColor }]}>
              {points}
            </Text>
            <Text style={styles.statLabel}>PTS</Text>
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
        <Text style={styles.proText}>PRO</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#1a1a1a',
    borderRadius: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: 260,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#2a2a2a',
    padding: 2,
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
  TeamImage: {
    width: '100%',
    height: '100%',
    borderTopLeftRadius: 18,
    borderBottomLeftRadius: 18,
  },
  teamName: {
    color: '#FFFFFF',
    fontSize: 25,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  proTag: {
    position: 'absolute',
    top: '6%', // Adjust this value to move the tag up or down
    right: '-10%', // Adjust this value to move the tag left or right
    backgroundColor: 'red', // Gold color
    paddingHorizontal: 40,
    transform: [{ rotate: '45deg' }], // Rotate the tag by 45 degrees
  },
  proText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 18,
  },
  drivers: {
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
    fontSize: 25,
    fontWeight: 'bold',
    marginBottom: 2,
  },
  achievementLabel: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '500',
  },
  loadingCard: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '500',
    marginTop: 10,
  },
});

export default TeamCard;
