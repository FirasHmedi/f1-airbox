import React, { useEffect, useState } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useTranslation } from '../hooks/useTranslation';
import {
  BingoCriterion,
  checkForBingo,
  generateBingoGrid,
  saveBingoAttempt,
} from '../services/f1BingoService';
import { F1Driver, F1_DRIVERS } from '../services/f1DriverleService';

type GameState = 'idle' | 'playing' | 'result';

const F1BingoCard: React.FC = () => {
  const { t } = useTranslation();
  const [gameState, setGameState] = useState<GameState>('idle');
  const [bingoGrid, setBingoGrid] = useState<BingoCriterion[]>([]);
  const [driverPool, setDriverPool] = useState<F1Driver[]>([]);
  const [currentDriverIndex, setCurrentDriverIndex] = useState(0);
  const [filledCells, setFilledCells] = useState<{ [key: string]: F1Driver }>(
    {}
  );
  const maxDrivers = 30;
  const hasSavedRef = React.useRef(false);

  // Save attempt when game completes
  useEffect(() => {
    if (
      gameState === 'result' &&
      !hasSavedRef.current &&
      bingoGrid.length > 0
    ) {
      hasSavedRef.current = true;
      // Calculate correct matches
      let correctCount = 0;
      bingoGrid.forEach(criterion => {
        const assignedDriver = filledCells[criterion.id];
        if (assignedDriver && criterion.checkMatch(assignedDriver)) {
          correctCount++;
        }
      });
      const isWin = checkForBingo(
        bingoGrid
          .filter(c => {
            const assignedDriver = filledCells[c.id];
            return assignedDriver && c.checkMatch(assignedDriver);
          })
          .map(c => c.id),
        bingoGrid
      );
      saveBingoAttempt(correctCount, isWin);
    } else if (gameState === 'idle') {
      hasSavedRef.current = false;
    }
  }, [gameState, bingoGrid, filledCells]);

  const startNewGame = () => {
    const grid = generateBingoGrid();
    setBingoGrid(grid);

    // Generate 30 UNIQUE drivers that can match the grid criteria
    // At least 20 must match at least one criterion
    const allDrivers = [...F1_DRIVERS];

    // Shuffle all drivers
    const shuffled = allDrivers.sort(() => 0.5 - Math.random());

    // First, find drivers that match at least one criterion
    const matchingDrivers: F1Driver[] = [];
    const nonMatchingDrivers: F1Driver[] = [];

    shuffled.forEach(driver => {
      const hasMatch = grid.some(criterion => criterion.checkMatch(driver));
      if (hasMatch) {
        matchingDrivers.push(driver);
      } else {
        nonMatchingDrivers.push(driver);
      }
    });

    // Take at least 20 matching drivers + up to 10 non-matching
    const selectedDrivers: F1Driver[] = [];

    // Add 20-30 matching drivers
    const numMatching = Math.min(30, Math.max(20, matchingDrivers.length));
    selectedDrivers.push(...matchingDrivers.slice(0, numMatching));

    // Fill remaining slots with non-matching drivers if needed
    const remaining = maxDrivers - selectedDrivers.length;
    if (remaining > 0 && nonMatchingDrivers.length > 0) {
      selectedDrivers.push(...nonMatchingDrivers.slice(0, remaining));
    }

    // Shuffle the final pool
    const finalPool = selectedDrivers.sort(() => 0.5 - Math.random());

    setDriverPool(finalPool.slice(0, maxDrivers));
    setCurrentDriverIndex(0);
    setFilledCells({});
    setGameState('playing');
  };

  const handleCellPress = (criterionId: string) => {
    const currentDriver = driverPool[currentDriverIndex];
    if (gameState !== 'playing' || !currentDriver) return;

    // Check if cell already filled
    if (filledCells[criterionId]) {
      Alert.alert(
        'Already Filled',
        'This square is already assigned to a driver!'
      );
      return;
    }

    // Fill the cell with current driver - NO VALIDATION YET!
    const newFilledCells = {
      ...filledCells,
      [criterionId]: currentDriver,
    };
    setFilledCells(newFilledCells);

    // Check if all cells are filled
    if (Object.keys(newFilledCells).length === 16) {
      // Game complete! Show results
      setGameState('result');
      return;
    }

    // Move to next driver
    const nextIndex = currentDriverIndex + 1;
    if (nextIndex >= maxDrivers) {
      // No more drivers - show results
      setGameState('result');
    } else {
      setCurrentDriverIndex(nextIndex);
    }
  };

  const handleSkip = () => {
    // Move to next driver
    const nextIndex = currentDriverIndex + 1;
    if (nextIndex >= maxDrivers) {
      // No more drivers - show results
      Alert.alert(
        'No More Drivers',
        'You have seen all 30 drivers! Showing results...'
      );
      setGameState('result');
    } else {
      setCurrentDriverIndex(nextIndex);
    }
  };

  const getCellStyle = (criterionId: string) => {
    const assignedDriver = filledCells[criterionId];

    if (!assignedDriver) {
      return styles.bingoCell;
    }

    // If game is won, show results
    if (gameState === 'result') {
      const criterion = bingoGrid.find(c => c.id === criterionId);
      if (criterion) {
        const isCorrect = criterion.checkMatch(assignedDriver);
        if (isCorrect) {
          return [styles.bingoCell, styles.bingoCellCorrect];
        } else {
          return [styles.bingoCell, styles.bingoCellWrong];
        }
      }
    }

    // During game, just show as filled
    return [styles.bingoCell, styles.bingoCellFilled];
  };

  const renderBingoGrid = () => {
    return (
      <View style={styles.gridContainer}>
        {[0, 1, 2, 3].map(row => (
          <View key={row} style={styles.gridRow}>
            {[0, 1, 2, 3].map(col => {
              const index = row * 4 + col;
              const criterion = bingoGrid[index];
              if (!criterion) return null;

              const isFilled = !!filledCells[criterion.id];
              const assignedDriver = filledCells[criterion.id];

              return (
                <TouchableOpacity
                  key={criterion.id}
                  style={getCellStyle(criterion.id)}
                  onPress={() => handleCellPress(criterion.id)}
                  disabled={gameState === 'result' || isFilled}
                >
                  <Text style={styles.cellEmoji}>{criterion.emoji}</Text>
                  <Text style={styles.cellText}>{criterion.shortLabel}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        ))}
      </View>
    );
  };

  const filledCount = Object.keys(filledCells).length;
  const currentDriver = driverPool[currentDriverIndex];
  const driversRemaining = maxDrivers - currentDriverIndex - 1;

  return (
    <View style={styles.cardContainer}>
      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.card}
      >
        {/* Header - Only show when playing */}
        {gameState !== 'idle' && (
          <View style={styles.header}>
            <Text style={styles.title}>
              {t('knowledgeGamesScreen.f1Bingo')}
            </Text>
            <Text style={styles.subtitle}>
              Assign each driver to ONE category!
            </Text>
          </View>
        )}

        {/* Idle Screen */}
        {gameState === 'idle' && (
          <View style={styles.idleContainer}>
            <Text style={styles.title}>
              {t('knowledgeGamesScreen.f1Bingo')}
            </Text>
            <Text style={styles.subtitle}>
              Assign each driver to ONE category!
            </Text>
            <Text style={styles.idleTitle}>{t('common.howToPlay')}</Text>
            <Text style={styles.idleText}>
              • You'll see a 4x4 grid of categories{'\n'}• Each driver appears
              one at a time{'\n'}• Assign EACH driver to ONE category{'\n'}• No
              immediate feedback - results at the end!{'\n'}• Skip drivers if
              needed (limited skips){'\n'}• Game ends when grid is full or
              drivers run out{'\n'}• Aim for a PERFECT BINGO (16/16)!
            </Text>
            <TouchableOpacity style={styles.startButton} onPress={startNewGame}>
              <Text style={styles.startButtonText}>{t('common.start')}</Text>
            </TouchableOpacity>
          </View>
        )}

        {gameState !== 'idle' && (
          <>
            {/* Progress */}
            <View style={styles.progressContainer}>
              <View style={styles.progressStats}>
                <Text style={styles.progressText}>{filledCount}/16 Filled</Text>
                <Text style={styles.progressText}>
                  Driver {currentDriverIndex + 1}/{maxDrivers}
                </Text>
              </View>
              <View style={styles.progressBar}>
                <View
                  style={[
                    styles.progressBarFill,
                    { width: `${(filledCount / 16) * 100}%` },
                  ]}
                />
              </View>
            </View>

            {/* Current Driver */}
            {gameState === 'playing' && currentDriver && (
              <View style={styles.driverCard}>
                <View style={styles.driverCardContent}>
                  <Text style={styles.driverName}>
                    {currentDriver.name.toUpperCase()}
                  </Text>
                  <TouchableOpacity
                    style={[
                      styles.skipButton,
                      driversRemaining <= 0 && styles.skipButtonDisabled,
                    ]}
                    onPress={handleSkip}
                    disabled={driversRemaining <= 0}
                  >
                    <Text style={styles.skipButtonText}>SKIP</Text>
                    <Text style={styles.skipsRemaining}>
                      {driversRemaining} REMAINING
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}

            {/* Instructions */}
            {gameState === 'playing' && currentDriver && (
              <View style={styles.instructionsContainer}>
                <Text style={styles.instructionsText}>
                  👆 Assign this driver to ONE category • Results shown at the
                  end!
                </Text>
              </View>
            )}

            {/* Bingo Grid */}
            {renderBingoGrid()}

            {/* Win Screen */}
            {gameState === 'result' && (
              <View style={styles.resultContainer}>
                <Text style={styles.resultTitle}>
                  {(() => {
                    // Calculate correct matches
                    let correctCount = 0;
                    bingoGrid.forEach(criterion => {
                      const assignedDriver = filledCells[criterion.id];
                      if (
                        assignedDriver &&
                        criterion.checkMatch(assignedDriver)
                      ) {
                        correctCount++;
                      }
                    });
                    return correctCount === 16
                      ? '🎉 PERFECT BINGO!'
                      : '📊 Results';
                  })()}
                </Text>
                <Text style={styles.resultScore}>
                  {(() => {
                    let correctCount = 0;
                    bingoGrid.forEach(criterion => {
                      const assignedDriver = filledCells[criterion.id];
                      if (
                        assignedDriver &&
                        criterion.checkMatch(assignedDriver)
                      ) {
                        correctCount++;
                      }
                    });
                    return `${correctCount}/16`;
                  })()}
                </Text>
                <Text style={styles.resultText}>
                  {filledCount === 16
                    ? `Completed with ${currentDriverIndex + 1} drivers!`
                    : `Used all ${maxDrivers} drivers • ${
                        16 - filledCount
                      } squares unfilled`}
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
          </>
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  cardContainer: {
    flex: 1,
    backgroundColor: '#1a1a1a',
  },
  scrollView: {
    flex: 1,
    backgroundColor: '#1a1a1a',
  },
  card: {
    flexGrow: 1,
    padding: 20,
    paddingBottom: 40,
    justifyContent: 'center',
  },
  header: {
    alignItems: 'center',
    marginBottom: 15,
  },
  title: {
    color: '#FFFFFF',
    fontSize: 28,
    fontWeight: 'bold',
    letterSpacing: 2,
  },
  subtitle: {
    color: '#CCCCCC',
    fontSize: 13,
    marginTop: 5,
    marginBottom: 20,
    textAlign: 'center',
  },
  progressContainer: {
    marginBottom: 15,
  },
  progressStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  progressText: {
    color: '#FFD700',
    fontSize: 14,
    fontWeight: 'bold',
  },
  progressBar: {
    height: 8,
    backgroundColor: '#2a2a2a',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: '#FFD700',
    borderRadius: 4,
  },
  driverCard: {
    backgroundColor: '#2a2a2a',
    borderRadius: 12,
    padding: 15,
    marginBottom: 15,
    borderWidth: 2,
    borderColor: '#FFD700',
  },
  driverCardContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  driverName: {
    color: '#FFD700',
    fontSize: 22,
    fontWeight: 'bold',
    letterSpacing: 1.5,
    flex: 1,
  },
  skipButton: {
    backgroundColor: '#FF6B00',
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 20,
    alignItems: 'center',
  },
  skipButtonDisabled: {
    backgroundColor: '#666666',
    opacity: 0.5,
  },
  skipButtonText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: 'bold',
    marginBottom: 2,
  },
  skipsRemaining: {
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: '600',
  },
  instructionsContainer: {
    backgroundColor: '#0a0a0a',
    borderRadius: 8,
    padding: 12,
    marginBottom: 15,
  },
  instructionsText: {
    color: '#FFFFFF',
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 18,
  },
  gridContainer: {
    marginBottom: 15,
  },
  gridRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 8,
  },
  bingoCell: {
    flex: 1,
    aspectRatio: 1,
    backgroundColor: '#2a2a2a',
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#444444',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 4,
  },
  bingoCellFilled: {
    backgroundColor: '#3a3a4a',
    borderColor: '#FFD700',
  },
  bingoCellCorrect: {
    backgroundColor: '#1a4d1a',
    borderColor: '#4CAF50',
  },
  bingoCellWrong: {
    backgroundColor: '#5a1616',
    borderColor: '#F44336',
  },
  cellEmoji: {
    fontSize: 20,
    marginBottom: 4,
  },
  cellText: {
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  resultContainer: {
    backgroundColor: '#0a0a0a',
    borderRadius: 12,
    padding: 25,
    alignItems: 'center',
    marginVertical: 15,
    borderWidth: 2,
    borderColor: '#FFD700',
  },
  resultTitle: {
    color: '#FFFFFF',
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  resultScore: {
    color: '#FFD700',
    fontSize: 48,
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
    backgroundColor: '#4CAF50',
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
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  idleTitle: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 20,
    marginTop: 30,
  },
  idleText: {
    color: '#CCCCCC',
    fontSize: 14,
    lineHeight: 22,
    marginBottom: 30,
    textAlign: 'center',
  },
  startButton: {
    backgroundColor: '#FFD700',
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 50,
    shadowColor: '#FFD700',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 8,
  },
  startButtonText: {
    color: '#000000',
    fontSize: 18,
    fontWeight: 'bold',
    letterSpacing: 2,
  },
});

export default F1BingoCard;
