import React, { useCallback, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

// F1 Quiz Questions
const QUIZ_QUESTIONS = [
  {
    question: "Which team has won the most F1 Constructors' Championships?",
    options: ['Ferrari', 'Mercedes', 'Red Bull', 'McLaren'],
    correct: 0,
  },
  {
    question: 'How many drivers are on the F1 grid?',
    options: ['18', '20', '22', '24'],
    correct: 1,
  },
  {
    question: "Which circuit is known as 'The Cathedral of Speed'?",
    options: ['Monaco', 'Spa', 'Monza', 'Silverstone'],
    correct: 2,
  },
  {
    question: 'What does DRS stand for?',
    options: [
      'Drag Reduction System',
      'Dynamic Racing System',
      'Downforce Reduction System',
      'Driver Racing System',
    ],
    correct: 0,
  },
  {
    question: 'Which country hosts the Monaco Grand Prix?',
    options: ['France', 'Italy', 'Monaco', 'Spain'],
    correct: 2,
  },
  {
    question: 'How many races are in the 2024 F1 season?',
    options: ['22', '23', '24', '25'],
    correct: 2,
  },
  {
    question: 'Which flag indicates a safety car?',
    options: ['Yellow', 'Red', 'Blue', 'Green'],
    correct: 0,
  },
  {
    question: 'What is the minimum weight of an F1 car?',
    options: ['700kg', '750kg', '800kg', '850kg'],
    correct: 2,
  },
  {
    question: 'Which driver has the most F1 championships?',
    options: [
      'Michael Schumacher',
      'Ayrton Senna',
      'Sebastian Vettel',
      'Alain Prost',
    ],
    correct: 0,
  },
  {
    question: 'What does FIA stand for?',
    options: [
      "Federation Internationale de l'Automobile",
      'Formula International Association',
      'Federation of International Auto',
      'Formula International Auto',
    ],
    correct: 0,
  },
];

type GameState = 'idle' | 'playing' | 'result';

const F1QuizCard: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>('idle');
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [score, setScore] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [showResult, setShowResult] = useState(false);

  const startQuiz = useCallback(() => {
    setGameState('playing');
    setCurrentQuestion(0);
    setScore(0);
    setSelectedAnswer(null);
    setShowResult(false);
  }, []);

  const selectAnswer = useCallback(
    (answerIndex: number) => {
      if (showResult) return;

      setSelectedAnswer(answerIndex);
      setShowResult(true);

      if (answerIndex === QUIZ_QUESTIONS[currentQuestion].correct) {
        setScore(prev => prev + 1);
      }

      // Move to next question after 2 seconds
      setTimeout(() => {
        if (currentQuestion < QUIZ_QUESTIONS.length - 1) {
          setCurrentQuestion(prev => prev + 1);
          setSelectedAnswer(null);
          setShowResult(false);
        } else {
          // Quiz finished
          setGameState('result');

          // Reset after 5 seconds
          setTimeout(() => {
            setGameState('idle');
          }, 5000);
        }
      }, 2000);
    },
    [currentQuestion, score, showResult]
  );

  const handlePress = useCallback(() => {
    if (gameState === 'idle') {
      startQuiz();
    }
    // Do nothing for other states - let auto-reset handle it
  }, [gameState, startQuiz]);

  const getDisplayText = () => {
    switch (gameState) {
      case 'idle':
        return 'TAP TO START QUIZ';
      case 'playing':
        return `Question ${currentQuestion + 1}/${QUIZ_QUESTIONS.length}`;
      case 'result':
        return `Score: ${score}/${QUIZ_QUESTIONS.length}`;
      default:
        return '';
    }
  };

  const getSubText = () => {
    if (gameState === 'result') {
      const percentage = Math.round((score / QUIZ_QUESTIONS.length) * 100);
      if (percentage >= 80) {
        return '🏆 F1 Expert!';
      } else if (percentage >= 60) {
        return '👍 Good knowledge!';
      } else {
        return '📚 Study more F1!';
      }
    }
    return '';
  };

  const getAnswerStyle = (index: number) => {
    if (!showResult) return styles.answerButton;

    const isCorrect = index === QUIZ_QUESTIONS[currentQuestion].correct;
    const isSelected = index === selectedAnswer;

    if (isCorrect) {
      return [styles.answerButton, styles.correctAnswer];
    } else if (isSelected && !isCorrect) {
      return [styles.answerButton, styles.wrongAnswer];
    }
    return styles.answerButton;
  };

  return (
    <View style={styles.cardContainer}>
      <TouchableOpacity
        onPress={handlePress}
        activeOpacity={0.9}
        style={styles.card}
        disabled={gameState !== 'idle'}
      >
        {/* Title */}
        <View style={styles.header}>
          <Text style={styles.title}>🧠 F1 QUIZ CHALLENGE</Text>
        </View>

        {/* Main Display */}
        <View style={styles.mainDisplay}>
          <Text style={styles.displayText}>{getDisplayText()}</Text>

          {gameState === 'playing' && (
            <View style={styles.questionContainer}>
              <Text style={styles.questionText}>
                {QUIZ_QUESTIONS[currentQuestion].question}
              </Text>

              <View style={styles.answersContainer}>
                {QUIZ_QUESTIONS[currentQuestion].options.map(
                  (option, index) => (
                    <TouchableOpacity
                      key={index}
                      style={getAnswerStyle(index)}
                      onPress={() => selectAnswer(index)}
                      disabled={showResult}
                    >
                      <Text style={styles.answerText}>{option}</Text>
                    </TouchableOpacity>
                  )
                )}
              </View>
            </View>
          )}

          {gameState === 'result' && (
            <Text style={styles.subText}>{getSubText()}</Text>
          )}
        </View>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  cardContainer: {
    marginVertical: 8,
  },
  card: {
    backgroundColor: '#000000',
    borderRadius: 16,
    padding: 20,
    minHeight: 300,
    borderWidth: 2,
    borderColor: '#00FF00',
  },
  header: {
    alignItems: 'center',
    marginBottom: 20,
  },
  title: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
    letterSpacing: 1.5,
  },
  mainDisplay: {
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 120,
    marginBottom: 20,
  },
  displayText: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 15,
  },
  questionContainer: {
    width: '100%',
    alignItems: 'center',
  },
  questionText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 20,
    lineHeight: 22,
  },
  answersContainer: {
    width: '100%',
    gap: 10,
  },
  answerButton: {
    backgroundColor: '#1a1a1a',
    borderRadius: 8,
    padding: 12,
    borderWidth: 2,
    borderColor: '#333333',
  },
  correctAnswer: {
    backgroundColor: '#00AA00',
    borderColor: '#00FF00',
  },
  wrongAnswer: {
    backgroundColor: '#AA0000',
    borderColor: '#FF0000',
  },
  answerText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  subText: {
    color: '#00FF00',
    fontSize: 18,
    fontWeight: 'bold',
    marginTop: 10,
    textAlign: 'center',
  },
});

export default F1QuizCard;
