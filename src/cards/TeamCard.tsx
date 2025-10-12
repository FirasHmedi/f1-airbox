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
import { useIAP } from '../contexts/IAPContext';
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

const TeamCard: React.FC<TeamCardProps> = ({
  teamData,
  isLoading = false,
  onPremiumRequired,
}) => {
  const { isProUser } = useIAP();

  const handleCardPress = async () => {
    if (!isProUser) {
      // Show premium modal instead of opening widget picker
      if (onPremiumRequired) {
        onPremiumRequired();
      }
      return;
    }

    try {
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
    <TouchableOpacity onPress={handleCardPress} activeOpacity={0.8}>
      <View style={styles.card}>
        {/* Pro Banner */}
        {!isProUser && (
          <View style={styles.proTag}>
            <Text style={styles.proText}>PRO</Text>
          </View>
        )}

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
    height: 208, // 260 * 0.8 = 208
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
    fontSize: 20, // 25 * 0.8 = 20
    fontWeight: 'bold',
    marginBottom: 4,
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
    width: '60%',
    marginBottom: 15,
  },
  statContainer: {
    alignItems: 'flex-start',
    marginEnd: 15,
  },
  statValue: {
    color: '#FFFFFF',
    fontSize: 24, // 30 * 0.8 = 24
    fontWeight: 'bold',
    marginBottom: 2,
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
  },
  achievementContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  achievementValue: {
    color: '#FFFFFF',
    fontSize: 20, // 25 * 0.8 = 20
    fontWeight: 'bold',
    marginBottom: 2,
  },
  achievementLabel: {
    color: '#FFFFFF',
    fontSize: 10, // 12 * 0.8 = 9.6, rounded to 10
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
  proTag: {
    position: 'absolute',
    top: '6%', // Adjust this value to move the tag up or down
    right: '-10%', // Adjust this value to move the tag left or right
    backgroundColor: '#FF4D4D', // Red color
    paddingHorizontal: 40,
    transform: [{ rotate: '45deg' }], // Rotate the tag by 45 degrees
    zIndex: 10,
  },
  proText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 14, // 18 * 0.8 = 14.4, rounded to 14
  },
});

export default TeamCard;
