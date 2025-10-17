// LegendWidgetCard.tsx
import React from 'react';
import {
  Image,
  NativeModules,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useIAP } from '../contexts/IAPContext';
import { WIDGET_DRIVER_IMAGES } from '../utils/constants';

const { WidgetLauncher } = NativeModules;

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
  onPremiumRequired?: () => void;
}

const LegendCard: React.FC<LegendCardProps> = ({
  legendDriver,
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
      await WidgetLauncher.openLegendDriverWidgetPicker();
    } catch (error: any) {
      console.error('Failed to open widget picker:', error);
    }
  };

  const {
    legendFirstName,
    legendLastName,
    nbWdc,
    careerPoints,
    wins,
    podiums,
    poles,
    legendColor,
  } = legendDriver;

  // Get dynamic legend driver image
  const fullName = `${legendFirstName} ${legendLastName}`;
  const legendImage =
    WIDGET_DRIVER_IMAGES[fullName] || legendDriver.legendImageUrl;

  return (
    <TouchableOpacity onPress={handleCardPress} activeOpacity={0.8}>
      <View style={styles.card}>
        <View style={styles.left}>
          <Image source={legendImage} style={styles.LegendImage} />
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
    height: 150, // Match team card height
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#2a2a2a',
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
    paddingBottom: 5,
    paddingLeft: 8,
  },
  LegendImage: {
    width: '100%',
    height: 200,
    borderTopLeftRadius: 18,
    borderBottomLeftRadius: 18,
    resizeMode: 'cover',
    position: 'absolute',
    top: 0,
    left: 0,
  },
  LegendFirstName: {
    color: '#FFFFFF',
    fontSize: 12, // 15 * 0.8 = 12
    marginBottom: 1,
  },
  LegendLastName: {
    color: '#FFFFFF',
    fontSize: 18, // Reduced from 20 to match team card
    fontWeight: 'bold',
    marginBottom: 2,
  },
  Legends: {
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
    justifyContent: 'flex-start',
    width: '100%',
  },
  achievementContainer: {
    alignItems: 'flex-start',
    justifyContent: 'center',
    marginRight: 20,
  },
  achievementValue: {
    color: '#FFFFFF',
    fontSize: 16, // Already matches team card
    fontWeight: 'bold',
    marginBottom: 1,
  },
  achievementLabel: {
    color: '#FFFFFF',
    fontSize: 10, // 12 * 0.8 = 9.6, rounded to 10
    fontWeight: '500',
  },
  proTag: {
    position: 'absolute',
    top: '6%', // Adjust this value to move the tag up or down
    right: '-10%', // Adjust this value to move the tag left or right
    backgroundColor: '#c0392b',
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

export default LegendCard;
