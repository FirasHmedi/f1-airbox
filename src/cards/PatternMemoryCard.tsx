import React, { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import {
  comparePatterns,
  countCorrectCells,
  generatePattern,
  savePatternMemoryAttempt,
} from '../services/patternMemoryService';

type GameState = 'ready' | 'memorize' | 'recall' | 'result' | 'gameover';

const PatternMemoryCard: React.FC = () => {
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
    const emptyPattern: boolean[][] = Array(4)
      .fill(null)
      .map(() => Array(4).fill(false));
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
          <Text style={styles.title}>🧩 PATTERN MEMORY</Text>
          <Text style={styles.subtitle}>
            Memorize and recreate the pattern!
          </Text>
        </View>

        {gameState === 'ready' && (
          <View style={styles.readyContainer}>
            <Text style={styles.readyTitle}>Pattern Memory Challenge</Text>
            <Text style={styles.readyText}>
              • 4×4 grid shown for 3 seconds{'\n'}• Recreate the pattern from
              memory{'\n'}• Starts with 3 cells, goes up to 16{'\n'}• One
              mistake = Game Over!
            </Text>
            <TouchableOpacity style={styles.startButton} onPress={startGame}>
              <Text style={styles.startButtonText}>START</Text>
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
                <Text style={styles.statLabel}>Round</Text>
                <Text style={styles.statValue}>{round}</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statLabel}>Cells</Text>
                <Text style={styles.statValue}>{numActive}</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statLabel}>Score</Text>
                <Text style={styles.statValue}>{score}</Text>
              </View>
            </View>

            {/* Instructions */}
            <View style={styles.instructionContainer}>
              <Text style={styles.instructionText}>
                {gameState === 'memorize' && '👀 Memorize this pattern...'}
                {gameState === 'recall' &&
                  '🧠 Tap cells to recreate the pattern'}
                {gameState === 'result' &&
                  (comparePatterns(userPattern, correctPattern)
                    ? '✅ Perfect! Next round...'
                    : `❌ Wrong! ${correctCount}/16 correct`)}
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
                <Text style={styles.submitButtonText}>SUBMIT</Text>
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
              <Text style={styles.playAgainButtonText}>PLAY AGAIN</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  cardContainer: {
    marginVertical: 8,
    shadowColor: '#00BCD4',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  card: {
    backgroundColor: '#1a1a1a',
    borderRadius: 16,
    padding: 20,
    minHeight: 550,
    borderWidth: 2,
    borderColor: '#00BCD4',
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
    width: 70,
    height: 70,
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
