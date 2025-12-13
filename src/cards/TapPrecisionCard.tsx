import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  Dimensions,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  GestureHandlerRootView,
  State,
  TapGestureHandler,
} from 'react-native-gesture-handler';
import { useAd } from '../contexts/AdContext';
import { useTranslation } from '../hooks/useTranslation';
import {
  calculateScore,
  generateTargets,
  getGlobalBestScore,
  saveTapPrecisionAttempt,
  Target,
  updateGlobalBestScore,
} from '../services/tapPrecisionService';

const STORAGE_KEY = 'tap_precision_best_score';

interface TapPrecisionCardProps {
  onGameStateChange?: (isPlaying: boolean) => void;
  onStopGameRef?: (stopFn: (() => void) | null) => void;
}

const TapPrecisionCard: React.FC<TapPrecisionCardProps> = ({
  onGameStateChange,
  onStopGameRef,
}) => {
  const { t } = useTranslation();
  const { showInterstitialAdGlobal } = useAd();
  const [gameState, setGameState] = useState<'ready' | 'playing' | 'gameover'>(
    'ready'
  );
  const [targets, setTargets] = useState<Target[]>([]);
  const [tappedTargets, setTappedTargets] = useState<Set<number>>(new Set());
  const [score, setScore] = useState(0);
  const [round, setRound] = useState(0);
  const [timeLeft, setTimeLeft] = useState(0);
  const [personalBest, setPersonalBest] = useState<number | null>(null);
  const [globalBest, setGlobalBest] = useState<number | null>(null);
  const [isLoadingGlobal, setIsLoadingGlobal] = useState(false);
  const [isLoadingPersonal, setIsLoadingPersonal] = useState(true);

  const targetTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const countdownRef = useRef<NodeJS.Timeout | null>(null);
  const startTimeRef = useRef<number>(0);
  const gestureRefs = useRef<Map<number, React.RefObject<any>>>(new Map());
  const hasLoadedRef = useRef<boolean>(false);

  const screenWidth = Dimensions.get('window').width - 80;
  const screenHeight = 263;

  const stopGame = useCallback(() => {
    if (targetTimeoutRef.current) {
      clearTimeout(targetTimeoutRef.current);
      targetTimeoutRef.current = null;
    }
    if (countdownRef.current) {
      clearInterval(countdownRef.current);
      countdownRef.current = null;
    }
    setGameState('ready');
    setTargets([]);
    setTappedTargets(new Set());
    setScore(0);
    setRound(0);
    setTimeLeft(0);
  }, []);

  // Register stop function with parent
  useEffect(() => {
    if (onStopGameRef) {
      onStopGameRef(stopGame);
    }
    return () => {
      if (onStopGameRef) {
        onStopGameRef(null);
      }
    };
  }, [stopGame, onStopGameRef]);

  // Notify parent when game state changes
  useEffect(() => {
    if (onGameStateChange) {
      onGameStateChange(gameState === 'playing');
    }
  }, [gameState, onGameStateChange]);

  // Load best scores (only once)
  useEffect(() => {
    if (hasLoadedRef.current) return;
    hasLoadedRef.current = true;
    loadPersonalBest();
    loadGlobalBest();
  }, []);

  useEffect(() => {
    return () => {
      // Notify parent that game is no longer playing
      if (onGameStateChange) {
        onGameStateChange(false);
      }
      // Clear stop function ref
      if (onStopGameRef) {
        onStopGameRef(null);
      }
      if (targetTimeoutRef.current) clearTimeout(targetTimeoutRef.current);
      if (countdownRef.current) clearInterval(countdownRef.current);
    };
  }, [onGameStateChange, onStopGameRef]);

  const loadPersonalBest = async () => {
    try {
      setIsLoadingPersonal(true);
      const storedBest = await AsyncStorage.getItem(STORAGE_KEY);
      if (storedBest) {
        setPersonalBest(parseInt(storedBest, 10));
      }
    } catch (error) {
      console.error('Failed to load personal best:', error);
    } finally {
      setIsLoadingPersonal(false);
    }
  };

  const loadGlobalBest = async () => {
    try {
      setIsLoadingGlobal(true);
      const best = await getGlobalBestScore();
      setGlobalBest(best);
    } catch (error) {
      console.error('Failed to load global best:', error);
    } finally {
      setIsLoadingGlobal(false);
    }
  };

  const savePersonalBest = async (newScore: number) => {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, newScore.toString());
      setPersonalBest(newScore);
    } catch (error) {
      console.error('Failed to save personal best:', error);
    }
  };

  const updateGlobalBest = async (newScore: number) => {
    try {
      const success = await updateGlobalBestScore(newScore);
      if (success) {
        setGlobalBest(newScore);
      }
    } catch (error) {
      console.error('Failed to update global best:', error);
    }
  };

  const startEventSavedRef = React.useRef(false);

  const startGame = () => {
    // Save attempt with started=true when user clicks start/start again
    if (!startEventSavedRef.current) {
      saveTapPrecisionAttempt(0, 0, true);
      startEventSavedRef.current = true;
    }

    setScore(0);
    setRound(1);
    setGameState('playing');
    spawnTargets(1);
  };

  const spawnTargets = (roundNum: number) => {
    const numTargets = roundNum + 2; // Round 1 = 3 targets, Round 2 = 4 targets, etc.
    const newTargets = generateTargets(numTargets, screenWidth, screenHeight);
    setTargets(newTargets);
    setTappedTargets(new Set());
    setRound(roundNum);
    const totalTime = 3000;
    setTimeLeft(totalTime);
    startTimeRef.current = Date.now();

    // Countdown - use actual elapsed time for accuracy
    countdownRef.current = setInterval(() => {
      const elapsed = Date.now() - startTimeRef.current;
      const remaining = Math.max(0, totalTime - elapsed);
      setTimeLeft(remaining);

      if (remaining <= 0) {
        if (countdownRef.current) clearInterval(countdownRef.current);
      }
    }, 16); // Update ~60fps for smooth animation

    // Targets disappear after 3 seconds
    targetTimeoutRef.current = setTimeout(() => {
      if (countdownRef.current) clearInterval(countdownRef.current);
      setTimeLeft(0);
      // Missed! Game over
      setGameState('gameover');
      // Save game attempt at end (without started flag)
      saveTapPrecisionAttempt(score, round, false).catch(error =>
        console.error('Failed to save Tap Precision attempt:', error)
      );
      startEventSavedRef.current = false;

      // Check if new personal best
      if (!personalBest || score > personalBest) {
        savePersonalBest(score);
      }

      // Check if new global best
      if (!globalBest || score > globalBest) {
        updateGlobalBest(score);
      }

      // Show interstitial ad after game finishes
      showInterstitialAdGlobal().catch(() => {
        // Silently handle errors
      });
    }, totalTime);
  };

  const handleTargetTap = (targetId: number) => {
    if (gameState !== 'playing') return;
    if (tappedTargets.has(targetId)) return; // Already tapped

    const newTapped = new Set(tappedTargets);
    newTapped.add(targetId);
    setTappedTargets(newTapped);

    // Check if all targets tapped
    if (newTapped.size === targets.length) {
      // All tapped! Clear timers
      if (targetTimeoutRef.current) clearTimeout(targetTimeoutRef.current);
      if (countdownRef.current) clearInterval(countdownRef.current);

      // Calculate score
      const points = calculateScore(round, timeLeft, 3000);
      const newScore = score + points;
      setScore(newScore);

      // Next round
      const nextRound = round + 1;

      // Check if new personal best (only check when game continues)
      if (!personalBest || newScore > personalBest) {
        savePersonalBest(newScore);
      }

      // Check if new global best (only check when game continues)
      if (!globalBest || newScore > globalBest) {
        updateGlobalBest(newScore);
      }

      // Check if we've completed 5 rounds
      if (nextRound > 5) {
        // Game completed! End the game
        setGameState('gameover');
        saveTapPrecisionAttempt(newScore, round, false).catch(error =>
          console.error('Failed to save Tap Precision attempt:', error)
        );
        startEventSavedRef.current = false;

        // Show interstitial ad after game finishes
        showInterstitialAdGlobal().catch(() => {
          // Silently handle errors
        });
      } else {
        setTimeout(() => {
          spawnTargets(nextRound);
        }, 500);
      }
    }
  };

  return (
    <GestureHandlerRootView style={styles.cardContainer}>
      <View style={styles.card}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>{t('gameScreen.tapPrecision')}</Text>
          <Text style={styles.subtitle}>
            {t('games.tapPrecision.subtitle')}
          </Text>
        </View>

        {gameState === 'ready' && (
          <>
            {/* Target Area - Show empty */}
            <View style={styles.targetArea} />

            {/* Start Button */}
            <TouchableOpacity style={styles.startButton} onPress={startGame}>
              <Text style={styles.startButtonText}>{t('common.start')}</Text>
            </TouchableOpacity>
          </>
        )}

        {gameState === 'playing' && (
          <>
            {/* Stats */}
            <View style={styles.statsContainer}>
              <View style={styles.statItem}>
                <Text style={styles.statLabel}>
                  {t('games.tapPrecision.round')}
                </Text>
                <Text style={styles.statValue}>{round}</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statLabel}>
                  {t('games.tapPrecision.targets')}
                </Text>
                <Text style={styles.statValue}>
                  {tappedTargets.size}/{targets.length}
                </Text>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statLabel}>
                  {t('games.tapPrecision.score')}
                </Text>
                <Text style={styles.statValue}>{score}</Text>
              </View>
            </View>

            {/* Target Area */}
            <View style={styles.targetArea}>
              {targets
                .filter(target => !tappedTargets.has(target.id))
                .map(target => {
                  // Get or create ref for this target
                  if (!gestureRefs.current.has(target.id)) {
                    gestureRefs.current.set(target.id, React.createRef());
                  }
                  const currentRef = gestureRefs.current.get(target.id);

                  // Get all other refs for simultaneous handling
                  const otherRefs = Array.from(gestureRefs.current.entries())
                    .filter(([id, _ref]) => id !== target.id)
                    .map(([_id, ref]) => ref);

                  return (
                    <TapGestureHandler
                      key={target.id}
                      ref={currentRef as any}
                      onHandlerStateChange={({ nativeEvent }) => {
                        if (
                          nativeEvent.state === State.ACTIVE &&
                          gameState === 'playing'
                        ) {
                          handleTargetTap(target.id);
                        }
                      }}
                      shouldCancelWhenOutside={false}
                      enabled={
                        gameState === 'playing' && !tappedTargets.has(target.id)
                      }
                      simultaneousHandlers={otherRefs}
                    >
                      <Animated.View
                        style={[
                          styles.target,
                          {
                            left: `${target.x}%`,
                            top: `${target.y}%`,
                            width: target.size,
                            height: target.size,
                          },
                        ]}
                      >
                        <Text style={styles.targetEmoji}>🎯</Text>
                      </Animated.View>
                    </TapGestureHandler>
                  );
                })}
            </View>

            {/* Timer Bar */}
            <View style={styles.timerBarContainer}>
              <View
                style={[
                  styles.timerBarFill,
                  {
                    width: `${(timeLeft / 3000) * 100}%`,
                    backgroundColor: timeLeft < 1000 ? '#F44336' : '#E10600',
                  },
                ]}
              />
            </View>
          </>
        )}

        {gameState === 'gameover' && (
          <View style={styles.gameOverContainer}>
            <Text style={styles.gameOverTitle}>
              {t('games.tapPrecision.gameOver')}
            </Text>
            <Text style={styles.finalScore}>{score}</Text>
            {(!personalBest || score > personalBest) && (
              <Text style={styles.newRecordText}>
                {t('common.newPersonalBest')}
              </Text>
            )}
            {(!globalBest || score > globalBest) && (
              <Text style={styles.newRecordText}>
                {t('common.newGlobalRecord')}
              </Text>
            )}
            <Text style={styles.roundsText}>
              {t('games.tapPrecision.reachedRound', { round })}
            </Text>
            <Text style={styles.performanceText}>
              {score >= 2000
                ? '🏆 Incredible Precision!'
                : score >= 1000
                ? '⭐ Great Reflexes!'
                : score >= 500
                ? '👍 Good Job!'
                : '💪 Keep Practicing!'}
            </Text>
            <TouchableOpacity
              style={styles.playAgainButton}
              onPress={startGame}
            >
              <Text style={styles.playAgainButtonText}>
                {t('common.tryAgain')}
              </Text>
            </TouchableOpacity>
          </View>
        )}
      </View>

      {/* Stats */}
      <View style={styles.bestStatsContainer}>
        <View style={styles.bestStat}>
          <Text style={styles.bestStatLabel}>{t('common.yourBest')}</Text>
          {isLoadingPersonal ? (
            <ActivityIndicator size="small" color="#E10600" />
          ) : (
            <Text style={styles.bestStatValue}>
              {personalBest !== null ? personalBest : '---'}
            </Text>
          )}
        </View>
        <View style={styles.bestStatDivider} />
        <View style={styles.bestStat}>
          <Text style={styles.bestStatLabel}>{t('common.globalBest')}</Text>
          {isLoadingGlobal ? (
            <ActivityIndicator size="small" color="#E10600" />
          ) : (
            <Text style={styles.bestStatValue}>
              {globalBest !== null ? globalBest : '---'}
            </Text>
          )}
        </View>
      </View>
    </GestureHandlerRootView>
  );
};

const styles = StyleSheet.create({
  cardContainer: {
    flex: 1,
    backgroundColor: '#000000',
  },
  card: {
    flex: 1,
    backgroundColor: '#000000',
    padding: 20,
    justifyContent: 'center',
  },
  header: {
    alignItems: 'center',
    marginBottom: 10,
  },
  title: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
    letterSpacing: 2,
  },
  subtitle: {
    color: '#CCCCCC',
    fontSize: 11,
    marginTop: 3,
  },
  instructionsBox: {
    backgroundColor: '#0a0a0a',
    borderRadius: 12,
    padding: 12,
    marginVertical: 20,
  },
  instructionsText: {
    color: '#FFFFFF',
    fontSize: 14,
    lineHeight: 22,
    textAlign: 'center',
  },
  startButton: {
    backgroundColor: '#E10600',
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 20,
    width: '30%',
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
  },
  startButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
    letterSpacing: 2,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    backgroundColor: '#0a0a0a',
    borderRadius: 12,
    padding: 15,
    marginBottom: 15,
  },
  statItem: {
    alignItems: 'center',
  },
  statLabel: {
    color: '#FFFFFF',
    fontSize: 11,
    marginBottom: 5,
  },
  statValue: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: 'bold',
  },
  targetArea: {
    backgroundColor: '#000000',
    borderRadius: 12,
    height: 263,
    position: 'relative',
    marginBottom: 15,
    borderWidth: 2,
    borderColor: '#444444',
  },
  target: {
    position: 'absolute',
    backgroundColor: '#E10600',
    borderRadius: 100,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 0,
    borderColor: '#FFFFFF',
  },
  targetTapped: {
    backgroundColor: '#E10600',
    borderColor: '#66BB6A',
  },
  targetEmoji: {
    fontSize: 20,
  },
  timerBarContainer: {
    height: 10,
    backgroundColor: '#2a2a2a',
    borderRadius: 5,
    overflow: 'hidden',
  },
  timerBarFill: {
    height: '100%',
    borderRadius: 5,
  },
  gameOverContainer: {
    alignItems: 'center',
    paddingVertical: 50,
  },
  gameOverTitle: {
    color: '#FFFFFF',
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 20,
  },
  finalScore: {
    color: '#E10600',
    fontSize: 56,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  roundsText: {
    color: '#CCCCCC',
    fontSize: 16,
    marginBottom: 5,
  },
  performanceText: {
    color: '#999999',
    fontSize: 14,
    marginBottom: 30,
  },
  playAgainButton: {
    backgroundColor: '#E10600',
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 40,
  },
  playAgainButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
    letterSpacing: 1.5,
  },
  newRecordText: {
    color: '#FFD700',
    fontSize: 16,
    fontWeight: 'bold',
    marginTop: 10,
    textAlign: 'center',
  },
  bestStatsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    backgroundColor: '#0a0a0a',
    borderRadius: 12,
    padding: 15,
    marginTop: 20,
    marginHorizontal: 20,
    marginBottom: 20,
  },
  bestStat: {
    alignItems: 'center',
    flex: 1,
  },
  bestStatLabel: {
    color: '#FFFFFF',
    fontSize: 12,
    marginBottom: 5,
  },
  bestStatValue: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: 'bold',
  },
  bestStatDivider: {
    width: 1,
    backgroundColor: '#333',
    marginHorizontal: 10,
  },
});

export default TapPrecisionCard;
