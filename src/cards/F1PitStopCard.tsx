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
import { useAd } from '../contexts/AdContext';
import { useTranslation } from '../hooks/useTranslation';
import {
  getGlobalBestPitStopTime,
  savePitStopAttempt,
  updateGlobalBestPitStopTime,
} from '../services/f1PitStopService';

const STORAGE_KEY = 'f1_pitstop_best_time';

// Pit stop timing
// const TIRE_CHANGE_TIME = 2000; // 2 seconds per tire
// const MIN_PIT_TIME = 1500; // Minimum realistic pit time
// const MAX_PIT_TIME = 4000; // Maximum pit time

type GameState = 'idle' | 'ready' | 'changing' | 'result';

interface F1PitStopCardProps {
  onGameFinished?: () => void;
}

const F1PitStopCard: React.FC<F1PitStopCardProps> = ({ onGameFinished }) => {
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
  const timerIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const resetTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const hasLoadedRef = useRef<boolean>(false);
  const tireAnimations = useRef([
    new Animated.Value(0),
    new Animated.Value(0),
    new Animated.Value(0),
    new Animated.Value(0),
  ]).current;

  // Load personal best on mount (only once)
  useEffect(() => {
    if (hasLoadedRef.current) return;
    hasLoadedRef.current = true;
    loadPersonalBest();
    loadGlobalBest();
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (resetTimeoutRef.current) {
        clearTimeout(resetTimeoutRef.current);
        resetTimeoutRef.current = null;
      }
    };
  }, []);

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

    setGameState('changing');
    setCurrentTire(0);
    setCurrentTime(0);
    resetTires();
    startTimeRef.current = Date.now();

    // Start timer
    timerIntervalRef.current = setInterval(() => {
      setCurrentTime(Date.now() - startTimeRef.current);
    }, 10); // Update every 10ms for smooth timer
  }, []);

  const changeTire = useCallback(() => {
    if (gameState === 'changing' && currentTire < 4) {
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

        // Save attempt to Firebase
        savePitStopAttempt(totalTime);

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
        }

        // Reset after 5 seconds (only if not in marathon mode)
        if (!onGameFinished) {
          resetTimeoutRef.current = setTimeout(() => {
            setGameState('idle');
            setPitTime(null);
            setCurrentTime(0);
            resetTimeoutRef.current = null;
          }, 5000);
        }
      }
    }
  }, [gameState, currentTire, personalBest, globalBest, onGameFinished]);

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
    return (
      <View style={styles.tiresContainer}>
        {[0, 1, 2, 3].map(index => (
          <TouchableOpacity
            key={index}
            onPress={() => handleTirePress(index)}
            activeOpacity={0.8}
            disabled={gameState !== 'changing' || index !== currentTire}
          >
            <Animated.View
              style={[
                styles.tire,
                {
                  backgroundColor: tireAnimations[index].interpolate({
                    inputRange: [0, 1],
                    outputRange: ['#1a1a1a', '#000000'],
                  }),
                  borderColor: tireAnimations[index].interpolate({
                    inputRange: [0, 1],
                    outputRange: ['#FFD700', '#FFD700'],
                  }),
                  transform: [
                    {
                      scale: tireAnimations[index].interpolate({
                        inputRange: [0, 1],
                        outputRange: [1, 1.1],
                      }),
                    },
                  ],
                  opacity:
                    gameState === 'changing' && index === currentTire
                      ? 1
                      : gameState === 'changing' && index > currentTire
                      ? 0.5
                      : 1,
                },
              ]}
            >
              <Text style={styles.tireText}>
                {index < currentTire
                  ? '●'
                  : gameState === 'changing' && index === currentTire
                  ? '●'
                  : '○'}
              </Text>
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
    <TouchableOpacity
      onPress={handlePress}
      activeOpacity={0.9}
      style={styles.cardContainer}
    >
      <View style={styles.card}>
        {/* Title */}

        {/* Tires */}
        {renderTires()}

        {/* Main Display */}
        <View style={styles.mainDisplay}>
          {gameState === 'idle' ? (
            <View style={styles.idleContainer}>
              <Text style={styles.idleTitle}>{t('games.f1PitStop.title')}</Text>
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
                {globalBest ? `${formatTime(globalBest)}s` : '---'}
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
    marginBottom: 20,
  },
  title: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
    letterSpacing: 1.5,
  },
  tiresContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
    gap: 12,
  },
  tire: {
    width: 60,
    height: 60,
    borderRadius: 30,
    borderWidth: 4,
    justifyContent: 'center',
    alignItems: 'center',
  },
  tireText: {
    color: '#FFFFFF',
    fontSize: 20,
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
    color: '#FFD700',
    fontSize: 20,
  },
  resultText: {
    color: '#FFD700',
    fontSize: 36,
    fontWeight: '900',
  },
  subText: {
    color: '#FFD700',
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
    backgroundColor: '#FFD700',
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 25,
    width: '100%',
    gap: 8,
    shadowColor: '#FFD700',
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
    backgroundColor: '#FFD700',
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 30,
    width: '100%',
    gap: 10,
    shadowColor: '#FFD700',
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
