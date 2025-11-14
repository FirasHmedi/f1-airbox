import React, { useState } from 'react';
import { Alert, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useAd } from '../contexts/AdContext';
import { useTranslation } from '../hooks/useTranslation';
import {
  checkGuess,
  getRandomWord,
  GuessResult,
  isValidWord,
  LetterState,
  saveWordleAttempt,
} from '../services/f1WordleService';

const KEYBOARD_ROWS = [
  ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
  ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
  ['ENTER', 'Z', 'X', 'C', 'V', 'B', 'N', 'M', '⌫'],
];

type GameState = 'idle' | 'playing' | 'won' | 'lost';

const F1WordleCard: React.FC = () => {
  const { t } = useTranslation();
  const { showInterstitialAdGlobal } = useAd();
  const [gameState, setGameState] = useState<GameState>('idle');
  const [targetWord, setTargetWord] = useState('');
  const [guesses, setGuesses] = useState<GuessResult[][]>([]);
  const [currentGuess, setCurrentGuess] = useState('');
  const [keyboardColors, setKeyboardColors] = useState<
    Map<string, LetterState>
  >(new Map());
  const maxGuesses = 6;

  const startNewGame = () => {
    const newWord = getRandomWord();
    setTargetWord(newWord);
    setGuesses([]);
    setCurrentGuess('');
    setGameState('playing');
    setKeyboardColors(new Map());
  };

  const handleKeyPress = (key: string) => {
    if (gameState !== 'playing') return;

    if (key === 'ENTER') {
      if (currentGuess.length !== 5) {
        Alert.alert('Not enough letters', 'Word must be 5 letters long');
        return;
      }

      if (!isValidWord(currentGuess)) {
        Alert.alert('Invalid word', 'Not in F1 word list');
        return;
      }

      submitGuess();
    } else if (key === '⌫') {
      setCurrentGuess(prev => prev.slice(0, -1));
    } else {
      if (currentGuess.length < 5) {
        setCurrentGuess(prev => prev + key);
      }
    }
  };

  const submitGuess = () => {
    const result = checkGuess(currentGuess, targetWord);
    const newGuesses = [...guesses, result];
    setGuesses(newGuesses);

    // Update keyboard colors
    const newKeyboardColors = new Map(keyboardColors);
    result.forEach(({ letter, state }) => {
      const currentState = newKeyboardColors.get(letter);
      // Only update if the new state is "better" (correct > present > absent)
      if (
        !currentState ||
        state === 'correct' ||
        (state === 'present' && currentState !== 'correct')
      ) {
        newKeyboardColors.set(letter, state);
      }
    });
    setKeyboardColors(newKeyboardColors);

    // Check win/lose conditions
    if (currentGuess === targetWord) {
      setGameState('won');
      // Save attempt to Firebase
      saveWordleAttempt(newGuesses.length, true);
      // Show interstitial ad after game finishes
      showInterstitialAdGlobal().catch(() => {
        // Silently handle errors
      });
    } else if (newGuesses.length >= maxGuesses) {
      setGameState('lost');
      // Save attempt to Firebase
      saveWordleAttempt(newGuesses.length, false);
      // Show interstitial ad after game finishes
      showInterstitialAdGlobal().catch(() => {
        // Silently handle errors
      });
    }

    setCurrentGuess('');
  };

  const getColorForState = (state: LetterState): string => {
    switch (state) {
      case 'correct':
        return '#6AAA64'; // Green
      case 'present':
        return '#C9B458'; // Yellow
      case 'absent':
        return '#787C7E'; // Grey
      default:
        return '#3A3A3C'; // Empty/Dark
    }
  };

  const renderGuessRow = (guess: GuessResult[] | null, index: number) => {
    const letters: (GuessResult | null)[] = guess || Array(5).fill(null);
    const isCurrentRow = !guess && index === guesses.length;

    return (
      <View key={index} style={styles.guessRow}>
        {Array(5)
          .fill(null)
          .map((_, letterIndex) => {
            const result = letters[letterIndex];
            const letter = result
              ? result.letter
              : isCurrentRow && currentGuess[letterIndex]
              ? currentGuess[letterIndex]
              : '';
            const state = result ? result.state : 'empty';

            return (
              <View
                key={letterIndex}
                style={[
                  styles.letterBox,
                  {
                    backgroundColor: getColorForState(state),
                    borderColor:
                      letter && state === 'empty'
                        ? '#565758'
                        : getColorForState(state),
                  },
                ]}
              >
                <Text style={styles.letterText}>{letter}</Text>
              </View>
            );
          })}
      </View>
    );
  };

  const renderKeyboard = () => {
    return (
      <View style={styles.keyboard}>
        {KEYBOARD_ROWS.map((row, rowIndex) => (
          <View key={rowIndex} style={styles.keyboardRow}>
            {row.map(key => {
              const keyState = keyboardColors.get(key) || 'empty';
              const isSpecial = key === 'ENTER' || key === '⌫';

              return (
                <TouchableOpacity
                  key={key}
                  style={[
                    styles.key,
                    isSpecial && styles.specialKey,
                    { backgroundColor: getColorForState(keyState) },
                  ]}
                  onPress={() => handleKeyPress(key)}
                >
                  <Text
                    style={[styles.keyText, isSpecial && styles.specialKeyText]}
                  >
                    {key}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        ))}
      </View>
    );
  };

  return (
    <View style={styles.cardContainer}>
      <View style={styles.card}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>{t('knowledgeGamesScreen.f1Wordle')}</Text>
          <Text style={styles.subtitle}>Guess the 5-letter F1 word!</Text>
        </View>

        {/* Idle Screen */}
        {gameState === 'idle' && (
          <View style={styles.idleContainer}>
            <Text style={styles.idleTitle}>{t('common.howToPlay')}</Text>
            <Text style={styles.idleText}>
              {t('games.f1Wordle.instructions', { maxGuesses })}
            </Text>
            <TouchableOpacity style={styles.startButton} onPress={startNewGame}>
              <Text style={styles.startButtonText}>{t('common.start')}</Text>
            </TouchableOpacity>
          </View>
        )}

        {gameState !== 'idle' && (
          <>
            {/* Legend */}
            <View style={styles.legendContainer}>
              <View style={styles.legendRow}>
                <View style={styles.legendItem}>
                  <View
                    style={[styles.legendBox, { backgroundColor: '#6AAA64' }]}
                  />
                  <Text style={styles.legendText}>Correct</Text>
                </View>
                <View style={styles.legendItem}>
                  <View
                    style={[styles.legendBox, { backgroundColor: '#C9B458' }]}
                  />
                  <Text style={styles.legendText}>Wrong Spot</Text>
                </View>
                <View style={styles.legendItem}>
                  <View
                    style={[styles.legendBox, { backgroundColor: '#787C7E' }]}
                  />
                  <Text style={styles.legendText}>Not in Word</Text>
                </View>
              </View>
            </View>

            {/* Guesses Grid */}
            <View style={styles.guessesContainer}>
              {Array(maxGuesses)
                .fill(null)
                .map((_, index) =>
                  renderGuessRow(guesses[index] || null, index)
                )}
            </View>

            {/* Game Status */}
            {gameState === 'won' && (
              <View style={styles.resultContainer}>
                <Text style={styles.resultTitle}>🎉 Excellent!</Text>
                <Text style={styles.resultText}>
                  You guessed "{targetWord}" in {guesses.length}/6 tries!
                </Text>
                <TouchableOpacity
                  style={styles.playAgainButton}
                  onPress={startNewGame}
                >
                  <Text style={styles.playAgainButtonText}>
                    {t('common.playAgain')}
                  </Text>
                </TouchableOpacity>
              </View>
            )}

            {gameState === 'lost' && (
              <View style={styles.resultContainer}>
                <Text style={styles.resultTitle}>
                  😔 {t('common.gameOver')}
                </Text>
                <Text style={styles.resultText}>
                  The word was: {targetWord}
                </Text>
                <TouchableOpacity
                  style={styles.playAgainButton}
                  onPress={startNewGame}
                >
                  <Text style={styles.playAgainButtonText}>TRY AGAIN</Text>
                </TouchableOpacity>
              </View>
            )}

            {/* Keyboard */}
            {gameState === 'playing' && renderKeyboard()}
          </>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  cardContainer: {
    flex: 1,
    backgroundColor: '#121213',
  },
  card: {
    flex: 1,
    backgroundColor: '#121213',
    padding: 20,
    justifyContent: 'center',
  },
  header: {
    alignItems: 'center',
    marginBottom: 15,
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
  legendContainer: {
    backgroundColor: '#0a0a0a',
    borderRadius: 8,
    padding: 10,
    marginBottom: 15,
  },
  legendRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    flexWrap: 'wrap',
    gap: 10,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  legendBox: {
    width: 18,
    height: 18,
    borderRadius: 3,
  },
  legendText: {
    color: '#CCCCCC',
    fontSize: 10,
    fontWeight: '600',
  },
  guessesContainer: {
    alignItems: 'center',
    marginBottom: 15,
    gap: 5,
  },
  guessRow: {
    flexDirection: 'row',
    gap: 5,
  },
  letterBox: {
    width: 56,
    height: 56,
    borderWidth: 2,
    borderRadius: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  letterText: {
    color: '#FFFFFF',
    fontSize: 28,
    fontWeight: 'bold',
  },
  keyboard: {
    gap: 6,
  },
  keyboardRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 4,
  },
  key: {
    paddingVertical: 12,
    paddingHorizontal: 10,
    borderRadius: 4,
    minWidth: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
  specialKey: {
    paddingHorizontal: 14,
    minWidth: 50,
  },
  keyText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: 'bold',
  },
  specialKeyText: {
    fontSize: 11,
  },
  resultContainer: {
    backgroundColor: '#0a0a0a',
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
    marginBottom: 15,
    borderWidth: 2,
    borderColor: '#6AAA64',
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
    marginBottom: 15,
  },
  playAgainButton: {
    backgroundColor: '#6AAA64',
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
  idleContainer: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  idleTitle: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 20,
  },
  idleText: {
    color: '#CCCCCC',
    fontSize: 14,
    lineHeight: 22,
    marginBottom: 30,
    textAlign: 'center',
  },
  startButton: {
    backgroundColor: '#6AAA64',
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 50,
    shadowColor: '#6AAA64',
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

export default F1WordleCard;
