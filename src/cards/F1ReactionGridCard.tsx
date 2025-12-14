import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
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
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { useAd } from '../contexts/AdContext';
import { useTranslation } from '../hooks/useTranslation';
import {
  getGlobalBestScore,
  saveReactionGridAttempt,
  updateGlobalBestScore,
} from '../services/f1ReactionGridService';

const STORAGE_KEY = 'f1_reaction_grid_best_score';

// Game settings - 4x4 grid
const GRID_ROWS = 4;
const GRID_COLS = 4;
const TOTAL_BUTTONS = GRID_ROWS * GRID_COLS;
const LIGHT_DURATION = 800; // Button stays lit for 0.8 seconds
const GAME_DURATION = 15; // 15 seconds total

const getActiveBoxesCount = (timeLeft: number) => {
  // Difficulty ramp by elapsed time:
  // 0-5s => 2 boxes, 5-10s => 3 boxes, 10-15s => 4 boxes
  const elapsed = GAME_DURATION - timeLeft;
  if (elapsed < 5) return 2;
  if (elapsed < 10) return 3;
  return 4;
};

type GameState = 'idle' | 'playing' | 'result';

interface F1ReactionGridCardProps {
  onGameStateChange?: (isPlaying: boolean) => void;
  onStopGameRef?: (stopFn: (() => void) | null) => void;
}

const F1ReactionGridCard: React.FC<F1ReactionGridCardProps> = ({
  onGameStateChange,
  onStopGameRef,
}) => {
  const { t } = useTranslation();
  const { showInterstitialAdGlobal } = useAd();
  const [gameState, setGameState] = useState<GameState>('idle');
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(GAME_DURATION);
  const [activeCells, setActiveCells] = useState<Set<number>>(new Set());
  const [misses, setMisses] = useState(0);
  const [lastBoxVisibleMs, setLastBoxVisibleMs] = useState<number>(0);
  const [personalBest, setPersonalBest] = useState<number | null>(null);
  const [globalBest, setGlobalBest] = useState<number | null>(null);
  const [isLoadingGlobal, setIsLoadingGlobal] = useState(false);
  const [isLoadingPersonal, setIsLoadingPersonal] = useState(true);

  const gameTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const hasLoadedRef = useRef<boolean>(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const delayTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const startEventSavedRef = useRef(false);
  const isShowingCellsRef = useRef(false);
  const showNextCellsRef = useRef<(() => void) | null>(null);
  const willShowCellsRef = useRef(false);
  const activeShownAtRef = useRef<number | null>(null);

  // Button animations for scale effect
  const buttonAnimations = useRef(
    Array.from({ length: TOTAL_BUTTONS }, () => new Animated.Value(1))
  ).current;

  const gestureRefs = useRef(
    Array.from({ length: TOTAL_BUTTONS }, () => React.createRef())
  ).current;

  const stopGame = useCallback(() => {
    clearAllTimers();
    setGameState('idle');
    setScore(0);
    setTimeLeft(GAME_DURATION);
    setActiveCells(new Set());
    setMisses(0);
    setLastBoxVisibleMs(0);
    activeShownAtRef.current = null;
    isShowingCellsRef.current = false;
    willShowCellsRef.current = false;
    // Reset all button animations
    buttonAnimations.forEach(anim => anim.setValue(1));
  }, [buttonAnimations]);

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

  // Load personal best and global best on mount (only once)
  useEffect(() => {
    if (hasLoadedRef.current) return;
    hasLoadedRef.current = true;
    loadPersonalBest();
    loadGlobalBest();
  }, []);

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

  const clearAllTimers = () => {
    try {
      if (gameTimerRef.current) {
        clearInterval(gameTimerRef.current);
        gameTimerRef.current = null;
      }
      if (timerRef.current) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
      if (delayTimeoutRef.current) {
        clearTimeout(delayTimeoutRef.current);
        delayTimeoutRef.current = null;
      }
    } catch (error) {
      console.error('Error clearing timers:', error);
    }
  };

  const animateButton = (index: number, toValue: number) => {
    if (
      index < 0 ||
      index >= buttonAnimations.length ||
      !buttonAnimations[index]
    ) {
      return;
    }
    Animated.spring(buttonAnimations[index], {
      toValue,
      useNativeDriver: true,
      speed: 20,
      bounciness: 10,
    }).start();
  };

  const startGame = useCallback(() => {
    clearAllTimers();

    // Save attempt with started=true when user clicks start/start again
    if (!startEventSavedRef.current) {
      saveReactionGridAttempt(0, true);
      startEventSavedRef.current = true;
    }

    setGameState('playing');
    setScore(0);
    setTimeLeft(GAME_DURATION);
    setActiveCells(new Set());
    setMisses(0);
    setLastBoxVisibleMs(0);
    activeShownAtRef.current = null;
    isShowingCellsRef.current = false;
    willShowCellsRef.current = false;
    buttonAnimations.forEach(anim => anim.setValue(1));

    // Game timer (15 seconds)
    gameTimerRef.current = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  }, [buttonAnimations]);

  const endGame = useCallback(() => {
    clearAllTimers();
    setActiveCells(new Set());
    activeShownAtRef.current = null;
    // Reset all button animations to normal size
    buttonAnimations.forEach(anim => anim.setValue(1));
    setGameState('result');

    // Save attempt to Firebase at end (without started flag)
    saveReactionGridAttempt(score, false);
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
  }, [score, personalBest, globalBest, buttonAnimations]);

  const handleButtonPress = useCallback(
    (index: number) => {
      if (gameState !== 'playing' || timeLeft === 0) return;

      if (activeCells.has(index)) {
        // Correct click!
        setScore(prev => prev + 10);

        // Check if this is the last active cell before deleting
        const isLastCell = activeCells.size === 1;

        setActiveCells(prev => {
          const newSet = new Set(prev);
          newSet.delete(index);
          return newSet;
        });
        animateButton(index, 1); // Reset scale to normal

        // If all active cells are clicked, clear the timer and trigger next set
        if (isLastCell) {
          if (activeShownAtRef.current !== null) {
            setLastBoxVisibleMs(Date.now() - activeShownAtRef.current);
            activeShownAtRef.current = null;
          }
          if (timerRef.current) {
            clearTimeout(timerRef.current);
            timerRef.current = null;
          }
          // Set flag to prevent useEffect from triggering
          willShowCellsRef.current = true;
          // Ensure isShowingCellsRef is false so showNextCells can run
          isShowingCellsRef.current = false;
          // Trigger next cells after a delay to give player feedback
          const timeoutId = setTimeout(() => {
            willShowCellsRef.current = false;
            // Check current state values inside the timeout
            if (showNextCellsRef.current) {
              showNextCellsRef.current();
            }
          }, 500); // 600ms delay before showing next cells

          // Store timeout ID to clean up if needed
          delayTimeoutRef.current = timeoutId;
        }
      } else {
        // Wrong click! Decrease score
        setScore(prev => Math.max(0, prev - 10));
      }
    },
    [gameState, activeCells, timeLeft]
  );

  const handlePress = useCallback(() => {
    if (gameState === 'idle' || gameState === 'result') {
      startGame();
    }
  }, [gameState, startGame]);

  // Handle game time ending
  useEffect(() => {
    if (timeLeft === 0 && gameState === 'playing') {
      endGame();
    }
  }, [timeLeft, gameState, endGame]);

  // Function to show next target cells
  const showNextCells = useCallback(() => {
    if (gameState !== 'playing' || timeLeft === 0 || isShowingCellsRef.current)
      return;

    isShowingCellsRef.current = true;
    const activeBoxesCount = getActiveBoxesCount(timeLeft);

    // Clear any existing timers
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    if (delayTimeoutRef.current) {
      clearTimeout(delayTimeoutRef.current);
      delayTimeoutRef.current = null;
    }

    // Clear previous active cells
    setActiveCells(prev => {
      if (prev.size > 0 && activeShownAtRef.current !== null) {
        setLastBoxVisibleMs(Date.now() - activeShownAtRef.current);
        activeShownAtRef.current = null;
      }
      prev.forEach(cellIndex => {
        animateButton(cellIndex, 1);
      });
      return new Set();
    });

    // Delay to ensure previous cells are cleared and give visual feedback
    delayTimeoutRef.current = setTimeout(() => {
      // Select random cells based on elapsed time stage
      const newActiveCells = new Set<number>();
      while (newActiveCells.size < activeBoxesCount) {
        const randomIndex = Math.floor(Math.random() * TOTAL_BUTTONS);
        newActiveCells.add(randomIndex);
      }

      // Activate new cells
      newActiveCells.forEach(cellIndex => {
        animateButton(cellIndex, 1.1);
      });
      activeShownAtRef.current = Date.now();
      setActiveCells(newActiveCells);
      isShowingCellsRef.current = false;

      // Set timeout to clear cells after duration
      timerRef.current = setTimeout(() => {
        setActiveCells(prev => {
          if (prev.size > 0 && activeShownAtRef.current !== null) {
            setLastBoxVisibleMs(Date.now() - activeShownAtRef.current);
            activeShownAtRef.current = null;
          }
          prev.forEach(cellIndex => {
            animateButton(cellIndex, 1);
          });
          return new Set();
        });
        setMisses(prev => prev + activeBoxesCount);
        // Ensure isShowingCellsRef is false so the useEffect can trigger
        isShowingCellsRef.current = false;
        // Trigger next cells by setting activeCells to empty, which will trigger the useEffect
        // This ensures we use the latest showNextCells function
      }, LIGHT_DURATION);
    }, 200); // Delay to ensure smooth transition and give visual feedback
  }, [gameState, timeLeft]);

  // Store showNextCells in ref so it can be called from handleButtonPress
  useEffect(() => {
    showNextCellsRef.current = showNextCells;
  }, [showNextCells]);

  // Show next target cells when playing starts
  useEffect(() => {
    if (gameState === 'playing' && timeLeft > 0) {
      showNextCells();
    }
    return () => {
      if (delayTimeoutRef.current) {
        clearTimeout(delayTimeoutRef.current);
        delayTimeoutRef.current = null;
      }
    };
  }, [gameState, showNextCells]);

  // Show next cells when all active cells are clicked (backup if setTimeout doesn't work)
  useEffect(() => {
    if (
      gameState === 'playing' &&
      timeLeft > 0 &&
      activeCells.size === 0 &&
      !isShowingCellsRef.current &&
      !willShowCellsRef.current
    ) {
      showNextCells();
    }
  }, [activeCells.size, gameState, timeLeft, showNextCells]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      try {
        clearAllTimers();
        // Notify parent that game is no longer playing
        if (onGameStateChange) {
          onGameStateChange(false);
        }
        // Clear stop function ref
        if (onStopGameRef) {
          onStopGameRef(null);
        }
      } catch (error) {
        console.error('Error during cleanup:', error);
      }
    };
  }, []);

  const getDisplayText = () => {
    switch (gameState) {
      case 'idle':
        return t('games.f1ReactionGrid.tapToStart');
      case 'playing':
        return t('games.f1ReactionGrid.score', { score });
      case 'result':
        return `${t('common.finalScoreLabel')} ${score}`;
      default:
        return '';
    }
  };

  const getSubText = () => {
    if (gameState === 'result') {
      const totalAttempts = score / 10 + misses;
      const accuracy =
        totalAttempts > 0 ? Math.round((score / 10 / totalAttempts) * 100) : 0;
      return `Accuracy: ${accuracy}%`;
    }
    return '';
  };

  const renderGrid = () => {
    return (
      <View style={styles.grid}>
        {Array.from({ length: GRID_ROWS }).map((_row, rowIndex) => (
          <View key={rowIndex} style={styles.row}>
            {Array.from({ length: GRID_COLS }).map((_col, colIndex) => {
              const buttonIndex = rowIndex * GRID_COLS + colIndex;
              const isActive = activeCells.has(buttonIndex);

              // Get all other gesture refs for simultaneous handling
              const otherRefs = gestureRefs.filter(
                (_ref, idx) => idx !== buttonIndex
              );

              return (
                <TapGestureHandler
                  key={buttonIndex}
                  ref={gestureRefs[buttonIndex] as any}
                  onHandlerStateChange={({ nativeEvent }) => {
                    if (
                      nativeEvent.state === State.ACTIVE &&
                      gameState === 'playing' &&
                      timeLeft > 0
                    ) {
                      handleButtonPress(buttonIndex);
                    }
                  }}
                  shouldCancelWhenOutside={false}
                  enabled={gameState === 'playing' && timeLeft > 0}
                  simultaneousHandlers={otherRefs}
                >
                  <Animated.View
                    style={[
                      styles.buttonWrapper,
                      buttonIndex < buttonAnimations.length &&
                      buttonAnimations[buttonIndex]
                        ? {
                            transform: [
                              {
                                scale: buttonAnimations[buttonIndex],
                              },
                            ],
                          }
                        : {},
                    ]}
                  >
                    {isActive ? (
                      <Svg
                        width="100%"
                        height="100%"
                        style={StyleSheet.absoluteFill}
                      >
                        <Defs>
                          <LinearGradient
                            id={`gradient-${buttonIndex}`}
                            x1="0%"
                            y1="0%"
                            x2="100%"
                            y2="100%"
                          >
                            <Stop
                              offset="0%"
                              stopColor="#E10600"
                              stopOpacity="1"
                            />
                            <Stop
                              offset="100%"
                              stopColor="#FF4D4D"
                              stopOpacity="1"
                            />
                          </LinearGradient>
                        </Defs>
                        <Rect
                          width="100%"
                          height="100%"
                          rx={12}
                          fill={`url(#gradient-${buttonIndex})`}
                        />
                      </Svg>
                    ) : (
                      <View style={styles.buttonInactive} />
                    )}
                  </Animated.View>
                </TapGestureHandler>
              );
            })}
          </View>
        ))}
      </View>
    );
  };

  return (
    <GestureHandlerRootView style={styles.cardContainer}>
      <TouchableOpacity
        onPress={handlePress}
        activeOpacity={gameState === 'playing' ? 1 : 0.9}
        style={{ flex: 1 }}
        disabled={gameState === 'playing'}
      >
        <View style={styles.card}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.title}>{t('gameScreen.reactionGrid')}</Text>
            <Text style={styles.subtitle}>
              {t('games.f1ReactionGrid.subtitle')}
            </Text>
          </View>

          {/* Grid - show in both idle and playing */}
          {(gameState === 'playing' || gameState === 'idle') && renderGrid()}

          {/* Display Text */}
          <View style={styles.mainDisplay}>
            {gameState === 'idle' ? (
              <View style={styles.idleContainer}>
                <TouchableOpacity
                  style={styles.idleStartButton}
                  onPress={startGame}
                >
                  <Text style={styles.idleStartButtonText}>
                    {t('games.f1ReactionGrid.tapToStart')}
                  </Text>
                  <Text style={styles.idleStartButtonIcon}>▶</Text>
                </TouchableOpacity>
              </View>
            ) : gameState === 'result' ? (
              <>
                <Text style={styles.resultText}>
                  {t('common.gameOverTitle')}
                </Text>
                <Text style={styles.finalScoreText}>
                  {t('common.finalScoreLabel')} {score}
                </Text>
                <Text style={styles.subText}>{getSubText()}</Text>
                <TouchableOpacity
                  style={styles.restartButton}
                  onPress={startGame}
                >
                  <Text style={styles.restartButtonText}>
                    {score > 0 ? 'Play Again' : 'Start'}
                  </Text>
                  <Text style={styles.restartButtonIcon}>▶</Text>
                </TouchableOpacity>
              </>
            ) : null}
          </View>

          {/* Stats Row - Score, Time, Misses (at bottom during gameplay) */}
          {gameState === 'playing' && (
            <View style={styles.statsRow}>
              <View style={styles.statItem}>
                <Text style={styles.statLabel}>
                  {t('common.score', { defaultValue: 'Score' })}
                </Text>
                <Text style={styles.statValue}>{score}</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statLabel}>
                  {t('common.time', { defaultValue: 'Time' })}
                </Text>
                <Text style={styles.statValue}>{timeLeft}s</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statLabel}>
                  {t('games.f1ReactionGrid.misses', { defaultValue: 'Misses' })}
                </Text>
                <Text style={styles.statValue}>{misses}</Text>
              </View>
            </View>
          )}

          {/* Stats */}
          {gameState !== 'playing' && (
            <View style={styles.statsContainer}>
              <View style={styles.stat}>
                <Text style={styles.statLabel}>{t('common.yourBest')}</Text>
                {isLoadingPersonal ? (
                  <ActivityIndicator size="small" color="#E10600" />
                ) : (
                  <Text style={styles.statValue}>
                    {personalBest !== null ? personalBest : '---'}
                  </Text>
                )}
              </View>
              <View style={styles.divider} />
              <View style={styles.stat}>
                <Text style={styles.statLabel}>{t('common.globalBest')}</Text>
                {isLoadingGlobal ? (
                  <ActivityIndicator size="small" color="#E10600" />
                ) : (
                  <Text style={styles.statValue}>
                    {globalBest !== null ? globalBest : '---'}
                  </Text>
                )}
              </View>
            </View>
          )}
        </View>
      </TouchableOpacity>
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
  subtitle: {
    color: '#CCCCCC',
    fontSize: 11,
    marginTop: 3,
    marginBottom: 10, // Space between subtitle and Best/grid
  },
  title: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
    letterSpacing: 2,
  },
  timerContainer: {
    alignItems: 'center',
    marginBottom: 10,
  },
  timerText: {
    color: '#E10600',
    fontSize: 14,
    fontWeight: 'bold',
  },
  scoreContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
  },
  scoreLabel: {
    color: '#AAAAAA',
    fontSize: 9,
    fontWeight: '600',
    letterSpacing: 1,
    marginBottom: 4,
  },
  scoreValue: {
    color: '#E10600',
    fontSize: 26,
    fontWeight: 'bold',
  },
  grid: {
    marginBottom: 4, // Reduced space between grid and stats row
    alignItems: 'center',
    width: '100%',
    maxWidth: 300,
    alignSelf: 'center',
  },
  row: {
    flexDirection: 'row',
    marginBottom: 12,
    gap: 12,
  },
  buttonWrapper: {
    width: 70,
    height: 70,
    borderRadius: 12,
    overflow: 'hidden',
  },
  buttonInactive: {
    width: '100%',
    height: '100%',
    backgroundColor: '#334155', // slate-700 equivalent
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    paddingHorizontal: 0,
    paddingTop: 0,
    paddingBottom: 0,
    marginTop: 0, // Small space between grid and stats
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
  },
  statLabel: {
    color: '#FFFFFF', // white
    fontSize: 11,
    marginBottom: 4,
  },
  statValue: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: 'bold',
  },
  highScoreContainer: {
    alignItems: 'center',
    marginTop: 0,
    marginBottom: 20,
  },
  highScoreText: {
    color: '#FFFFFF', // white
    fontSize: 11,
  },
  mainDisplay: {
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 60,
    marginBottom: 10,
  },
  displayText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
    letterSpacing: 1.2,
  },
  resultText: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  finalScoreText: {
    color: '#94a3b8', // slate-400
    fontSize: 14,
    marginBottom: 8,
  },
  subText: {
    color: '#64748b', // slate-500
    fontSize: 11,
    marginBottom: 20,
    textAlign: 'center',
  },
  restartButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#E10600', // PRO button red
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 32,
    width: '100%',
    gap: 8,
    shadowColor: '#E10600',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 8,
  },
  restartButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
  },
  restartButtonIcon: {
    color: '#FFFFFF',
    fontSize: 16,
  },
  instructionText: {
    color: '#AAAAAA',
    fontSize: 11,
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 20,
  },
  // Idle State Styles
  idleContainer: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 5,
  },
  idleInstructions: {
    color: '#CCCCCC',
    fontSize: 10,
    textAlign: 'center',
    marginBottom: 20,
    paddingHorizontal: 20,
    lineHeight: 20,
  },
  idleStartButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#E10600', // PRO button red
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 32,
    width: '100%',
    gap: 8,
    shadowColor: '#E10600',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 8,
  },
  idleStartButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
    letterSpacing: 1.5,
  },
  idleStartButtonIcon: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: 'bold',
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.2)',
  },
  stat: {
    alignItems: 'center',
    flex: 1,
  },
  divider: {
    width: 1,
    height: 40,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
});

export default F1ReactionGridCard;
