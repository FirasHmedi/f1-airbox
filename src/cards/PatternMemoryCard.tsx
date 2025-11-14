import React, { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useAd } from '../contexts/AdContext';
import { useTranslation } from '../hooks/useTranslation';
import {
  comparePatterns,
  countCorrectCells,
  generatePattern,
  savePatternMemoryAttempt,
} from '../services/patternMemoryService';

type GameState = 'ready' | 'memorize' | 'recall' | 'result' | 'gameover';

const PatternMemoryCard: React.FC = () => {
  const { t } = useTranslation();
  const { showInterstitialAdGlobal } = useAd();
  const [gameState, setGameState] = useState<GameState>('ready');
  const [correctPattern, setCorrectPattern] = useState<boolean[][]>([]);
  const [userPattern, setUserPattern] = useState<boolean[][]>([]);
  const [score, setScore] = useState(0);
  const [round, setRound] = useState(0);
  const [numActive, setNumActive] = useState(3); // Start with 3 cells
  const [memorizeTime, setMemorizeTime] = useState(3000); // 3 seconds

  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  const startGame = () => {
    setScore(0);
    setRound(1);
    setNumActive(3);
    playRound(1, 3);
  };

  const playRound = (roundNum: number, activeCells: number) => {
    setRound(roundNum);
    setGameState('memorize');

    const pattern = generatePattern(activeCells);
    setCorrectPattern(pattern);

    // Initialize empty user pattern
    const emptyPattern: boolean[][] = Array(6)
      .fill(null)
      .map(() => Array(6).fill(false));
    setUserPattern(emptyPattern);

    // After memorize time, let user recall
    timeoutRef.current = setTimeout(() => {
      setGameState('recall');
    }, memorizeTime);
  };

  const handleCellToggle = (row: number, col: number) => {
    if (gameState !== 'recall') return;

    const newPattern = userPattern.map((r, rIndex) =>
      r.map((cell, cIndex) => (rIndex === row && cIndex === col ? !cell : cell))
    );
    setUserPattern(newPattern);
  };

  const handleSubmit = () => {
    if (gameState !== 'recall') return;

    const isCorrect = comparePatterns(userPattern, correctPattern);

    setGameState('result');

    if (isCorrect) {
      const points = 100 * numActive;
      setScore(score + points);

      // Next round after 1.5s
      timeoutRef.current = setTimeout(() => {
        const nextRound = round + 1;
        const nextActive = numActive + 1;

        // Win condition: reached 16 active cells
        if (nextActive > 16) {
          setGameState('gameover');
          // Save game attempt (completed all 16 cells)
          savePatternMemoryAttempt(score + points, nextRound, 16, true).catch(
            error =>
              console.error('Failed to save Pattern Memory attempt:', error)
          );
          // Show interstitial ad after game finishes
          showInterstitialAdGlobal().catch(() => {
            // Silently handle errors
          });
        } else {
          setNumActive(nextActive);
          playRound(nextRound, nextActive);
        }
      }, 1500);
    } else {
      // Wrong! Game over
      timeoutRef.current = setTimeout(() => {
        setGameState('gameover');
        // Save game attempt
        savePatternMemoryAttempt(score, round, numActive, false).catch(error =>
          console.error('Failed to save Pattern Memory attempt:', error)
        );
        // Show interstitial ad after game finishes
        showInterstitialAdGlobal().catch(() => {
          // Silently handle errors
        });
      }, 1500);
    }
  };

  const renderGrid = (pattern: boolean[][], isMemorize: boolean) => {
    return (
      <View style={styles.gridContainer}>
        {pattern.map((row, rowIndex) => (
          <View key={rowIndex} style={styles.gridRow}>
            {row.map((cell, colIndex) => (
              <TouchableOpacity
                key={`${rowIndex}-${colIndex}`}
                style={[styles.gridCell, cell && styles.gridCellActive]}
                onPress={() => handleCellToggle(rowIndex, colIndex)}
                disabled={isMemorize || gameState === 'result'}
              />
            ))}
          </View>
        ))}
      </View>
    );
  };

  const correctCount =
    gameState === 'result' ? countCorrectCells(userPattern, correctPattern) : 0;

  return (
    <View style={styles.cardContainer}>
      <View style={styles.card}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>{t('games.patternMemory.title')}</Text>
          <Text style={styles.subtitle}>
            {t('games.patternMemory.subtitle')}
          </Text>
        </View>

        {gameState === 'ready' && (
          <View style={styles.readyContainer}>
            <Text style={styles.readyTitle}>
              {t('games.patternMemory.challenge')}
            </Text>
            <Text style={styles.readyText}>
              {t('games.patternMemory.instructions')}
            </Text>
            <TouchableOpacity style={styles.startButton} onPress={startGame}>
              <Text style={styles.startButtonText}>{t('common.start')}</Text>
            </TouchableOpacity>
          </View>
        )}

        {(gameState === 'memorize' ||
          gameState === 'recall' ||
          gameState === 'result') && (
          <>
            {/* Stats */}
            <View style={styles.statsContainer}>
              <View style={styles.statItem}>
                <Text style={styles.statLabel}>
                  {t('games.patternMemory.round')}
                </Text>
                <Text style={styles.statValue}>{round}</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statLabel}>
                  {t('games.patternMemory.cells')}
                </Text>
                <Text style={styles.statValue}>{numActive}</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statLabel}>
                  {t('games.patternMemory.score')}
                </Text>
                <Text style={styles.statValue}>{score}</Text>
              </View>
            </View>

            {/* Instructions */}
            <View style={styles.instructionContainer}>
              <Text style={styles.instructionText}>
                {gameState === 'memorize' && t('games.patternMemory.memorize')}
                {gameState === 'recall' && t('games.patternMemory.recreate')}
                {gameState === 'result' &&
                  (comparePatterns(userPattern, correctPattern)
                    ? t('games.patternMemory.perfectNextRound')
                    : t('games.patternMemory.wrongPattern', {
                        correct: correctCount,
                      }))}
              </Text>
            </View>

            {/* Grid */}
            {gameState === 'memorize' && renderGrid(correctPattern, true)}
            {(gameState === 'recall' || gameState === 'result') &&
              renderGrid(userPattern, false)}

            {/* Submit Button */}
            {gameState === 'recall' && (
              <TouchableOpacity
                style={styles.submitButton}
                onPress={handleSubmit}
              >
                <Text style={styles.submitButtonText}>
                  {t('common.submit')}
                </Text>
              </TouchableOpacity>
            )}
          </>
        )}

        {gameState === 'gameover' && (
          <View style={styles.gameOverContainer}>
            <Text style={styles.gameOverTitle}>
              {numActive >= 16 ? '🎉 PERFECT!' : '🏁 Game Over!'}
            </Text>
            <Text style={styles.finalScore}>{score}</Text>
            <Text style={styles.statsText}>
              {numActive >= 16
                ? 'You completed all 16 cells!'
                : `Reached ${numActive - 1} cells (Round ${round})`}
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
    </View>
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
    backgroundColor: '#00BCD4',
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
    color: '#00BCD4',
    fontSize: 20,
    fontWeight: 'bold',
  },
  instructionContainer: {
    backgroundColor: '#0a0a0a',
    borderRadius: 8,
    padding: 12,
    marginBottom: 15,
  },
  instructionText: {
    color: '#FFFFFF',
    fontSize: 13,
    textAlign: 'center',
  },
  gridContainer: {
    alignSelf: 'center',
    gap: 8,
    marginBottom: 20,
  },
  gridRow: {
    flexDirection: 'row',
    gap: 8,
  },
  gridCell: {
    width: 48,
    height: 48,
    backgroundColor: '#2a2a2a',
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#444444',
  },
  gridCellActive: {
    backgroundColor: '#00BCD4',
    borderColor: '#00E5FF',
  },
  submitButton: {
    backgroundColor: '#00BCD4',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
  },
  submitButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
    letterSpacing: 1.5,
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
    color: '#00BCD4',
    fontSize: 56,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  statsText: {
    color: '#CCCCCC',
    fontSize: 16,
    marginBottom: 30,
    textAlign: 'center',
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

export default PatternMemoryCard;
