import { MaterialIcons } from '@react-native-vector-icons/material-icons';
import {
  useFocusEffect,
  useIsFocused,
  useNavigation,
} from '@react-navigation/native';
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  Animated,
  Dimensions,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import F1BingoCard from '../cards/F1BingoCard';
import F1DriverleCard from '../cards/F1DriverleCard';
import F1HigherLowerCard from '../cards/F1HigherLowerCard';
import F1HotColdCard from '../cards/F1HotColdCard';
import F1QuizCard from '../cards/F1QuizCard';
import CustomScrollbar from '../components/CustomScrollbar';
import GamePreviewCard from '../components/GamePreviewCard';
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

type Difficulty = 'easy' | 'hard';

const KnowledgeGamesScreen = () => {
  const { t } = useTranslation();

  const QUIZ_GAMES: QuizGameInfo[] = [
    { id: 'hotcold', titleKey: 'knowledgeGamesScreen.hotCold', emoji: '🌡️' },
    {
      id: 'higherlower',
      titleKey: 'knowledgeGamesScreen.higherOrLower',
      emoji: '⬆️⬇️',
    },
    {
      id: 'driverle',
      titleKey: 'knowledgeGamesScreen.whosThatDriver',
      emoji: '🤔',
    },
    { id: 'bingo', titleKey: 'knowledgeGamesScreen.f1Bingo', emoji: '🎯' },
    { id: 'quiz', titleKey: 'knowledgeGamesScreen.quizChallenge', emoji: '🧠' },
  ];
  const [showPremiumModal, setShowPremiumModal] = useState(false);
  const [selectedGameId, setSelectedGameId] = useState<string>('hotcold');
  const [difficulty, setDifficulty] = useState<Difficulty>('easy');
  const [isGamePlaying, setIsGamePlaying] = useState(false);
  const stopGameRef = useRef<(() => void) | null>(null);
  const scrollX = useRef(new Animated.Value(0)).current;
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const isFocused = useIsFocused();
  const prevIsFocusedRef = useRef(isFocused);

  const { isProUser, refreshProStatus } = useIAP();

  const analytics = useAnalytics();

  const { levelInfo, refreshLevel } = useLevel();

  const handleGameStateChange = useCallback((isPlaying: boolean) => {
    setIsGamePlaying(isPlaying);
  }, []);

  const handleStopGame = useCallback(() => {
    if (stopGameRef.current) {
      stopGameRef.current();
    }
    setIsGamePlaying(false);
  }, []);

  const handleStopGameRef = useCallback((stopFn: (() => void) | null) => {
    stopGameRef.current = stopFn;
  }, []);

  useEffect(() => {
    if (prevIsFocusedRef.current && !isFocused) {
      handleStopGame();
    }
    prevIsFocusedRef.current = isFocused;
  }, [isFocused, handleStopGame]);

  useFocusEffect(
    useCallback(() => {
      refreshLevel(true);
    }, [refreshLevel])
  );

  useFocusEffect(
    useCallback(() => {
      refreshProStatus();
    }, [refreshProStatus])
  );

  useEffect(() => {
    if (stopGameRef.current) {
      stopGameRef.current();
    }
    setIsGamePlaying(false);
  }, [selectedGameId]);

  useEffect(() => {
    refreshProStatus();
  }, [refreshProStatus]);

  const handleSettingsPress = () => {
    analytics.logCustomEvent('navigate_to_settings', {
      from_screen: 'KnowledgeGames',
    });
    (navigation as any).navigate('Settings');
  };

  const handleTrophyPress = () => {
    analytics.logCustomEvent('navigate_to_leaderboard', {
      from_screen: 'KnowledgeGames',
    });
    (navigation as any).navigate('Leaderboard');
  };

  const handleNoAdPress = () => {
    analytics.logCustomEvent('no_ad_button_clicked', {
      from_screen: 'KnowledgeGames',
    });
    setShowPremiumModal(true);
  };

  const renderGameContent = useCallback(
    (gameId: string, onGameFinished?: () => void) => {
      switch (gameId) {
        case 'quiz':
          return (
            <F1QuizCard
              key={`quiz-${difficulty}`}
              difficulty={difficulty}
              onGameStateChange={handleGameStateChange}
              onStopGameRef={handleStopGameRef}
            />
          );
        case 'driverle':
          return (
            <F1DriverleCard
              key={`driverle-${difficulty}`}
              difficulty={difficulty}
              onGameStateChange={handleGameStateChange}
              onStopGameRef={handleStopGameRef}
            />
          );
        case 'hotcold':
          return (
            <F1HotColdCard
              key={`hotcold-${difficulty}`}
              difficulty={difficulty}
              onGameStateChange={handleGameStateChange}
              onStopGameRef={handleStopGameRef}
            />
          );
        case 'bingo':
          return (
            <F1BingoCard
              key={`bingo-${difficulty}`}
              difficulty={difficulty}
              onGameStateChange={handleGameStateChange}
              onStopGameRef={handleStopGameRef}
            />
          );
        case 'higherlower':
          return (
            <F1HigherLowerCard
              key={`higherlower-${difficulty}`}
              difficulty={difficulty}
              onGameStateChange={handleGameStateChange}
              onStopGameRef={handleStopGameRef}
            />
          );
        default:
          return null;
      }
    },
    [difficulty, handleGameStateChange, handleStopGameRef, selectedGameId]
  );

  const gameContent = useMemo(
    () => renderGameContent(selectedGameId),
    [selectedGameId, renderGameContent]
  );

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <StatusBar barStyle="light-content" backgroundColor="#000" />

      <View style={styles.headerBackground}>
        <View style={styles.headerContent}>
          <View style={styles.headerLeftSection}>
            {isProUser && (
              <View style={styles.proStatusBadge}>
                <Text style={styles.proStatusText}>
                  {t('knowledgeGamesScreen.pro')}
                </Text>
              </View>
            )}
          </View>
          <View style={styles.headerRightButtons}>
            {levelInfo && (
              <LevelDisplay levelInfo={levelInfo} style={styles.levelDisplay} />
            )}
            {!isProUser && (
              <TouchableOpacity
                style={styles.blockButton}
                onPress={handleNoAdPress}
              >
                <MaterialIcons name="block" size={24} color="#FFFFFF" />
              </TouchableOpacity>
            )}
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

        {/* Difficulty toggle (global for quiz games) */}
        <View style={styles.difficultyRow}>
          <View style={styles.difficultyToggle}>
            <TouchableOpacity
              style={[
                styles.difficultyOption,
                difficulty === 'easy' && styles.difficultyOptionActive,
              ]}
              onPress={() => {
                if (difficulty === 'easy') return;
                if (stopGameRef.current) stopGameRef.current();
                setIsGamePlaying(false);
                setDifficulty('easy');
              }}
            >
              <Text
                style={[
                  styles.difficultyText,
                  difficulty === 'easy' && styles.difficultyTextActive,
                ]}
              >
                {t('common.easy')}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.difficultyOption,
                difficulty === 'hard' && styles.difficultyOptionActive,
              ]}
              onPress={() => {
                if (difficulty === 'hard') return;
                if (stopGameRef.current) stopGameRef.current();
                setIsGamePlaying(false);
                setDifficulty('hard');
              }}
            >
              <Text
                style={[
                  styles.difficultyText,
                  difficulty === 'hard' && styles.difficultyTextActive,
                ]}
              >
                {t('common.hard')}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>

      <View style={styles.contentContainer}>
        <View style={[styles.mainGameArea]} key={selectedGameId}>
          {gameContent}
        </View>

        <View style={styles.carouselContainer}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.carouselContent}
            style={styles.carouselScrollView}
            onScroll={Animated.event(
              [{ nativeEvent: { contentOffset: { x: scrollX } } }],
              { useNativeDriver: false }
            )}
            scrollEventThrottle={16}
          >
            {QUIZ_GAMES.map(game => (
              <View key={game.id} style={styles.carouselCardWrapper}>
                <GamePreviewCard
                  title={t(game.titleKey)}
                  emoji={game.emoji}
                  isSelected={game.id === selectedGameId}
                  gameId={game.id}
                  screen="KnowledgeGames"
                  onDisplay={analytics.logGameCardClick}
                  onPress={() => {
                    setSelectedGameId(game.id);
                  }}
                  imageSource={
                    game.id === 'quiz'
                      ? require('../assets/game/thumbnails/quiz.webp')
                      : game.id === 'driverle'
                      ? require('../assets/game/thumbnails/driverle.webp')
                      : game.id === 'hotcold'
                      ? require('../assets/game/thumbnails/hotcold.webp')
                      : game.id === 'bingo'
                      ? require('../assets/game/thumbnails/bingo.webp')
                      : game.id === 'higherlower'
                      ? require('../assets/game/thumbnails/higherlower.webp')
                      : undefined
                  }
                />
              </View>
            ))}
          </ScrollView>
          <CustomScrollbar
            scrollX={scrollX}
            contentWidth={QUIZ_GAMES.length * (91 + 12) + 32}
            containerWidth={Dimensions.get('window').width}
          />
        </View>
      </View>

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
  mainGameArea: {
    flex: 3,
    backgroundColor: '#000',
  },
  mainGameAreaFullScreen: {
    flex: 1,
  },
  carouselContainer: {
    height: 104,
    overflow: 'visible',
  },
  carouselScrollView: {
    flex: 1,
  },
  carouselContent: {
    paddingHorizontal: 16,
    alignItems: 'center',
  },
  carouselCardWrapper: {
    width: 91,
    marginRight: 12,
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
  headerBackground: {},
  headerInvisible: {
    opacity: 0,
    pointerEvents: 'none',
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 0,
    height: 56,
  },
  difficultyRow: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 10,
  },
  difficultyToggle: {
    flexDirection: 'row',
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.10)',
    overflow: 'hidden',
  },
  difficultyOption: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  difficultyOptionActive: {
    backgroundColor: '#E10600',
  },
  difficultyText: {
    color: 'rgba(244,245,247,0.65)',
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 1.0,
  },
  difficultyTextActive: {
    color: '#ecf0f1',
  },
  headerLeftSection: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  headerRightButtons: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  blockButton: {
    padding: 8,
    borderRadius: 8,
  },
  trophyButton: {
    padding: 8,
    borderRadius: 8,
  },
  levelDisplay: {},
  settingsButton: {
    padding: 8,
    borderRadius: 8,
  },
  closeButtonContainer: {
    position: 'absolute',
    left: 20,
    zIndex: 1000,
  },
  closeButton: {
    padding: 16,
    borderRadius: 8,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    minWidth: 56,
    minHeight: 56,
  },
});

export default KnowledgeGamesScreen;
