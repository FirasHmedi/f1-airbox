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
import Sound from 'react-native-sound';
import { useAd } from '../contexts/AdContext';
import { useTranslation } from '../hooks/useTranslation';
import {
  getGlobalBestTime,
  saveReactionAttempt,
  updateGlobalBestTime,
} from '../services/f1StartGameService';
import { getGameSoundsEnabled } from '../utils/storage';

const STORAGE_KEY = 'f1_start_game_best_time';

// Light sequence timing (similar to real F1)
const LIGHT_DELAY = 1000; // 1 second between each light
const LIGHTS_OUT_MIN_DELAY = 500; // Min delay after all lights are on
const LIGHTS_OUT_MAX_DELAY = 3000; // Max delay after all lights are on

type GameState = 'idle' | 'countdown' | 'go' | 'too_early' | 'result';

interface F1StartGameCardProps {
  onGameStateChange?: (isPlaying: boolean) => void;
  onStopGameRef?: (stopFn: (() => void) | null) => void;
}

const F1StartGameCard: React.FC<F1StartGameCardProps> = ({
  onGameStateChange,
  onStopGameRef,
}) => {
  const { t } = useTranslation();
  const { showInterstitialAdGlobal } = useAd();
  const [gameState, setGameState] = useState<GameState>('idle');
  const [_activeLights, setActiveLights] = useState(0);
  const [reactionTime, setReactionTime] = useState<number | null>(null);
  const [personalBest, setPersonalBest] = useState<number | null>(null);
  const [globalBest, setGlobalBest] = useState<number | null>(null);
  const [isLoadingGlobal, setIsLoadingGlobal] = useState(false);
  const [isLoadingPersonal, setIsLoadingPersonal] = useState(true);

  const startTimeRef = useRef<number>(0);
  const timeoutRef = useRef<number | null>(null);
  const lightsOutTimeoutRef = useRef<number | null>(null);
  const resetTimeoutRef = useRef<number | null>(null);
  const startEventSavedRef = useRef(false);
  const gameTimeoutRef = useRef<number | null>(null);
  const hasLoadedRef = useRef<boolean>(false);
  const lightStartSoundRef = useRef<Sound | null>(null);
  const isSoundLoadedRef = useRef<boolean>(false);

  // Animated values for lights
  const lightAnimations = useRef([
    new Animated.Value(0),
    new Animated.Value(0),
    new Animated.Value(0),
    new Animated.Value(0),
    new Animated.Value(0),
    new Animated.Value(0),
    new Animated.Value(0),
    new Animated.Value(0),
    new Animated.Value(0),
    new Animated.Value(0),
  ]).current;

  // Load light start sound on mount
  const loadLightStartSound = useCallback(() => {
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
            isSoundLoadedRef.current = false;
            return;
          }
          sound.setVolume(1.0);
          lightStartSoundRef.current = sound;
          isSoundLoadedRef.current = true;
        });
      };
      tryLoadSound('lightstart.mp3');
    } catch (error) {
      isSoundLoadedRef.current = false;
    }
  }, []);

  const stopGame = useCallback(() => {
    // Clear all timeouts
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    if (lightsOutTimeoutRef.current) {
      clearTimeout(lightsOutTimeoutRef.current);
      lightsOutTimeoutRef.current = null;
    }
    if (resetTimeoutRef.current) {
      clearTimeout(resetTimeoutRef.current);
      resetTimeoutRef.current = null;
    }
    if (gameTimeoutRef.current) {
      clearTimeout(gameTimeoutRef.current);
      gameTimeoutRef.current = null;
    }
    // Reset game state
    resetLights();
    setGameState('idle');
    setReactionTime(null);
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
      const isPlaying = gameState === 'countdown' || gameState === 'go';
      onGameStateChange(isPlaying);
    }
  }, [gameState, onGameStateChange]);

  // Load personal best on mount (only once)
  useEffect(() => {
    if (hasLoadedRef.current) return;
    hasLoadedRef.current = true;
    loadPersonalBest();
    loadGlobalBest();
    loadLightStartSound();
  }, [loadLightStartSound]);

  // Cleanup on unmount - stop sounds and clear all timeouts
  useEffect(() => {
    return () => {
      // Notify parent that game is no longer playing
      if (onGameStateChange) {
        onGameStateChange(false);
      }
      // Stop and release sound
      if (lightStartSoundRef.current) {
        try {
          lightStartSoundRef.current.stop();
          lightStartSoundRef.current.release();
        } catch (error) {}
        lightStartSoundRef.current = null;
        isSoundLoadedRef.current = false;
      }
      // Clear all timeouts
      if (resetTimeoutRef.current) {
        clearTimeout(resetTimeoutRef.current);
        resetTimeoutRef.current = null;
      }
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
      if (lightsOutTimeoutRef.current) {
        clearTimeout(lightsOutTimeoutRef.current);
        lightsOutTimeoutRef.current = null;
      }
      if (gameTimeoutRef.current) {
        clearTimeout(gameTimeoutRef.current);
        gameTimeoutRef.current = null;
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
      const best = await getGlobalBestTime();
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
      const success = await updateGlobalBestTime(time);
      if (success) {
        setGlobalBest(time);
      }
    } catch (error) {
      console.error('Failed to update global best:', error);
    }
  };

  const clearTimeouts = () => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    if (lightsOutTimeoutRef.current) {
      clearTimeout(lightsOutTimeoutRef.current);
      lightsOutTimeoutRef.current = null;
    }
  };

  const resetLights = () => {
    lightAnimations.forEach(anim => anim.setValue(0));
    setActiveLights(0);
  };

  const playLightStartSound = useCallback(async () => {
    try {
      // Check if game sounds are enabled
      const soundsEnabled = await getGameSoundsEnabled();
      if (!soundsEnabled) {
        return; // Don't play sound if disabled
      }

      // Defer audio operations to next event loop tick to avoid blocking UI
      // Using setTimeout(0) ensures audio plays without blocking the current frame
      setTimeout(() => {
        if (lightStartSoundRef.current && isSoundLoadedRef.current) {
          // Sound is loaded and ready, play it
          lightStartSoundRef.current.play(success => {
            // If playback fails, reload the sound
            if (!success) {
              isSoundLoadedRef.current = false;
              if (lightStartSoundRef.current) {
                try {
                  lightStartSoundRef.current.release();
                } catch (e) {}
              }
              lightStartSoundRef.current = null;
              loadLightStartSound();
            }
          });
        } else {
          // If sound not loaded yet, try to load and play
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
                return;
              }
              sound.setVolume(1.0);
              // Wait a small delay to ensure sound is ready, then play
              setTimeout(() => {
                sound.play(success => {
                  if (!success) {
                    // If playback fails, try to reload
                    isSoundLoadedRef.current = false;
                    loadLightStartSound();
                  }
                  sound.release();
                });
              }, 50);
            });
          };
          tryLoadSound('lightstart.mp3');
        }
      }, 0);
    } catch (error) {
      // Silently handle errors
    }
  }, [loadLightStartSound]);

  const animateLight = (index: number) => {
    // Play sound when light is lit
    playLightStartSound();

    Animated.timing(lightAnimations[index], {
      toValue: 1,
      duration: 300,
      useNativeDriver: false,
    }).start();
  };

  const startCountdown = useCallback(() => {
    // Clear any existing reset timeout
    if (resetTimeoutRef.current) {
      clearTimeout(resetTimeoutRef.current);
      resetTimeoutRef.current = null;
    }
    // Clear any existing game timeout
    if (gameTimeoutRef.current) {
      clearTimeout(gameTimeoutRef.current);
      gameTimeoutRef.current = null;
    }

    // Save attempt with started=true when user clicks start/start again
    if (!startEventSavedRef.current) {
      saveReactionAttempt(0, true);
      startEventSavedRef.current = true;
    }

    setGameState('countdown');
    resetLights();

    // Set 10 second timeout
    gameTimeoutRef.current = setTimeout(() => {
      stopGame();
    }, 10000);

    let lightIndex = 0;

    const showNextLight = () => {
      if (lightIndex < 5) {
        // Turn on both top and bottom lights together
        animateLight(lightIndex); // Top light
        animateLight(lightIndex + 5); // Bottom light
        setActiveLights((lightIndex + 1) * 2); // Count both lights
        lightIndex++;
        timeoutRef.current = setTimeout(showNextLight, LIGHT_DELAY);
      } else {
        // All lights are on, now wait random time before lights out
        const randomDelay =
          LIGHTS_OUT_MIN_DELAY +
          Math.random() * (LIGHTS_OUT_MAX_DELAY - LIGHTS_OUT_MIN_DELAY);

        lightsOutTimeoutRef.current = setTimeout(() => {
          lightsOut();
        }, randomDelay);
      }
    };

    showNextLight();
  }, [stopGame]);

  const lightsOut = () => {
    resetLights();
    setActiveLights(0);
    setGameState('go');
    startTimeRef.current = Date.now();
  };

  const handlePress = useCallback(() => {
    switch (gameState) {
      case 'idle':
      case 'result':
        startCountdown();
        break;

      case 'countdown':
        // User clicked too early!
        clearTimeouts();
        resetLights();
        setGameState('too_early');
        // Keep in too_early state - user can click to try again
        break;

      case 'go':
        // Calculate reaction time
        const endTime = Date.now();
        const reaction = endTime - startTimeRef.current;
        setReactionTime(reaction);
        setGameState('result');

        // Check if it's a new personal best
        if (!personalBest || reaction < personalBest) {
          savePersonalBest(reaction);
        }

        // Check if it's a new global best
        if (!globalBest || reaction < globalBest) {
          updateGlobalBest(reaction);
        }

        // Save attempt to Firebase at end (without started flag)
        saveReactionAttempt(reaction, false);
        startEventSavedRef.current = false;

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
        break;

      case 'too_early':
        // Allow user to click to try again
        startCountdown();
        break;
    }
  }, [gameState, personalBest, globalBest, startCountdown]);

  const renderLights = () => {
    return (
      <View style={styles.lightsContainer}>
        {/* Top row - 5 lights */}
        <View style={styles.lightsRow}>
          {[0, 1, 2, 3, 4].map(index => (
            <Animated.View
              key={index}
              style={[
                styles.lightBox,
                {
                  backgroundColor: lightAnimations[index].interpolate({
                    inputRange: [0, 1],
                    outputRange: ['rgba(255, 255, 255, 0.2)', '#FF4D4D'],
                  }),
                },
              ]}
            />
          ))}
        </View>
        {/* Bottom row - 5 lights */}
        <View style={styles.lightsRow}>
          {[5, 6, 7, 8, 9].map(index => (
            <Animated.View
              key={index}
              style={[
                styles.lightBox,
                {
                  backgroundColor: lightAnimations[index].interpolate({
                    inputRange: [0, 1],
                    outputRange: ['rgba(255, 255, 255, 0.2)', '#FF4D4D'],
                  }),
                },
              ]}
            />
          ))}
        </View>
      </View>
    );
  };

  const getDisplayText = () => {
    switch (gameState) {
      case 'idle':
        return t('games.f1StartGame.tapToStart');
      case 'countdown':
        return t('games.f1StartGame.waitForLightsOut');
      case 'go':
        return t('games.f1StartGame.go');
      case 'too_early':
        return t('games.f1StartGame.jumpStart');
      case 'result':
        return `${reactionTime}ms`;
      default:
        return '';
    }
  };

  const getSubText = () => {
    if (gameState === 'result') {
      if (!personalBest || (reactionTime && reactionTime < personalBest)) {
        return t('common.newPersonalBest');
      }
      if (!globalBest || (reactionTime && reactionTime < globalBest)) {
        return t('common.newGlobalRecord');
      }

      // Time-based feedback
      if (reactionTime && reactionTime < 300) {
        return 'Good reaction!';
      } else if (reactionTime && reactionTime <= 400) {
        return 'Medium reaction';
      } else {
        return 'Bad reaction';
      }
    }
    return '';
  };

  return (
    <TouchableOpacity
      onPress={handlePress}
      activeOpacity={0.9}
      style={styles.cardContainer}
    >
      <View style={styles.card}>
        {/* Lights */}
        {renderLights()}

        {/* Main Display */}
        <View style={styles.mainDisplay}>
          {gameState === 'idle' ? (
            <View style={styles.idleContainer}>
              <Text style={styles.idleTitle}>
                {t('gameScreen.startReaction')}
              </Text>
              <Text style={styles.idleDescription}>
                {t('games.f1StartGame.instructions')}
              </Text>
              <TouchableOpacity
                style={styles.idleStartButton}
                onPress={startCountdown}
              >
                <Text style={styles.idleStartButtonText}>
                  {t('games.f1StartGame.tapToStart')}
                </Text>
                <Text style={styles.idleStartButtonIcon}>▶</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <>
              <Text
                style={[
                  styles.displayText,
                  gameState === 'go' && styles.goText,
                  gameState === 'too_early' && styles.errorText,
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
                    onPress={startCountdown}
                  >
                    <Text style={styles.restartButtonText}>
                      {t('common.startAgain')}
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
                {personalBest ? `${personalBest}ms` : '---'}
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
                  return displayedBest ? `${displayedBest}ms` : '---';
                })()}
              </Text>
            )}
          </View>
        </View>
      </View>
    </TouchableOpacity>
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
    fontSize: 14,
    fontWeight: 'bold',
    letterSpacing: 1.5,
  },
  lightsContainer: {
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
    gap: 8,
  },
  lightsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  lightBox: {
    width: 50,
    height: 50,
    borderRadius: 25, // Make it perfectly round
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  mainDisplay: {
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 100,
    marginBottom: 20,
  },
  displayText: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    letterSpacing: 1.2,
  },
  goText: {
    color: '#00FF00',
    fontSize: 32,
  },
  errorText: {
    color: '#FF4D4D',
    fontSize: 28,
  },
  resultText: {
    color: '#FF4D4D',
    fontSize: 42,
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

export default F1StartGameCard;
