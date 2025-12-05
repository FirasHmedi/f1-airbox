import React, { useCallback, useState } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useAd } from '../contexts/AdContext';
import { useTranslation } from '../hooks/useTranslation';
import {
  getDirectionHint,
  getRandomQuestion,
  getTemperatureColor,
  getTemperatureEmoji,
  getTemperatureLevel,
  getTemperatureText,
  HotColdQuestion,
  saveHotColdAttempt,
  TemperatureLevel,
} from '../services/f1HotColdService';

interface GuessHistory {
  guess: number;
  temperature: TemperatureLevel;
  direction: string;
}

type GameState = 'idle' | 'playing' | 'won';

interface F1HotColdCardProps {
  onGameStateChange?: (isPlaying: boolean) => void;
  onStopGameRef?: (stopFn: (() => void) | null) => void;
}

const F1HotColdCard: React.FC<F1HotColdCardProps> = ({
  onGameStateChange,
  onStopGameRef,
}) => {
  const { t } = useTranslation();
  const { showInterstitialAdGlobal } = useAd();
  const [gameState, setGameState] = useState<GameState>('idle');
  const [question, setQuestion] = useState<HotColdQuestion | null>(null);
  const [currentGuess, setCurrentGuess] = useState('');
  const [guesses, setGuesses] = useState<GuessHistory[]>([]);
  const [attempts, setAttempts] = useState(0);
  const maxAttempts = 10;
  const startEventSavedRef = React.useRef(false);

  const stopGame = useCallback(() => {
    setGameState('idle');
    setQuestion(null);
    setCurrentGuess('');
    setGuesses([]);
    setAttempts(0);
  }, []);

  const startNewGame = () => {
    const newQuestion = getRandomQuestion();
    setQuestion(newQuestion);
    setCurrentGuess('');
    setGuesses([]);
    setGameState('playing');
    setAttempts(0);
  };

  // Initialize game immediately - start in playing state
  React.useEffect(() => {
    // Always start a new game on mount or when game is idle
    if (gameState === 'idle') {
      const newQuestion = getRandomQuestion();
      setQuestion(newQuestion);
      setCurrentGuess('');
      setGuesses([]);
      setGameState('playing');
      setAttempts(0);
    }
  }, [gameState]);

  const handleSubmitGuess = () => {
    if (!question) return;

    // Save attempt with started=true when user makes first guess
    if (!startEventSavedRef.current) {
      saveHotColdAttempt(0, false, true);
      startEventSavedRef.current = true;
    }

    const guess = parseInt(currentGuess, 10);

    if (isNaN(guess)) {
      Alert.alert('Invalid Input', 'Please enter a valid number');
      return;
    }

    if (guess < question.minRange || guess > question.maxRange) {
      Alert.alert(
        'Out of Range',
        `Please guess between ${question.minRange} and ${question.maxRange}`
      );
      return;
    }

    // Check if already won
    if (gameState === 'won') return;

    const range = question.maxRange - question.minRange;
    const temperature = getTemperatureLevel(guess, question.answer, range);
    const direction = getDirectionHint(guess, question.answer);

    const newGuess: GuessHistory = {
      guess,
      temperature,
      direction,
    };

    const newGuesses = [...guesses, newGuess];
    setGuesses(newGuesses);
    setAttempts(attempts + 1);

    // Check if won
    if (guess === question.answer) {
      setGameState('won');
      // Save attempt to Firebase at end (without started flag)
      saveHotColdAttempt(newGuesses.length, true, false);
      startEventSavedRef.current = false;
      // Show interstitial ad after game finishes
      showInterstitialAdGlobal().catch(() => {
        // Silently handle errors
      });
    } else if (attempts + 1 >= maxAttempts) {
      // Game over - out of attempts
      // Save attempt to Firebase at end (without started flag)
      saveHotColdAttempt(newGuesses.length, false, false);
      startEventSavedRef.current = false;
      // Show interstitial ad after game finishes
      showInterstitialAdGlobal().catch(() => {
        // Silently handle errors
      });
    }

    setCurrentGuess('');
  };

  const renderGuessHistory = () => {
    if (guesses.length === 0) return null;

    // Reverse the guesses array to show latest first
    const reversedGuesses = [...guesses].reverse();

    return (
      <View style={styles.historyContainer}>
        <Text style={styles.historyTitle}>Your Guesses (Latest First):</Text>
        <ScrollView
          style={styles.historyScroll}
          showsVerticalScrollIndicator={true}
        >
          {reversedGuesses.map((guess, index) => {
            const actualIndex = guesses.length - index;
            return (
              <View
                key={index}
                style={[
                  styles.historyItem,
                  { borderLeftColor: getTemperatureColor(guess.temperature) },
                ]}
              >
                <View style={styles.historyLeft}>
                  <Text style={styles.historyGuessNumber}>#{actualIndex}</Text>
                  <Text style={styles.historyGuess}>{guess.guess}</Text>
                </View>
                <View style={styles.historyRight}>
                  <Text style={styles.historyTemp}>
                    {getTemperatureEmoji(guess.temperature)}
                  </Text>
                  <Text style={styles.historyTempText}>
                    {getTemperatureText(guess.temperature)}
                  </Text>
                  <Text style={styles.historyDirection}>{guess.direction}</Text>
                </View>
              </View>
            );
          })}
        </ScrollView>
      </View>
    );
  };

  const getLastTemperature = (): TemperatureLevel | null => {
    if (guesses.length === 0) return null;
    return guesses[guesses.length - 1].temperature;
  };

  // Notify parent of game state changes
  React.useEffect(() => {
    if (onGameStateChange) {
      onGameStateChange(gameState === 'playing');
    }
  }, [gameState, onGameStateChange]);

  // Provide stop function to parent
  React.useEffect(() => {
    if (onStopGameRef) {
      onStopGameRef(stopGame);
    }
    return () => {
      if (onStopGameRef) {
        onStopGameRef(null);
      }
    };
  }, [stopGame, onStopGameRef]);

  // Restart game when component becomes visible again (after being stopped)
  React.useEffect(() => {
    // If game was stopped (idle with no question), restart it
    if (gameState === 'idle' && question === null) {
      const timer = setTimeout(() => {
        const newQuestion = getRandomQuestion();
        setQuestion(newQuestion);
        setCurrentGuess('');
        setGuesses([]);
        setGameState('playing');
        setAttempts(0);
      }, 0);
      return () => clearTimeout(timer);
    }
  }, [gameState, question]);

  const lastTemp = getLastTemperature();

  return (
    <View style={styles.cardContainer}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={true}
      >
        <View style={styles.card}>
          {/* Header */}
          {(gameState !== 'idle' || question !== null) && (
            <View style={styles.header}>
              <Text style={styles.title}>
                {t('knowledgeGamesScreen.hotCold')}
              </Text>
              <Text style={styles.subtitle}>
                {t('games.f1HotCold.subtitle')}
              </Text>
              {question && (
                <Text style={styles.attemptsText}>
                  {t('games.f1HotCold.attempts', {
                    current: attempts,
                    max: maxAttempts,
                  })}
                </Text>
              )}
            </View>
          )}

          {(gameState !== 'idle' || question !== null) && (
            <>
              {/* Legend */}
              <View style={styles.legendContainer}>
                <View style={styles.legendRow}>
                  <View style={styles.legendItem}>
                    <Text style={styles.legendEmoji}>🔥</Text>
                    <Text style={styles.legendText}>
                      {t('games.f1HotCold.fire')}
                    </Text>
                  </View>
                  <View style={styles.legendItem}>
                    <Text style={styles.legendEmoji}>🌡️</Text>
                    <Text style={styles.legendText}>
                      {t('games.f1HotCold.warm')}
                    </Text>
                  </View>
                  <View style={styles.legendItem}>
                    <Text style={styles.legendEmoji}>🧊</Text>
                    <Text style={styles.legendText}>
                      {t('games.f1HotCold.cold')}
                    </Text>
                  </View>
                </View>
              </View>

              {/* Question */}
              {question && (
                <View style={styles.questionContainer}>
                  <Text style={styles.categoryBadge}>
                    {question.category.toUpperCase()}
                  </Text>
                  <Text style={styles.questionText}>{question.question}</Text>
                  {question.hint && (
                    <Text style={styles.hintText}>
                      {t('games.f1HotCold.hint')} {question.hint}
                    </Text>
                  )}
                  <Text style={styles.rangeText}>
                    {t('games.f1HotCold.range')} {question.minRange} -{' '}
                    {question.maxRange} {question.unit}
                  </Text>
                </View>
              )}

              {/* Temperature Indicator */}
              {lastTemp && gameState !== 'won' && (
                <View
                  style={[
                    styles.temperatureIndicator,
                    { backgroundColor: getTemperatureColor(lastTemp) },
                  ]}
                >
                  <Text style={styles.temperatureText}>
                    {getTemperatureEmoji(lastTemp)}{' '}
                    {getTemperatureText(lastTemp)}
                  </Text>
                </View>
              )}

              {/* Game Status */}
              {gameState === 'won' && question && (
                <View style={styles.resultContainer}>
                  <Text style={styles.resultTitle}>🎉 Correct!</Text>
                  <Text style={styles.resultText}>
                    The answer is {question.answer} {question.unit}
                  </Text>
                  <Text style={styles.resultAttempts}>
                    You guessed it in {attempts} attempts!
                  </Text>
                  <TouchableOpacity
                    style={styles.playAgainButton}
                    onPress={startNewGame}
                  >
                    <Text style={styles.playAgainButtonText}>
                      {t('common.next')}
                    </Text>
                  </TouchableOpacity>
                </View>
              )}

              {/* Guess History */}
              {renderGuessHistory()}

              {/* Input Section */}
              {gameState !== 'won' && question && (
                <View style={styles.inputContainer}>
                  <TextInput
                    style={styles.input}
                    placeholder={`Enter ${question.unit}...`}
                    placeholderTextColor="#999"
                    keyboardType="numeric"
                    value={currentGuess}
                    onChangeText={setCurrentGuess}
                    onSubmitEditing={handleSubmitGuess}
                  />
                  <TouchableOpacity
                    style={styles.submitButton}
                    onPress={handleSubmitGuess}
                  >
                    <Text style={styles.submitButtonText}>GUESS</Text>
                  </TouchableOpacity>
                </View>
              )}

              {/* New Game Button (if lost or want to skip) */}
              {gameState !== 'won' && attempts > 0 && (
                <TouchableOpacity
                  style={styles.skipButton}
                  onPress={startNewGame}
                >
                  <Text style={styles.skipButtonText}>{t('common.skip')}</Text>
                </TouchableOpacity>
              )}
            </>
          )}
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  cardContainer: {
    flex: 1,
    backgroundColor: '#000',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  card: {
    backgroundColor: '#000',
    padding: 20,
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
  attemptsText: {
    color: '#FF6B00',
    fontSize: 14,
    fontWeight: 'bold',
    marginTop: 8,
  },
  legendContainer: {
    backgroundColor: '#000',
    borderRadius: 8,
    padding: 10,
    marginBottom: 15,
  },
  legendRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    flexWrap: 'wrap',
    gap: 8,
  },
  legendItem: {
    alignItems: 'center',
    gap: 2,
  },
  legendEmoji: {
    fontSize: 18,
  },
  legendText: {
    color: '#CCCCCC',
    fontSize: 11,
    fontWeight: '600',
  },
  questionContainer: {
    backgroundColor: '#000',
    borderRadius: 12,
    padding: 15,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: '#333333',
  },
  categoryBadge: {
    backgroundColor: '#FF6B00',
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: 'bold',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    alignSelf: 'flex-start',
    marginBottom: 10,
  },
  questionText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 8,
    lineHeight: 22,
  },
  hintText: {
    color: '#FFA500',
    fontSize: 13,
    fontStyle: 'italic',
    marginBottom: 8,
  },
  rangeText: {
    color: '#999999',
    fontSize: 12,
    fontWeight: '600',
  },
  temperatureIndicator: {
    borderRadius: 12,
    padding: 15,
    marginBottom: 15,
    alignItems: 'center',
  },
  temperatureText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  inputContainer: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 10,
  },
  input: {
    flex: 1,
    backgroundColor: '#000',
    borderRadius: 12,
    padding: 15,
    color: '#FFFFFF',
    fontSize: 16,
    borderWidth: 2,
    borderColor: '#333333',
  },
  submitButton: {
    backgroundColor: '#FF6B00',
    borderRadius: 12,
    paddingVertical: 15,
    paddingHorizontal: 25,
    justifyContent: 'center',
  },
  submitButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  historyContainer: {
    marginBottom: 15,
  },
  historyTitle: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  historyScroll: {
    maxHeight: 150,
  },
  historyItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: '#000',
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
    borderLeftWidth: 4,
  },
  historyLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  historyGuessNumber: {
    color: '#999999',
    fontSize: 12,
    fontWeight: 'bold',
  },
  historyGuess: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  historyRight: {
    alignItems: 'flex-end',
  },
  historyTemp: {
    fontSize: 18,
    marginBottom: 2,
  },
  historyTempText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: 'bold',
    marginBottom: 2,
  },
  historyDirection: {
    color: '#FFA500',
    fontSize: 11,
    fontWeight: '600',
  },
  resultContainer: {
    backgroundColor: '#000',
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
    marginBottom: 15,
    borderWidth: 2,
    borderColor: '#FFD700',
  },
  resultTitle: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  resultText: {
    color: '#CCCCCC',
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 5,
  },
  resultAttempts: {
    color: '#FFD700',
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 15,
  },
  playAgainButton: {
    backgroundColor: '#FFD700',
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 30,
  },
  playAgainButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
    letterSpacing: 1.2,
  },
  skipButton: {
    backgroundColor: '#666666',
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 20,
    alignItems: 'center',
  },
  skipButtonText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  idleTopSection: {
    flex: 1,
  },
  idleInstructionsSection: {
    width: '100%',
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: '#333333',
  },
  instructionsTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
    textAlign: 'center',
  },
  instructionsText: {
    color: '#CCCCCC',
    fontSize: 14,
    lineHeight: 22,
    marginBottom: 20,
    textAlign: 'center',
    paddingHorizontal: 10,
  },
  startButton: {
    backgroundColor: '#FF6347',
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 50,
    shadowColor: '#FF6347',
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
    fontSize: 18,
    fontWeight: 'bold',
    letterSpacing: 2,
  },
});

export default F1HotColdCard;
