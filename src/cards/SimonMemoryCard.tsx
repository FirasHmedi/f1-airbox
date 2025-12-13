import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useAd } from '../contexts/AdContext';
import { useTranslation } from '../hooks/useTranslation';
import {
  checkSequence,
  generateSequence,
  getGlobalBestScore,
  saveSimonMemoryAttempt,
  SIMON_BUTTONS,
  SimonColor,
  updateGlobalBestScore,
} from '../services/simonMemoryService';

const STORAGE_KEY = 'simon_memory_best_score';

type GameState = 'ready' | 'showing' | 'playing' | 'result' | 'gameover';

interface SimonMemoryCardProps {
  onGameStateChange?: (isPlaying: boolean) => void;
  onStopGameRef?: (stopFn: (() => void) | null) => void;
}

const SimonMemoryCard: React.FC<SimonMemoryCardProps> = ({
  onGameStateChange,
  onStopGameRef,
}) => {
  const { t } = useTranslation();
  const { showInterstitialAdGlobal } = useAd();
  const [gameState, setGameState] = useState<GameState>('ready');
  const [sequence, setSequence] = useState<SimonColor[]>([]);
  const [userSequence, setUserSequence] = useState<SimonColor[]>([]);
  const [currentShowingIndex, setCurrentShowingIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [round, setRound] = useState(0);
  const [flashingColor, setFlashingColor] = useState<SimonColor | null>(null);
  const [personalBest, setPersonalBest] = useState<number | null>(null);
  const [globalBest, setGlobalBest] = useState<number | null>(null);
  const [isLoadingGlobal, setIsLoadingGlobal] = useState(false);
  const [isLoadingPersonal, setIsLoadingPersonal] = useState(true);

  const showTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hasLoadedRef = useRef<boolean>(false);

  const stopGame = useCallback(() => {
    if (showTimeoutRef.current) {
      clearTimeout(showTimeoutRef.current);
      showTimeoutRef.current = null;
    }
    setGameState('ready');
    setSequence([]);
    setUserSequence([]);
    setScore(0);
    setRound(0);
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
      const isPlaying = gameState === 'playing' || gameState === 'showing';
      onGameStateChange(isPlaying);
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
      if (showTimeoutRef.current) {
        clearTimeout(showTimeoutRef.current);
      }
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
      saveSimonMemoryAttempt(0, 0, 0, true);
      startEventSavedRef.current = true;
    }

    setScore(0);
    setRound(1);
    setGameState('showing');
    playRound(1);
  };

  const playRound = (roundNum: number) => {
    const newSequence = generateSequence(roundNum + 2); // Start with 3, then 4, 5...
    setSequence(newSequence);
    setUserSequence([]);
    setCurrentShowingIndex(0);
    showSequence(newSequence, 0);
  };

  const showSequence = (seq: SimonColor[], index: number) => {
    if (index >= seq.length) {
      // Done showing, let user play
      setGameState('playing');
      return;
    }

    setFlashingColor(seq[index]);

    showTimeoutRef.current = setTimeout(() => {
      setFlashingColor(null);

      showTimeoutRef.current = setTimeout(() => {
        showSequence(seq, index + 1);
      }, 200); // Gap between flashes
    }, 500); // Flash duration
  };

  const handleColorPress = (color: SimonColor) => {
    if (gameState !== 'playing') return;

    const newUserSequence = [...userSequence, color];
    setUserSequence(newUserSequence);

    // Flash the button
    setFlashingColor(color);
    setTimeout(() => setFlashingColor(null), 200);

    // Check if sequence is complete
    if (newUserSequence.length === sequence.length) {
      // Check if correct
      const correct = checkSequence(newUserSequence, sequence);

      if (correct) {
        setScore(score + 100 * round);
        setGameState('result');

        setTimeout(() => {
          const nextRound = round + 1;
          setRound(nextRound);
          setGameState('showing');
          playRound(nextRound);
        }, 1500);
      } else {
        // Wrong! Game over
        setGameState('gameover');
        // Save game attempt at end (without started flag)
        saveSimonMemoryAttempt(score, round, sequence.length, false).catch(
          error => console.error('Failed to save Simon Memory attempt:', error)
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
      }
    }
  };

  return (
    <View style={styles.cardContainer}>
      <View style={styles.card}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>{t('gameScreen.simonMemory')}</Text>
          <Text style={styles.subtitle}>{t('games.simonMemory.subtitle')}</Text>
        </View>

        {gameState === 'ready' && (
          <>
            {/* Simon Buttons - Show but disabled */}
            <View style={styles.simonContainer}>
              <View style={styles.simonRow}>
                {(['red', 'blue'] as SimonColor[]).map(color => (
                  <TouchableOpacity
                    key={color}
                    style={[
                      styles.simonButton,
                      {
                        backgroundColor: SIMON_BUTTONS[color].normalColor,
                        opacity: 0.6,
                      },
                    ]}
                    disabled={true}
                  />
                ))}
              </View>
              <View style={styles.simonRow}>
                {(['green', 'yellow'] as SimonColor[]).map(color => (
                  <TouchableOpacity
                    key={color}
                    style={[
                      styles.simonButton,
                      {
                        backgroundColor: SIMON_BUTTONS[color].normalColor,
                        opacity: 0.6,
                      },
                    ]}
                    disabled={true}
                  />
                ))}
              </View>
            </View>
            {/* Start Button */}
            <TouchableOpacity style={styles.startButton} onPress={startGame}>
              <Text style={styles.startButtonText}>{t('common.start')}</Text>
              <Text style={styles.startButtonIcon}>▶</Text>
            </TouchableOpacity>
          </>
        )}

        {gameState !== 'ready' && gameState !== 'gameover' && (
          <>
            {/* Score */}
            <View style={styles.scoreContainer}>
              <View style={styles.scoreItem}>
                <Text style={styles.scoreLabel}>
                  {t('games.simonMemory.round')}
                </Text>
                <Text style={styles.scoreValue}>{round}</Text>
              </View>
              <View style={styles.scoreItem}>
                <Text style={styles.scoreLabel}>
                  {t('games.simonMemory.score')}
                </Text>
                <Text style={styles.scoreValue}>{score}</Text>
              </View>
              <View style={styles.scoreItem}>
                <Text style={styles.scoreLabel}>
                  {t('games.simonMemory.length')}
                </Text>
                <Text style={styles.scoreValue}>{sequence.length}</Text>
              </View>
            </View>

            {/* Status */}
            <View style={styles.statusContainer}>
              <Text style={styles.statusText}>
                {gameState === 'showing' &&
                  t('games.simonMemory.watchingSequence')}
                {gameState === 'playing' &&
                  t('games.simonMemory.yourTurn', {
                    current: userSequence.length,
                    total: sequence.length,
                  })}
                {gameState === 'result' &&
                  t('games.simonMemory.correctNextRound')}
              </Text>
            </View>

            {/* Simon Buttons */}
            <View style={styles.simonContainer}>
              <View style={styles.simonRow}>
                {(['red', 'blue'] as SimonColor[]).map(color => (
                  <TouchableOpacity
                    key={color}
                    style={[
                      styles.simonButton,
                      {
                        backgroundColor:
                          flashingColor === color
                            ? SIMON_BUTTONS[color].activeColor
                            : SIMON_BUTTONS[color].normalColor,
                      },
                    ]}
                    onPress={() => handleColorPress(color)}
                    disabled={gameState !== 'playing'}
                  />
                ))}
              </View>
              <View style={styles.simonRow}>
                {(['green', 'yellow'] as SimonColor[]).map(color => (
                  <TouchableOpacity
                    key={color}
                    style={[
                      styles.simonButton,
                      {
                        backgroundColor:
                          flashingColor === color
                            ? SIMON_BUTTONS[color].activeColor
                            : SIMON_BUTTONS[color].normalColor,
                      },
                    ]}
                    onPress={() => handleColorPress(color)}
                    disabled={gameState !== 'playing'}
                  />
                ))}
              </View>
            </View>
          </>
        )}

        {gameState === 'gameover' && (
          <View style={styles.gameOverContainer}>
            <Text style={styles.gameOverTitle}>
              {t('games.simonMemory.gameOver')}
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
            <Text style={styles.roundText}>
              {t('games.simonMemory.reachedRound', { round })}
            </Text>
            <Text style={styles.sequenceText}>
              Sequence length: {sequence.length}
            </Text>
            <TouchableOpacity
              style={styles.playAgainButton}
              onPress={startGame}
            >
              <Text style={styles.playAgainButtonText}>
                {t('common.playAgain')}
              </Text>
            </TouchableOpacity>
          </View>
        )}
      </View>

      {/* Stats */}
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
    </View>
  );
};

const styles = StyleSheet.create({
  cardContainer: {
    flex: 1,
  },
  card: {
    flex: 1,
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
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#E10600',
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 30,
    width: '100%',
    gap: 10,
    shadowColor: '#E10600',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 8,
  },
  startButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
    letterSpacing: 1.5,
  },
  startButtonIcon: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  scoreContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    backgroundColor: '#0a0a0a',
    borderRadius: 12,
    padding: 15,
    marginBottom: 15,
  },
  scoreItem: {
    alignItems: 'center',
  },
  scoreLabel: {
    color: '#999999',
    fontSize: 11,
    marginBottom: 5,
  },
  scoreValue: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: 'bold',
  },
  statusContainer: {
    backgroundColor: '#0a0a0a',
    borderRadius: 8,
    padding: 12,
    marginBottom: 20,
  },
  statusText: {
    color: '#FFFFFF',
    fontSize: 14,
    textAlign: 'center',
    fontWeight: '600',
  },
  simonContainer: {
    gap: 15,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  simonRow: {
    flexDirection: 'row',
    gap: 15,
  },
  simonButton: {
    width: '28.75%',
    aspectRatio: 1,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#333333',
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
  roundText: {
    color: '#CCCCCC',
    fontSize: 16,
    marginBottom: 5,
  },
  sequenceText: {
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
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    backgroundColor: '#0a0a0a',
    borderRadius: 12,
    padding: 15,
    marginTop: 20,
    marginHorizontal: 20,
    marginBottom: 20,
  },
  stat: {
    alignItems: 'center',
    flex: 1,
  },
  statLabel: {
    color: '#FFFFFF',
    fontSize: 12,
    marginBottom: 5,
  },
  statValue: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: 'bold',
  },
  divider: {
    width: 1,
    backgroundColor: '#333',
    marginHorizontal: 10,
  },
});

export default SimonMemoryCard;
