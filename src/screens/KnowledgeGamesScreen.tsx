import { MaterialIcons } from '@react-native-vector-icons/material-icons';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import F1BingoCard from '../cards/F1BingoCard';
import F1ConnectionsCard from '../cards/F1ConnectionsCard';
import F1DriverleCard from '../cards/F1DriverleCard';
import F1HigherLowerCard from '../cards/F1HigherLowerCard';
import F1HotColdCard from '../cards/F1HotColdCard';
import F1QuizCard from '../cards/F1QuizCard';
import F1TeammateTimelineCard from '../cards/F1TeammateTimelineCard';
import F1WordleCard from '../cards/F1WordleCard';
import AdInterstitial, {
  AdInterstitialRef,
} from '../components/AdInterstitial';
import GoProButton from '../components/GoProButton';
import LevelDisplay from '../components/LevelDisplay';
import ScreenBannerAd from '../components/ScreenBannerAd';
import { useAd } from '../contexts/AdContext';
import { useAnalytics } from '../contexts/AnalyticsContext';
import { useIAP } from '../contexts/IAPContext';
import { useLevel } from '../contexts/LevelContext';
import PremiumSubscriptionModal from '../modal/PremiumSubscriptionModal';

const KnowledgeGamesScreen = () => {
  const [showPremiumModal, setShowPremiumModal] = useState(false);
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();

  // Initialize IAP service
  const { isProUser, refreshProStatus } = useIAP();

  // Analytics context
  const analytics = useAnalytics();

  // Ad context
  const {
    isAdMobReady,
    showInterstitialAd: shouldShowInterstitialAd,
    canShowInterstitialAd,
    recordInterstitialAdShown,
  } = useAd();

  // Level context
  const { levelInfo, refreshLevel } = useLevel();

  // Interstitial ad ref
  const interstitialAdRef = useRef<AdInterstitialRef>(null);

  // Refresh level info when screen comes into focus
  useFocusEffect(
    useCallback(() => {
      refreshLevel();
    }, [refreshLevel])
  );

  // Refresh pro status when KnowledgeGamesScreen comes into focus
  useFocusEffect(
    useCallback(() => {
      refreshProStatus();

      // Check total game plays and show ad after every 4 games
      const checkAndShowAd = async () => {
        if (
          !isAdMobReady ||
          !shouldShowInterstitialAd ||
          !interstitialAdRef.current
        ) {
          return;
        }

        try {
          const totalPlays = await getTotalGamePlays();

          // Show ad after every 4 games (only if cooldown passed)
          if (totalPlays === 3 || (totalPlays > 0 && totalPlays % 4 === 0)) {
            // Check cooldown before showing ad
            if (!canShowInterstitialAd()) {
              return; // Still in cooldown period
            }

            let retryCount = 0;
            const maxRetries = 15; // Max 7.5 seconds (15 * 500ms)

            const showAdWhenReady = () => {
              if (!interstitialAdRef.current) {
                return;
              }

              // Check cooldown again before showing
              if (!canShowInterstitialAd()) {
                return; // Cooldown still active
              }

              // Check if ad is loaded
              if (
                interstitialAdRef.current?.getIsLoaded?.() ||
                interstitialAdRef.current?.isLoaded
              ) {
                recordInterstitialAdShown(); // Update cooldown timestamp
                interstitialAdRef.current.showAd().then(() => {
                  // Reload ad after showing
                  if (interstitialAdRef.current) {
                    interstitialAdRef.current.loadAd();
                  }
                });
              } else if (retryCount < maxRetries) {
                retryCount++;
                // Retry after a short delay
                setTimeout(showAdWhenReady, 500);
              }
            };

            // Small delay to ensure UI is ready
            setTimeout(showAdWhenReady, 2000);
          }
        } catch (error) {
          // Silent fail
        }
      };

      checkAndShowAd();
    }, [
      refreshProStatus,
      isAdMobReady,
      shouldShowInterstitialAd,
      canShowInterstitialAd,
      recordInterstitialAdShown,
    ])
  );

  // Refresh pro status on component mount
  useEffect(() => {
    refreshProStatus();
  }, [refreshProStatus]);

  const handleSettingsPress = () => {
    // Track navigation to settings
    analytics.logCustomEvent('navigate_to_settings', {
      from_screen: 'KnowledgeGames',
    });
    // Navigate to Settings screen in the stack
    (navigation as any).navigate('Settings');
  };

  const handleTrophyPress = () => {
    // Track navigation to leaderboard
    analytics.logCustomEvent('navigate_to_leaderboard', {
      from_screen: 'KnowledgeGames',
    });
    // Navigate to Leaderboard screen
    (navigation as any).navigate('Leaderboard');
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <StatusBar barStyle="light-content" backgroundColor="#000" />

      {/* Header with PRO Status, Go Pro, and Settings Buttons */}
      <View style={styles.headerBackground}>
        <View style={styles.headerContent}>
          <View style={styles.headerLeftSection}>
            {/* PRO Status Badge */}
            {isProUser && (
              <View style={styles.proStatusBadge}>
                <Text style={styles.proStatusText}>PRO ✓</Text>
              </View>
            )}
            <View style={styles.goProButtonContainer}>
              <GoProButton onPress={() => setShowPremiumModal(true)} />
            </View>
          </View>
          <View style={styles.headerRightButtons}>
            <View style={styles.trophyContainer}>
              {levelInfo && (
                <LevelDisplay
                  levelInfo={levelInfo}
                  style={styles.levelDisplay}
                />
              )}
              <TouchableOpacity
                style={styles.trophyButton}
                onPress={handleTrophyPress}
              >
                <MaterialIcons name="emoji-events" size={24} color="#FFFFFF" />
              </TouchableOpacity>
            </View>
            <TouchableOpacity
              style={styles.settingsButton}
              onPress={handleSettingsPress}
            >
              <MaterialIcons name="settings" size={24} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
        </View>
      </View>

      <View style={styles.contentContainer}>
        <ScrollView
          style={styles.scrollView}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          {/* F1 Quiz Challenge */}
          <View style={styles.gameSection}>
            <View style={styles.gameSectionHeader}>
              <Text style={styles.gameSectionEmoji}>🧠</Text>
              <Text style={styles.gameSectionTitle}>QUIZ CHALLENGE</Text>
            </View>
            <View style={styles.cardSpacing}>
              <F1QuizCard />
            </View>
          </View>

          {/* F1 Driverle */}
          <View style={styles.gameSection}>
            <View style={styles.gameSectionHeader}>
              <Text style={styles.gameSectionEmoji}>🤔</Text>
              <Text style={styles.gameSectionTitle}>WHO'S THAT DRIVER?</Text>
            </View>
            <View style={styles.cardSpacing}>
              <F1DriverleCard />
            </View>
          </View>

          {/* F1 Wordle */}
          <View style={styles.gameSection}>
            <View style={styles.gameSectionHeader}>
              <Text style={styles.gameSectionEmoji}>🏁</Text>
              <Text style={styles.gameSectionTitle}>F1 WORDLE</Text>
            </View>
            <View style={styles.cardSpacing}>
              <F1WordleCard />
            </View>
          </View>

          {/* F1 Hot & Cold */}
          <View style={styles.gameSection}>
            <View style={styles.gameSectionHeader}>
              <Text style={styles.gameSectionEmoji}>🌡️</Text>
              <Text style={styles.gameSectionTitle}>HOT & COLD</Text>
            </View>
            <View style={styles.cardSpacing}>
              <F1HotColdCard />
            </View>
          </View>

          {/* F1 Bingo */}
          <View style={styles.gameSection}>
            <View style={styles.gameSectionHeader}>
              <Text style={styles.gameSectionEmoji}>🎯</Text>
              <Text style={styles.gameSectionTitle}>F1 BINGO</Text>
            </View>
            <View style={styles.cardSpacing}>
              <F1BingoCard />
            </View>
          </View>

          {/* Teammate Timeline */}
          <View style={styles.gameSection}>
            <View style={styles.gameSectionHeader}>
              <Text style={styles.gameSectionEmoji}>📅</Text>
              <Text style={styles.gameSectionTitle}>TEAMMATE TIMELINE</Text>
            </View>
            <View style={styles.cardSpacing}>
              <F1TeammateTimelineCard />
            </View>
          </View>

          {/* Higher or Lower */}
          <View style={styles.gameSection}>
            <View style={styles.gameSectionHeader}>
              <Text style={styles.gameSectionEmoji}>⬆️⬇️</Text>
              <Text style={styles.gameSectionTitle}>HIGHER OR LOWER</Text>
            </View>
            <View style={styles.cardSpacing}>
              <F1HigherLowerCard />
            </View>
          </View>

          {/* F1 Connections */}
          <View style={styles.gameSection}>
            <View style={styles.gameSectionHeader}>
              <Text style={styles.gameSectionEmoji}>🔗</Text>
              <Text style={styles.gameSectionTitle}>F1 CONNECTIONS</Text>
            </View>
            <View style={styles.cardSpacing}>
              <F1ConnectionsCard />
            </View>
          </View>

          {/* Footer Spacing */}
          <View style={styles.footer} />
        </ScrollView>

        {/* Banner Ad */}
        <ScreenBannerAd screenName="KnowledgeGames" />
      </View>

      {/* Interstitial Ad */}
      <AdInterstitial
        ref={interstitialAdRef}
        onAdLoaded={() => {}}
        onAdFailedToLoad={() => {}}
        onAdClosed={() => {
          // Reload ad after closing
          if (interstitialAdRef.current) {
            interstitialAdRef.current.loadAd();
          }
        }}
        onAdOpened={() => {}}
      />

      {/* Premium Subscription Modal */}
      <PremiumSubscriptionModal
        visible={showPremiumModal}
        onClose={() => setShowPremiumModal(false)}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  contentContainer: {
    flex: 1,
    flexDirection: 'column',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: { paddingTop: 20 },
  gameSection: {
    paddingHorizontal: 20,
    marginBottom: 30,
  },
  gameSectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },
  gameSectionEmoji: {
    fontSize: 24,
    marginRight: 12,
  },
  gameSectionTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
    letterSpacing: 1.5,
  },
  cardSpacing: {
    marginBottom: 10,
  },
  footer: {
    height: 40,
  },
  // Header styles
  headerBackground: {},
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 0,
  },
  headerLeftSection: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  goProButtonContainer: {
    marginLeft: 10,
  },
  headerRightButtons: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  trophyContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 8,
  },
  trophyButton: {
    padding: 8,
    borderRadius: 8,
    // Removed background color for transparency
  },
  levelDisplay: {
    // No additional margin needed
  },
  settingsButton: {
    padding: 8,
    borderRadius: 8,
    // Removed background color for transparency
  },
  proStatusBadge: {
    backgroundColor: '#4CAF50',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#45A049',
  },
  proStatusText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
    textAlign: 'center',
  },
});

export default KnowledgeGamesScreen;
