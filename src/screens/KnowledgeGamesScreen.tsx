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
import GamePreviewCard from '../components/GamePreviewCard';
import GoProButton from '../components/GoProButton';
import LevelDisplay from '../components/LevelDisplay';
import { useAnalytics } from '../contexts/AnalyticsContext';
import { useIAP } from '../contexts/IAPContext';
import { useLevel } from '../contexts/LevelContext';
import { useTranslation } from '../hooks/useTranslation';
import PremiumSubscriptionModal from '../modal/PremiumSubscriptionModal';

type QuizGameInfo = {
  id: string;
  titleKey: string;
  emoji: string;
};

const KnowledgeGamesScreen = () => {
  const { t } = useTranslation();

  const QUIZ_GAMES: QuizGameInfo[] = [
    { id: 'quiz', titleKey: 'knowledgeGamesScreen.quizChallenge', emoji: '🧠' },
    {
      id: 'driverle',
      titleKey: 'knowledgeGamesScreen.whosThatDriver',
      emoji: '🤔',
    },
    { id: 'hotcold', titleKey: 'knowledgeGamesScreen.hotCold', emoji: '🌡️' },
    { id: 'bingo', titleKey: 'knowledgeGamesScreen.f1Bingo', emoji: '🎯' },
    {
      id: 'timeline',
      titleKey: 'knowledgeGamesScreen.teammateTimeline',
      emoji: '📅',
    },
    {
      id: 'higherlower',
      titleKey: 'knowledgeGamesScreen.higherOrLower',
      emoji: '⬆️⬇️',
    },
    {
      id: 'connections',
      titleKey: 'knowledgeGamesScreen.f1Connections',
      emoji: '🔗',
    },
    { id: 'wordle', titleKey: 'knowledgeGamesScreen.f1Wordle', emoji: '🏁' },
  ];
  const [showPremiumModal, setShowPremiumModal] = useState(false);
  const [marathonMode, setMarathonMode] = useState(false);
  const [currentMarathonIndex, setCurrentMarathonIndex] = useState(0);
  const [gameFinished, setGameFinished] = useState(false);
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();

  // Initialize IAP service
  const { isProUser, refreshProStatus } = useIAP();

  // Analytics context
  const analytics = useAnalytics();

  // Level context
  const { levelInfo, refreshLevel, totalGamePlays } = useLevel();

  // Refresh level info when screen comes into focus - fetch from Firebase to get latest
  useFocusEffect(
    useCallback(() => {
      refreshLevel(true); // Pass true to refresh from Firebase
    }, [refreshLevel])
  );

  // Refresh pro status when KnowledgeGamesScreen comes into focus
  useFocusEffect(
    useCallback(() => {
      refreshProStatus();
    }, [refreshProStatus])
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

  const startMarathon = () => {
    setMarathonMode(true);
    setCurrentMarathonIndex(0);
    setGameFinished(false);
    navigation.navigate('QuizGame', { gameId: QUIZ_GAMES[0].id });
    analytics.logCustomEvent('marathon_started', {
      screen: 'KnowledgeGames',
      total_games: QUIZ_GAMES.length,
    });
  };

  const handleNextMarathonGame = () => {
    if (currentMarathonIndex < QUIZ_GAMES.length - 1) {
      const nextIndex = currentMarathonIndex + 1;
      setCurrentMarathonIndex(nextIndex);
      navigation.navigate('QuizGame', { gameId: QUIZ_GAMES[nextIndex].id });
      setGameFinished(false);
      analytics.logCustomEvent('marathon_next_game', {
        screen: 'KnowledgeGames',
        game_index: nextIndex,
      });
    }
  };

  const handleRestartMarathonGame = () => {
    const currentGameId = QUIZ_GAMES[currentMarathonIndex].id;
    setGameFinished(false);
    navigation.navigate('QuizGame', { gameId: currentGameId });
    analytics.logCustomEvent('marathon_restart_game', {
      screen: 'KnowledgeGames',
      game_index: currentMarathonIndex,
    });
  };

  const handleCloseMarathon = () => {
    setMarathonMode(false);
    setCurrentMarathonIndex(0);
    analytics.logCustomEvent('marathon_ended', {
      screen: 'KnowledgeGames',
      games_completed: currentMarathonIndex + 1,
    });
  };

  const renderGameContent = (gameId: string, onGameFinished?: () => void) => {
    switch (gameId) {
      case 'quiz':
        return <F1QuizCard />;
      case 'driverle':
        return <F1DriverleCard />;
      case 'wordle':
        return <F1WordleCard />;
      case 'hotcold':
        return <F1HotColdCard />;
      case 'bingo':
        return <F1BingoCard />;
      case 'timeline':
        return <F1TeammateTimelineCard />;
      case 'higherlower':
        return <F1HigherLowerCard />;
      case 'connections':
        return <F1ConnectionsCard />;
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
                <Text style={styles.proStatusText}>
                  {t('knowledgeGamesScreen.pro')}
                </Text>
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
          {/* Quiz Games Grid */}
          <View style={styles.gamesGrid}>
            {QUIZ_GAMES.map(game => (
              <View key={game.id} style={styles.gameCardWrapper}>
                <GamePreviewCard
                  title={t(game.titleKey)}
                  emoji={game.emoji}
                  onPress={() => {
                    analytics.logGameCardClick(game.id, 'KnowledgeGames');
                    navigation.navigate('QuizGame', { gameId: game.id });
                  }}
                  imageSource={
                    game.id === 'quiz'
                      ? require('../assets/quiz/quiz.webp')
                      : game.id === 'driverle'
                      ? require('../assets/quiz/driver.webp')
                      : game.id === 'wordle'
                      ? require('../assets/quiz/wordle.webp')
                      : game.id === 'hotcold'
                      ? require('../assets/quiz/hotcold.webp')
                      : game.id === 'bingo'
                      ? require('../assets/quiz/bingo.webp')
                      : game.id === 'timeline'
                      ? require('../assets/quiz/teammatetimeline.webp')
                      : game.id === 'higherlower'
                      ? require('../assets/quiz/higherlower.webp')
                      : game.id === 'connections'
                      ? require('../assets/quiz/connection.webp')
                      : undefined
                  }
                />
              </View>
            ))}
          </View>

          {/* Coming Soon */}
          <View style={styles.gameSection}>
            <View style={styles.gameSectionHeader}>
              <Text style={styles.gameSectionEmoji}>🚀</Text>
              <Text style={styles.gameSectionTitle}>
                {t('knowledgeGamesScreen.comingSoon')}
              </Text>
            </View>
            <View style={styles.comingSoonCard}>
              <Text style={styles.comingSoonText}>
                {t('knowledgeGamesScreen.moreQuizGamesComing')}
              </Text>
              <Text style={styles.comingSoonSubtext}>
                {t('knowledgeGamesScreen.newQuizGamesDescription')}
              </Text>
            </View>
          </View>

          {/* Footer Spacing */}
          <View style={styles.footer} />
        </ScrollView>

        {/* Banner Ad */}
      </View>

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
  cardSpacing: {
    marginBottom: 10,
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
  proStatusBadge: {
    backgroundColor: '#E10600',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#C10500',
  },
  proStatusText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
    textAlign: 'center',
  },
});

export default KnowledgeGamesScreen;
