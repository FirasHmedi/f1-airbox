import React, { useEffect, useRef, useState } from 'react';
import {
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
  saveTapPrecisionAttempt,
  Target,
} from '../services/tapPrecisionService';

const TapPrecisionCard: React.FC = () => {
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

  const targetTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const countdownRef = useRef<NodeJS.Timeout | null>(null);
  const gestureRefs = useRef<Map<number, React.RefObject<any>>>(new Map());

  const screenWidth = Dimensions.get('window').width - 80;
  const screenHeight = 350;

  useEffect(() => {
    return () => {
      if (targetTimeoutRef.current) clearTimeout(targetTimeoutRef.current);
      if (countdownRef.current) clearTimeout(countdownRef.current);
    };
  }, []);

  const startGame = () => {
    setScore(0);
    setRound(1);
    setGameState('playing');
    spawnTargets(1);
  };

  const spawnTargets = (roundNum: number) => {
    const numTargets = roundNum; // Round 1 = 1 target, Round 2 = 2 targets, etc.
    const newTargets = generateTargets(numTargets, screenWidth, screenHeight);
    setTargets(newTargets);
    setTappedTargets(new Set());
    setRound(roundNum);
    setTimeLeft(3000);

    // Countdown
    let remaining = 3000;
    countdownRef.current = setInterval(() => {
      remaining -= 10;
      setTimeLeft(remaining);
    }, 10);

    // Targets disappear after 3 seconds
    targetTimeoutRef.current = setTimeout(() => {
      if (countdownRef.current) clearInterval(countdownRef.current);
      // Missed! Game over
      setGameState('gameover');
      // Save game attempt
      saveTapPrecisionAttempt(score, round).catch(error =>
        console.error('Failed to save Tap Precision attempt:', error)
      );
      // Show interstitial ad after game finishes
      showInterstitialAdGlobal().catch(() => {
        // Silently handle errors
      });
    }, 3000);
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
      setScore(score + points);

      // Next round
      const nextRound = round + 1;

      setTimeout(() => {
        spawnTargets(nextRound);
      }, 500);
    }
  };

  return (
    <GestureHandlerRootView style={styles.cardContainer}>
      <View style={styles.card}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>{t('games.tapPrecision.title')}</Text>
          <Text style={styles.subtitle}>
            {t('games.tapPrecision.subtitle')}
          </Text>
        </View>

        {gameState === 'ready' && (
          <View style={styles.readyContainer}>
            <Text style={styles.readyTitle}>
              {t('games.tapPrecision.test')}
            </Text>
            <Text style={styles.readyText}>
              {t('games.tapPrecision.instructions')}
            </Text>
            <TouchableOpacity style={styles.startButton} onPress={startGame}>
              <Text style={styles.startButtonText}>{t('common.start')}</Text>
            </TouchableOpacity>
          </View>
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
              {targets.map(target => {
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
                        tappedTargets.has(target.id) && styles.targetTapped,
                      ]}
                    >
                      <Text style={styles.targetEmoji}>
                        {tappedTargets.has(target.id) ? '✓' : '🎯'}
                      </Text>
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
                    backgroundColor: timeLeft < 1000 ? '#F44336' : '#4CAF50',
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
    </GestureHandlerRootView>
  );
};

const styles = StyleSheet.create({
  cardContainer: {
    flex: 1,
    backgroundColor: '#1a1a1a',
  },
  card: {
    flex: 1,
    backgroundColor: '#1a1a1a',
    padding: 20,
    justifyContent: 'center',
  },
  header: {
    alignItems: 'center',
    marginBottom: 20,
  },
  title: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: 'bold',
    letterSpacing: 2,
  },
  subtitle: {
    color: '#CCCCCC',
    fontSize: 13,
    marginTop: 5,
  },
  readyContainer: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  readyTitle: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 20,
  },
  readyText: {
    color: '#CCCCCC',
    fontSize: 14,
    lineHeight: 22,
    marginBottom: 30,
    textAlign: 'center',
  },
  startButton: {
    backgroundColor: '#FF5722',
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 50,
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
    color: '#999999',
    fontSize: 11,
    marginBottom: 5,
  },
  statValue: {
    color: '#FF5722',
    fontSize: 22,
    fontWeight: 'bold',
  },
  targetArea: {
    backgroundColor: '#2a2a2a',
    borderRadius: 12,
    height: 350,
    position: 'relative',
    marginBottom: 15,
    borderWidth: 2,
    borderColor: '#444444',
  },
  target: {
    position: 'absolute',
    backgroundColor: '#FF5722',
    borderRadius: 100,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#FFFFFF',
  },
  targetTapped: {
    backgroundColor: '#4CAF50',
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
    color: '#FF5722',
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
    backgroundColor: '#4CAF50',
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
});

export default TapPrecisionCard;
