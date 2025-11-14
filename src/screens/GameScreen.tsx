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
import F1PitStopCard from '../cards/F1PitStopCard';
import F1ReactionGridCard from '../cards/F1ReactionGridCard';
import F1StartGameCard from '../cards/F1StartGameCard';
import PatternMemoryCard from '../cards/PatternMemoryCard';
import SimonMemoryCard from '../cards/SimonMemoryCard';
import TapPrecisionCard from '../cards/TapPrecisionCard';
import TopRacerCard from '../cards/TopRacerCard';
import AdInterstitial, {
  AdInterstitialRef,
} from '../components/AdInterstitial';
import GameModal from '../components/GameModal';
import GamePreviewCard from '../components/GamePreviewCard';
import GoProButton from '../components/GoProButton';
import LevelDisplay from '../components/LevelDisplay';
import LevelUpCelebration from '../components/LevelUpCelebration';
import ScreenBannerAd from '../components/ScreenBannerAd';
import { useAd } from '../contexts/AdContext';
import { useAnalytics } from '../contexts/AnalyticsContext';
import { useIAP } from '../contexts/IAPContext';
import { useLevel } from '../contexts/LevelContext';
import { useTranslation } from '../hooks/useTranslation';
import PremiumSubscriptionModal from '../modal/PremiumSubscriptionModal';
import { getTotalGamePlays } from '../utils/storage';

type GameInfo = {
  id: string;
  titleKey: string;
  emoji: string;
};

const GameScreen = () => {
  const { t } = useTranslation();

  const GAMES: GameInfo[] = [
    { id: 'pitstop', titleKey: 'gameScreen.pitStopChallenge', emoji: '🛞' },
    { id: 'topracer', titleKey: 'gameScreen.racersEdge', emoji: '🏁' },
    { id: 'reactiongrid', titleKey: 'gameScreen.reactionGrid', emoji: '⚡' },
    { id: 'startreaction', titleKey: 'gameScreen.startReaction', emoji: '🚦' },
    { id: 'simon', titleKey: 'gameScreen.simonMemory', emoji: '🧠' },
    { id: 'tapprecision', titleKey: 'gameScreen.tapPrecision', emoji: '🎯' },
    { id: 'pattern', titleKey: 'gameScreen.patternMemory', emoji: '🧩' },
  ];
  const [showPremiumModal, setShowPremiumModal] = useState(false);
  const [activeGame, setActiveGame] = useState<string | null>(null);
  const [marathonMode, setMarathonMode] = useState(false);
  const [currentMarathonIndex, setCurrentMarathonIndex] = useState(0);
  const [gameFinished, setGameFinished] = useState(false);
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
  const { levelInfo, refreshLevel, showLevelUp, newLevel, dismissLevelUp } =
    useLevel();

  // Interstitial ad ref
  const interstitialAdRef = useRef<AdInterstitialRef>(null);

  // Refresh level info when screen comes into focus
  useFocusEffect(
    useCallback(() => {
      refreshLevel();
    }, [refreshLevel])
  );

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

  // const handlePremiumRequired = () => {
  //   setShowPremiumModal(true);
  // };

  const handleSettingsPress = () => {
    // Track navigation to settings
    analytics.logCustomEvent('navigate_to_settings', {
      from_screen: 'Games',
    });
    // Navigate to Settings screen in the stack
    (navigation as any).navigate('Settings');
  };

  // const handleHubPress = () => {
  //   // Track hub button click
  //   analytics.logCustomEvent('navigate_to_hub', {
  //     from_screen: 'Games',
  //   });
  //   // Navigate to Info screen
  //   navigation.navigate('Info' as never);
  // };

  const handleTrophyPress = () => {
    // Track navigation to leaderboard
    analytics.logCustomEvent('navigate_to_leaderboard', {
      from_screen: 'Games',
    });
    // Navigate to Leaderboard screen
    (navigation as any).navigate('Leaderboard');
  };

  const startMarathon = () => {
    setMarathonMode(true);
    setCurrentMarathonIndex(0);
    setGameFinished(false);
    setActiveGame(GAMES[0].id);
    analytics.logCustomEvent('marathon_started', {
      screen: 'Games',
      total_games: GAMES.length,
    });
  };

  const handleNextMarathonGame = () => {
    if (currentMarathonIndex < GAMES.length - 1) {
      const nextIndex = currentMarathonIndex + 1;
      setCurrentMarathonIndex(nextIndex);
      setActiveGame(GAMES[nextIndex].id);
      setGameFinished(false);
      analytics.logCustomEvent('marathon_next_game', {
        screen: 'Games',
        game_index: nextIndex,
      });
    }
  };

  const handleRestartMarathonGame = () => {
    // Force re-render by closing and reopening the modal
    const currentGameId = GAMES[currentMarathonIndex].id;
    setGameFinished(false);
    setActiveGame(null);
    setTimeout(() => setActiveGame(currentGameId), 100);
    analytics.logCustomEvent('marathon_restart_game', {
      screen: 'Games',
      game_index: currentMarathonIndex,
    });
  };

  const handleCloseMarathon = () => {
    setMarathonMode(false);
    setActiveGame(null);
    setCurrentMarathonIndex(0);
    analytics.logCustomEvent('marathon_ended', {
      screen: 'Games',
      games_completed: currentMarathonIndex + 1,
    });
  };

  const renderGameContent = (gameId: string, onGameFinished?: () => void) => {
    switch (gameId) {
      case 'pitstop':
        return <F1PitStopCard onGameFinished={onGameFinished} />;
      case 'topracer':
        return <TopRacerCard />;
      case 'reactiongrid':
        return <F1ReactionGridCard />;
      case 'startreaction':
        return <F1StartGameCard />;
      case 'simon':
        return <SimonMemoryCard />;
      case 'tapprecision':
        return <TapPrecisionCard />;
      case 'pattern':
        return <PatternMemoryCard />;
      default:
        return null;
    }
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
                <Text style={styles.proStatusText}>{t('gameScreen.pro')}</Text>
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
          {/* Games Grid */}
          <View style={styles.gamesGrid}>
            {GAMES.map(game => (
              <View key={game.id} style={styles.gameCardWrapper}>
                <GamePreviewCard
                  title={t(game.titleKey)}
                  emoji={game.emoji}
                  onPress={() => {
                    analytics.logGameCardClick(game.id, 'Games');
                    setActiveGame(game.id);
                  }}
                />
              </View>
            ))}
          </View>

          {/* Coming Soon */}
          <View style={styles.gameSection}>
            <View style={styles.gameSectionHeader}>
              <Text style={styles.gameSectionEmoji}>🚀</Text>
              <Text style={styles.gameSectionTitle}>
                {t('gameScreen.comingSoon')}
              </Text>
            </View>
            <View style={styles.comingSoonCard}>
              <Text style={styles.comingSoonText}>
                {t('gameScreen.moreGamesComing')}
              </Text>
              <Text style={styles.comingSoonSubtext}>
                {t('gameScreen.newGamesDescription')}
              </Text>
            </View>
          </View>

          {/* Footer Spacing */}
          <View style={styles.footer} />
        </ScrollView>

        {/* Banner Ad */}
        <ScreenBannerAd screenName="Games" />
      </View>

      {/* Level Up Celebration */}
      <LevelUpCelebration
        visible={showLevelUp}
        newLevel={newLevel || levelInfo?.level || 1}
        onAnimationComplete={dismissLevelUp}
      />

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

      {/* Game Modals */}
      <GameModal
        visible={activeGame === 'pitstop'}
        onClose={() => setActiveGame(null)}
      >
        <F1PitStopCard />
      </GameModal>

      <GameModal
        visible={activeGame === 'topracer'}
        onClose={() => setActiveGame(null)}
      >
        <TopRacerCard />
      </GameModal>

      <GameModal
        visible={activeGame === 'reactiongrid'}
        onClose={() => setActiveGame(null)}
      >
        <F1ReactionGridCard />
      </GameModal>

      <GameModal
        visible={activeGame === 'startreaction'}
        onClose={() => setActiveGame(null)}
      >
        <F1StartGameCard />
      </GameModal>

      <GameModal
        visible={activeGame === 'simon'}
        onClose={() => setActiveGame(null)}
      >
        <SimonMemoryCard />
      </GameModal>

      <GameModal
        visible={activeGame === 'tapprecision'}
        onClose={() => setActiveGame(null)}
      >
        <TapPrecisionCard />
      </GameModal>

      <GameModal
        visible={activeGame === 'pattern'}
        onClose={() => setActiveGame(null)}
      >
        <PatternMemoryCard />
      </GameModal>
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
    marginTop: 40,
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
  gamesGrid: {
    paddingHorizontal: 20,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 30,
    marginTop: 12,
  },
  marathonSection: {
    paddingHorizontal: 20,
    marginBottom: 30,
  },
  marathonButton: {
    backgroundColor: '#FF4D4D',
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#FF4D4D',
    shadowOffset: {
      width: 0,
      height: 6,
    },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 12,
  },
  marathonButtonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
    gap: 16,
  },
  marathonEmoji: {
    fontSize: 36,
  },
  marathonTextContainer: {
    flex: 1,
  },
  marathonTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
    letterSpacing: 1.2,
    marginBottom: 4,
  },
  marathonSubtitle: {
    color: '#FFFFFF',
    fontSize: 13,
    opacity: 0.9,
  },
  gameCardWrapper: {
    width: '42%',
  },
  // Header styles
  headerBackground: {},
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 16,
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
