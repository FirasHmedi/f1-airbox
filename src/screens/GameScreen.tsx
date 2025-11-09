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
import F1BingoCard from '../cards/F1BingoCard';
import F1ConnectionsCard from '../cards/F1ConnectionsCard';
import F1DriverleCard from '../cards/F1DriverleCard';
import F1HigherLowerCard from '../cards/F1HigherLowerCard';
import F1HotColdCard from '../cards/F1HotColdCard';
import F1PitStopCard from '../cards/F1PitStopCard';
import F1QuizCard from '../cards/F1QuizCard';
import F1ReactionGridCard from '../cards/F1ReactionGridCard';
import F1StartGameCard from '../cards/F1StartGameCard';
import F1TeammateTimelineCard from '../cards/F1TeammateTimelineCard';
import F1WordleCard from '../cards/F1WordleCard';
import PatternMemoryCard from '../cards/PatternMemoryCard';
import SimonMemoryCard from '../cards/SimonMemoryCard';
import TapPrecisionCard from '../cards/TapPrecisionCard';
import TopRacerCard from '../cards/TopRacerCard';
import AdInterstitial, {
  AdInterstitialRef,
} from '../components/AdInterstitial';
import GoProButton from '../components/GoProButton';
import ScreenBannerAd from '../components/ScreenBannerAd';
import { useAd } from '../contexts/AdContext';
import { useAnalytics } from '../contexts/AnalyticsContext';
import { useIAP } from '../contexts/IAPContext';
import PremiumSubscriptionModal from '../modal/PremiumSubscriptionModal';
import { getTotalGamePlays } from '../utils/storage';

const GameScreen = () => {
  const [showPremiumModal, setShowPremiumModal] = useState(false);
  const navigation = useNavigation();

  // Initialize IAP service
  const { isProUser, refreshProStatus } = useIAP();

  // Analytics context
  const analytics = useAnalytics();

  // Ad context
  const { isAdMobReady, showInterstitialAd: shouldShowInterstitialAd } =
    useAd();

  // Interstitial ad ref
  const interstitialAdRef = useRef<AdInterstitialRef>(null);

  // Refresh pro status when GameScreen comes into focus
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

          // Show ad after every 4 games
          if (totalPlays === 3 || (totalPlays > 0 && totalPlays % 4 === 0)) {
            let retryCount = 0;
            const maxRetries = 15; // Max 7.5 seconds (15 * 500ms)

            const showAdWhenReady = () => {
              if (!interstitialAdRef.current) {
                return;
              }

              // Check if ad is loaded
              if (
                interstitialAdRef.current?.getIsLoaded?.() ||
                interstitialAdRef.current?.isLoaded
              ) {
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
    }, [refreshProStatus, isAdMobReady, shouldShowInterstitialAd])
  );

  // Refresh pro status on component mount
  useEffect(() => {
    refreshProStatus();
  }, [refreshProStatus]);

  // const handlePremiumRequired = () => {
  //   setShowPremiumModal(true);
  // };

  const handleSettingsPress = () => {
    // Track settings button click
    analytics.logWidgetClick('settings_button', 'games_screen');
    // Navigate to Settings screen in the stack
    (navigation as any).navigate('Settings');
  };

  // const handleHubPress = () => {
  //   // Track hub button click
  //   analytics.logWidgetClick('hub_button', 'games_screen');
  //   // Navigate to Info screen
  //   navigation.navigate('Info' as never);
  // };

  const handleTrophyPress = () => {
    // Track trophy button click
    analytics.logWidgetClick('trophy_button', 'games_screen');
    // Navigate to standalone Standings screen
    (navigation as any).navigate('Standings');
  };

  return (
    <View style={styles.container}>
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
            <TouchableOpacity
              style={styles.trophyButton}
              onPress={handleTrophyPress}
            >
              <MaterialIcons name="emoji-events" size={24} color="#FFFFFF" />
            </TouchableOpacity>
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
          {/* F1 Pit Stop Challenge */}
          <View style={styles.gameSection}>
            <View style={styles.gameSectionHeader}>
              <Text style={styles.gameSectionEmoji}>🔧</Text>
              <Text style={styles.gameSectionTitle}>PIT STOP CHALLENGE</Text>
            </View>
            <View style={styles.cardSpacing}>
              <F1PitStopCard />
            </View>
          </View>

          {/* Top Racer Game */}
          <View style={styles.gameSection}>
            <View style={styles.gameSectionHeader}>
              <Text style={styles.gameSectionEmoji}>🏁</Text>
              <Text style={styles.gameSectionTitle}>RACER'S EDGE</Text>
            </View>
            <View style={styles.cardSpacing}>
              <TopRacerCard />
            </View>
          </View>

          {/* F1 Reaction Grid */}
          <View style={styles.gameSection}>
            <View style={styles.gameSectionHeader}>
              <Text style={styles.gameSectionEmoji}>⚡</Text>
              <Text style={styles.gameSectionTitle}>REACTION GRID</Text>
            </View>
            <View style={styles.cardSpacing}>
              <F1ReactionGridCard />
            </View>
          </View>

          {/* F1 Start Reaction Game */}
          <View style={styles.gameSection}>
            <View style={styles.gameSectionHeader}>
              <Text style={styles.gameSectionEmoji}>🏁</Text>
              <Text style={styles.gameSectionTitle}>START REACTION</Text>
            </View>
            <View style={styles.cardSpacing}>
              <F1StartGameCard />
            </View>
          </View>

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

          {/* ========== NEW GAMES BELOW ========== */}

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

          {/* Simon Memory */}
          <View style={styles.gameSection}>
            <View style={styles.gameSectionHeader}>
              <Text style={styles.gameSectionEmoji}>🧠</Text>
              <Text style={styles.gameSectionTitle}>SIMON MEMORY</Text>
            </View>
            <View style={styles.cardSpacing}>
              <SimonMemoryCard />
            </View>
          </View>

          {/* Tap Precision */}
          <View style={styles.gameSection}>
            <View style={styles.gameSectionHeader}>
              <Text style={styles.gameSectionEmoji}>🎯</Text>
              <Text style={styles.gameSectionTitle}>TAP PRECISION</Text>
            </View>
            <View style={styles.cardSpacing}>
              <TapPrecisionCard />
            </View>
          </View>

          {/* Pattern Memory */}
          <View style={styles.gameSection}>
            <View style={styles.gameSectionHeader}>
              <Text style={styles.gameSectionEmoji}>🧩</Text>
              <Text style={styles.gameSectionTitle}>PATTERN MEMORY</Text>
            </View>
            <View style={styles.cardSpacing}>
              <PatternMemoryCard />
            </View>
          </View>

          {/* Coming Soon */}
          <View style={styles.gameSection}>
            <View style={styles.gameSectionHeader}>
              <Text style={styles.gameSectionEmoji}>🚀</Text>
              <Text style={styles.gameSectionTitle}>COMING SOON</Text>
            </View>
            <View style={styles.comingSoonCard}>
              <Text style={styles.comingSoonText}>🎮 More Games Coming!</Text>
              <Text style={styles.comingSoonSubtext}>
                New exciting F1 challenges and games are being developed.{'\n'}
                Stay tuned for updates!
              </Text>
            </View>
          </View>

          {/* Footer Spacing */}
          <View style={styles.footer} />
        </ScrollView>

        {/* Banner Ad */}
        <ScreenBannerAd screenName="Games" />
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
  header: {
    alignItems: 'center',
    paddingTop: 60,
    paddingBottom: 30,
    paddingHorizontal: 20,
    backgroundColor: '#0a0a0a',
    borderBottomWidth: 1,
    borderBottomColor: '#2980b9',
  },
  titleContainer: {
    alignItems: 'center',
    marginBottom: 20,
  },
  mainTitle: {
    color: '#FFFFFF',
    fontSize: 38,
    fontWeight: '900',
    textAlign: 'center',
    letterSpacing: 4,
  },
  titleUnderline: {
    width: 100,
    height: 4,
    backgroundColor: '#FF4D4D',
    marginTop: 10,
    borderRadius: 2,
  },
  subtitle: {
    color: '#CCCCCC',
    fontSize: 16,
    textAlign: 'center',
    fontWeight: '500',
    letterSpacing: 1,
    marginBottom: 25,
  },
  headerStats: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1a1a1a',
    paddingVertical: 15,
    paddingHorizontal: 20,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: '#2a2a2a',
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
  },
  statNumber: {
    color: '#FF4D4D',
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 2,
  },
  statLabel: {
    color: '#CCCCCC',
    fontSize: 12,
    fontWeight: '500',
  },
  statDivider: {
    width: 1,
    height: 30,
    backgroundColor: '#2a2a2a',
    marginHorizontal: 15,
  },
  headerAccent: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 20,
    paddingVertical: 10,
  },
  accentLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#FF4D4D',
    opacity: 0.6,
  },
  accentText: {
    color: '#FF4D4D',
    fontSize: 12,
    fontWeight: 'bold',
    letterSpacing: 2,
    marginHorizontal: 15,
    opacity: 0.8,
  },
  welcomeContainer: {
    alignItems: 'center',
  },
  welcomeText: {
    color: '#CCCCCC',
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
    lineHeight: 24,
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
  section: {
    paddingHorizontal: 15,
  },
  sectionSpacing: {
    marginTop: 12,
    marginBottom: 12,
  },
  gamesHeaderContainer: {
    alignItems: 'center',
    paddingTop: 20,
    paddingBottom: 25,
    paddingHorizontal: 20,
  },
  gamesHeaderText: {
    color: '#CCCCCC',
    fontSize: 18,
    textAlign: 'center',
    fontWeight: '500',
    letterSpacing: 0.5,
  },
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
  comingSoonCard: {
    backgroundColor: '#1a1a1a',
    borderRadius: 16,
    padding: 30,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#2a2a2a',
    borderStyle: 'dashed',
  },
  comingSoonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 10,
  },
  comingSoonSubtext: {
    color: '#AAAAAA',
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
  },
  sectionLine: {
    flex: 1,
    height: 2,
    marginLeft: 15,
    borderRadius: 1,
  },
  sectionDescription: {
    marginBottom: 18,
    paddingLeft: 8,
    paddingVertical: 10,
    paddingHorizontal: 15,
    borderRadius: 10,
    borderLeftWidth: 3,
  },
  descriptionText: {
    color: '#CCCCCC',
    fontSize: 15,
    fontStyle: 'italic',
    letterSpacing: 0.5,
    lineHeight: 20,
  },
  cardSpacing: {
    marginBottom: 10,
  },
  raceCardsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  raceCardWrapper: {
    width: '48%',
    borderRadius: 20,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#666666',
  },
  fullWidthCardWrapper: {
    width: '100%',
    borderRadius: 20,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#666666',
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
  trophyButton: {
    padding: 8,
    borderRadius: 8,
    marginRight: 8,
    // Removed background color for transparency
  },
  settingsButton: {
    padding: 8,
    borderRadius: 8,
    // Removed background color for transparency
  },
  widgetsTitleContainer: {
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 20,
    marginBottom: 10,
  },
  widgetsTitle: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: 'bold',
    letterSpacing: 2,
    textAlign: 'center',
  },
  // Widget instruction styles
  widgetInstructionButton: {
    backgroundColor: '#2a2a2a',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#3a3a3a',
    marginTop: 10,
    marginBottom: 10,
  },
  widgetInstructionButtonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 6,
  },
  widgetInstructionButtonIcon: {
    fontSize: 24,
    marginRight: 10,
  },
  widgetInstructionButtonText: {
    flex: 1,
  },
  widgetInstructionButtonTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 0,
  },
  widgetInstructionButtonArrow: {
    shadowColor: 'rgba(0, 0, 0, 0.3)',
    shadowOffset: { width: 1, height: 1 },
    shadowOpacity: 0.5,
    shadowRadius: 2,
    elevation: 3,
  },
  // Mini-games button styles
  miniGamesButton: {
    backgroundColor: '#c0392b',
    borderRadius: 16,
    marginTop: 12,
    minHeight: 70,
    shadowColor: '#34495e',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  miniGamesButtonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    minHeight: 70,
  },
  miniGamesButtonIcon: {
    marginRight: 15,
    shadowColor: 'rgba(0, 0, 0, 0.3)',
    shadowOffset: { width: 1, height: 1 },
    shadowOpacity: 0.5,
    shadowRadius: 2,
    elevation: 3,
  },
  miniGamesButtonText: {
    flex: 1,
  },
  miniGamesButtonTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 2,
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  miniGamesList: {
    marginTop: 0,
  },
  miniGamesItem: {
    fontSize: 14,
    color: '#FFFFFF',
    marginBottom: 2,
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  miniGamesButtonArrow: {
    shadowColor: 'rgba(0, 0, 0, 0.3)',
    shadowOffset: { width: 1, height: 1 },
    shadowOpacity: 0.5,
    shadowRadius: 2,
    elevation: 3,
  },
  // Hub section styles
  hubTitleContainer: {
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 12,
    marginBottom: 8,
    backgroundColor: '#000',
  },
  hubTitle: {
    color: '#CCCCCC',
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
    lineHeight: 20,
  },
  hubButton: {
    backgroundColor: '#666666',
    borderRadius: 16,
    marginTop: 12,
    minHeight: 60,
    shadowColor: '#34495e',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  hubButtonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    minHeight: 60,
  },
  hubButtonIcon: {
    marginRight: 15,
    shadowColor: 'rgba(0, 0, 0, 0.3)',
    shadowOffset: { width: 1, height: 1 },
    shadowOpacity: 0.5,
    shadowRadius: 2,
    elevation: 3,
  },
  hubButtonText: {
    flex: 1,
  },
  hubButtonTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  hubButtonArrow: {
    shadowColor: 'rgba(0, 0, 0, 0.3)',
    shadowOffset: { width: 1, height: 1 },
    shadowOpacity: 0.5,
    shadowRadius: 2,
    elevation: 3,
  },
});
export default GameScreen;
