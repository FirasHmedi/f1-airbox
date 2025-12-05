import React, { useCallback, useEffect, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useAd } from '../contexts/AdContext';
import { useTranslation } from '../hooks/useTranslation';
import {
  compareStats,
  DriverStats,
  getRandomDriverPair,
  getRandomStatCategory,
  saveHigherLowerAttempt,
  STAT_LABELS,
  StatCategory,
} from '../services/f1HigherLowerService';

type GameState = 'idle' | 'playing' | 'gameover';

interface F1HigherLowerCardProps {
  onGameStateChange?: (isPlaying: boolean) => void;
  onStopGameRef?: (stopFn: (() => void) | null) => void;
}

const F1HigherLowerCard: React.FC<F1HigherLowerCardProps> = ({
  onGameStateChange,
  onStopGameRef,
}) => {
  const { t } = useTranslation();
  const { showInterstitialAdGlobal } = useAd();
  const [gameState, setGameState] = useState<GameState>('idle');
  const [driver1, setDriver1] = useState<DriverStats | null>(null);
  const [driver2, setDriver2] = useState<DriverStats | null>(null);
  const [statCategory, setStatCategory] = useState<StatCategory>('raceWins');
  const [showResult, setShowResult] = useState(false);
  const [score, setScore] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<
    'higher' | 'lower' | null
  >(null);

  const stopGame = useCallback(() => {
    setGameState('idle');
    setDriver1(null);
    setDriver2(null);
    setShowResult(false);
    setScore(0);
    setSelectedAnswer(null);
  }, []);

  const startGame = () => {
    setGameState('playing');
    setScore(0);
    loadNewQuestion();
  };

  // Initialize game immediately - start in playing state
  React.useEffect(() => {
    setGameState('playing');
    setScore(0);
    loadNewQuestion();
  }, []);

  const loadNewQuestion = () => {
    const [d1, d2] = getRandomDriverPair();
    const category = getRandomStatCategory();
    setDriver1(d1);
    setDriver2(d2);
    setStatCategory(category);
    setShowResult(false);
    setSelectedAnswer(null);
  };

  const startEventSavedRef = React.useRef(false);

  const handleGuess = (guess: 'higher' | 'lower') => {
    if (!driver1 || !driver2 || showResult) return;

    // Save attempt with started=true when user makes first guess
    if (!startEventSavedRef.current) {
      saveHigherLowerAttempt(0, true);
      startEventSavedRef.current = true;
    }

    setSelectedAnswer(guess);
    setShowResult(true);

    const isCorrect = compareStats(driver1, driver2, statCategory, guess);

    if (isCorrect) {
      setScore(score + 1);

      // Load next question after 2.5 seconds - driver2 becomes driver1
      setTimeout(() => {
        const [newDriver] = getRandomDriverPair();
        const category = getRandomStatCategory();
        setDriver1(driver2); // Winner stays!
        setDriver2(newDriver);
        setStatCategory(category);
        setShowResult(false);
        setSelectedAnswer(null);
      }, 2500);
    } else {
      // GAME OVER on first wrong answer!
      setGameState('gameover');
      // Save attempt to Firebase at end (without started flag)
      saveHigherLowerAttempt(score, false);
      startEventSavedRef.current = false;
      // Show interstitial ad after game finishes
      showInterstitialAdGlobal().catch(() => {
        // Silently handle errors
      });
    }
  };

  const handleReset = () => {
    startGame();
  };

  return (
    <View style={styles.cardContainer}>
      <View style={styles.card}>
        {/* Header */}
        {gameState !== 'idle' && (
          <View style={styles.header}>
            <Text style={styles.title}>
              {t('knowledgeGamesScreen.higherOrLower')}
            </Text>
            <Text style={styles.subtitle}>
              {t('games.f1HigherLower.subtitle')}
            </Text>
          </View>
        )}

        {/* Score Display */}
        {gameState !== 'idle' && gameState !== 'gameover' && (
          <View style={styles.scoreContainer}>
            <Text style={styles.scoreValue}>{score}</Text>
          </View>
        )}

        {/* Game Over Screen */}
        {gameState === 'idle' && null}
        {gameState === 'gameover' ? (
          <View style={styles.gameOverContainer}>
            <Text style={styles.gameOverTitle}>❌ {t('common.gameOver')}!</Text>
            <Text style={styles.finalScore}>{score}</Text>
            <Text style={styles.gameOverText}>
              {score === 0
                ? 'Better luck next time!'
                : score < 5
                ? 'Good start!'
                : score < 10
                ? 'Nice run!'
                : 'Amazing streak! 🔥'}
            </Text>
            <TouchableOpacity
              style={styles.playAgainButton}
              onPress={handleReset}
            >
              <Text style={styles.playAgainButtonText}>
                {t('common.playAgain')}
              </Text>
            </TouchableOpacity>
          </View>
        ) : (
          <>
            {/* Drivers Comparison */}
            <View style={styles.comparisonContainer}>
              {/* Driver 1 */}
              {driver1 && (
                <View style={styles.driverCard}>
                  <Text style={styles.driverName}>{driver1.name}</Text>
                  <View style={styles.statBox}>
                    <Text style={styles.statValueLarge}>
                      {driver1[statCategory]}
                    </Text>
                  </View>
                </View>
              )}

              {/* VS */}
              <Text style={styles.vsText}>VS</Text>

              {/* Driver 2 */}
              {driver2 && (
                <View style={styles.driverCard}>
                  <Text style={styles.driverName}>{driver2.name}</Text>
                  <View style={styles.questionBox}>
                    <Text style={styles.questionMark}>?</Text>
                  </View>
                </View>
              )}
            </View>

            {/* Category Label */}
            <View style={styles.categoryContainer}>
              <Text style={styles.categoryText}>
                {STAT_LABELS[statCategory]}
              </Text>
            </View>
          </>
        )}

        {/* Buttons */}
        {gameState !== 'idle' && gameState !== 'gameover' && !showResult && (
          <View style={styles.buttonsContainer}>
            <TouchableOpacity
              style={[styles.guessButton, styles.higherButton]}
              onPress={() => handleGuess('higher')}
            >
              <Text style={styles.buttonArrow}>⬆️</Text>
              <Text style={styles.buttonText}>HIGHER</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.guessButton, styles.lowerButton]}
              onPress={() => handleGuess('lower')}
            >
              <Text style={styles.buttonArrow}>⬇️</Text>
              <Text style={styles.buttonText}>LOWER</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Result Display */}
        {gameState !== 'idle' &&
          gameState !== 'gameover' &&
          showResult &&
          driver2 && (
            <View style={styles.resultContainer}>
              <View style={styles.revealBox}>
                <Text style={styles.revealValue}>{driver2[statCategory]}</Text>
              </View>
              <Text style={styles.resultText}>
                {selectedAnswer === 'higher' &&
                  driver2[statCategory] > driver1![statCategory] &&
                  '✅ Correct!'}
                {selectedAnswer === 'lower' &&
                  driver2[statCategory] < driver1![statCategory] &&
                  '✅ Correct!'}
                {selectedAnswer === 'higher' &&
                  driver2[statCategory] <= driver1![statCategory] &&
                  '❌ Wrong!'}
                {selectedAnswer === 'lower' &&
                  driver2[statCategory] >= driver1![statCategory] &&
                  '❌ Wrong!'}
              </Text>
            </View>
          )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  cardContainer: {
    flex: 1,
    backgroundColor: '#000',
  },
  card: {
    flex: 1,
    backgroundColor: '#000',
    padding: 20,
    justifyContent: 'center',
  },
  header: {
    alignItems: 'center',
    marginBottom: 10,
  },
  title: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
    letterSpacing: 1.5,
  },
  subtitle: {
    color: '#CCCCCC',
    fontSize: 10,
    marginTop: 3,
  },
  scoreContainer: {
    backgroundColor: '#3498DB',
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 20,
    marginBottom: 15,
    alignSelf: 'center',
  },
  scoreValue: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: 'bold',
  },
  comparisonContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    marginBottom: 12,
  },
  gameOverContainer: {
    backgroundColor: '#000',
    borderRadius: 12,
    padding: 30,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#F44336',
    marginVertical: 20,
  },
  gameOverTitle: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 15,
  },
  finalScore: {
    color: '#3498DB',
    fontSize: 52,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  gameOverText: {
    color: '#CCCCCC',
    fontSize: 15,
    marginBottom: 20,
    textAlign: 'center',
  },
  playAgainButton: {
    backgroundColor: '#3498DB',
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
  driverCard: {
    backgroundColor: '#000',
    borderRadius: 10,
    padding: 12,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#444444',
    flex: 1,
  },
  driverName: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 10,
  },
  statBox: {
    backgroundColor: '#3498DB',
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 20,
    alignItems: 'center',
  },
  statValueLarge: {
    color: '#FFFFFF',
    fontSize: 32,
    fontWeight: 'bold',
  },
  vsText: {
    color: '#3498DB',
    fontSize: 18,
    fontWeight: 'bold',
    marginHorizontal: 8,
  },
  questionBox: {
    backgroundColor: '#666666',
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 20,
    alignItems: 'center',
  },
  questionMark: {
    color: '#FFFFFF',
    fontSize: 32,
    fontWeight: 'bold',
  },
  categoryContainer: {
    backgroundColor: '#000',
    borderRadius: 8,
    padding: 10,
    marginBottom: 15,
  },
  categoryText: {
    color: '#3498DB',
    fontSize: 13,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  buttonsContainer: {
    flexDirection: 'row',
    gap: 10,
  },
  guessButton: {
    flex: 1,
    borderRadius: 10,
    paddingVertical: 16,
    alignItems: 'center',
    borderWidth: 2,
  },
  higherButton: {
    backgroundColor: '#27AE60',
    borderColor: '#2ECC71',
  },
  lowerButton: {
    backgroundColor: '#E74C3C',
    borderColor: '#F44336',
  },
  buttonArrow: {
    fontSize: 24,
    marginBottom: 4,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  resultContainer: {
    alignItems: 'center',
  },
  revealBox: {
    backgroundColor: '#3498DB',
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 20,
    alignItems: 'center',
    marginBottom: 12,
  },
  revealValue: {
    color: '#FFFFFF',
    fontSize: 28,
    fontWeight: 'bold',
  },
  resultText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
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
    backgroundColor: '#3498DB',
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 50,
    shadowColor: '#3498DB',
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

export default F1HigherLowerCard;
