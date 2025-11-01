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
import {
  fetchRaceSchedule,
  fetchWidgetsDrivers,
  fetchWidgetsTeams,
} from '../api/widgets';
import F1PitStopCard from '../cards/F1PitStopCard';
import F1QuizCard from '../cards/F1QuizCard';
import F1ReactionGridCard from '../cards/F1ReactionGridCard';
import F1StartGameCard from '../cards/F1StartGameCard';
import RaceCountdownCard from '../cards/RaceCountdownCard';
import RaceScheduleCard from '../cards/RaceScheduleCard';
import TeamCard from '../cards/TeamCard';
import TopRacerCard from '../cards/TopRacerCard';
import AdInterstitial, {
  AdInterstitialRef,
} from '../components/AdInterstitial';
import GoProButton from '../components/GoProButton';
import ScreenBannerAd from '../components/ScreenBannerAd';
import { useAd } from '../contexts/AdContext';
import { useAnalytics } from '../contexts/AnalyticsContext';
import { useIAP } from '../contexts/IAPContext';
import { useUserPreferences } from '../contexts/UserPreferencesContext';
import PremiumSubscriptionModal from '../modal/PremiumSubscriptionModal';
import {
  RaceSchedule,
  calculateCountdownData,
  transformRaceScheduleData,
  transformWidgetsTeamData,
} from '../utils';
import { MOCK_TEAM_DATA } from '../utils/constants';
import { getTotalGamePlays } from '../utils/storage';

const HomeScreen = () => {
  const [raceSchedule, setRaceSchedule] = useState<RaceSchedule | null>(null);
  const [teamData, setTeamData] = useState<any>(MOCK_TEAM_DATA);
  const [, setRaceDataError] = useState<string | null>(null);
  const [countdownData, setCountdownData] = useState<any>(null);
  const [showPremiumModal, setShowPremiumModal] = useState(false);
  const navigation = useNavigation();

  // Initialize IAP service
  const { isProUser, refreshProStatus } = useIAP();

  // User preferences context
  const { userSelections } = useUserPreferences();

  // Analytics context
  const analytics = useAnalytics();

  // Ad context
  const { isAdMobReady, showInterstitialAd: shouldShowInterstitialAd } =
    useAd();

  // Interstitial ad ref
  const interstitialAdRef = useRef<AdInterstitialRef>(null);

  // Refresh pro status when HomeScreen comes into focus
  useFocusEffect(
    useCallback(() => {
      console.log('HomeScreen: Refreshing pro status on focus');
      refreshProStatus();

      // Check total game plays and show ad if > 3
      const checkAndShowAd = async () => {
        if (
          !isAdMobReady ||
          !shouldShowInterstitialAd ||
          !interstitialAdRef.current ||
          isProUser ||
          __DEV__
        ) {
          return;
        }

        try {
          const totalPlays = await getTotalGamePlays();
          console.log(`🎮 Total game plays: ${totalPlays}`);

          if (totalPlays > 3) {
            // Small delay to ensure UI is ready
            setTimeout(async () => {
              if (interstitialAdRef.current) {
                console.log('📱 Showing interstitial ad (total plays > 3)');
                await interstitialAdRef.current.showAd();
                // Reload ad after showing
                interstitialAdRef.current.loadAd();
              }
            }, 1000);
          }
        } catch (error) {
          console.error('Failed to check total game plays:', error);
        }
      };

      checkAndShowAd();
    }, [refreshProStatus, isAdMobReady, shouldShowInterstitialAd, isProUser])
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
    analytics.logWidgetClick('settings_button', 'home_screen');
    // Navigate to Settings screen in the stack
    (navigation as any).navigate('Settings');
  };

  // const handleHubPress = () => {
  //   // Track hub button click
  //   analytics.logWidgetClick('hub_button', 'home_screen');
  //   // Navigate to Info screen
  //   navigation.navigate('Info' as never);
  // };

  const handleTrophyPress = () => {
    // Track trophy button click
    analytics.logWidgetClick('trophy_button', 'home_screen');
    // Navigate to standalone Standings screen
    (navigation as any).navigate('Standings');
  };

  const loadRaceData = useCallback(async () => {
    try {
      setRaceDataError(null);

      const [scheduleData, driversData, teamsData] = await Promise.all([
        fetchRaceSchedule(),
        fetchWidgetsDrivers(),
        fetchWidgetsTeams(),
      ]);

      if (scheduleData) {
        setRaceSchedule(scheduleData);
        // Calculate countdown data
        const countdown = calculateCountdownData(scheduleData);
        setCountdownData(countdown);
      }

      // Only update team data if we have valid data and user selections have changed
      if (teamsData && teamsData.length > 0) {
        console.log('🏎️ Teams data received:', teamsData.length, 'teams');
        const transformedTeamData = transformWidgetsTeamData(
          teamsData,
          driversData || [],
          userSelections
        );
        console.log('🏎️ Transformed team data:', transformedTeamData);
        setTeamData(transformedTeamData);
      }
    } catch (fetchError) {
      console.error('Failed to fetch race data:', fetchError);
      setRaceDataError('Failed to load race data');
      // Keep using mock data as fallback
    }
  }, [userSelections]);

  useEffect(() => {
    // Load race data in background without blocking UI
    loadRaceData();
  }, [loadRaceData]); // Add dependencies to prevent warnings

  // Reload race data when user selections change
  useEffect(() => {
    // Always reload race data when userSelections change, even if empty (cleared preferences)
    loadRaceData();
  }, [userSelections]);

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

        {/* Coming Soon Section */}
        <View style={styles.gameSection}>
          <View style={styles.gameSectionHeader}>
            <Text style={styles.gameSectionEmoji}>🚧</Text>
            <Text style={styles.gameSectionTitle}>COMING SOON</Text>
          </View>
          <View style={styles.comingSoonCard}>
            <Text style={styles.comingSoonText}>
              More exciting F1 mini-games are coming soon!
            </Text>
            <Text style={styles.comingSoonSubtext}>
              Stay tuned for more challenges and competitions
            </Text>
          </View>
        </View>

        {/* Try Widgets Section */}
        <View style={styles.gameSection}>
          <View style={styles.gameSectionHeader}>
            <Text style={styles.gameSectionEmoji}>📱</Text>
            <Text style={styles.gameSectionTitle}>TRY WIDGETS</Text>
          </View>
          <View style={styles.cardSpacing}>
            <TeamCard teamData={teamData} />
          </View>
        </View>

        {/* Race Information Section */}
        <View style={[styles.section, styles.sectionSpacing]}>
          <View style={styles.raceCardsContainer}>
            <View style={styles.raceCardWrapper}>
              {raceSchedule && (
                <RaceScheduleCard
                  raceSchedule={transformRaceScheduleData(raceSchedule)}
                />
              )}
            </View>
            <View style={styles.raceCardWrapper}>
              {raceSchedule && countdownData && (
                <RaceCountdownCard
                  raceCountdown={transformRaceScheduleData(raceSchedule)}
                  countdownData={countdownData}
                />
              )}
            </View>
          </View>
        </View>

        {/* Footer Spacing */}
        <View style={styles.footer} />
      </ScrollView>

      {/* Banner Ad */}
      <ScreenBannerAd screenName="Home" />

      {/* Interstitial Ad */}
      <AdInterstitial
        ref={interstitialAdRef}
        onAdLoaded={() => console.log('✅ HomeScreen interstitial ad loaded')}
        onAdFailedToLoad={error =>
          console.log('❌ HomeScreen interstitial ad failed:', error)
        }
        onAdClosed={() => {
          console.log('📱 HomeScreen interstitial ad closed');
          // Reload ad after closing
          if (interstitialAdRef.current) {
            interstitialAdRef.current.loadAd();
          }
        }}
        onAdOpened={() => console.log('📱 HomeScreen interstitial ad opened')}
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
    borderRadius: 20,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#666666',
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
export default HomeScreen;
