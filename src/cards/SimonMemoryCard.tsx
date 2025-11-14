import React, { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useAd } from '../contexts/AdContext';
import { useTranslation } from '../hooks/useTranslation';
import {
  checkSequence,
  generateSequence,
  saveSimonMemoryAttempt,
  SIMON_BUTTONS,
  SimonColor,
} from '../services/simonMemoryService';

type GameState = 'ready' | 'showing' | 'playing' | 'result' | 'gameover';

const SimonMemoryCard: React.FC = () => {
  const { t } = useTranslation();
  const { showInterstitialAdGlobal } = useAd();
  const [gameState, setGameState] = useState<GameState>('ready');
  const [sequence, setSequence] = useState<SimonColor[]>([]);
  const [userSequence, setUserSequence] = useState<SimonColor[]>([]);
  const [currentShowingIndex, setCurrentShowingIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [round, setRound] = useState(0);
  const [flashingColor, setFlashingColor] = useState<SimonColor | null>(null);

  const showTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    return () => {
      if (showTimeoutRef.current) {
        clearTimeout(showTimeoutRef.current);
      }
    };
  }, []);

  const startGame = () => {
    setScore(0);
    setRound(1);
    setGameState('showing');
    playRound(1);
  };

  const playRound = (roundNum: number) => {
    const newSequence = generateSequence(roundNum + 2); // Start with 3, then 4, 5...
    setSequence(newSequence);
    setUserSequence([]);
    setCurrentShowingIndex(0);
    showSequence(newSequence, 0);
  };

  const showSequence = (seq: SimonColor[], index: number) => {
    if (index >= seq.length) {
      // Done showing, let user play
      setGameState('playing');
      return;
    }

    setFlashingColor(seq[index]);

    showTimeoutRef.current = setTimeout(() => {
      setFlashingColor(null);

      showTimeoutRef.current = setTimeout(() => {
        showSequence(seq, index + 1);
      }, 200); // Gap between flashes
    }, 500); // Flash duration
  };

  const handleColorPress = (color: SimonColor) => {
    if (gameState !== 'playing') return;

    const newUserSequence = [...userSequence, color];
    setUserSequence(newUserSequence);

    // Flash the button
    setFlashingColor(color);
    setTimeout(() => setFlashingColor(null), 200);

    // Check if sequence is complete
    if (newUserSequence.length === sequence.length) {
      // Check if correct
      const correct = checkSequence(newUserSequence, sequence);

      if (correct) {
        setScore(score + 100 * round);
        setGameState('result');

        setTimeout(() => {
          const nextRound = round + 1;
          setRound(nextRound);
          setGameState('showing');
          playRound(nextRound);
        }, 1500);
      } else {
        // Wrong! Game over
        setGameState('gameover');
        // Save game attempt
        saveSimonMemoryAttempt(score, round, sequence.length).catch(error =>
          console.error('Failed to save Simon Memory attempt:', error)
        );
        // Show interstitial ad after game finishes
        showInterstitialAdGlobal().catch(() => {
          // Silently handle errors
        });
      }
    }
  };

  return (
    <View style={styles.cardContainer}>
      <View style={styles.card}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>{t('games.simonMemory.title')}</Text>
          <Text style={styles.subtitle}>{t('games.simonMemory.subtitle')}</Text>
        </View>

        {gameState === 'ready' && (
          <View style={styles.readyContainer}>
            <Text style={styles.readyTitle}>
              {t('games.simonMemory.challenge')}
            </Text>
            <Text style={styles.readyText}>
              {t('games.simonMemory.instructions')}
            </Text>
            <TouchableOpacity style={styles.startButton} onPress={startGame}>
              <Text style={styles.startButtonText}>{t('common.start')}</Text>
            </TouchableOpacity>
          </View>
        )}

        {gameState !== 'ready' && gameState !== 'gameover' && (
          <>
            {/* Score */}
            <View style={styles.scoreContainer}>
              <View style={styles.scoreItem}>
                <Text style={styles.scoreLabel}>
                  {t('games.simonMemory.round')}
                </Text>
                <Text style={styles.scoreValue}>{round}</Text>
              </View>
              <View style={styles.scoreItem}>
                <Text style={styles.scoreLabel}>
                  {t('games.simonMemory.score')}
                </Text>
                <Text style={styles.scoreValue}>{score}</Text>
              </View>
              <View style={styles.scoreItem}>
                <Text style={styles.scoreLabel}>
                  {t('games.simonMemory.length')}
                </Text>
                <Text style={styles.scoreValue}>{sequence.length}</Text>
              </View>
            </View>

            {/* Status */}
            <View style={styles.statusContainer}>
              <Text style={styles.statusText}>
                {gameState === 'showing' &&
                  t('games.simonMemory.watchingSequence')}
                {gameState === 'playing' &&
                  t('games.simonMemory.yourTurn', {
                    current: userSequence.length,
                    total: sequence.length,
                  })}
                {gameState === 'result' &&
                  t('games.simonMemory.correctNextRound')}
              </Text>
            </View>

            {/* Simon Buttons */}
            <View style={styles.simonContainer}>
              <View style={styles.simonRow}>
                {(['red', 'blue'] as SimonColor[]).map(color => (
                  <TouchableOpacity
                    key={color}
                    style={[
                      styles.simonButton,
                      {
                        backgroundColor:
                          flashingColor === color
                            ? SIMON_BUTTONS[color].activeColor
                            : SIMON_BUTTONS[color].normalColor,
                      },
                    ]}
                    onPress={() => handleColorPress(color)}
                    disabled={gameState !== 'playing'}
                  />
                ))}
              </View>
              <View style={styles.simonRow}>
                {(['green', 'yellow'] as SimonColor[]).map(color => (
                  <TouchableOpacity
                    key={color}
                    style={[
                      styles.simonButton,
                      {
                        backgroundColor:
                          flashingColor === color
                            ? SIMON_BUTTONS[color].activeColor
                            : SIMON_BUTTONS[color].normalColor,
                      },
                    ]}
                    onPress={() => handleColorPress(color)}
                    disabled={gameState !== 'playing'}
                  />
                ))}
              </View>
            </View>
          </>
        )}

        {gameState === 'gameover' && (
          <View style={styles.gameOverContainer}>
            <Text style={styles.gameOverTitle}>
              {t('games.simonMemory.gameOver')}
            </Text>
            <Text style={styles.finalScore}>{score}</Text>
            <Text style={styles.roundText}>
              {t('games.simonMemory.reachedRound', { round })}
            </Text>
            <Text style={styles.sequenceText}>
              Sequence length: {sequence.length}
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
    backgroundColor: '#9C27B0',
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
  scoreContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    backgroundColor: '#0a0a0a',
    borderRadius: 12,
    padding: 15,
    marginBottom: 15,
  },
  scoreItem: {
    alignItems: 'center',
  },
  scoreLabel: {
    color: '#999999',
    fontSize: 11,
    marginBottom: 5,
  },
  scoreValue: {
    color: '#9C27B0',
    fontSize: 20,
    fontWeight: 'bold',
  },
  statusContainer: {
    backgroundColor: '#0a0a0a',
    borderRadius: 8,
    padding: 12,
    marginBottom: 20,
  },
  statusText: {
    color: '#FFFFFF',
    fontSize: 14,
    textAlign: 'center',
    fontWeight: '600',
  },
  simonContainer: {
    gap: 15,
  },
  simonRow: {
    flexDirection: 'row',
    gap: 15,
  },
  simonButton: {
    flex: 1,
    aspectRatio: 1,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#000000',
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
    color: '#9C27B0',
    fontSize: 56,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  roundText: {
    color: '#CCCCCC',
    fontSize: 16,
    marginBottom: 5,
  },
  sequenceText: {
    color: '#999999',
    fontSize: 14,
    marginBottom: 30,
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

export default SimonMemoryCard;
