import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useAd } from '../contexts/AdContext';
import { useTranslation } from '../hooks/useTranslation';
import {
  generateYearOptions,
  getRandomTeammateQuestion,
  saveTeammateTimelineAttempt,
  TeammateRelationship,
} from '../services/f1TeammateTimelineService';

type GameState = 'idle' | 'playing' | 'complete';

const F1TeammateTimelineCard: React.FC = () => {
  const { t } = useTranslation();
  const { showInterstitialAdGlobal } = useAd();
  const [gameState, setGameState] = useState<GameState>('idle');
  const [question, setQuestion] = useState<TeammateRelationship | null>(null);
  const [yearOptions, setYearOptions] = useState<number[]>([]);
  const [selectedYear, setSelectedYear] = useState<number | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [score, setScore] = useState(0);
  const [round, setRound] = useState(1);
  const maxRounds = 5;
  const hasSavedRef = React.useRef(false);

  // Save attempt when game completes
  useEffect(() => {
    if (gameState === 'complete' && !hasSavedRef.current) {
      hasSavedRef.current = true;
      saveTeammateTimelineAttempt(score);
      // Show interstitial ad after game finishes
      showInterstitialAdGlobal().catch(() => {
        // Silently handle errors
      });
    } else if (gameState === 'idle') {
      hasSavedRef.current = false;
    }
  }, [gameState, score, showInterstitialAdGlobal]);

  const startGame = () => {
    setGameState('playing');
    setScore(0);
    setRound(1);
    loadNewQuestion();
  };

  const loadNewQuestion = () => {
    const newQuestion = getRandomTeammateQuestion();
    const options = generateYearOptions(newQuestion.startYear);
    setQuestion(newQuestion);
    setYearOptions(options);
    setSelectedYear(null);
    setShowResult(false);
  };

  const handleYearSelect = (year: number) => {
    if (showResult || gameState !== 'playing') return;

    setSelectedYear(year);
    setShowResult(true);

    if (question && year === question.startYear) {
      setScore(score + 1);
    }

    // Next question after 2 seconds
    setTimeout(() => {
      if (round < maxRounds) {
        setRound(round + 1);
        loadNewQuestion();
      } else {
        setGameState('complete');
      }
    }, 2500);
  };

  const handleRestart = () => {
    startGame();
  };

  const getButtonStyle = (year: number) => {
    if (!showResult) {
      return selectedYear === year
        ? styles.optionButtonSelected
        : styles.optionButton;
    }

    if (question && year === question.startYear) {
      return [styles.optionButton, styles.optionButtonCorrect];
    } else if (selectedYear === year) {
      return [styles.optionButton, styles.optionButtonWrong];
    }

    return styles.optionButton;
  };

  return (
    <View style={styles.cardContainer}>
      <View style={styles.card}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>
            {t('knowledgeGamesScreen.teammateTimeline')}
          </Text>
          <Text style={styles.subtitle}>
            {t('games.f1TeammateTimeline.subtitle')}
          </Text>
          {gameState === 'playing' && (
            <Text style={styles.roundText}>
              Round {round}/{maxRounds}
            </Text>
          )}
        </View>

        {/* Idle Screen */}
        {gameState === 'idle' && (
          <View style={styles.idleContainer}>
            <Text style={styles.idleTitle}>{t('common.howToPlay')}</Text>
            <Text style={styles.idleText}>
              {t('games.f1TeammateTimeline.instructions', { maxRounds })}
            </Text>
            <TouchableOpacity style={styles.startButton} onPress={startGame}>
              <Text style={styles.startButtonText}>{t('common.start')}</Text>
            </TouchableOpacity>
          </View>
        )}

        {gameState === 'playing' && question && (
          <>
            {/* Question */}
            <View style={styles.questionContainer}>
              <View style={styles.driversRow}>
                <View style={styles.driverBox}>
                  <Text style={styles.driverName}>{question.driver1}</Text>
                </View>
                <Text style={styles.plusSign}>+</Text>
                <View style={styles.driverBox}>
                  <Text style={styles.driverName}>{question.driver2}</Text>
                </View>
              </View>

              <View style={styles.teamBadge}>
                <Text style={styles.teamText}>{question.team}</Text>
              </View>

              <Text style={styles.questionText}>
                {t('games.f1TeammateTimeline.question')}
              </Text>
            </View>

            {/* Year Options */}
            <View style={styles.optionsContainer}>
              {yearOptions.map(year => (
                <TouchableOpacity
                  key={year}
                  style={getButtonStyle(year)}
                  onPress={() => handleYearSelect(year)}
                  disabled={showResult}
                >
                  <Text style={styles.optionText}>{year}</Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Result Feedback */}
            {showResult && question && (
              <View style={styles.resultFeedback}>
                <Text style={styles.feedbackText}>
                  {selectedYear === question.startYear
                    ? '✅ Correct!'
                    : '❌ Wrong!'}
                </Text>
                <Text style={styles.answerText}>
                  They were teammates from {question.years}
                </Text>
              </View>
            )}

            {/* Score */}
            <View style={styles.scoreContainer}>
              <Text style={styles.scoreText}>
                Score: {score}/{round}
              </Text>
            </View>
          </>
        )}

        {/* Final Results */}
        {gameState === 'complete' && (
          <View style={styles.finalContainer}>
            <Text style={styles.finalTitle}>🏁 Game Complete!</Text>
            <Text style={styles.finalScore}>
              {score}/{maxRounds}
            </Text>
            <Text style={styles.finalPercentage}>
              {Math.round((score / maxRounds) * 100)}% Correct
            </Text>
            <TouchableOpacity
              style={styles.playAgainButton}
              onPress={handleRestart}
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
  roundText: {
    color: '#9B59B6',
    fontSize: 14,
    fontWeight: 'bold',
    marginTop: 8,
  },
  questionContainer: {
    backgroundColor: '#0a0a0a',
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#333333',
  },
  driversRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 15,
    gap: 10,
  },
  driverBox: {
    backgroundColor: '#2a2a2a',
    borderRadius: 8,
    padding: 12,
    flex: 1,
  },
  driverName: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  plusSign: {
    color: '#9B59B6',
    fontSize: 24,
    fontWeight: 'bold',
  },
  teamBadge: {
    backgroundColor: '#9B59B6',
    borderRadius: 8,
    padding: 10,
    alignSelf: 'center',
    marginBottom: 15,
  },
  teamText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
  },
  questionText: {
    color: '#CCCCCC',
    fontSize: 14,
    textAlign: 'center',
    fontStyle: 'italic',
  },
  optionsContainer: {
    gap: 12,
    marginBottom: 20,
  },
  optionButton: {
    backgroundColor: '#2a2a2a',
    borderRadius: 12,
    padding: 16,
    borderWidth: 2,
    borderColor: '#444444',
    alignItems: 'center',
  },
  optionButtonSelected: {
    backgroundColor: '#3a3a4a',
    borderColor: '#9B59B6',
  },
  optionButtonCorrect: {
    backgroundColor: '#1a4d1a',
    borderColor: '#4CAF50',
  },
  optionButtonWrong: {
    backgroundColor: '#5a1616',
    borderColor: '#F44336',
  },
  optionText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  resultFeedback: {
    backgroundColor: '#0a0a0a',
    borderRadius: 8,
    padding: 15,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: '#333333',
  },
  feedbackText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 8,
  },
  answerText: {
    color: '#CCCCCC',
    fontSize: 13,
    textAlign: 'center',
  },
  scoreContainer: {
    alignItems: 'center',
  },
  scoreText: {
    color: '#9B59B6',
    fontSize: 16,
    fontWeight: 'bold',
  },
  finalContainer: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  finalTitle: {
    color: '#FFFFFF',
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 20,
  },
  finalScore: {
    color: '#9B59B6',
    fontSize: 48,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  finalPercentage: {
    color: '#CCCCCC',
    fontSize: 18,
    marginBottom: 30,
  },
  playAgainButton: {
    backgroundColor: '#9B59B6',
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
    backgroundColor: '#9B59B6',
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 50,
    shadowColor: '#9B59B6',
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

export default F1TeammateTimelineCard;
