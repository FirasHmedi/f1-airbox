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
import F1PitStopCard from '../cards/F1PitStopCard';
import F1ReactionGridCard from '../cards/F1ReactionGridCard';
import F1StartGameCard from '../cards/F1StartGameCard';
import SimonMemoryCard from '../cards/SimonMemoryCard';
import TapPrecisionCard from '../cards/TapPrecisionCard';
import TopRacerCard from '../cards/TopRacerCard';
import CustomScrollbar from '../components/CustomScrollbar';
import GamePreviewCard from '../components/GamePreviewCard';
import LevelDisplay from '../components/LevelDisplay';
import NoAdIcon from '../components/NoAdIcon';
import { useAnalytics } from '../contexts/AnalyticsContext';
import { useIAP } from '../contexts/IAPContext';
import { useLevel } from '../contexts/LevelContext';
import { useTranslation } from '../hooks/useTranslation';
import PremiumSubscriptionModal from '../modal/PremiumSubscriptionModal';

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
    { id: 'startreaction', titleKey: 'gameScreen.startReaction', emoji: '🚦' },
    { id: 'tapprecision', titleKey: 'gameScreen.tapPrecision', emoji: '🎯' },
    { id: 'reactiongrid', titleKey: 'gameScreen.reactionGrid', emoji: '⚡' },
    { id: 'simon', titleKey: 'gameScreen.simonMemory', emoji: '🧠' },
  ];
  const [showPremiumModal, setShowPremiumModal] = useState(false);
  const [selectedGameId, setSelectedGameId] = useState<string>('pitstop');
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
      from_screen: 'Games',
    });
    (navigation as any).navigate('Settings');
  };

  const handleTrophyPress = () => {
    analytics.logCustomEvent('navigate_to_leaderboard', {
      from_screen: 'Games',
    });
    (navigation as any).navigate('Leaderboard');
  };

  const handleNoAdPress = () => {
    analytics.logCustomEvent('no_ad_button_clicked', {
      from_screen: 'Games',
    });
    setShowPremiumModal(true);
  };

  const renderGameContent = useCallback(
    (gameId: string, onGameFinished?: () => void) => {
      switch (gameId) {
        case 'pitstop':
          return (
            <F1PitStopCard
              key="pitstop"
              onGameFinished={onGameFinished}
              onGameStateChange={handleGameStateChange}
              onStopGameRef={handleStopGameRef}
            />
          );
        case 'topracer':
          return (
            <TopRacerCard
              key="topracer"
              onGameStateChange={handleGameStateChange}
              onStopGameRef={handleStopGameRef}
            />
          );
        case 'reactiongrid':
          return (
            <F1ReactionGridCard
              key="reactiongrid"
              onGameStateChange={handleGameStateChange}
              onStopGameRef={handleStopGameRef}
            />
          );
        case 'startreaction':
          return (
            <F1StartGameCard
              key="startreaction"
              onGameStateChange={handleGameStateChange}
              onStopGameRef={handleStopGameRef}
            />
          );
        case 'simon':
          return (
            <SimonMemoryCard
              key="simon"
              onGameStateChange={handleGameStateChange}
              onStopGameRef={handleStopGameRef}
            />
          );
        case 'tapprecision':
          return (
            <TapPrecisionCard
              key="tapprecision"
              onGameStateChange={handleGameStateChange}
              onStopGameRef={handleStopGameRef}
            />
          );
        default:
          return null;
      }
    },
    [handleGameStateChange, handleStopGameRef]
  );

  const gameContent = useMemo(
    () => renderGameContent(selectedGameId),
    [selectedGameId, renderGameContent]
  );

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <StatusBar barStyle="light-content" backgroundColor="#000" />

      {!(isGamePlaying && selectedGameId === 'topracer') && (
        <View style={styles.headerBackground}>
          <View style={styles.headerContent}>
            <View style={styles.headerLeftSection}>
              {isProUser && (
                <View style={styles.proStatusBadge}>
                  <Text style={styles.proStatusText}>
                    {t('gameScreen.pro')}
                  </Text>
                </View>
              )}
            </View>
            <View style={styles.headerRightButtons}>
              {levelInfo && (
                <LevelDisplay
                  levelInfo={levelInfo}
                  style={styles.levelDisplay}
                />
              )}
              {!isProUser && (
                <TouchableOpacity
                  style={styles.blockButton}
                  onPress={handleNoAdPress}
                >
                  <NoAdIcon size={24} color="#FFFFFF" />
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
        </View>
      )}

      {isGamePlaying && selectedGameId === 'topracer' && (
        <View style={[styles.closeButtonContainer, { top: insets.top + 16 }]}>
          <TouchableOpacity style={styles.closeButton} onPress={handleStopGame}>
            <MaterialIcons name="close" size={40} color="#FFFFFF" />
          </TouchableOpacity>
        </View>
      )}

      <View style={styles.contentContainer}>
        <View
          style={[
            styles.mainGameArea,
            isGamePlaying &&
              selectedGameId === 'topracer' &&
              styles.mainGameAreaFullScreen,
          ]}
          key={selectedGameId}
        >
          {gameContent}
        </View>

        {!(isGamePlaying && selectedGameId === 'topracer') && (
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
              {GAMES.map(game => (
                <View key={game.id} style={styles.carouselCardWrapper}>
                  <GamePreviewCard
                    title={t(game.titleKey)}
                    emoji={game.emoji}
                    isSelected={game.id === selectedGameId}
                    gameId={game.id}
                    screen="Games"
                    onDisplay={analytics.logGameCardClick}
                    onPress={() => {
                      setSelectedGameId(game.id);
                    }}
                    imageSource={
                      game.id === 'pitstop'
                        ? require('../assets/game/thumbnails/pitstop.webp')
                        : game.id === 'topracer'
                        ? require('../assets/game/thumbnails/topracer.webp')
                        : game.id === 'startreaction'
                        ? require('../assets/game/thumbnails/racestart.webp')
                        : game.id === 'reactiongrid'
                        ? require('../assets/game/thumbnails/reaction-grid.webp')
                        : game.id === 'simon'
                        ? require('../assets/game/thumbnails/memo.webp')
                        : game.id === 'tapprecision'
                        ? require('../assets/game/thumbnails/precision.webp')
                        : undefined
                    }
                  />
                </View>
              ))}
            </ScrollView>
            <CustomScrollbar
              scrollX={scrollX}
              contentWidth={GAMES.length * (91 + 12) + 32}
              containerWidth={Dimensions.get('window').width}
            />
          </View>
        )}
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
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingBottom: 0,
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
  trophyContainer: {
    flexDirection: 'row',
    alignItems: 'center',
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
export default GameScreen;
