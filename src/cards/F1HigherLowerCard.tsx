import { MaterialIcons } from '@react-native-vector-icons/material-icons';
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Sound from 'react-native-sound';
import { useAd } from '../contexts/AdContext';
import { useTranslation } from '../hooks/useTranslation';
import {
  compareStats,
  DriverStats,
  getRandomDriverPair,
  saveHigherLowerAttempt,
  STAT_LABELS,
  StatCategory,
} from '../services/f1HigherLowerService';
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

type GameState = 'playing' | 'gameover';

interface F1HigherLowerCardProps {
  onGameStateChange?: (isPlaying: boolean) => void;
  onStopGameRef?: (stopFn: (() => void) | null) => void;
  difficulty?: 'easy' | 'hard';
}

const F1HigherLowerCard: React.FC<F1HigherLowerCardProps> = ({
  onGameStateChange,
  onStopGameRef,
  difficulty = 'easy',
}) => {
  const { t } = useTranslation();
  const { showInterstitialAdGlobal } = useAd();
  const [gameState, setGameState] = useState<GameState>('playing');
  const [driver1, setDriver1] = useState<DriverStats | null>(null);
  const [driver2, setDriver2] = useState<DriverStats | null>(null);
  const [statCategory, setStatCategory] = useState<StatCategory>('raceWins');
  const [showResult, setShowResult] = useState(false);
  const [score, setScore] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<
    'higher' | 'lower' | null
  >(null);

  const revealTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const startEventSavedRef = useRef(false);

  const clearRevealTimeout = useCallback(() => {
    if (revealTimeoutRef.current) {
      clearTimeout(revealTimeoutRef.current);
      revealTimeoutRef.current = null;
    }
  }, []);

  const stopGame = useCallback(() => {
    clearRevealTimeout();
    // Keep the screen usable if the parent calls "stop" while still visible:
    // reset to a fresh playing state instead of showing an idle screen.
    setGameState('playing');
    setScore(0);
    setShowResult(false);
    setSelectedAnswer(null);
    startEventSavedRef.current = false;
    loadNewQuestion();
  }, []);

  const startGame = () => {
    clearRevealTimeout();
    setGameState('playing');
    setScore(0);
    loadNewQuestion();
  };

  // Initialize game immediately - start in playing state
  useEffect(() => {
    setGameState('playing');
    setScore(0);
    loadNewQuestion();
    return () => {
      clearRevealTimeout();
    };
  }, []);

  const loadNewQuestion = () => {
    const { d1, d2, category } = pickNonTieQuestion();
    setDriver1(d1);
    setDriver2(d2);
    setStatCategory(category);
    setShowResult(false);
    setSelectedAnswer(null);
  };

  const pickNonTieQuestion = (
    seededDriver1?: DriverStats
  ): { d1: DriverStats; d2: DriverStats; category: StatCategory } => {
    // Avoid tie questions (same stat value), because they feel unfair/ambiguous.
    // We retry a few times; with this dataset it's extremely likely to find a non-tie quickly.
    const MAX_ATTEMPTS = 40;

    const allowedCategories: StatCategory[] =
      difficulty === 'easy'
        ? ['championships', 'raceWins']
        : ['podiums', 'poles', 'raceStarts'];

    for (let i = 0; i < MAX_ATTEMPTS; i += 1) {
      const category =
        allowedCategories[Math.floor(Math.random() * allowedCategories.length)];

      let d1: DriverStats;
      let d2: DriverStats;

      if (seededDriver1) {
        d1 = seededDriver1;
        // getRandomDriverPair returns 2 distinct drivers; use the first as candidate
        const [candidate] = getRandomDriverPair();
        d2 = candidate.name === d1.name ? getRandomDriverPair()[0] : candidate;
      } else {
        const [a, b] = getRandomDriverPair();
        d1 = a;
        d2 = b;
      }

      if (d1.name === d2.name) continue;
      if (d1[category] === d2[category]) continue;

      return { d1, d2, category };
    }

    // Fallback: return whatever (should be extremely rare)
    const [d1, d2] = getRandomDriverPair();
    const category =
      allowedCategories[Math.floor(Math.random() * allowedCategories.length)];
    return { d1, d2, category };
  };

  useEffect(() => {
    onStopGameRef?.(stopGame);
    return () => onStopGameRef?.(null);
  }, [onStopGameRef, stopGame]);

  useEffect(() => {
    onGameStateChange?.(gameState === 'playing');
  }, [gameState, onGameStateChange]);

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
      playBundledSound('correct.mp3').catch(() => {});
      setScore(prev => prev + 1);

      // Load next question after 2.5 seconds - driver2 becomes driver1
      clearRevealTimeout();
      revealTimeoutRef.current = setTimeout(() => {
        const { d1, d2, category } = pickNonTieQuestion(driver2); // Winner stays!
        setDriver1(d1);
        setDriver2(d2);
        setStatCategory(category);
        setShowResult(false);
        setSelectedAnswer(null);
      }, 2500);
    } else {
      playBundledSound('wrong.mp3').catch(() => {});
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

  const categoryLabel = useMemo(
    () =>
      t(`games.f1HigherLower.categories.${statCategory}`, {
        defaultValue: STAT_LABELS[statCategory],
      }),
    [statCategory, t]
  );

  const isCorrect = useMemo(() => {
    if (!showResult || !driver1 || !driver2 || !selectedAnswer) return null;
    return compareStats(driver1, driver2, statCategory, selectedAnswer);
  }, [driver1, driver2, selectedAnswer, showResult, statCategory]);

  return (
    <View style={styles.cardContainer}>
      <View style={styles.card}>
        <View style={styles.centerBlock}>
          {/* Top bar */}
          <View style={styles.topBar}>
            <View style={styles.topBarLeft}>
              <Text style={styles.title}>
                {t('knowledgeGamesScreen.higherOrLower')}
              </Text>
              <Text style={styles.subtitle}>
                {t('games.f1HigherLower.subtitle')}
              </Text>
            </View>
            <View style={styles.topBarRight}>
              <Text style={styles.scoreLabel}>{t('common.score')}</Text>
              <Text
                style={styles.scoreValue}
                accessibilityLabel={`Score ${score}`}
              >
                {score}
              </Text>
            </View>
          </View>

          {/* Main */}
          <View style={styles.main}>
            <Text style={styles.categoryLabel}>{categoryLabel}</Text>

            {gameState === 'gameover' ? (
              <View style={styles.gameOver}>
                <Text style={styles.gameOverTitle}>{t('common.gameOver')}</Text>
                <Text style={styles.finalScore}>{score}</Text>
                <Text style={styles.gameOverSubtitle}>
                  {score === 0
                    ? t('games.f1HigherLower.gameOverSubtitles.zero')
                    : score < 5
                    ? t('games.f1HigherLower.gameOverSubtitles.low')
                    : score < 10
                    ? t('games.f1HigherLower.gameOverSubtitles.mid')
                    : t('games.f1HigherLower.gameOverSubtitles.high')}
                </Text>

                <TouchableOpacity
                  style={styles.primaryButton}
                  onPress={handleReset}
                  accessibilityRole="button"
                  accessibilityLabel={t('common.playAgain')}
                >
                  <Text style={styles.primaryButtonText}>
                    {t('common.playAgain')}
                  </Text>
                </TouchableOpacity>
              </View>
            ) : (
              <View style={styles.compareRow}>
                <View style={styles.driverCol}>
                  <Text style={styles.driverLabel} numberOfLines={1}>
                    {driver1 ? `${driver1.flag} ${driver1.name}` : '—'}
                  </Text>
                  <Text style={styles.statValue}>
                    {driver1 ? driver1[statCategory] : '—'}
                  </Text>
                </View>

                <View style={styles.vsDivider}>
                  <Text style={styles.vsText}>{t('common.vs')}</Text>
                </View>

                <View style={styles.driverCol}>
                  <Text style={styles.driverLabel} numberOfLines={1}>
                    {driver2 ? `${driver2.flag} ${driver2.name}` : '—'}
                  </Text>
                  <Text
                    style={[
                      styles.statValue,
                      showResult ? styles.revealed : styles.hidden,
                    ]}
                  >
                    {driver2 ? (showResult ? driver2[statCategory] : '?') : '—'}
                  </Text>
                </View>
              </View>
            )}

            {/* Feedback (minimal) */}
            {gameState !== 'gameover' && showResult && isCorrect !== null && (
              <Text
                style={[
                  styles.feedbackText,
                  isCorrect ? styles.feedbackGoodText : styles.feedbackBadText,
                ]}
                accessibilityLiveRegion="polite"
              >
                {isCorrect ? t('common.correct') : t('common.wrong')}
              </Text>
            )}
          </View>

          {/* Actions */}
          {gameState === 'playing' && (
            <View style={styles.actions}>
              <TouchableOpacity
                style={[
                  styles.actionButton,
                  styles.higherButton,
                  showResult && styles.actionButtonDisabled,
                ]}
                onPress={() => handleGuess('higher')}
                disabled={showResult}
                accessibilityRole="button"
                accessibilityLabel={t('common.higher')}
              >
                <MaterialIcons name="north" size={20} color="#ecf0f1" />
                <Text style={[styles.actionText, styles.higherText]}>
                  {t('common.higher').toUpperCase()}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.actionButton,
                  styles.lowerButton,
                  showResult && styles.actionButtonDisabled,
                ]}
                onPress={() => handleGuess('lower')}
                disabled={showResult}
                accessibilityRole="button"
                accessibilityLabel={t('common.lower')}
              >
                <MaterialIcons name="south" size={20} color="#ecf0f1" />
                <Text style={[styles.actionText, styles.lowerText]}>
                  {t('common.lower').toUpperCase()}
                </Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  cardContainer: {
    flex: 1,
    backgroundColor: '#050507',
  },
  card: {
    flex: 1,
    paddingHorizontal: 18,
    paddingTop: 18,
    paddingBottom: 16,
  },
  centerBlock: {
    flex: 1,
    justifyContent: 'center',
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: 40,
  },
  topBarLeft: {
    flex: 1,
    paddingRight: 12,
  },
  topBarRight: {
    alignItems: 'flex-end',
  },
  title: {
    color: '#ecf0f1',
    fontSize: 16,
    fontWeight: '700',
  },
  subtitle: {
    color: 'rgba(244,245,247,0.65)',
    fontSize: 12,
    marginTop: 4,
  },
  scoreLabel: {
    color: 'rgba(244,245,247,0.45)',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1.2,
  },
  scoreValue: {
    color: '#ecf0f1',
    fontSize: 18,
    fontWeight: '800',
    marginTop: 2,
  },
  main: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  categoryLabel: {
    color: 'rgba(244,245,247,0.55)',
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    marginBottom: 16,
  },
  compareRow: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
  },
  driverCol: {
    flex: 1,
    alignItems: 'center',
  },
  driverLabel: {
    color: 'rgba(244,245,247,0.85)',
    fontSize: 12,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 10,
  },
  statValue: {
    color: '#ecf0f1',
    fontSize: 44,
    fontWeight: '900',
    letterSpacing: -0.5,
  },
  hidden: {
    color: 'rgba(244,245,247,0.30)',
  },
  revealed: {
    color: '#ecf0f1',
  },
  vsDivider: {
    width: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  vsText: {
    color: 'rgba(244,245,247,0.45)',
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  actions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 40,
  },
  actionButton: {
    flex: 1,
    height: 52,
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
  },
  actionButtonDisabled: {
    opacity: 0.55,
  },
  higherButton: {
    backgroundColor: '#8A2BE2',
    borderColor: '#8A2BE2',
  },
  lowerButton: {
    backgroundColor: '#E10600',
    borderColor: '#C10500',
  },
  actionText: {
    fontSize: 14,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  feedbackText: {
    marginTop: 14,
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.4,
  },
  feedbackGoodText: {
    color: '#58E6B6',
  },
  feedbackBadText: {
    color: '#FF8A8A',
  },
  higherText: {
    color: '#ecf0f1',
  },
  lowerText: {
    color: '#ecf0f1',
  },
  gameOver: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 10,
  },
  gameOverTitle: {
    color: '#ecf0f1',
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 6,
  },
  finalScore: {
    color: '#ecf0f1',
    fontSize: 52,
    fontWeight: '900',
    letterSpacing: -1,
  },
  gameOverSubtitle: {
    color: 'rgba(244,245,247,0.7)',
    fontSize: 13,
    fontWeight: '600',
    marginTop: 4,
    marginBottom: 18,
    textAlign: 'center',
  },
  primaryButton: {
    height: 52,
    borderRadius: 16,
    paddingHorizontal: 22,
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.14)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryButtonText: {
    color: '#ecf0f1',
    fontSize: 14,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
});

export default F1HigherLowerCard;
