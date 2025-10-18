import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Animated,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  getGlobalBestPitStopTime,
  savePitStopAttempt,
  updateGlobalBestPitStopTime,
} from '../services/f1PitStopService';

const STORAGE_KEY = 'f1_pitstop_best_time';

// Pit stop timing
const TIRE_CHANGE_TIME = 2000; // 2 seconds per tire
const MIN_PIT_TIME = 1500; // Minimum realistic pit time
const MAX_PIT_TIME = 4000; // Maximum pit time

type GameState = 'idle' | 'ready' | 'changing' | 'result';

const F1PitStopCard: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>('idle');
  const [currentTire, setCurrentTire] = useState(0);
  const [pitTime, setPitTime] = useState<number | null>(null);
  const [personalBest, setPersonalBest] = useState<number | null>(null);
  const [globalBest, setGlobalBest] = useState<number | null>(null);
  const [isLoadingGlobal, setIsLoadingGlobal] = useState(false);
  const [currentTime, setCurrentTime] = useState<number>(0);

  const startTimeRef = useRef<number>(0);
  const timerIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const tireAnimations = useRef([
    new Animated.Value(0),
    new Animated.Value(0),
    new Animated.Value(0),
    new Animated.Value(0),
  ]).current;

  // Load personal best on mount
  useEffect(() => {
    loadPersonalBest();
    loadGlobalBest();
  }, []);

  const loadPersonalBest = async () => {
    try {
      const storedBest = await AsyncStorage.getItem(STORAGE_KEY);
      if (storedBest) {
        setPersonalBest(parseFloat(storedBest));
      }
    } catch (error) {
      console.error('Failed to load personal best:', error);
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
          updateGlobalBest(totalTime);
        }

        // Save attempt to Firebase
        savePitStopAttempt(totalTime);

        // Reset after 3 seconds
        setTimeout(() => {
          setGameState('idle');
          setPitTime(null);
          setCurrentTime(0);
        }, 3000);
      }
    }
  }, [gameState, currentTire, personalBest, globalBest]);

  const handlePress = useCallback(() => {
    switch (gameState) {
      case 'idle':
        setGameState('ready');
        break;

      case 'ready':
        startPitStop();
        break;

      case 'changing':
        // Do nothing - tires are clicked individually
        break;

      case 'result':
        // Do nothing, wait for auto-reset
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
        return 'TAP TO START PIT STOP';
      case 'ready':
        return 'TAP WHEN READY';
      case 'changing':
        return `${formatTime(currentTime)} seconds`;
      case 'result':
        return `${formatTime(pitTime || 0)} seconds`;
      default:
        return '';
    }
  };

  const getSubText = () => {
    if (gameState === 'result') {
      if (!personalBest || (pitTime && pitTime < personalBest)) {
        return '🏆 NEW PERSONAL BEST!';
      }
      if (!globalBest || (pitTime && pitTime < globalBest)) {
        return '🌍 NEW GLOBAL RECORD!';
      }

      // Time-based feedback
      const timeInSeconds = (pitTime || 0) / 1000;
      if (timeInSeconds < 2.5) {
        return 'Good pit stop!';
      } else if (timeInSeconds <= 3.5) {
        return 'Medium pit stop';
      } else {
        return 'Bad pit stop';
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
        <View style={styles.header}>
          <Text style={styles.title}>🔧 F1 PIT STOP CHALLENGE</Text>
        </View>

        {/* Tires */}
        {renderTires()}

        {/* Main Display */}
        <View style={styles.mainDisplay}>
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
            <Text style={styles.subText}>{getSubText()}</Text>
          )}
        </View>

        {/* Stats */}
        <View style={styles.statsContainer}>
          <View style={styles.stat}>
            <Text style={styles.statLabel}>Your Best</Text>
            <Text style={styles.statValue}>
              {personalBest ? `${formatTime(personalBest)}s` : '---'}
            </Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.stat}>
            <Text style={styles.statLabel}>Global Best</Text>
            <Text style={styles.statValue}>
              {isLoadingGlobal
                ? '...'
                : globalBest
                ? `${formatTime(globalBest)}s`
                : '---'}
            </Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  cardContainer: {
    marginVertical: 8,
    shadowColor: '#FFD700',
    shadowOffset: {
      width: 0,
      height: 0,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  card: {
    backgroundColor: '#000000',
    borderRadius: 16,
    padding: 20,
    minHeight: 240,
    borderWidth: 2,
    borderColor: '#FFD700',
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
    minHeight: 80,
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
    textAlign: 'center',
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
