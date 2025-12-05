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
import { useAd } from '../contexts/AdContext';
import { useTranslation } from '../hooks/useTranslation';
import {
  getGlobalBestScore,
  saveReactionGridAttempt,
  updateGlobalBestScore,
} from '../services/f1ReactionGridService';

const STORAGE_KEY = 'f1_reaction_grid_best_score';

// Game settings
const GRID_ROWS = 6;
const GRID_COLS = 6;
const TOTAL_BUTTONS = GRID_ROWS * GRID_COLS;
// const GAME_DURATION = 30000; // 30 seconds
const LIGHT_DURATION = 1700; // Button stays lit for 1.7 seconds
const LIGHT_INTERVAL = 1800; // New buttons light up every 1.8 seconds (after previous clear)
// const MIN_LIGHTS = 1; // Minimum buttons to light up at once
// const MAX_LIGHTS = 5; // Maximum buttons to light up at once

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
  const [timeLeft, setTimeLeft] = useState(30);
  const [litButtons, setLitButtons] = useState<Set<number>>(new Set());
  const [personalBest, setPersonalBest] = useState<number | null>(null);
  const [globalBest, setGlobalBest] = useState<number | null>(null);
  const [isLoadingGlobal, setIsLoadingGlobal] = useState(false);
  const [isLoadingPersonal, setIsLoadingPersonal] = useState(true);
  const [_currentDifficulty, setCurrentDifficulty] = useState(3); // Start with 3 buttons

  const gameTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const hasLoadedRef = useRef<boolean>(false);
  const lightTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const buttonTimeoutsRef = useRef<Map<number, ReturnType<typeof setTimeout>>>(
    new Map()
  );
  const startTimeRef = useRef<number>(0);
  const currentDifficultyRef = useRef<number>(3); // Ref to always get latest difficulty
  const currentTimeRef = useRef<number>(30); // Track current time for lighting logic
  const resetTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const startEventSavedRef = useRef(false);

  // Button animations
  const buttonAnimations = useRef(
    Array.from({ length: TOTAL_BUTTONS }, () => new Animated.Value(0))
  ).current;

  const gestureRefs = useRef(
    Array.from({ length: TOTAL_BUTTONS }, () => React.createRef())
  ).current;

  const stopGame = useCallback(() => {
    clearAllTimers();
    setGameState('idle');
    setScore(0);
    setTimeLeft(30);
    setLitButtons(new Set());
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
      if (lightTimerRef.current) {
        clearInterval(lightTimerRef.current);
        lightTimerRef.current = null;
      }
      if (buttonTimeoutsRef.current) {
        buttonTimeoutsRef.current.forEach(timeout => clearTimeout(timeout));
        buttonTimeoutsRef.current.clear();
      }
    } catch (error) {
      console.error('Error clearing timers:', error);
    }
  };

  const animateButton = (index: number, toValue: number) => {
    Animated.spring(buttonAnimations[index], {
      toValue,
      useNativeDriver: false,
      speed: 20,
      bounciness: 10,
    }).start();
  };

  // const _lightUpButton = (index: number) => {
  //   setLitButtons(prev => new Set(prev).add(index));
  //   animateButton(index, 1);

  //   // Auto-dim after duration (no penalty for missing)
  //   const timeout = setTimeout(() => {
  //     setLitButtons(prev => {
  //       const newSet = new Set(prev);
  //       if (newSet.has(index)) {
  //         newSet.delete(index);
  //         animateButton(index, 0);
  //         // No penalty for missing - score stays the same
  //       }
  //       return newSet;
  //     });
  //     buttonTimeoutsRef.current.delete(index);
  //   }, LIGHT_DURATION);

  //   buttonTimeoutsRef.current.set(index, timeout);
  // };

  const getRandomButtonIndex = () => {
    return Math.floor(Math.random() * TOTAL_BUTTONS);
  };

  const getRandomButtonIndices = (count: number) => {
    const indices = new Set<number>();
    while (indices.size < count) {
      indices.add(getRandomButtonIndex());
    }
    return Array.from(indices);
  };

  const lightUpMultipleButtons = () => {
    // Don't light up new buttons if less than 1 second remaining
    if (currentTimeRef.current <= 1) {
      console.log('⏱️ Time almost up, not lighting new buttons');
      return;
    }

    // First, clear all existing lit buttons and their timeouts
    setLitButtons(prev => {
      // Clear previous buttons
      prev.forEach(index => {
        const timeout = buttonTimeoutsRef.current.get(index);
        if (timeout) {
          clearTimeout(timeout);
          buttonTimeoutsRef.current.delete(index);
        }
        animateButton(index, 0);
      });

      // Get current difficulty from ref (always latest value)
      const difficulty = currentDifficultyRef.current;

      // Now light up new set of buttons based on current difficulty
      const buttonIndices = getRandomButtonIndices(difficulty);
      const newLitButtons = new Set<number>();

      console.log(`⚡ Lighting ${difficulty} buttons:`, buttonIndices);

      buttonIndices.forEach(index => {
        newLitButtons.add(index);
        animateButton(index, 1);

        // Auto-dim after duration (no penalty for missing)
        const timeout = setTimeout(() => {
          setLitButtons(current => {
            const updated = new Set(current);
            updated.delete(index);
            animateButton(index, 0);
            return updated;
          });
          buttonTimeoutsRef.current.delete(index);
        }, LIGHT_DURATION);

        buttonTimeoutsRef.current.set(index, timeout);
      });

      return newLitButtons;
    });
  };

  const startGame = useCallback(() => {
    clearAllTimers();

    // Clear any existing reset timeout
    if (resetTimeoutRef.current) {
      clearTimeout(resetTimeoutRef.current);
      resetTimeoutRef.current = null;
    }

    // Save attempt with started=true when user clicks start/start again
    if (!startEventSavedRef.current) {
      saveReactionGridAttempt(0, true);
      startEventSavedRef.current = true;
    }

    setGameState('playing');
    setScore(0);
    setTimeLeft(30);
    currentTimeRef.current = 30; // Initialize time ref
    setCurrentDifficulty(3); // Start with 3 buttons
    currentDifficultyRef.current = 3; // Also update ref
    setLitButtons(new Set());
    buttonAnimations.forEach(anim => anim.setValue(0));
    startTimeRef.current = Date.now();

    // Game timer (30 seconds)
    gameTimerRef.current = setInterval(() => {
      setTimeLeft(prev => {
        const newTime = prev - 1;
        currentTimeRef.current = newTime; // Update ref
        if (newTime <= 0) {
          return 0;
        }
        return newTime;
      });
    }, 1000);

    // Light up random buttons (starting with 2)
    lightTimerRef.current = setInterval(() => {
      lightUpMultipleButtons();
    }, LIGHT_INTERVAL);

    // Light up first set of buttons immediately
    lightUpMultipleButtons();
  }, [buttonAnimations]);

  const endGame = useCallback(() => {
    clearAllTimers();

    // Immediately clear all lit buttons
    setLitButtons(prev => {
      prev.forEach(index => {
        const timeout = buttonTimeoutsRef.current.get(index);
        if (timeout) {
          clearTimeout(timeout);
          buttonTimeoutsRef.current.delete(index);
        }
        animateButton(index, 0);
      });
      return new Set();
    });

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

    // Clear any existing reset timeout
    if (resetTimeoutRef.current) {
      clearTimeout(resetTimeoutRef.current);
      resetTimeoutRef.current = null;
    }

    // Keep game in result state - user can click play again button
  }, [score, personalBest, globalBest]);

  const handleButtonPress = useCallback(
    (index: number) => {
      if (gameState !== 'playing') return;

      console.log(`🎯 Button ${index} pressed`);

      if (litButtons.has(index)) {
        // Correct click!
        console.log(`✅ Correct! Button ${index} was lit`);
        setScore(prev => prev + 1);
        setLitButtons(prev => {
          const newSet = new Set(prev);
          newSet.delete(index);
          return newSet;
        });
        animateButton(index, 0);

        // Clear the timeout for this button
        const timeout = buttonTimeoutsRef.current.get(index);
        if (timeout) {
          clearTimeout(timeout);
          buttonTimeoutsRef.current.delete(index);
        }
      } else {
        // Wrong click - penalty
        console.log(`❌ Wrong! Button ${index} was not lit`);
        setScore(prev => Math.max(0, prev - 1));
      }
    },
    [gameState, litButtons]
  );

  const handlePress = useCallback(() => {
    if (gameState === 'idle' || gameState === 'result') {
      startGame();
    }
  }, [gameState, startGame]);

  // Handle difficulty progression based on time
  useEffect(() => {
    if (gameState === 'playing') {
      if (timeLeft === 20) {
        // After 10 seconds, increase to 4 buttons
        setCurrentDifficulty(4);
        currentDifficultyRef.current = 4; // Update ref too
        console.log('🔥 Difficulty increased: 4 buttons');
      } else if (timeLeft === 10) {
        // After 20 seconds, increase to 5 buttons
        setCurrentDifficulty(5);
        currentDifficultyRef.current = 5; // Update ref too
        console.log('🔥 Difficulty increased: 5 buttons');
      }
    }
  }, [timeLeft, gameState]);

  // Handle game time ending
  useEffect(() => {
    if (timeLeft === 0 && gameState === 'playing') {
      endGame();
    }
  }, [timeLeft, gameState, endGame]);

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
        if (resetTimeoutRef.current) {
          clearTimeout(resetTimeoutRef.current);
          resetTimeoutRef.current = null;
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
        return `Final Score: ${score}`;
      default:
        return '';
    }
  };

  const getSubText = () => {
    if (gameState === 'result') {
      if (!globalBest || score > globalBest) {
        return t('common.newGlobalRecord');
      } else if (!personalBest || score > personalBest) {
        return t('common.newPersonalBest');
      } else if (score >= 50) {
        return t('common.amazingReflexes');
      } else if (score >= 35) {
        return t('common.goodReactionTime');
      } else if (score >= 20) {
        return t('common.notBad');
      } else {
        return t('common.keepPracticing');
      }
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
                      gameState === 'playing'
                    ) {
                      handleButtonPress(buttonIndex);
                    }
                  }}
                  shouldCancelWhenOutside={false}
                  enabled={gameState === 'playing'}
                  simultaneousHandlers={otherRefs}
                >
                  <Animated.View
                    style={[
                      styles.buttonWrapper,
                      styles.button,
                      {
                        backgroundColor: buttonAnimations[
                          buttonIndex
                        ].interpolate({
                          inputRange: [0, 1],
                          outputRange: ['#1a1a1a', '#FF4D4D'],
                        }),
                        transform: [
                          {
                            scale: buttonAnimations[buttonIndex].interpolate({
                              inputRange: [0, 1],
                              outputRange: [1, 1.1],
                            }),
                          },
                        ],
                      },
                    ]}
                  />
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

          {/* Timer (only during gameplay) */}
          {gameState === 'playing' && (
            <View style={styles.timerContainer}>
              <Text style={styles.timerText}>⏱️ {timeLeft}s</Text>
            </View>
          )}

          {/* Grid - show in both idle and playing */}
          {(gameState === 'playing' || gameState === 'idle') && renderGrid()}

          {/* Display Text */}
          <View style={styles.mainDisplay}>
            {gameState === 'idle' ? (
              <View style={styles.idleContainer}>
                <View style={styles.idleStartButton}>
                  <Text style={styles.idleStartButtonText}>
                    {t('games.f1ReactionGrid.tapToStart')}
                  </Text>
                  <Text style={styles.idleStartButtonIcon}>▶</Text>
                </View>
              </View>
            ) : gameState === 'playing' ? (
              <View style={styles.scoreContainer}>
                <Text style={styles.scoreLabel}>SCORE</Text>
                <Text style={styles.scoreValue}>{score}</Text>
              </View>
            ) : gameState === 'result' ? (
              <>
                <Text style={styles.resultText}>{getDisplayText()}</Text>
                <Text style={styles.subText}>{getSubText()}</Text>
                <TouchableOpacity
                  style={styles.restartButton}
                  onPress={startGame}
                >
                  <Text style={styles.restartButtonText}>
                    {t('common.startAgain')}
                  </Text>
                  <Text style={styles.restartButtonIcon}>🔄</Text>
                </TouchableOpacity>
              </>
            ) : null}
          </View>

          {/* Stats */}
          {gameState !== 'playing' && (
            <View style={styles.statsContainer}>
              <View style={styles.stat}>
                <Text style={styles.statLabel}>{t('common.yourBest')}</Text>
                {isLoadingPersonal ? (
                  <ActivityIndicator size="small" color="#FF4D4D" />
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
                  <ActivityIndicator size="small" color="#FF4D4D" />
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
  timerContainer: {
    alignItems: 'center',
    marginBottom: 10,
  },
  timerText: {
    color: '#FF4D4D',
    fontSize: 18,
    fontWeight: 'bold',
  },
  scoreContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
  },
  scoreLabel: {
    color: '#AAAAAA',
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 1,
    marginBottom: 4,
  },
  scoreValue: {
    color: '#FF4D4D',
    fontSize: 32,
    fontWeight: 'bold',
  },
  grid: {
    marginBottom: 10,
    alignItems: 'center',
  },
  row: {
    flexDirection: 'row',
    marginBottom: 8,
    gap: 8,
  },
  buttonWrapper: {
    width: 45,
    height: 45,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#333333',
  },
  button: {
    // Combined with buttonWrapper in TapGestureHandler
  },
  mainDisplay: {
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 60,
    marginBottom: 10,
  },
  displayText: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: 'bold',
    textAlign: 'center',
    letterSpacing: 1.2,
  },
  resultText: {
    color: '#FF4D4D',
    fontSize: 28,
    fontWeight: '900',
  },
  subText: {
    color: '#FF4D4D',
    fontSize: 14,
    fontWeight: 'bold',
    marginTop: 8,
    marginBottom: 15,
    textAlign: 'center',
  },
  restartButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FF4D4D',
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 25,
    width: '100%',
    gap: 8,
    shadowColor: '#FF4D4D',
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
    letterSpacing: 1.5,
  },
  restartButtonIcon: {
    color: '#FFFFFF',
    fontSize: 16,
  },
  instructionText: {
    color: '#AAAAAA',
    fontSize: 14,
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
    fontSize: 13,
    textAlign: 'center',
    marginBottom: 20,
    paddingHorizontal: 20,
    lineHeight: 20,
  },
  idleStartButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FF4D4D',
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 30,
    width: '100%',
    gap: 10,
    shadowColor: '#FF4D4D',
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
    fontSize: 16,
    fontWeight: 'bold',
    letterSpacing: 1.5,
  },
  idleStartButtonIcon: {
    color: '#FFFFFF',
    fontSize: 16,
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
  statLabel: {
    color: '#AAAAAA',
    fontSize: 12,
    marginBottom: 4,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  statValue: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: 'bold',
  },
  divider: {
    width: 1,
    height: 40,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
});

export default F1ReactionGridCard;
