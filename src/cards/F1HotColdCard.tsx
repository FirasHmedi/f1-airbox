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
import Sound from 'react-native-sound';
import { useAd } from '../contexts/AdContext';
import { useTranslation } from '../hooks/useTranslation';
import {
  getRandomQuestion,
  getTemperatureColor,
  getTemperatureEmoji,
  getTemperatureLevel,
  HotColdQuestion,
  saveHotColdAttempt,
  TemperatureLevel,
} from '../services/f1HotColdService';
import { getGameSoundsEnabled } from '../utils/storage';

// Same sound approach as PitStop: MAIN_BUNDLE + fallback without extension + respects setting.
const playBundledSound = async (filename: string) => {
  try {
    const soundsEnabled = await getGameSoundsEnabled();
    if (!soundsEnabled) return;

    setTimeout(() => {
      Sound.setCategory('Playback', true);
      const tryLoadSound = (name: string) => {
        const sound = new Sound(name, Sound.MAIN_BUNDLE, error => {
          if (error) {
            if (name.includes('.mp3')) {
              tryLoadSound(name.replace('.mp3', ''));
            }
            return;
          }
          sound.setVolume(1.0);
          sound.play(() => sound.release());
        });
      };
      tryLoadSound(filename);
    }, 0);
  } catch {
    // ignore
  }
};

interface GuessHistory {
  guess: number;
  temperature: TemperatureLevel;
  direction: 'higher' | 'lower' | 'perfect';
}

type GameState = 'idle' | 'playing' | 'won';

interface F1HotColdCardProps {
  onGameStateChange?: (isPlaying: boolean) => void;
  onStopGameRef?: (stopFn: (() => void) | null) => void;
  difficulty?: 'easy' | 'hard';
}

const F1HotColdCard: React.FC<F1HotColdCardProps> = ({
  onGameStateChange,
  onStopGameRef,
  difficulty = 'easy',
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

  const getUnitKey = (unit: string) => {
    switch (unit) {
      case 'km/h':
        return 'kmh';
      case 'years old':
        return 'yearsOld';
      default:
        return unit.toLowerCase().replace(/[^a-z0-9]+/g, '');
    }
  };

  const getUnitLabel = (unit: string) =>
    t(`games.f1HotCold.units.${getUnitKey(unit)}`, { defaultValue: unit });

  const getCategoryLabel = (category: HotColdQuestion['category']) =>
    t(`games.f1HotCold.categories.${category}`, {
      defaultValue: category.toUpperCase(),
    });

  const stopGame = useCallback(() => {
    setGameState('idle');
    setQuestion(null);
    setCurrentGuess('');
    setGuesses([]);
    setAttempts(0);
  }, []);

  const adjustQuestionForDifficulty = (q: HotColdQuestion): HotColdQuestion => {
    if (difficulty === 'hard') return q;

    // EASY: smaller range (still contains the answer).
    const baseMin = q.minRange;
    const baseMax = q.maxRange;
    const baseRange = baseMax - baseMin;
    const easyRange = Math.max(10, Math.floor(baseRange * 0.5));

    let min = Math.max(baseMin, q.answer - Math.floor(easyRange / 2));
    let max = min + easyRange;
    if (max > baseMax) {
      max = baseMax;
      min = Math.max(baseMin, max - easyRange);
    }
    // Ensure answer is inside
    if (q.answer < min) min = q.answer;
    if (q.answer > max) max = q.answer;

    return { ...q, minRange: min, maxRange: max };
  };

  const startNewGame = () => {
    const newQuestion = adjustQuestionForDifficulty(getRandomQuestion());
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
      const newQuestion = adjustQuestionForDifficulty(getRandomQuestion());
      setQuestion(newQuestion);
      setCurrentGuess('');
      setGuesses([]);
      setGameState('playing');
      setAttempts(0);
    }
  }, [gameState]);

  React.useEffect(() => {
    // If user changes difficulty, restart with new question/range.
    startNewGame();
  }, [difficulty]);

  const handleSubmitGuess = () => {
    if (!question) return;

    // Save attempt with started=true when user makes first guess
    if (!startEventSavedRef.current) {
      saveHotColdAttempt(0, false, true);
      startEventSavedRef.current = true;
    }

    const guess = parseInt(currentGuess, 10);

    if (isNaN(guess)) {
      Alert.alert(
        t('games.f1HotCold.alerts.invalidInput.title'),
        t('games.f1HotCold.alerts.invalidInput.message')
      );
      return;
    }

    if (guess < question.minRange || guess > question.maxRange) {
      Alert.alert(
        t('games.f1HotCold.alerts.outOfRange.title'),
        t('games.f1HotCold.alerts.outOfRange.message', {
          min: question.minRange,
          max: question.maxRange,
        })
      );
      return;
    }

    // Check if already won
    if (gameState === 'won') return;

    const range = question.maxRange - question.minRange;
    const temperature = getTemperatureLevel(guess, question.answer, range);
    const direction: GuessHistory['direction'] =
      guess === question.answer
        ? 'perfect'
        : guess < question.answer
        ? 'higher'
        : 'lower';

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
      playBundledSound('correct.mp3').catch(() => {});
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
        <Text style={styles.historyTitle}>{t('games.f1HotCold.history')}</Text>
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
                    {t(`games.f1HotCold.temperature.${guess.temperature}`)}
                  </Text>
                  <Text style={styles.historyDirection}>
                    {t(`games.f1HotCold.direction.${guess.direction}`)}
                  </Text>
                </View>
              </View>
            );
          })}
        </ScrollView>
      </View>
    );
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
        const newQuestion = adjustQuestionForDifficulty(getRandomQuestion());
        setQuestion(newQuestion);
        setCurrentGuess('');
        setGuesses([]);
        setGameState('playing');
        setAttempts(0);
      }, 0);
      return () => clearTimeout(timer);
    }
  }, [gameState, question]);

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
              {/* Question */}
              {question && (
                <View style={styles.questionContainer}>
                  <Text style={styles.categoryBadge}>
                    {getCategoryLabel(question.category)}
                  </Text>
                  <Text style={styles.questionText}>
                    {t(`games.f1HotCold.bank.${question.id}.question`, {
                      defaultValue: question.question,
                    })}
                  </Text>
                  <Text style={styles.rangeText}>
                    {t('games.f1HotCold.range')} {question.minRange} -{' '}
                    {question.maxRange} {getUnitLabel(question.unit)}
                  </Text>
                </View>
              )}

              {/* Game Status */}
              {gameState === 'won' && question && (
                <View style={styles.resultContainer}>
                  <Text style={styles.resultTitle}>
                    {t('games.f1HotCold.result.correctTitle')}
                  </Text>
                  <Text style={styles.resultText}>
                    {t('games.f1HotCold.result.answerIs', {
                      answer: question.answer,
                      unit: getUnitLabel(question.unit),
                    })}
                  </Text>
                  <Text style={styles.resultAttempts}>
                    {t('games.f1HotCold.result.attempts', { attempts })}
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
                    placeholder={t('games.f1HotCold.inputPlaceholder', {
                      unit: getUnitLabel(question.unit),
                    })}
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
                    <Text style={styles.submitButtonText}>
                      {t('common.guess')}
                    </Text>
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
    backgroundColor: '#050507',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  card: {
    paddingHorizontal: 18,
    paddingTop: 18,
    paddingBottom: 16,
  },
  header: {
    alignItems: 'center',
    marginBottom: 10,
  },
  title: {
    color: '#ecf0f1',
    fontSize: 18,
    fontWeight: 'bold',
    letterSpacing: 2,
  },
  subtitle: {
    color: 'rgba(244,245,247,0.65)',
    fontSize: 11,
    marginTop: 3,
  },
  attemptsText: {
    color: 'rgba(244,245,247,0.75)',
    fontSize: 14,
    fontWeight: 'bold',
    marginTop: 8,
  },
  legendContainer: {
    paddingVertical: 6,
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
    color: 'rgba(244,245,247,0.65)',
    fontSize: 11,
    fontWeight: '600',
  },
  questionContainer: {
    paddingVertical: 12,
    marginBottom: 10,
    alignItems: 'center',
  },
  categoryBadge: {
    color: 'rgba(244,245,247,0.55)',
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    marginBottom: 12,
  },
  questionText: {
    color: '#ecf0f1',
    fontSize: 16,
    fontWeight: '800',
    marginBottom: 10,
    lineHeight: 22,
    textAlign: 'center',
  },
  hintText: {
    color: 'rgba(244,245,247,0.75)',
    fontSize: 13,
    marginBottom: 8,
    textAlign: 'center',
  },
  rangeText: {
    color: 'rgba(244,245,247,0.45)',
    fontSize: 12,
    fontWeight: '600',
  },
  temperatureIndicator: {
    borderRadius: 999,
    paddingVertical: 8,
    paddingHorizontal: 14,
    marginBottom: 14,
    alignItems: 'center',
  },
  temperatureText: {
    color: '#0A0A0A',
    fontSize: 13,
    fontWeight: '900',
  },
  inputContainer: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 10,
  },
  input: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 14,
    color: '#ecf0f1',
    fontSize: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
  },
  submitButton: {
    backgroundColor: '#E10600',
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 18,
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#C10500',
  },
  submitButtonText: {
    color: '#ecf0f1',
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 1.0,
  },
  historyContainer: {
    marginBottom: 15,
  },
  historyTitle: {
    color: '#ecf0f1',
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
    backgroundColor: 'rgba(255,255,255,0.03)',
    borderRadius: 14,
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
    color: '#ecf0f1',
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
    color: '#ecf0f1',
    fontSize: 11,
    fontWeight: 'bold',
    marginBottom: 2,
  },
  historyDirection: {
    color: 'rgba(244,245,247,0.7)',
    fontSize: 11,
    fontWeight: '600',
  },
  resultContainer: {
    backgroundColor: 'rgba(255,255,255,0.03)',
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    marginBottom: 15,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
  },
  resultTitle: {
    color: '#ecf0f1',
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  resultText: {
    color: 'rgba(244,245,247,0.75)',
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 5,
  },
  resultAttempts: {
    color: 'rgba(244,245,247,0.55)',
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 15,
  },
  playAgainButton: {
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderRadius: 16,
    paddingVertical: 12,
    paddingHorizontal: 30,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.14)',
  },
  playAgainButtonText: {
    color: '#ecf0f1',
    fontSize: 14,
    fontWeight: 'bold',
    letterSpacing: 1.2,
  },
  skipButton: {
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderRadius: 16,
    paddingVertical: 12,
    paddingHorizontal: 20,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.10)',
  },
  skipButtonText: {
    color: '#ecf0f1',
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
