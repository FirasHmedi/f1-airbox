// LegendTeamWidgetCard.tsx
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
import { useAnalytics } from '../contexts/AnalyticsContext';
import { WIDGET_TEAM_IMAGES } from '../utils/constants';

const { WidgetLauncher } = NativeModules;

interface LegendTeamCardProps {
  legendTeam: {
    readonly legendTeamName: string;
    readonly nbWdc: string;
    readonly nbWcc: string;
    readonly wins: string;
    readonly podiums: string;
    readonly poles: string;
    readonly legendTeamColor: string;
    readonly legendTeamImageUrl: any; // Changed to any to accept require() statements
  };
  onPremiumRequired?: () => void;
}

const LegendTeamCard: React.FC<LegendTeamCardProps> = ({
  legendTeam,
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
      await analytics.logWidgetClick('legend_team', 'home');
      await WidgetLauncher.openLegendTeamWidgetPicker();
    } catch (error: any) {
      console.error('Failed to open widget picker:', error);
    }
  };

  const {
    legendTeamName,
    nbWdc,
    nbWcc,
    wins,
    podiums,
    poles,
    legendTeamColor,
  } = legendTeam;

  // Get dynamic legend team image
  const legendTeamImage =
    WIDGET_TEAM_IMAGES[legendTeamName] || legendTeam.legendTeamImageUrl;

  return (
    <TouchableOpacity onPress={handleCardPress} activeOpacity={0.8}>
      <View style={styles.card}>
        <View style={styles.left}>
          <Image source={legendTeamImage} style={styles.LegendTeamImage} />
        </View>
        <View style={styles.right}>
          <View>
            <Text style={styles.LegendTeamName}>{legendTeamName}</Text>
          </View>
          <View style={styles.statsRow}>
            <View style={styles.statContainer}>
              <Text style={styles.statValue}>{nbWdc}</Text>
              <Text style={styles.statLabel}>WDC</Text>
            </View>
            <View style={styles.statContainer}>
              <Text style={[styles.statValue, { color: legendTeamColor }]}>
                {nbWcc}
              </Text>
              <Text style={styles.statLabel}>WCC</Text>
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
    height: 150, // 177 * 0.85 = 150 (reduced by additional 15%)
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
  LegendTeamImage: {
    width: '100%',
    height: '100%',
    borderTopLeftRadius: 18,
    borderBottomLeftRadius: 18,
  },
  LegendTeamName: {
    color: '#FFFFFF',
    fontSize: 18, // Reduced from 20
    fontWeight: 'bold',
    marginBottom: 1,
  },
  LegendTeams: {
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
    fontSize: 14, // Reduced from 16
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

export default LegendTeamCard;
