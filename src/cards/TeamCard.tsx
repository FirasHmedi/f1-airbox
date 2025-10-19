// TeamWidgetCard.tsx
import React from 'react';
import {
  ActivityIndicator,
  Image,
  NativeModules,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useAnalytics } from '../contexts/AnalyticsContext';
import { WIDGET_TEAM_IMAGES } from '../utils/constants';

const { WidgetLauncher } = NativeModules;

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
  onPremiumRequired?: () => void;
}

const TeamCard: React.FC<TeamCardProps> = ({ teamData, isLoading = false }) => {
  const analytics = useAnalytics();

  const handleCardPress = async () => {
    try {
      await analytics.logWidgetClick('team', 'home');
      await WidgetLauncher.openTeamWidgetPicker();
    } catch (error: any) {
      console.error('Failed to open widget picker:', error);
    }
  };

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
    <TouchableOpacity onPress={handleCardPress} activeOpacity={0.8}>
      <View style={styles.card}>
        <View style={styles.left}>
          <Image source={teamImage} style={styles.TeamImage} />
        </View>
        <View style={styles.right}>
          <View style={styles.teamInfo}>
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
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#1a1a1a',
    borderRadius: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: 165, // 150 * 1.1 = 165 (increased by 10%)
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#666666',
    padding: 2,
  },
  left: {
    width: '55%',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    height: '100%',
  },
  right: {
    width: '50%',
    flexDirection: 'column',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    height: '100%',
    paddingRight: 20,
    paddingTop: 8,
    paddingBottom: 20,
    paddingLeft: 8,
  },
  teamInfo: {
    marginBottom: 8,
  },
  TeamImage: {
    width: '100%',
    height: '100%',
    borderTopLeftRadius: 18,
    borderBottomLeftRadius: 18,
  },
  teamName: {
    color: '#FFFFFF',
    fontSize: 18, // Reduced from 20
    fontWeight: 'bold',
    marginBottom: 2,
  },
  drivers: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  CarName: {
    color: '#FFFFFF',
    fontSize: 13, // 16 * 0.8 = 12.8, rounded to 13
    fontWeight: 'bold',
    marginRight: 5,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '70%',
    marginBottom: 8,
  },
  statContainer: {
    alignItems: 'flex-start',
    marginEnd: 8,
  },
  statValue: {
    color: '#FFFFFF',
    fontSize: 20, // Reduced from 24
    fontWeight: 'bold',
    marginBottom: 1,
  },
  statLabel: {
    color: '#FFFFFF',
    fontSize: 10, // 12 * 0.8 = 9.6, rounded to 10
    fontWeight: '500',
  },
  achievementsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    marginTop: 8,
  },
  achievementContainer: {
    alignItems: 'flex-start',
    flex: 1,
  },
  achievementValue: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 1,
  },
  achievementLabel: {
    color: '#FFFFFF',
    fontSize: 9,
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
    fontSize: 13, // 16 * 0.8 = 12.8, rounded to 13
    fontWeight: '500',
    marginTop: 10,
  },
});

export default TeamCard;
