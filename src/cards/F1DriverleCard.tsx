import React, { useCallback, useState } from 'react';
import {
  Modal,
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
  compareDrivers,
  ComparisonResult,
  F1Driver,
  getDriverAge,
  getRandomDriver,
  saveDriverleAttempt,
  searchDrivers,
} from '../services/f1DriverleService';

interface GuessResult {
  driver: F1Driver;
  comparison: ComparisonResult;
}

type GameState = 'idle' | 'playing' | 'won' | 'lost';

interface F1DriverleCardProps {
  onGameStateChange?: (isPlaying: boolean) => void;
  onStopGameRef?: (stopFn: (() => void) | null) => void;
}

const F1DriverleCard: React.FC<F1DriverleCardProps> = ({
  onGameStateChange,
  onStopGameRef,
}) => {
  const { t } = useTranslation();
  const { showInterstitialAdGlobal } = useAd();
  const [gameState, setGameState] = useState<GameState>('idle');
  const [targetDriver, setTargetDriver] = useState<F1Driver | null>(null);
  const [guesses, setGuesses] = useState<GuessResult[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<F1Driver[]>([]);
  const [showSearchModal, setShowSearchModal] = useState(false);
  const maxGuesses = 8;
  const startEventSavedRef = React.useRef(false);

  const stopGame = useCallback(() => {
    setGameState('idle');
    setTargetDriver(null);
    setGuesses([]);
    setSearchQuery('');
    setSearchResults([]);
    setShowSearchModal(false);
  }, []);

  const startNewGame = () => {
    const newDriver = getRandomDriver();
    setTargetDriver(newDriver);
    setGuesses([]);
    setSearchQuery('');
    setSearchResults([]);
    setGameState('playing');
    setShowSearchModal(false);
  };

  // Initialize game immediately - start in playing state
  React.useEffect(() => {
    // Always start a new game on mount or when game is idle
    if (gameState === 'idle') {
      const newDriver = getRandomDriver();
      setTargetDriver(newDriver);
      setGuesses([]);
      setSearchQuery('');
      setSearchResults([]);
      setGameState('playing');
      setShowSearchModal(false);
    }
  }, [gameState]);

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    if (query.trim().length > 0) {
      const results = searchDrivers(query);
      setSearchResults(results);
    } else {
      setSearchResults([]);
    }
  };

  const handleSelectDriver = (driver: F1Driver) => {
    if (!targetDriver || gameState !== 'playing') return;

    // Check if driver already guessed
    if (guesses.some(g => g.driver.name === driver.name)) {
      return;
    }

    // Save attempt with started=true when user makes first guess
    if (!startEventSavedRef.current) {
      saveDriverleAttempt(0, false, true);
      startEventSavedRef.current = true;
    }

    const comparison = compareDrivers(driver, targetDriver);
    const newGuess: GuessResult = { driver, comparison };
    const newGuesses = [...guesses, newGuess];
    setGuesses(newGuesses);

    // Check win condition
    if (driver.name === targetDriver.name) {
      setGameState('won');
      // Save attempt to Firebase at end (without started flag)
      saveDriverleAttempt(newGuesses.length, true, false);
      startEventSavedRef.current = false;
      // Show interstitial ad after game finishes
      showInterstitialAdGlobal().catch(() => {
        // Silently handle errors
      });
    } else if (newGuesses.length >= maxGuesses) {
      setGameState('lost');
      // Save attempt to Firebase at end (without started flag)
      saveDriverleAttempt(newGuesses.length, false, false);
      startEventSavedRef.current = false;
      // Show interstitial ad after game finishes
      showInterstitialAdGlobal().catch(() => {
        // Silently handle errors
      });
    }

    // Clear search
    setSearchQuery('');
    setSearchResults([]);
    setShowSearchModal(false);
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
    // If game was stopped (idle with no target driver), restart it
    if (gameState === 'idle' && targetDriver === null) {
      const timer = setTimeout(() => {
        const newDriver = getRandomDriver();
        setTargetDriver(newDriver);
        setGuesses([]);
        setSearchQuery('');
        setSearchResults([]);
        setGameState('playing');
        setShowSearchModal(false);
      }, 0);
      return () => clearTimeout(timer);
    }
  }, [gameState, targetDriver]);

  const getColorForMatch = (matchType: string): string => {
    switch (matchType) {
      case 'exact':
        return '#FFD700'; // Green
      case 'none':
        return '#F44336'; // Red
      default:
        return '#666666'; // Grey
    }
  };

  const renderGuessRow = (guessResult: GuessResult, index: number) => {
    const { driver, comparison } = guessResult;
    const age = getDriverAge(driver);

    return (
      <View key={index} style={styles.guessRow}>
        <View style={styles.driverNameContainer}>
          <Text style={styles.driverNameText} numberOfLines={1}>
            {driver.name}
          </Text>
        </View>

        <View style={styles.hintsContainer}>
          {/* Team */}
          <View
            style={[
              styles.hintBox,
              { backgroundColor: getColorForMatch(comparison.teamMatch) },
            ]}
          >
            <Text style={styles.hintText} numberOfLines={1}>
              {driver.team}
            </Text>
          </View>

          {/* Nationality */}
          <View
            style={[
              styles.hintBox,
              {
                backgroundColor: getColorForMatch(comparison.nationalityMatch),
              },
            ]}
          >
            <Text style={styles.hintFlag}>{driver.flag}</Text>
          </View>

          {/* Age */}
          <View
            style={[
              styles.hintBox,
              { backgroundColor: getColorForMatch(comparison.ageComparison) },
            ]}
          >
            <Text style={styles.hintText}>{age}</Text>
            {comparison.ageComparison === 'higher' && (
              <Text style={styles.arrow}>↑</Text>
            )}
            {comparison.ageComparison === 'lower' && (
              <Text style={styles.arrow}>↓</Text>
            )}
          </View>

          {/* Debut Year */}
          <View
            style={[
              styles.hintBox,
              { backgroundColor: getColorForMatch(comparison.debutComparison) },
            ]}
          >
            <Text style={styles.hintText}>{driver.debutYear}</Text>
            {comparison.debutComparison === 'earlier' && (
              <Text style={styles.arrow}>↓</Text>
            )}
            {comparison.debutComparison === 'later' && (
              <Text style={styles.arrow}>↑</Text>
            )}
          </View>
        </View>
      </View>
    );
  };

  const renderSearchModal = () => (
    <Modal
      visible={showSearchModal}
      transparent
      animationType="slide"
      onRequestClose={() => setShowSearchModal(false)}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Search F1 Driver</Text>
            <TouchableOpacity
              onPress={() => setShowSearchModal(false)}
              style={styles.closeButton}
            >
              <Text style={styles.closeButtonText}>✕</Text>
            </TouchableOpacity>
          </View>

          <TextInput
            style={styles.searchInput}
            placeholder="Type driver name..."
            placeholderTextColor="#999"
            value={searchQuery}
            onChangeText={handleSearch}
            autoFocus
            autoCapitalize="words"
          />

          <ScrollView style={styles.searchResultsContainer}>
            {searchQuery.length === 0 && (
              <View style={styles.instructionContainer}>
                <Text style={styles.instructionText}>
                  Start typing to search for a driver
                </Text>
              </View>
            )}
            {searchQuery.length > 0 && searchResults.length === 0 && (
              <View style={styles.instructionContainer}>
                <Text style={styles.instructionText}>No drivers found</Text>
              </View>
            )}
            {searchResults.map((driver, index) => {
              const alreadyGuessed = guesses.some(
                g => g.driver.name === driver.name
              );
              return (
                <TouchableOpacity
                  key={index}
                  style={[
                    styles.searchResultItem,
                    alreadyGuessed && styles.searchResultItemDisabled,
                  ]}
                  onPress={() => handleSelectDriver(driver)}
                  disabled={alreadyGuessed}
                >
                  <Text style={styles.searchResultFlag}>{driver.flag}</Text>
                  <View style={styles.searchResultTextContainer}>
                    <Text
                      style={[
                        styles.searchResultName,
                        alreadyGuessed && styles.searchResultNameDisabled,
                      ]}
                    >
                      {driver.name}
                    </Text>
                    <Text style={styles.searchResultDetails}>
                      {driver.team} • {getDriverAge(driver)} years • Debut:{' '}
                      {driver.debutYear}
                    </Text>
                  </View>
                  {alreadyGuessed && (
                    <Text style={styles.alreadyGuessedBadge}>Guessed</Text>
                  )}
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );

  return (
    <View style={styles.cardContainer}>
      <View style={styles.card}>
        {/* Header */}
        {(gameState !== 'idle' || targetDriver !== null) && (
          <View style={styles.header}>
            <Text style={styles.title}>
              {t('knowledgeGamesScreen.whosThatDriver')}
            </Text>
            <Text style={styles.subtitle}>
              {t('games.f1Driverle.subtitle')}
            </Text>
            <Text style={styles.guessCounter}>
              Guesses: {guesses.length}/{maxGuesses}
            </Text>
          </View>
        )}

        {(gameState !== 'idle' || targetDriver !== null) && (
          <>
            {/* Legend */}
            <View style={styles.legendContainer}>
              <View style={styles.legendRow}>
                <View style={styles.legendItem}>
                  <View
                    style={[styles.legendBox, { backgroundColor: '#FFD700' }]}
                  />
                  <Text style={styles.legendText}>Correct</Text>
                </View>
                <View style={styles.legendItem}>
                  <View
                    style={[styles.legendBox, { backgroundColor: '#F44336' }]}
                  />
                  <Text style={styles.legendText}>Wrong</Text>
                </View>
              </View>
              <Text style={styles.legendHint}>
                ↑↓ = Higher/Lower or Earlier/Later
              </Text>
            </View>

            {/* Column Headers */}
            <View style={styles.columnHeaders}>
              <Text style={styles.columnHeader}>Team</Text>
              <Text style={styles.columnHeader}>Flag</Text>
              <Text style={styles.columnHeader}>Age</Text>
              <Text style={styles.columnHeader}>Debut</Text>
            </View>

            {/* Guesses List */}
            <ScrollView
              style={styles.guessesContainer}
              showsVerticalScrollIndicator={false}
            >
              {guesses.map((guess, index) => renderGuessRow(guess, index))}
            </ScrollView>

            {/* Game Status */}
            {gameState === 'won' && targetDriver && (
              <View style={styles.resultContainer}>
                <Text style={styles.resultTitle}>🎉 Correct!</Text>
                <Text style={styles.resultText}>
                  You guessed {targetDriver.name} in {guesses.length} tries!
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

            {gameState === 'lost' && targetDriver && (
              <View style={styles.resultContainer}>
                <Text style={styles.resultTitle}>
                  😔 {t('common.gameOver')}
                </Text>
                <Text style={styles.resultText}>
                  The driver was: {targetDriver.name}
                </Text>
                <Text style={styles.resultDetails}>
                  {targetDriver.flag} {targetDriver.team} • Age:{' '}
                  {getDriverAge(targetDriver)} • Debut: {targetDriver.debutYear}
                </Text>
                <TouchableOpacity
                  style={styles.playAgainButton}
                  onPress={startNewGame}
                >
                  <Text style={styles.playAgainButtonText}>TRY AGAIN</Text>
                </TouchableOpacity>
              </View>
            )}

            {/* Guess Button */}
            {(gameState === 'playing' || targetDriver !== null) &&
              gameState !== 'won' &&
              gameState !== 'lost' && (
                <TouchableOpacity
                  style={styles.guessButton}
                  onPress={() => setShowSearchModal(true)}
                >
                  <Text style={styles.guessButtonText}>MAKE A GUESS</Text>
                </TouchableOpacity>
              )}
          </>
        )}

        {/* Search Modal */}
        {renderSearchModal()}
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
    fontSize: 18,
    fontWeight: 'bold',
    letterSpacing: 2,
  },
  subtitle: {
    color: '#CCCCCC',
    fontSize: 11,
    marginTop: 3,
  },
  guessCounter: {
    color: '#FF1E00',
    fontSize: 16,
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
    justifyContent: 'center',
    gap: 20,
    marginBottom: 5,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  legendBox: {
    width: 20,
    height: 20,
    borderRadius: 4,
  },
  legendText: {
    color: '#CCCCCC',
    fontSize: 12,
    fontWeight: '600',
  },
  legendHint: {
    color: '#999999',
    fontSize: 11,
    textAlign: 'center',
    fontStyle: 'italic',
  },
  columnHeaders: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 10,
    paddingHorizontal: 5,
  },
  columnHeader: {
    color: '#999999',
    fontSize: 11,
    fontWeight: 'bold',
    flex: 1,
    textAlign: 'center',
  },
  guessesContainer: {
    maxHeight: 300,
    marginBottom: 15,
  },
  guessRow: {
    marginBottom: 10,
  },
  driverNameContainer: {
    backgroundColor: '#000',
    padding: 8,
    borderRadius: 8,
    marginBottom: 5,
  },
  driverNameText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  hintsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    gap: 5,
  },
  hintBox: {
    flex: 1,
    padding: 8,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 45,
  },
  hintText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  hintFlag: {
    fontSize: 20,
  },
  arrow: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
    marginTop: 2,
  },
  guessButton: {
    backgroundColor: '#FF1E00',
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 30,
    alignItems: 'center',
    shadowColor: '#FF1E00',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 8,
  },
  guessButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
    letterSpacing: 1.5,
  },
  resultContainer: {
    backgroundColor: '#000',
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
    marginBottom: 15,
    borderWidth: 2,
    borderColor: '#FF1E00',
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
  resultDetails: {
    color: '#999999',
    fontSize: 14,
    textAlign: 'center',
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
  // Modal styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#000',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  modalTitle: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: 'bold',
  },
  closeButton: {
    padding: 5,
  },
  closeButtonText: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: 'bold',
  },
  searchInput: {
    backgroundColor: '#000',
    borderRadius: 12,
    padding: 15,
    color: '#FFFFFF',
    fontSize: 16,
    borderWidth: 2,
    borderColor: '#333333',
    marginBottom: 15,
  },
  searchResultsContainer: {
    maxHeight: 400,
  },
  instructionContainer: {
    padding: 20,
    alignItems: 'center',
  },
  instructionText: {
    color: '#999999',
    fontSize: 14,
    textAlign: 'center',
  },
  searchResultItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#000',
    borderRadius: 12,
    padding: 15,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#333333',
  },
  searchResultItemDisabled: {
    opacity: 0.5,
  },
  searchResultFlag: {
    fontSize: 24,
    marginRight: 12,
  },
  searchResultTextContainer: {
    flex: 1,
  },
  searchResultName: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  searchResultNameDisabled: {
    color: '#666666',
  },
  searchResultDetails: {
    color: '#999999',
    fontSize: 12,
  },
  alreadyGuessedBadge: {
    backgroundColor: '#000',
    color: '#999999',
    fontSize: 10,
    fontWeight: 'bold',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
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
    backgroundColor: '#FF1E00',
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 50,
    shadowColor: '#FF1E00',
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

export default F1DriverleCard;
