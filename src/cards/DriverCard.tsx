// DriverWidgetCard.tsx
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
import { useIAP } from '../contexts/IAPContext';
import { WIDGET_DRIVER_IMAGES } from '../utils/constants';

const { WidgetLauncher } = NativeModules;

interface DriverCardProps {
  driverData: {
    readonly DriverName: string;
    readonly DriverNumber: string;
    readonly TeamName: string;
    readonly position: string;
    readonly points: string;
    readonly wins: string;
    readonly podiums: string;
    readonly poles: string;
    readonly DriverColor: string;
    readonly driverImageUrl: any; // Changed to any to accept require() statements
  };
  isLoading?: boolean;
  onPremiumRequired?: () => void;
}

const DriverCard: React.FC<DriverCardProps> = ({
  driverData,
  isLoading = false,
  onPremiumRequired,
}) => {
  const { isProUser } = useIAP();
  const analytics = useAnalytics();

  const handleCardPress = async () => {
    if (!isProUser) {
      // Show premium modal instead of opening widget picker
      if (onPremiumRequired) {
        onPremiumRequired();
      }
      return;
    }

    try {
      await analytics.logWidgetClick('driver', 'home');
      await WidgetLauncher.openDriverWidgetPicker();
    } catch (error: any) {
      console.error('Failed to open widget picker:', error);
    }
  };
  const {
    DriverName,
    DriverNumber,
    TeamName,
    position,
    points,
    wins,
    podiums,
    poles,
    DriverColor,
  } = driverData;
  if (isLoading) {
    return (
      <View style={[styles.card, styles.loadingCard]}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#E10600" />
          <Text style={styles.loadingText}>Loading driver data...</Text>
        </View>
      </View>
    );
  }

  // Get dynamic driver image
  const driverImage =
    WIDGET_DRIVER_IMAGES[DriverName] || driverData.driverImageUrl;

  return (
    <TouchableOpacity onPress={handleCardPress} activeOpacity={0.8}>
      <View style={styles.card}>
        <View style={styles.left}>
          <Image source={driverImage} style={styles.DriverImage} />
        </View>
        <View style={styles.right}>
          <View style={styles.driverInfo}>
            <Text style={styles.DriverName}>{DriverName}</Text>
            <View style={styles.drivers}>
              <Text style={[styles.CarName, { color: DriverColor }]}>
                {DriverNumber}
              </Text>
              <Text style={styles.CarName}>{TeamName} </Text>
            </View>
          </View>
          <View style={styles.statsRow}>
            <View style={styles.statContainer}>
              <Text style={styles.statValue}>{position}</Text>
              <Text style={styles.statLabel}>POS</Text>
            </View>
            <View style={styles.statContainer}>
              <Text style={[styles.statValue, { color: DriverColor }]}>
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
        {/* Pro Banner */}
        {!isProUser && (
          <View style={styles.proTag}>
            <Text style={styles.proText}>PRO</Text>
          </View>
        )}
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
    overflow: 'hidden',
    position: 'relative',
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
  driverInfo: {
    marginBottom: 8,
  },
  DriverImage: {
    width: '100%',
    height: 200,
    borderTopLeftRadius: 18,
    borderBottomLeftRadius: 18,
    resizeMode: 'cover',
    position: 'absolute',
    top: 0,
    left: 0,
  },
  DriverName: {
    color: '#FFFFFF',
    fontSize: 18, // Reduced from 20 to match team card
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
    fontSize: 20, // Reduced from 24 to match team card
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
  proTag: {
    position: 'absolute',
    top: '6%',
    right: '-10%',
    backgroundColor: '#c0392b',
    paddingHorizontal: 40,
    transform: [{ rotate: '45deg' }],
    zIndex: 10,
  },
  proText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 14,
  },
});

export default DriverCard;
