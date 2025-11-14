import React, { useEffect, useState } from 'react';
import {
  Alert,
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
  ConnectionChallenge,
  findConnection,
  findShortestPath,
  getRandomChallenge,
  saveConnectionsAttempt,
  TEAM_CONNECTIONS,
} from '../services/f1ConnectionsService';

type GameState = 'idle' | 'playing' | 'won';

const F1ConnectionsCard: React.FC = () => {
  const { t } = useTranslation();
  const { showInterstitialAdGlobal } = useAd();
  const [gameState, setGameState] = useState<GameState>('idle');
  const [challenge, setChallenge] = useState<ConnectionChallenge | null>(null);
  const [currentChain, setCurrentChain] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearchModal, setShowSearchModal] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const hasSavedRef = React.useRef(false);

  // Save attempt when game completes
  useEffect(() => {
    if (gameState === 'won' && !hasSavedRef.current && challenge) {
      hasSavedRef.current = true;
      const steps = currentChain.length - 1; // Number of steps (excluding start)
      saveConnectionsAttempt(steps, true);
      // Show interstitial ad after game finishes
      showInterstitialAdGlobal().catch(() => {
        // Silently handle errors
      });
    } else if (gameState === 'idle') {
      hasSavedRef.current = false;
    }
  }, [gameState, currentChain, challenge, showInterstitialAdGlobal]);

  const startNewGame = () => {
    const newChallenge = getRandomChallenge();
    setChallenge(newChallenge);
    setCurrentChain([newChallenge.startDriver]);
    setGameState('playing');
    setShowHint(false);
  };

  const getAvailableDrivers = (): string[] => {
    if (currentChain.length === 0) return [];

    const lastDriver = currentChain[currentChain.length - 1];
    const connected: string[] = [];

    // Find all drivers connected through teams
    for (const [team, drivers] of Object.entries(TEAM_CONNECTIONS)) {
      if (drivers.includes(lastDriver)) {
        drivers.forEach(driver => {
          if (driver !== lastDriver && !currentChain.includes(driver)) {
            // Verify the connection is valid before adding
            const connection = findConnection(lastDriver, driver);
            if (connection) {
              connected.push(driver);
            }
          }
        });
      }
    }

    return [...new Set(connected)].sort();
  };

  const handleSelectDriver = (driver: string) => {
    if (!challenge) return;

    const lastDriver = currentChain[currentChain.length - 1];
    const connection = findConnection(lastDriver, driver);

    if (!connection) {
      Alert.alert(
        'No Connection',
        `${driver} was never a teammate of ${lastDriver}`
      );
      return;
    }

    const newChain = [...currentChain, driver];
    setCurrentChain(newChain);
    setShowSearchModal(false);
    setSearchQuery('');

    // Check if reached the target
    if (driver === challenge.endDriver) {
      setGameState('won');
    }
  };

  const handleUndo = () => {
    if (currentChain.length > 1) {
      setCurrentChain(currentChain.slice(0, -1));
      if (gameState === 'won') {
        setGameState('playing');
        hasSavedRef.current = false; // Allow saving again if they win after undo
      }
    }
  };

  const handleShowHint = () => {
    if (!challenge) return;
    const path = findShortestPath(challenge.startDriver, challenge.endDriver);
    if (path.length > 0) {
      Alert.alert(
        'Hint',
        `Shortest path has ${path.length - 1} connection(s)\nMinimum steps: ${
          challenge.minSteps
        }`
      );
    }
    setShowHint(true);
  };

  const availableDrivers = getAvailableDrivers();
  const filteredDrivers = searchQuery
    ? availableDrivers.filter(d =>
        d.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : availableDrivers;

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
              {t('knowledgeGamesScreen.f1Connections')}
            </Text>
            <Text style={styles.subtitle}>
              {t('games.f1Connections.subtitle')}
            </Text>
          </View>
        )}

        {/* Challenge */}
        {gameState !== 'idle' && challenge && (
          <View style={styles.challengeContainer}>
            <Text style={styles.challengeText}>Connect:</Text>
            <View style={styles.challengeDrivers}>
              <View style={styles.challengeDriver}>
                <Text style={styles.challengeDriverName}>
                  {challenge.startDriver}
                </Text>
              </View>
              <Text style={styles.arrow}>➡️</Text>
              <View style={styles.challengeDriver}>
                <Text style={styles.challengeDriverName}>
                  {challenge.endDriver}
                </Text>
              </View>
            </View>
            <Text style={styles.minStepsText}>
              Try to connect in {challenge.minSteps}+ steps
            </Text>
          </View>
        )}

        {/* Connection Chain */}
        {gameState !== 'idle' && (
          <View style={styles.chainContainer}>
            <Text style={styles.chainTitle}>
              Your Connection ({currentChain.length - 1} steps):
            </Text>
            {currentChain.map((driver, index) => (
              <View key={index}>
                <View style={styles.chainNode}>
                  <View style={styles.chainNumber}>
                    <Text style={styles.chainNumberText}>{index + 1}</Text>
                  </View>
                  <Text style={styles.chainDriverName}>{driver}</Text>
                </View>
                {index < currentChain.length - 1 && (
                  <View style={styles.chainConnector}>
                    <Text style={styles.chainConnectorText}>⬇️</Text>
                  </View>
                )}
              </View>
            ))}
          </View>
        )}

        {/* Idle/Win/Actions */}
        {gameState === 'idle' ? (
          <View style={styles.idleContainer}>
            <Text style={styles.title}>
              {t('knowledgeGamesScreen.f1Connections')}
            </Text>
            <Text style={styles.subtitle}>
              {t('games.f1Connections.subtitle')}
            </Text>
            <Text style={styles.idleTitle}>{t('common.howToPlay')}</Text>
            <Text style={styles.idleText}>
              {t('games.f1Connections.instructions')}
            </Text>
            <TouchableOpacity style={styles.startButton} onPress={startNewGame}>
              <Text style={styles.startButtonText}>{t('common.start')}</Text>
            </TouchableOpacity>
          </View>
        ) : gameState === 'won' ? (
          <View style={styles.resultContainer}>
            <Text style={styles.resultTitle}>
              {t('games.f1Connections.connected')}
            </Text>
            <Text style={styles.resultText}>
              {t('games.f1Connections.connectedInSteps', {
                steps: currentChain.length - 1,
              })}
            </Text>
            {currentChain.length - 1 === challenge?.minSteps && (
              <Text style={styles.optimalText}>
                {t('games.f1Connections.optimalSolution')}
              </Text>
            )}
            <TouchableOpacity
              style={styles.playAgainButton}
              onPress={startNewGame}
            >
              <Text style={styles.playAgainButtonText}>
                {t('games.f1Connections.newChallenge')}
              </Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.actionsContainer}>
            <TouchableOpacity
              style={styles.addButton}
              onPress={() => setShowSearchModal(true)}
            >
              <Text style={styles.addButtonText}>
                {t('games.f1Connections.addDriver')}
              </Text>
            </TouchableOpacity>
            <View style={styles.actionButtons}>
              <TouchableOpacity
                style={[
                  styles.actionButton,
                  currentChain.length <= 1 && styles.actionButtonDisabled,
                ]}
                onPress={handleUndo}
                disabled={currentChain.length <= 1}
              >
                <Text style={styles.actionButtonText}>
                  {t('games.f1Connections.undo')}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.actionButton,
                  showHint && styles.actionButtonDisabled,
                ]}
                onPress={handleShowHint}
                disabled={showHint}
              >
                <Text style={styles.actionButtonText}>
                  {t('games.f1Connections.hint')}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* Search Modal */}
        <Modal
          visible={showSearchModal}
          transparent
          animationType="slide"
          onRequestClose={() => setShowSearchModal(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>
                  Select Teammate of {currentChain[currentChain.length - 1]}
                </Text>
                <TouchableOpacity onPress={() => setShowSearchModal(false)}>
                  <Text style={styles.closeButton}>✕</Text>
                </TouchableOpacity>
              </View>

              <TextInput
                style={styles.searchInput}
                placeholder="Search drivers..."
                placeholderTextColor="#999"
                value={searchQuery}
                onChangeText={setSearchQuery}
                autoCapitalize="words"
              />

              <ScrollView style={styles.driversListScroll}>
                {filteredDrivers.length === 0 ? (
                  <Text style={styles.noResultsText}>
                    {searchQuery
                      ? 'No drivers found'
                      : 'No teammates available'}
                  </Text>
                ) : (
                  filteredDrivers.map((driver, index) => (
                    <TouchableOpacity
                      key={index}
                      style={styles.driverOption}
                      onPress={() => handleSelectDriver(driver)}
                    >
                      <Text style={styles.driverOptionText}>{driver}</Text>
                    </TouchableOpacity>
                  ))
                )}
              </ScrollView>
            </View>
          </View>
        </Modal>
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
    fontSize: 24,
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
  challengeContainer: {
    backgroundColor: '#0a0a0a',
    borderRadius: 12,
    padding: 15,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#333333',
  },
  challengeText: {
    color: '#CCCCCC',
    fontSize: 12,
    marginBottom: 10,
    textAlign: 'center',
  },
  challengeDrivers: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    marginBottom: 10,
  },
  challengeDriver: {
    backgroundColor: '#8E44AD',
    borderRadius: 8,
    padding: 10,
  },
  challengeDriverName: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
  },
  arrow: {
    fontSize: 20,
  },
  minStepsText: {
    color: '#999999',
    fontSize: 11,
    textAlign: 'center',
    fontStyle: 'italic',
  },
  chainContainer: {
    backgroundColor: '#0a0a0a',
    borderRadius: 12,
    padding: 15,
    marginBottom: 20,
    minHeight: 150,
  },
  chainTitle: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 15,
  },
  chainNode: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  chainNumber: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#8E44AD',
    justifyContent: 'center',
    alignItems: 'center',
  },
  chainNumberText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
  },
  chainDriverName: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  chainConnector: {
    marginLeft: 15,
    paddingVertical: 5,
  },
  chainConnectorText: {
    fontSize: 16,
  },
  actionsContainer: {
    gap: 10,
  },
  addButton: {
    backgroundColor: '#8E44AD',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
  },
  addButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 10,
  },
  actionButton: {
    flex: 1,
    backgroundColor: '#2a2a2a',
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
  },
  actionButtonDisabled: {
    opacity: 0.4,
  },
  actionButtonText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: 'bold',
  },
  resultContainer: {
    backgroundColor: '#0a0a0a',
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#4CAF50',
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
    marginBottom: 10,
  },
  optimalText: {
    color: '#4CAF50',
    fontSize: 14,
    fontWeight: 'bold',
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
  // Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#1a1a1a',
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
    fontSize: 16,
    fontWeight: 'bold',
    flex: 1,
  },
  closeButton: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: 'bold',
    padding: 5,
  },
  searchInput: {
    backgroundColor: '#0a0a0a',
    borderRadius: 12,
    padding: 15,
    color: '#FFFFFF',
    fontSize: 16,
    borderWidth: 2,
    borderColor: '#333333',
    marginBottom: 15,
  },
  driversListScroll: {
    maxHeight: 400,
  },
  driverOption: {
    backgroundColor: '#0a0a0a',
    borderRadius: 12,
    padding: 15,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#333333',
  },
  driverOptionText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  noResultsText: {
    color: '#999999',
    fontSize: 14,
    textAlign: 'center',
    padding: 20,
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
    backgroundColor: '#2ECC71',
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 50,
    shadowColor: '#2ECC71',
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

export default F1ConnectionsCard;
