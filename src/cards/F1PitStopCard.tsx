import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import Sound from 'react-native-sound';
import { useAd } from '../contexts/AdContext';
import { useTranslation } from '../hooks/useTranslation';
import {
  getGlobalBestPitStopTime,
  savePitStopAttempt,
  updateGlobalBestPitStopTime,
} from '../services/f1PitStopService';
import { getGameSoundsEnabled } from '../utils/storage';

const STORAGE_KEY = 'f1_pitstop_best_time';

// Pit stop timing
// const TIRE_CHANGE_TIME = 2000; // 2 seconds per tire
// const MIN_PIT_TIME = 1500; // Minimum realistic pit time
// const MAX_PIT_TIME = 4000; // Maximum pit time

type GameState = 'idle' | 'ready' | 'changing' | 'result';

interface F1PitStopCardProps {
  onGameFinished?: () => void;
  onGameStateChange?: (isPlaying: boolean) => void;
  onStopGameRef?: (stopFn: (() => void) | null) => void;
}

const F1PitStopCard: React.FC<F1PitStopCardProps> = ({
  onGameFinished,
  onGameStateChange,
  onStopGameRef,
}) => {
  const { t } = useTranslation();
  const { showInterstitialAdGlobal } = useAd();
  const [gameState, setGameState] = useState<GameState>('idle');
  const [currentTire, setCurrentTire] = useState(0);
  const [pitTime, setPitTime] = useState<number | null>(null);
  const [personalBest, setPersonalBest] = useState<number | null>(null);
  const [globalBest, setGlobalBest] = useState<number | null>(null);
  const [isLoadingGlobal, setIsLoadingGlobal] = useState(false);
  const [isLoadingPersonal, setIsLoadingPersonal] = useState(true);
  const [currentTime, setCurrentTime] = useState<number>(0);

  const startTimeRef = useRef<number>(0);
  const timerIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const resetTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hasLoadedRef = useRef<boolean>(false);
  const wheelgunSoundRef = useRef<Sound | null>(null);
  const isWheelgunSoundLoadedRef = useRef<boolean>(false);
  const startEventSavedRef = useRef(false);
  const tireAnimations = useRef([
    new Animated.Value(0),
    new Animated.Value(0),
    new Animated.Value(0),
    new Animated.Value(0),
  ]).current;

  // Load wheelgun sound on mount
  const loadWheelgunSound = useCallback(() => {
    try {
      Sound.setCategory('Playback', true);
      // Try with extension first, then without if that fails
      const tryLoadSound = (filename: string) => {
        const sound = new Sound(filename, Sound.MAIN_BUNDLE, error => {
          if (error) {
            // If failed with extension, try without
            if (filename.includes('.mp3')) {
              tryLoadSound(filename.replace('.mp3', ''));
              return;
            }
            // Both failed - silently fail
            isWheelgunSoundLoadedRef.current = false;
            return;
          }
          sound.setVolume(1.0);
          wheelgunSoundRef.current = sound;
          isWheelgunSoundLoadedRef.current = true;
        });
      };
      tryLoadSound('wheelgun.mp3');
    } catch (error) {
      isWheelgunSoundLoadedRef.current = false;
    }
  }, []);

  // Load personal best on mount (only once)
  useEffect(() => {
    if (hasLoadedRef.current) return;
    hasLoadedRef.current = true;
    loadPersonalBest();
    loadGlobalBest();
    loadWheelgunSound();
  }, [loadWheelgunSound]);

  // Notify parent when game state changes
  useEffect(() => {
    if (onGameStateChange) {
      const isPlaying = gameState === 'changing' || gameState === 'ready';
      onGameStateChange(isPlaying);
    }
  }, [gameState, onGameStateChange]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      // Stop and release sound
      if (wheelgunSoundRef.current) {
        try {
          wheelgunSoundRef.current.stop();
          wheelgunSoundRef.current.release();
        } catch (error) {}
        wheelgunSoundRef.current = null;
        isWheelgunSoundLoadedRef.current = false;
      }
      if (resetTimeoutRef.current) {
        clearTimeout(resetTimeoutRef.current);
        resetTimeoutRef.current = null;
      }
      if (timerIntervalRef.current) {
        clearInterval(timerIntervalRef.current);
        timerIntervalRef.current = null;
      }
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
      // Notify parent that game is no longer playing
      if (onGameStateChange) {
        onGameStateChange(false);
      }
      // Clear stop function ref
      if (onStopGameRef) {
        onStopGameRef(null);
      }
    };
  }, [onGameStateChange, onStopGameRef]);

  const loadPersonalBest = async () => {
    try {
      setIsLoadingPersonal(true);
      const storedBest = await AsyncStorage.getItem(STORAGE_KEY);
      if (storedBest) {
        setPersonalBest(parseFloat(storedBest));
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
      const best = await getGlobalBestPitStopTime();
      setGlobalBest(best);
    } catch (error) {
      console.error('Failed to load global best:', error);
    } finally {
      setIsLoadingGlobal(false);
    }
  };

  // Calculate displayed global best based on user's personal best
  const getDisplayedGlobalBest = (): number | null => {
    // If no personal best or personal best > 1500ms, show 1500ms
    if (!personalBest || personalBest > 1500) {
      return 1500;
    }

    // If personal best <= 1500ms but > 900ms, show 900ms
    if (personalBest > 900) {
      return 900;
    }

    if (personalBest > 500) {
      return 500;
    }

    if (personalBest > 300) {
      return 300;
    }

    // If personal best <= 900ms, show real global best
    return globalBest;
  };

  const savePersonalBest = async (time: number) => {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, time.toString());
      setPersonalBest(time);
    } catch (error) {
      console.error('Failed to save personal best:', error);
    }
  };

  const updateGlobalBest = async (time: number) => {
    try {
      const success = await updateGlobalBestPitStopTime(time);
      if (success) {
        setGlobalBest(time);
      }
    } catch (error) {
      console.error('Failed to update global best:', error);
    }
  };

  const resetTires = () => {
    tireAnimations.forEach(anim => anim.setValue(0));
    setCurrentTire(0);
    setCurrentTime(0);
    if (timerIntervalRef.current) {
      clearInterval(timerIntervalRef.current);
      timerIntervalRef.current = null;
    }
  };

  const stopGame = useCallback(() => {
    // Clear timeout
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    // Clear timer
    if (timerIntervalRef.current) {
      clearInterval(timerIntervalRef.current);
      timerIntervalRef.current = null;
    }
    // Clear reset timeout
    if (resetTimeoutRef.current) {
      clearTimeout(resetTimeoutRef.current);
      resetTimeoutRef.current = null;
    }
    // Reset game state
    resetTires();
    setGameState('idle');
    setPitTime(null);
    setCurrentTime(0);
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

  const playWheelgunSound = useCallback(async () => {
    try {
      // Check if game sounds are enabled
      const soundsEnabled = await getGameSoundsEnabled();
      if (!soundsEnabled) {
        return; // Don't play sound if disabled
      }

      // Defer audio operations to next event loop tick to avoid blocking UI
      // Using setTimeout(0) ensures audio plays without blocking the current frame
      setTimeout(() => {
        // For pitstop, always create a new sound instance for each tire change
        // This ensures the sound can play multiple times in quick succession
        Sound.setCategory('Playback', true);
        const tryLoadSound = (filename: string) => {
          const sound = new Sound(filename, Sound.MAIN_BUNDLE, error => {
            if (error) {
              // If failed with extension, try without
              if (filename.includes('.mp3')) {
                tryLoadSound(filename.replace('.mp3', ''));
                return;
              }
              // Both failed - silently fail
              return;
            }
            sound.setVolume(1.0);
            // Play immediately - no delay needed since we create a new instance each time
            sound.play(success => {
              if (!success) {
                // If playback fails, try to reload the preloaded sound
                isWheelgunSoundLoadedRef.current = false;
                loadWheelgunSound();
              }
              // Release this instance after playing
              sound.release();
            });
          });
        };
        tryLoadSound('wheelgun.mp3');
      }, 0);
    } catch (error) {
      // Silently handle errors
    }
  }, [loadWheelgunSound]);

  const animateTireChange = (tireIndex: number) => {
    Animated.timing(tireAnimations[tireIndex], {
      toValue: 1,
      duration: 300,
      useNativeDriver: false,
    }).start();
  };

  const startPitStop = useCallback(() => {
    // Clear any existing reset timeout
    if (resetTimeoutRef.current) {
      clearTimeout(resetTimeoutRef.current);
      resetTimeoutRef.current = null;
    }
    // Clear any existing timeout
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }

    // Save attempt with started=true when user clicks start/start again
    if (!startEventSavedRef.current) {
      savePitStopAttempt(0, true);
      startEventSavedRef.current = true;
    }

    setGameState('changing');
    setCurrentTire(0);
    setCurrentTime(0);
    resetTires();
    startTimeRef.current = Date.now();

    // Start timer
    timerIntervalRef.current = setInterval(() => {
      setCurrentTime(Date.now() - startTimeRef.current);
    }, 10); // Update every 10ms for smooth timer

    // Set 10 second timeout
    timeoutRef.current = setTimeout(() => {
      stopGame();
    }, 10000);
  }, [stopGame]);

  const changeTire = useCallback(() => {
    if (gameState === 'changing' && currentTire < 4) {
      // Play wheelgun sound when tire is clicked
      playWheelgunSound();

      animateTireChange(currentTire);
      const newTireIndex = currentTire + 1;
      setCurrentTire(newTireIndex);

      // Check if all tires are changed
      if (newTireIndex >= 4) {
        // All tires changed, finish pit stop immediately
        if (timerIntervalRef.current) {
          clearInterval(timerIntervalRef.current);
          timerIntervalRef.current = null;
        }

        // Stop timer immediately and show result
        const endTime = Date.now();
        const totalTime = endTime - startTimeRef.current;
        setPitTime(totalTime);
        setGameState('result');

        // Check if it's a new personal best
        if (!personalBest || totalTime < personalBest) {
          savePersonalBest(totalTime);
        }

        // Check if it's a new global best
        if (!globalBest || totalTime < globalBest) {
          updateGlobalBestPitStopTime(totalTime);
        }

        // Save attempt to Firebase at end (without started flag)
        savePitStopAttempt(totalTime, false);
        startEventSavedRef.current = false;

        // Show interstitial ad after game finishes
        showInterstitialAdGlobal().catch(() => {
          // Silently handle errors
        });

        // Notify parent if in marathon mode
        if (onGameFinished) {
          setTimeout(() => onGameFinished(), 2000); // Show results for 2 seconds before triggering
        }

        // Clear any existing reset timeout
        if (resetTimeoutRef.current) {
          clearTimeout(resetTimeoutRef.current);
          resetTimeoutRef.current = null;
        }

        // Keep game in result state - user can click play again button (only if not in marathon mode)
      }
    }
  }, [
    gameState,
    currentTire,
    personalBest,
    globalBest,
    onGameFinished,
    playWheelgunSound,
  ]);

  const handlePress = useCallback(() => {
    switch (gameState) {
      case 'idle':
      case 'result':
        setGameState('ready');
        break;

      case 'ready':
        startPitStop();
        break;

      case 'changing':
        // Do nothing - tires are clicked individually
        break;
    }
  }, [gameState, startPitStop]);

  const handleTirePress = (tireIndex: number) => {
    if (gameState === 'changing' && tireIndex === currentTire) {
      changeTire();
    }
  };

  const renderTires = () => {
    // Tire positions: 0 = front-left, 1 = front-right, 2 = rear-left, 3 = rear-right
    const tirePositions = [
      { index: 0, side: 'left', position: 'front-left' },
      { index: 1, side: 'right', position: 'front-right' },
      { index: 2, side: 'left', position: 'rear-left' },
      { index: 3, side: 'right', position: 'rear-right' },
    ];

    return (
      <View style={styles.carContainer}>
        {/* Car Image */}
        <View style={styles.carImageWrapper} pointerEvents="none">
          <Image
            source={require('../assets/game/pitStop/f1car.webp')}
            style={styles.carImage}
            resizeMode="contain"
          />
        </View>

        {/* Tire Images positioned around the car */}
        {tirePositions.map(({ index, side, position }) => (
          <TouchableOpacity
            key={index}
            onPress={() => handleTirePress(index)}
            activeOpacity={0.8}
            disabled={gameState !== 'changing' || index !== currentTire}
            style={[
              styles.tireButton,
              position === 'front-left' && styles.frontLeftTire,
              position === 'front-right' && styles.frontRightTire,
              position === 'rear-left' && styles.rearLeftTire,
              position === 'rear-right' && styles.rearRightTire,
            ]}
          >
            <Animated.View
              style={[
                styles.tireImageContainer,
                {
                  opacity:
                    gameState === 'changing' && index === currentTire
                      ? 1
                      : gameState === 'changing' && index > currentTire
                      ? 0.3
                      : index < currentTire
                      ? 0.6
                      : 1,
                  transform: [
                    {
                      scale: tireAnimations[index].interpolate({
                        inputRange: [0, 1],
                        outputRange: [1, 1.15],
                      }),
                    },
                  ],
                },
              ]}
            >
              <Image
                source={
                  side === 'left'
                    ? require('../assets/game/pitStop/left tyre.webp')
                    : require('../assets/game/pitStop/right tyre.webp')
                }
                style={styles.tireImage}
                resizeMode="contain"
              />
              {index < currentTire && (
                <View style={styles.tireCheckmark}>
                  <Text style={styles.tireCheckmarkText}>✓</Text>
                </View>
              )}
            </Animated.View>
          </TouchableOpacity>
        ))}
      </View>
    );
  };

  const formatTime = (timeInMs: number) => {
    return (timeInMs / 1000).toFixed(3);
  };

  const getDisplayText = () => {
    switch (gameState) {
      case 'idle':
        return t('games.f1PitStop.tapToStartPitStop');
      case 'ready':
        return t('common.tapWhenReady');
      case 'changing':
        return `${formatTime(currentTime)} ${t('common.seconds')}`;
      case 'result':
        return `${formatTime(pitTime || 0)} ${t('common.seconds')}`;
      default:
        return '';
    }
  };

  const getSubText = () => {
    if (gameState === 'result') {
      if (!personalBest || (pitTime && pitTime < personalBest)) {
        return t('common.newPersonalBest');
      }
      if (!globalBest || (pitTime && pitTime < globalBest)) {
        return t('common.newGlobalRecord');
      }

      // Time-based feedback
      const timeInSeconds = (pitTime || 0) / 1000;
      if (timeInSeconds < 2.5) {
        return t('games.f1PitStop.goodPitStop');
      } else if (timeInSeconds <= 3.5) {
        return t('games.f1PitStop.mediumPitStop');
      } else {
        return t('games.f1PitStop.slowPitStop');
      }
    }
    return '';
  };

  return (
    <View style={styles.cardContainer}>
      <TouchableOpacity
        onPress={handlePress}
        activeOpacity={0.9}
        disabled={gameState === 'changing'}
        style={styles.cardTouchable}
      >
        <View style={styles.card}>
          {/* Title */}

          {/* Tires */}
          {renderTires()}

          {/* Main Display */}
          <View style={styles.mainDisplay}>
            {gameState === 'idle' ? (
              <View style={styles.idleContainer}>
                <Text style={styles.idleTitle}>
                  {t('gameScreen.pitStopChallenge')}
                </Text>
                <Text style={styles.idleDescription}>
                  {t('games.f1PitStop.instructions')}
                </Text>
                <TouchableOpacity
                  style={styles.idleStartButton}
                  onPress={() => setGameState('ready')}
                >
                  <Text style={styles.idleStartButtonText}>
                    {t('common.start')}
                  </Text>
                  <Text style={styles.idleStartButtonIcon}>▶</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <>
                <Text
                  style={[
                    styles.displayText,
                    gameState === 'changing' && styles.changingText,
                    gameState === 'result' && styles.resultText,
                  ]}
                >
                  {getDisplayText()}
                </Text>
                {gameState === 'result' && (
                  <>
                    <Text style={styles.subText}>{getSubText()}</Text>
                    <TouchableOpacity
                      style={styles.restartButton}
                      onPress={() => setGameState('ready')}
                    >
                      <Text style={styles.restartButtonText}>
                        {t('common.playAgain')}
                      </Text>
                      <Text style={styles.restartButtonIcon}>🔄</Text>
                    </TouchableOpacity>
                  </>
                )}
              </>
            )}
          </View>

          {/* Stats */}
          <View style={styles.statsContainer}>
            <View style={styles.stat}>
              <Text style={styles.statLabel}>{t('common.yourBest')}</Text>
              {isLoadingPersonal ? (
                <ActivityIndicator size="small" color="#FF4D4D" />
              ) : (
                <Text style={styles.statValue}>
                  {personalBest ? `${formatTime(personalBest)}s` : '---'}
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
                  {(() => {
                    const displayedBest = getDisplayedGlobalBest();
                    return displayedBest
                      ? `${formatTime(displayedBest)}s`
                      : '---';
                  })()}
                </Text>
              )}
            </View>
          </View>
        </View>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  cardContainer: {
    flex: 1,
    backgroundColor: '#000000',
  },
  cardTouchable: {
    flex: 1,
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
    fontSize: 14,
    fontWeight: 'bold',
    letterSpacing: 1.5,
  },
  carContainer: {
    width: '100%',
    height: 200,
    marginBottom: 20,
    position: 'relative',
    justifyContent: 'center',
    alignItems: 'center',
  },
  carImageWrapper: {
    width: '70%',
    height: '100%',
    zIndex: 1,
  },
  carImage: {
    width: '100%',
    height: '100%',
  },
  tireButton: {
    position: 'absolute',
    width: 70,
    height: 70,
    zIndex: 2,
  },
  frontLeftTire: {
    top: 40,
    left: 75,
  },
  frontRightTire: {
    top: 40,
    right: 65,
  },
  rearLeftTire: {
    bottom: 12,
    left: 75,
  },
  rearRightTire: {
    bottom: 12,
    right: 65,
  },
  tireImageContainer: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  tireImage: {
    width: '100%',
    height: '100%',
  },
  tireCheckmark: {
    position: 'absolute',
    top: -5,
    right: -5,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#FFD700',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  tireCheckmarkText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
  },
  mainDisplay: {
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 100,
    marginBottom: 20,
  },
  displayText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
    letterSpacing: 1.2,
  },
  changingText: {
    color: '#FF4D4D',
    fontSize: 20,
  },
  resultText: {
    color: '#FF4D4D',
    fontSize: 36,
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
  // Idle State Styles
  idleContainer: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
  },
  idleTitle: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 12,
    letterSpacing: 0.5,
  },
  idleDescription: {
    color: '#CCCCCC',
    fontSize: 13,
    textAlign: 'center',
    marginBottom: 20,
    lineHeight: 18,
    paddingHorizontal: 10,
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

export default F1PitStopCard;
