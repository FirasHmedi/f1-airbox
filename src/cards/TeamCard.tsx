// TeamWidgetCard.tsx
import React from 'react';
import {
  ActivityIndicator,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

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

  return (
    <TouchableOpacity style={styles.card}>
      <View style={styles.left}>
        <Image source={teamData.teamImageUrl} style={styles.TeamImage} />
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
    borderTopLeftRadius: 10,
    borderBottomLeftRadius: 10,
  },
  teamName: {
    color: '#FFFFFF',
    fontSize: 25,
    fontWeight: 'bold',
    marginBottom: 4,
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
