import React, { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useAd } from '../contexts/AdContext';
import { useTranslation } from '../hooks/useTranslation';
import {
  BingoCriterion,
  checkForBingo,
  generateBingoGrid,
  saveBingoAttempt,
} from '../services/f1BingoService';
import {
  F1Driver,
  getDriversByDifficulty,
} from '../services/f1DriverleService';

type GameState = 'idle' | 'playing' | 'result';

interface F1BingoCardProps {
  onGameStateChange?: (isPlaying: boolean) => void;
  onStopGameRef?: (stopFn: (() => void) | null) => void;
  difficulty?: 'easy' | 'hard';
}

const F1BingoCard: React.FC<F1BingoCardProps> = ({
  onGameStateChange,
  onStopGameRef,
  difficulty = 'easy',
}) => {
  const { t } = useTranslation();
  const { showInterstitialAdGlobal } = useAd();
  const [gameState, setGameState] = useState<GameState>('idle');
  const [bingoGrid, setBingoGrid] = useState<BingoCriterion[]>([]);
  const [driverPool, setDriverPool] = useState<F1Driver[]>([]);
  const [currentDriverIndex, setCurrentDriverIndex] = useState(0);
  const [filledCells, setFilledCells] = useState<{ [key: string]: F1Driver }>(
    {}
  );
  const maxDrivers = 30;
  const hasSavedRef = React.useRef(false);
  const startEventSavedRef = React.useRef(false);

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
      saveBingoAttempt(correctCount, isWin, false);
      startEventSavedRef.current = false;
      // Show interstitial ad after game finishes
      showInterstitialAdGlobal().catch(() => {
        // Silently handle errors
      });
    } else if (gameState === 'idle') {
      hasSavedRef.current = false;
    }
  }, [gameState, bingoGrid, filledCells, showInterstitialAdGlobal]);

  const stopGame = useCallback(() => {
    setGameState('idle');
    setBingoGrid([]);
    setDriverPool([]);
    setCurrentDriverIndex(0);
    setFilledCells({});
  }, []);

  const startNewGame = () => {
    // Reset start event saved flag for new game
    startEventSavedRef.current = false;

    const grid = generateBingoGrid();
    setBingoGrid(grid);

    // Generate 30 UNIQUE drivers that can match the grid criteria
    // At least 15 must match at least one criterion
    const allDrivers = getDriversByDifficulty(difficulty);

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

    // Take at least 15 matching drivers + up to 15 non-matching
    const selectedDrivers: F1Driver[] = [];

    // Add 15-30 matching drivers
    const numMatching = Math.min(30, Math.max(15, matchingDrivers.length));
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

  // Initialize game immediately - start in playing state
  React.useEffect(() => {
    // Always start a new game on mount or when game is idle
    if (gameState === 'idle') {
      const grid = generateBingoGrid();
      setBingoGrid(grid);

      // Generate 30 UNIQUE drivers that can match the grid criteria
      const allDrivers = getDriversByDifficulty(difficulty);
      const shuffled = allDrivers.sort(() => 0.5 - Math.random());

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

      const selectedDrivers: F1Driver[] = [];
      const numMatching = Math.min(30, Math.max(15, matchingDrivers.length));
      selectedDrivers.push(...matchingDrivers.slice(0, numMatching));

      const remaining = maxDrivers - selectedDrivers.length;
      if (remaining > 0 && nonMatchingDrivers.length > 0) {
        selectedDrivers.push(...nonMatchingDrivers.slice(0, remaining));
      }

      const finalPool = selectedDrivers.sort(() => 0.5 - Math.random());

      setDriverPool(finalPool.slice(0, maxDrivers));
      setCurrentDriverIndex(0);
      setFilledCells({});
      setGameState('playing');
    }
  }, [gameState, difficulty]);

  React.useEffect(() => {
    // Difficulty changed: restart the whole game.
    startNewGame();
  }, [difficulty]);

  const handleCellPress = (criterionId: string) => {
    const currentDriver = driverPool[currentDriverIndex];
    if (gameState !== 'playing' || !currentDriver) return;

    // Check if cell already filled
    if (filledCells[criterionId]) {
      Alert.alert(
        t('games.f1Bingo.alerts.alreadyFilled.title'),
        t('games.f1Bingo.alerts.alreadyFilled.message')
      );
      return;
    }

    // Save attempt with started=true when user clicks first square
    if (!startEventSavedRef.current) {
      saveBingoAttempt(0, false, true);
      startEventSavedRef.current = true;
    }

    // Fill the cell with current driver - NO VALIDATION YET!
    const newFilledCells = {
      ...filledCells,
      [criterionId]: currentDriver,
    };
    setFilledCells(newFilledCells);

    // Check if all cells are filled
    if (Object.keys(newFilledCells).length === 9) {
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
        t('games.f1Bingo.alerts.noMoreDrivers.title'),
        t('games.f1Bingo.alerts.noMoreDrivers.message', { max: maxDrivers })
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
        {[0, 1, 2].map(row => (
          <View key={row} style={styles.gridRow}>
            {[0, 1, 2].map(col => {
              const index = row * 3 + col;
              const criterion = bingoGrid[index];
              if (!criterion) return null;

              const isFilled = !!filledCells[criterion.id];
              const assignedDriver = filledCells[criterion.id];
              const assignedShortName = assignedDriver
                ? assignedDriver.name.split(' ').slice(-1)[0]
                : '';

              return (
                <TouchableOpacity
                  key={criterion.id}
                  style={getCellStyle(criterion.id)}
                  onPress={() => handleCellPress(criterion.id)}
                  disabled={gameState === 'result' || isFilled}
                >
                  {assignedDriver ? (
                    <View style={styles.assignedContent}>
                      <Text style={styles.assignedFlag}>
                        {assignedDriver.flag}
                      </Text>
                      <Text style={styles.assignedName} numberOfLines={1}>
                        {assignedShortName.toUpperCase()}
                      </Text>
                    </View>
                  ) : (
                    <>
                      <Text style={styles.cellEmoji}>{criterion.emoji}</Text>
                      <Text style={styles.cellText}>
                        {t(`games.f1Bingo.criteria.${criterion.id}.short`, {
                          defaultValue: criterion.shortLabel,
                        })}
                      </Text>
                    </>
                  )}
                </TouchableOpacity>
              );
            })}
          </View>
        ))}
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
    // If game was stopped (idle with no grid), restart it
    if (gameState === 'idle' && bingoGrid.length === 0) {
      const timer = setTimeout(() => {
        const grid = generateBingoGrid();
        setBingoGrid(grid);

        // Generate 30 UNIQUE drivers that can match the grid criteria
        const allDrivers = getDriversByDifficulty(difficulty);
        const shuffled = allDrivers.sort(() => 0.5 - Math.random());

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

        const selectedDrivers: F1Driver[] = [];
        const numMatching = Math.min(30, Math.max(15, matchingDrivers.length));
        selectedDrivers.push(...matchingDrivers.slice(0, numMatching));

        const remaining = maxDrivers - selectedDrivers.length;
        if (remaining > 0 && nonMatchingDrivers.length > 0) {
          selectedDrivers.push(...nonMatchingDrivers.slice(0, remaining));
        }

        const finalPool = selectedDrivers.sort(() => 0.5 - Math.random());

        setDriverPool(finalPool.slice(0, maxDrivers));
        setCurrentDriverIndex(0);
        setFilledCells({});
        setGameState('playing');
      }, 0);
      return () => clearTimeout(timer);
    }
  }, [gameState, bingoGrid.length, difficulty]);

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
        {(gameState !== 'idle' || bingoGrid.length > 0) && (
          <View style={styles.header}>
            <Text style={styles.title}>
              {t('knowledgeGamesScreen.f1Bingo')}
            </Text>
            {/* Instructions */}
            {(gameState === 'playing' || bingoGrid.length > 0) &&
              currentDriver && (
                <View style={styles.instructionsContainer}>
                  <Text style={styles.instructionsText}>
                    {t('games.f1Bingo.assignDriver')}
                  </Text>
                </View>
              )}
          </View>
        )}

        {(gameState !== 'idle' || bingoGrid.length > 0) && (
          <>
            {/* Progress */}
            <View style={styles.progressContainer}>
              <View style={styles.progressStats}>
                <Text style={styles.progressText}>
                  {t('games.f1Bingo.progress.filled', {
                    filled: filledCount,
                    total: 9,
                  })}
                </Text>
                <Text style={styles.progressText}>
                  {t('games.f1Bingo.progress.driver', {
                    current: currentDriverIndex + 1,
                    total: maxDrivers,
                  })}
                </Text>
              </View>
              <View style={styles.progressBar}>
                <View
                  style={[
                    styles.progressBarFill,
                    { width: `${(filledCount / 9) * 100}%` },
                  ]}
                />
              </View>
            </View>

            {/* Current Driver */}
            {(gameState === 'playing' || bingoGrid.length > 0) &&
              currentDriver && (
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
                      <Text style={styles.skipButtonText}>
                        {t('common.skip').toUpperCase()}
                      </Text>
                      <Text style={styles.skipsRemaining}>
                        {t('games.f1Bingo.progress.remaining', {
                          remaining: driversRemaining,
                        })}
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>
              )}

            {/* Win Screen */}
            {gameState === 'result' && (
              <View style={styles.resultContainer}>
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

            {/* Bingo Grid */}
            {renderBingoGrid()}
          </>
        )}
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
    backgroundColor: '#050507',
  },
  card: {
    flexGrow: 1,
    alignSelf: 'center',
    width: '80%',
    paddingHorizontal: 18,
    paddingTop: 14,
    paddingBottom: 24,
    justifyContent: 'center',
  },
  header: {
    alignItems: 'center',
    marginBottom: 8,
  },
  title: {
    color: '#ecf0f1',
    fontSize: 16,
    fontWeight: 'bold',
    letterSpacing: 2,
  },
  subtitle: {
    color: '#CCCCCC',
    fontSize: 11,
    marginTop: 3,
    marginBottom: 0,
    textAlign: 'center',
  },
  progressContainer: {
    marginBottom: 0,
  },
  progressStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  progressText: {
    color: 'rgba(244,245,247,0.75)',
    fontSize: 12,
    fontWeight: 'bold',
  },
  progressBar: {
    height: 5,
    backgroundColor: 'rgba(255,255,255,0.10)',
    borderRadius: 2.5,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: '#ecf0f1',
    borderRadius: 2.5,
  },
  driverCard: {
    backgroundColor: 'rgba(255,255,255,0.03)',
    borderRadius: 16,
    paddingVertical: 10,
    paddingHorizontal: 12,
    marginBottom: 12,
    marginTop: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
  },
  driverCardContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  driverName: {
    color: '#ecf0f1',
    fontSize: 13,
    fontWeight: 'bold',
    letterSpacing: 1.5,
    flex: 1,
  },
  skipButton: {
    backgroundColor: '#E10600',
    borderRadius: 16,
    paddingVertical: 7,
    paddingHorizontal: 14,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#C10500',
  },
  skipButtonDisabled: {
    backgroundColor: '#666666',
    opacity: 0.5,
  },
  skipButtonText: {
    color: '#ecf0f1',
    fontSize: 11,
    fontWeight: 'bold',
    marginBottom: 2,
  },
  skipsRemaining: {
    color: 'rgba(236,240,241,0.80)',
    fontSize: 8,
    fontWeight: '600',
  },
  instructionsContainer: {
    paddingVertical: 8,
    marginBottom: 10,
  },
  instructionsText: {
    color: 'rgba(244,245,247,0.75)',
    fontSize: 12,
    textAlign: 'center',
    lineHeight: 18,
  },
  gridContainer: {
    marginBottom: 10,
    alignItems: 'center',
    width: '100%',
    maxWidth: 380,
  },
  gridRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 10,
    width: '100%',
  },
  bingoCell: {
    flex: 1,
    aspectRatio: 1,
    backgroundColor: 'rgba(255,255,255,0.03)',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 0,
  },
  bingoCellFilled: {
    backgroundColor: 'rgba(255,255,255,0.07)',
    borderColor: 'rgba(244,245,247,0.40)',
  },
  bingoCellCorrect: {
    backgroundColor: 'rgba(88,230,182,0.10)',
    borderColor: 'rgba(88,230,182,0.35)',
  },
  bingoCellWrong: {
    backgroundColor: 'rgba(255,138,138,0.10)',
    borderColor: 'rgba(255,138,138,0.35)',
  },
  cellEmoji: {
    fontSize: 18,
    marginBottom: 3,
  },
  cellText: {
    color: '#ecf0f1',
    fontSize: 8,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  assignedContent: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
  },
  assignedFlag: {
    fontSize: 20,
    marginBottom: 5,
  },
  assignedName: {
    color: '#ecf0f1',
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 0.8,
  },
  resultContainer: {
    backgroundColor: '#000',
    borderRadius: 8,
    padding: 10,
    alignItems: 'center',
    marginVertical: 10,
  },
  playAgainButton: {
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderRadius: 16,
    paddingVertical: 8,
    paddingHorizontal: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.14)',
  },
  playAgainButtonText: {
    color: '#ecf0f1',
    fontSize: 12,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  idleTopSection: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  idleInstructionsSection: {
    width: '100%',
    paddingTop: 20,
    paddingHorizontal: 20,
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
