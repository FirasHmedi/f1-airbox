import React, { useCallback, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Sound from 'react-native-sound';
import { useAd } from '../contexts/AdContext';
import { useTranslation } from '../hooks/useTranslation';
import { saveQuizAttempt } from '../services/f1QuizService';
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

type QuizQuestion = {
  id: string;
  question: string;
  options: string[];
  correct: number;
};

// All F1 Quiz Questions (50 total) - English source of truth (localized at render)
// NOTE: IDs are stable (q01..q50) to avoid collisions and to make localization easy.
const RAW_QUIZ_QUESTIONS: Omit<QuizQuestion, 'id'>[] = [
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
  {
    question: "Which driver was known as 'The Iceman'?",
    options: [
      'Mika Häkkinen',
      'Kimi Räikkönen',
      'Valtteri Bottas',
      'Nico Rosberg',
    ],
    correct: 1,
  },
  {
    question: 'Who was the first woman to score points in F1?',
    options: [
      'Maria Teresa de Filippis',
      'Lella Lombardi',
      'Desiré Wilson',
      'Giovanna Amati',
    ],
    correct: 1,
  },
  {
    question: "Which circuit is known for its famous 'S' curves?",
    options: ['Monaco', 'Suzuka', 'Silverstone', 'Interlagos'],
    correct: 1,
  },
  {
    question: 'Who was the youngest driver to start an F1 race?',
    options: [
      'Sebastian Vettel',
      'Max Verstappen',
      'Fernando Alonso',
      'Kimi Räikkönen',
    ],
    correct: 1,
  },
  {
    question: 'Which driver won the Monaco Grand Prix a record 6 times?',
    options: [
      'Ayrton Senna',
      'Michael Schumacher',
      'Lewis Hamilton',
      'Alain Prost',
    ],
    correct: 0,
  },
  {
    question: 'What is the name of the tire supplier for F1 as of 2024?',
    options: ['Pirelli', 'Michelin', 'Bridgestone', 'Goodyear'],
    correct: 0,
  },
  {
    question: 'Which driver has the most pole positions in F1 history?',
    options: [
      'Michael Schumacher',
      'Ayrton Senna',
      'Lewis Hamilton',
      'Sebastian Vettel',
    ],
    correct: 2,
  },
  {
    question:
      'Who was the first American driver to win the F1 World Championship?',
    options: ['Mario Andretti', 'Phil Hill', 'Dan Gurney', 'Richie Ginther'],
    correct: 1,
  },
  {
    question: 'Which circuit hosts the Belgian Grand Prix?',
    options: [
      'Circuit de Spa-Francorchamps',
      'Circuit Paul Ricard',
      'Nürburgring',
      'Zandvoort',
    ],
    correct: 0,
  },
  {
    question:
      'Who won the 2008 Brazilian GP by passing Timo Glock on the last corner?',
    options: [
      'Lewis Hamilton',
      'Kimi Räikkönen',
      'Fernando Alonso',
      'Sebastian Vettel',
    ],
    correct: 0,
  },
  {
    question: "Which driver was known as 'The Professor'?",
    options: [
      'Alain Prost',
      'Niki Lauda',
      'Jackie Stewart',
      'Emerson Fittipaldi',
    ],
    correct: 0,
  },
  {
    question:
      'Who was the first driver to win back-to-back F1 World Championships?',
    options: [
      'Juan Manuel Fangio',
      'Alberto Ascari',
      'Jack Brabham',
      'Jim Clark',
    ],
    correct: 1,
  },
  {
    question: 'Which city hosts the Monaco Grand Prix?',
    options: ['Monte Carlo', 'Nice', 'Cannes', 'Marseille'],
    correct: 0,
  },
  {
    question: 'Who was the first driver to win an F1 Grand Prix for Williams?',
    options: ['Alan Jones', 'Clay Regazzoni', 'Keke Rosberg', 'Nigel Mansell'],
    correct: 1,
  },
  {
    question: 'Who is the only driver to win Monaco GP, Indy 500, and Le Mans?',
    options: ['Mario Andretti', 'Jim Clark', 'Graham Hill', 'Jackie Stewart'],
    correct: 2,
  },
  {
    question:
      'Who is the only driver to win F1 World Championship and Indy 500 in same year?',
    options: [
      'Mario Andretti',
      'Emerson Fittipaldi',
      'Jacques Villeneuve',
      'Jim Clark',
    ],
    correct: 3,
  },
  {
    question:
      'Who is the only driver to win an F1 Grand Prix in a car bearing his own name?',
    options: ['Bruce McLaren', 'Jack Brabham', 'John Surtees', 'Dan Gurney'],
    correct: 1,
  },
  {
    question: 'Which circuit was home of the French GP from 1991 to 2008?',
    options: ['Paul Ricard', 'Magny-Cours', 'Le Mans', 'Dijon-Prenois'],
    correct: 1,
  },
  {
    question:
      'Which driver famously came out of retirement to win the 1982 F1 World Championship?',
    options: ['Niki Lauda', 'Keke Rosberg', 'Alan Jones', 'Mario Andretti'],
    correct: 1,
  },
  {
    question:
      'Who won the 1976 F1 World Championship after a near-fatal crash?',
    options: [
      'Niki Lauda',
      'James Hunt',
      'Mario Andretti',
      'Emerson Fittipaldi',
    ],
    correct: 1,
  },
  {
    question:
      'Which team has competed in all F1 World Championships in the 20th century?',
    options: ['McLaren', 'Ferrari', 'Williams', 'Lotus'],
    correct: 1,
  },
  {
    question: 'What is the maximum number of cars that can start an F1 race?',
    options: ['20', '22', '24', '26'],
    correct: 0,
  },
  {
    question: 'Which driver holds the record for most consecutive race wins?',
    options: [
      'Sebastian Vettel',
      'Lewis Hamilton',
      'Michael Schumacher',
      'Nico Rosberg',
    ],
    correct: 0,
  },
  {
    question: 'In which country is the Circuit of the Americas located?',
    options: ['Canada', 'United States', 'Mexico', 'Brazil'],
    correct: 1,
  },
  {
    question: 'What is the minimum age requirement to compete in F1?',
    options: ['16', '17', '18', '21'],
    correct: 2,
  },
  {
    question: 'Which driver won the 1994 F1 World Championship?',
    options: [
      'Damon Hill',
      'Michael Schumacher',
      'Gerhard Berger',
      'Jean Alesi',
    ],
    correct: 1,
  },
  {
    question: "Which team is known as 'The Prancing Horse'?",
    options: ['Ferrari', 'McLaren', 'Williams', 'Lotus'],
    correct: 0,
  },
  {
    question: 'Who was the first driver to win 100 Grand Prix?',
    options: [
      'Lewis Hamilton',
      'Michael Schumacher',
      'Ayrton Senna',
      'Alain Prost',
    ],
    correct: 0,
  },
  {
    question: "Which circuit is known as 'The Cathedral of Speed'?",
    options: ['Monza', 'Silverstone', 'Spa-Francorchamps', 'Monaco'],
    correct: 0,
  },
  {
    question:
      'Who was the first driver to win a Grand Prix for Red Bull Racing?',
    options: [
      'Sebastian Vettel',
      'Mark Webber',
      'David Coulthard',
      'Christian Klien',
    ],
    correct: 0,
  },
  {
    question: 'Which driver won the 2007 F1 World Championship?',
    options: [
      'Lewis Hamilton',
      'Fernando Alonso',
      'Kimi Räikkönen',
      'Felipe Massa',
    ],
    correct: 2,
  },
  {
    question: "What does 'SC' stand for in F1?",
    options: [
      'Safety Car',
      'Speed Control',
      'Start Control',
      'Steering Control',
    ],
    correct: 0,
  },
  {
    question: 'Which driver won the 2012 F1 World Championship?',
    options: [
      'Fernando Alonso',
      'Sebastian Vettel',
      'Lewis Hamilton',
      'Kimi Räikkönen',
    ],
    correct: 1,
  },
  {
    question:
      'Who was the first driver to win a Grand Prix for Mercedes (modern era)?',
    options: [
      'Lewis Hamilton',
      'Nico Rosberg',
      'Michael Schumacher',
      'Valtteri Bottas',
    ],
    correct: 1,
  },
  {
    question: "Which circuit is known for its 'Parabolica' corner?",
    options: ['Monza', 'Silverstone', 'Spa-Francorchamps', 'Suzuka'],
    correct: 0,
  },
  {
    question: 'Who won the 2016 F1 World Championship?',
    options: [
      'Lewis Hamilton',
      'Nico Rosberg',
      'Sebastian Vettel',
      'Daniel Ricciardo',
    ],
    correct: 1,
  },
  {
    question: "Which driver is known as 'The Flying Finn'?",
    options: [
      'Mika Häkkinen',
      'Kimi Räikkönen',
      'Valtteri Bottas',
      'Heikki Kovalainen',
    ],
    correct: 0,
  },
  {
    question: "What does 'VSC' stand for in F1?",
    options: [
      'Virtual Safety Car',
      'Variable Speed Control',
      'Vehicle Safety Control',
      'Velocity Speed Control',
    ],
    correct: 0,
  },
  {
    question: 'Which driver won the 2021 F1 World Championship?',
    options: [
      'Lewis Hamilton',
      'Max Verstappen',
      'Valtteri Bottas',
      'Sergio Perez',
    ],
    correct: 1,
  },
  {
    question: 'Who was the first driver to win a Grand Prix for McLaren?',
    options: ['Emerson Fittipaldi', 'James Hunt', 'Niki Lauda', 'Alain Prost'],
    correct: 0,
  },
  {
    question: "Which circuit is known for its 'Copse' corner?",
    options: ['Silverstone', 'Monza', 'Spa-Francorchamps', 'Monaco'],
    correct: 0,
  },
  {
    question: 'Which driver is known as "The Honey Badger"?',
    options: [
      'Daniel Ricciardo',
      'Lando Norris',
      'Pierre Gasly',
      'Esteban Ocon',
    ],
    correct: 0,
  },
  {
    question: "What does 'ERS' stand for in F1?",
    options: [
      'Energy Recovery System',
      'Electronic Racing System',
      'Engine Response System',
      'Enhanced Racing System',
    ],
    correct: 0,
  },
  {
    question: 'Who won the first-ever F1 World Championship in 1950?',
    options: [
      'Juan Manuel Fangio',
      'Giuseppe Farina',
      'Alberto Ascari',
      'Stirling Moss',
    ],
    correct: 1,
  },
  {
    question: 'Which team is known as "The Silver Arrows"?',
    options: ['McLaren', 'Mercedes', 'Williams', 'Red Bull Racing'],
    correct: 1,
  },
  {
    question: 'Which circuit is known for its "Eau Rouge" corner?',
    options: ['Monza', 'Silverstone', 'Spa-Francorchamps', 'Suzuka'],
    correct: 2,
  },
  {
    question: 'In what year was the first official F1 World Championship held?',
    options: ['1948', '1950', '1952', '1954'],
    correct: 1,
  },
  {
    question: 'Which driver won the 2022 F1 World Championship?',
    options: [
      'Lewis Hamilton',
      'Max Verstappen',
      'Charles Leclerc',
      'George Russell',
    ],
    correct: 1,
  },
  {
    question: 'Which driver won the 2023 F1 World Championship?',
    options: [
      'Lewis Hamilton',
      'Max Verstappen',
      'Charles Leclerc',
      'Sergio Perez',
    ],
    correct: 1,
  },
];

const EASY_QUIZ_QUESTION_TEXTS = new Set<string>([
  "Which team has won the most F1 Constructors' Championships?",
  'How many drivers are on the F1 grid?',
  "Which circuit is known as 'The Cathedral of Speed'?",
  'What does DRS stand for?',
  'Which country hosts the Monaco Grand Prix?',
  'Which flag indicates a safety car?',
  'What is the minimum weight of an F1 car?',
  'What does FIA stand for?',
  "Which driver was known as 'The Iceman'?",
  'Which driver has the most pole positions in F1 history?',
]);

// Difficulty:
// - easy  => 5 easy questions
// - hard  => 10 hard questions
const getRandomQuestions = (difficulty: 'easy' | 'hard'): QuizQuestion[] => {
  const targetCount = difficulty === 'easy' ? 5 : 10;
  const allQuestions: QuizQuestion[] = RAW_QUIZ_QUESTIONS.map(q => ({
    ...q,
    id: '', // set below
  }));

  // Assign stable ids (q01..q50)
  allQuestions.forEach((q, idx) => {
    q.id = `q${String(idx + 1).padStart(2, '0')}`;
  });

  const easyIds = new Set<string>(
    RAW_QUIZ_QUESTIONS.map((q, idx) => ({
      id: `q${String(idx + 1).padStart(2, '0')}`,
      question: q.question,
    }))
      .filter(q => EASY_QUIZ_QUESTION_TEXTS.has(q.question))
      .map(q => q.id)
  );

  const pool =
    difficulty === 'easy'
      ? allQuestions.filter(q => easyIds.has(q.id))
      : allQuestions.filter(q => !easyIds.has(q.id));

  const shuffled = [...pool].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, targetCount);
};

type GameState = 'idle' | 'playing' | 'result';

interface F1QuizCardProps {
  onGameStateChange?: (isPlaying: boolean) => void;
  onStopGameRef?: (stopFn: (() => void) | null) => void;
  difficulty?: 'easy' | 'hard';
}

const F1QuizCard: React.FC<F1QuizCardProps> = ({
  onGameStateChange,
  onStopGameRef,
  difficulty = 'easy',
}) => {
  const { t } = useTranslation();
  const { showInterstitialAdGlobal } = useAd();
  const timeLimit = difficulty === 'easy' ? 30 : 60;
  const [gameState, setGameState] = useState<GameState>('idle');
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [score, setScore] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [quizQuestions, setQuizQuestions] = useState(() =>
    getRandomQuestions(difficulty)
  );
  const [timeLeft, setTimeLeft] = useState(timeLimit);
  const timerRef = React.useRef<ReturnType<typeof setInterval> | null>(null);
  const resetTimeoutRef = React.useRef<ReturnType<typeof setTimeout> | null>(
    null
  );
  const timerStartedRef = React.useRef(false);
  const startEventSavedRef = React.useRef(false);

  const stopGame = useCallback(() => {
    // Clear timer
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    // Reset game state
    setGameState('idle');
    setCurrentQuestion(0);
    setScore(0);
    setSelectedAnswer(null);
    setShowResult(false);
    setTimeLeft(timeLimit);
    timerStartedRef.current = false;
    startEventSavedRef.current = false;
  }, [timeLimit]);

  const startQuiz = useCallback(() => {
    // Clear any existing timer first
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }

    // Clear any existing reset timeout
    if (resetTimeoutRef.current) {
      clearTimeout(resetTimeoutRef.current);
      resetTimeoutRef.current = null;
    }

    const newQuestions = getRandomQuestions(difficulty);
    setQuizQuestions(newQuestions);
    setCurrentQuestion(0);
    setScore(0);
    setSelectedAnswer(null);
    setShowResult(false);
    setTimeLeft(timeLimit);
    timerStartedRef.current = false; // Reset timer started flag
    startEventSavedRef.current = false; // Reset start event saved flag

    setGameState('playing');

    // Save quiz attempt with started=true when user clicks start again button
    saveQuizAttempt(0, newQuestions.length, true);
    startEventSavedRef.current = true;
  }, [difficulty, timeLimit]);

  // Initialize game immediately - start in playing state
  React.useEffect(() => {
    const newQuestions = getRandomQuestions(difficulty);
    setQuizQuestions(newQuestions);
    setCurrentQuestion(0);
    setScore(0);
    setSelectedAnswer(null);
    setShowResult(false);
    setTimeLeft(timeLimit);
    timerStartedRef.current = false; // Timer starts on first answer
    startEventSavedRef.current = false; // Track if start event was saved
    setGameState('playing');
  }, [difficulty, timeLimit]);

  const endQuiz = useCallback(() => {
    // Clear timer immediately when quiz ends
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }

    // Reset flags so it can start again on next game
    timerStartedRef.current = false;
    startEventSavedRef.current = false;

    setGameState('result');

    // Save quiz attempt to Firebase at end (without started flag)
    saveQuizAttempt(score, quizQuestions.length, false);

    // Show interstitial ad after game finishes
    showInterstitialAdGlobal().catch(() => {
      // Silently handle errors
    });

    // Clear any existing reset timeout
    if (resetTimeoutRef.current) {
      clearTimeout(resetTimeoutRef.current);
      resetTimeoutRef.current = null;
    }

    // Keep game in result state - user can click play again button
  }, [score, quizQuestions.length, showInterstitialAdGlobal]);

  const selectAnswer = useCallback(
    (answerIndex: number) => {
      if (showResult) return;

      // Save quiz attempt with started=true when user clicks first question
      if (!startEventSavedRef.current) {
        saveQuizAttempt(0, quizQuestions.length, true);
        startEventSavedRef.current = true;
      }

      // If game is in 'idle' state, transition to 'playing' state
      // This handles the case when user leaves and returns
      const shouldStartPlaying = gameState === 'idle';
      if (shouldStartPlaying) {
        setGameState('playing');
      }

      // Start timer on first answer click - only once per game
      // Allow starting timer from both 'playing' and 'idle' states
      if (
        !timerStartedRef.current &&
        (gameState === 'playing' || gameState === 'idle')
      ) {
        timerStartedRef.current = true;
        if (!timerRef.current) {
          timerRef.current = setInterval(() => {
            setTimeLeft(prev => {
              const newTime = prev - 1;
              if (newTime <= 0) {
                if (timerRef.current) {
                  clearInterval(timerRef.current);
                  timerRef.current = null;
                }
                return 0;
              }
              return newTime;
            });
          }, 1000);
        }
      }

      setSelectedAnswer(answerIndex);
      setShowResult(true);

      if (answerIndex === quizQuestions[currentQuestion].correct) {
        playBundledSound('correct.mp3').catch(() => {});
        setScore(prev => prev + 1);
      } else {
        playBundledSound('wrong.mp3').catch(() => {});
      }

      // Move to next question after 2 seconds
      setTimeout(() => {
        if (currentQuestion < quizQuestions.length - 1) {
          setCurrentQuestion(prev => prev + 1);
          setSelectedAnswer(null);
          setShowResult(false);
        } else {
          // Quiz finished
          endQuiz();
        }
      }, 2000);
    },
    [currentQuestion, showResult, quizQuestions, endQuiz, gameState]
  );

  // Clear timer when game state changes away from playing (but don't reset timerStartedRef here)
  // timerStartedRef should only be reset when game finishes or restarts
  React.useEffect(() => {
    if (gameState !== 'playing') {
      // Clear timer when not playing, but keep timerStartedRef state
      // so timer doesn't restart if user goes back to playing state
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    }
  }, [gameState]);

  // Handle time running out
  React.useEffect(() => {
    if (timeLeft === 0 && gameState === 'playing') {
      endQuiz();
    }
  }, [timeLeft, gameState, endQuiz]);

  // Cleanup reset timeout on unmount
  React.useEffect(() => {
    return () => {
      if (resetTimeoutRef.current) {
        clearTimeout(resetTimeoutRef.current);
        resetTimeoutRef.current = null;
      }
    };
  }, []);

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

  const getDisplayText = () => {
    switch (gameState) {
      case 'idle':
        return t('games.f1Quiz.tapToStartQuiz');
      case 'playing':
        return `${t('games.f1Quiz.question')} ${currentQuestion + 1} ${t(
          'games.f1Quiz.of'
        )} ${quizQuestions.length}`;
      case 'result':
        return `${t('games.f1Quiz.score')}: ${score} ${t('games.f1Quiz.of')} ${
          quizQuestions.length
        }`;
      default:
        return '';
    }
  };

  const getSubText = () => {
    if (gameState === 'result') {
      if (timeLeft === 0) {
        return t('games.f1Quiz.timesUp', { count: currentQuestion + 1 });
      }
      const percentage = Math.round((score / quizQuestions.length) * 100);
      if (percentage >= 80) {
        return t('games.f1Quiz.performance.expert');
      } else if (percentage >= 60) {
        return t('games.f1Quiz.performance.good');
      } else {
        return t('games.f1Quiz.performance.studyMore');
      }
    }
    return '';
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getAnswerStyle = (index: number) => {
    if (!showResult) return styles.answerButton;

    const isCorrect = index === quizQuestions[currentQuestion].correct;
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
      <View style={styles.card}>
        {/* Main Display */}
        <View style={styles.mainDisplay}>
          {(gameState === 'playing' ||
            (gameState === 'idle' && quizQuestions.length > 0)) && (
            <>
              <View style={styles.topBar}>
                <View style={styles.questionNumberContainer}>
                  <Text style={styles.questionNumberText}>
                    {currentQuestion + 1}/{quizQuestions.length}
                  </Text>
                </View>
                <View
                  style={[
                    styles.timerContainer,
                    timeLeft <= 20 && styles.timerWarning,
                  ]}
                >
                  <Text style={styles.timerIcon}>⏱️</Text>
                  <Text style={styles.timerText}>{formatTime(timeLeft)}</Text>
                </View>
              </View>
              <View style={styles.questionContainer}>
                <Text style={styles.questionText}>
                  {t(
                    `games.f1Quiz.bank.${quizQuestions[currentQuestion].id}.question`,
                    { defaultValue: quizQuestions[currentQuestion].question }
                  )}
                </Text>

                <View style={styles.answersContainer}>
                  {quizQuestions[currentQuestion].options.map(
                    (option, index) => (
                      <TouchableOpacity
                        key={index}
                        style={getAnswerStyle(index)}
                        onPress={() => selectAnswer(index)}
                        disabled={showResult}
                      >
                        <Text style={styles.answerText}>
                          {t(
                            `games.f1Quiz.bank.${quizQuestions[currentQuestion].id}.options.${index}`,
                            { defaultValue: option }
                          )}
                        </Text>
                      </TouchableOpacity>
                    )
                  )}
                </View>
              </View>
            </>
          )}

          {gameState === 'result' && (
            <>
              <Text style={styles.resultScore}>
                {t('games.f1Quiz.score')}: {score}/{quizQuestions.length}
              </Text>
              <Text style={styles.resultPercent}>
                {quizQuestions.length > 0
                  ? `${Math.round((score / quizQuestions.length) * 100)}%`
                  : '0%'}
              </Text>
              <Text style={styles.subText}>{getSubText()}</Text>
              <TouchableOpacity
                style={styles.restartButton}
                onPress={startQuiz}
              >
                <Text style={styles.restartButtonText}>
                  {t('common.startAgain')}
                </Text>
                <Text style={styles.restartButtonIcon}>🔄</Text>
              </TouchableOpacity>
            </>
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
  mainDisplay: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 120,
    paddingVertical: 8,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    marginBottom: 14,
  },
  displayText: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: 'bold',
    textAlign: 'center',
    flex: 1,
  },
  questionNumberContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
    backgroundColor: 'rgba(255,255,255,0.04)',
  },
  questionNumberText: {
    color: '#ecf0f1',
    fontSize: 12,
    fontWeight: '700',
  },
  timerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
    backgroundColor: 'rgba(255,255,255,0.04)',
    gap: 6,
  },
  timerWarning: {
    borderColor: 'rgba(255,138,138,0.45)',
  },
  timerIcon: {
    fontSize: 14,
  },
  timerText: {
    color: '#ecf0f1',
    fontSize: 12,
    fontWeight: '800',
    fontFamily: 'monospace',
  },
  questionContainer: {
    width: '100%',
    alignItems: 'center',
  },
  questionText: {
    color: '#ecf0f1',
    fontSize: 16,
    fontWeight: '800',
    textAlign: 'center',
    marginBottom: 20,
    lineHeight: 22,
  },
  answersContainer: {
    width: '100%',
    gap: 10,
  },
  answerButton: {
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
  },
  correctAnswer: {
    backgroundColor: 'rgba(88,230,182,0.10)',
    borderColor: 'rgba(88,230,182,0.45)',
  },
  wrongAnswer: {
    backgroundColor: 'rgba(255,138,138,0.10)',
    borderColor: 'rgba(255,138,138,0.45)',
  },
  answerText: {
    color: '#ecf0f1',
    fontSize: 14,
    fontWeight: '700',
    textAlign: 'center',
  },
  subText: {
    color: '#ecf0f1',
    fontSize: 16,
    fontWeight: '800',
    marginTop: 8,
    marginBottom: 14,
    textAlign: 'center',
  },
  resultScore: {
    color: '#ecf0f1',
    fontSize: 22,
    fontWeight: '900',
    textAlign: 'center',
    marginBottom: 6,
    letterSpacing: 0.2,
  },
  resultPercent: {
    color: 'rgba(236,240,241,0.82)',
    fontSize: 14,
    fontWeight: '800',
    textAlign: 'center',
    marginBottom: 2,
  },
  restartButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 30,
    width: '100%',
    gap: 10,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.14)',
  },
  restartButtonText: {
    color: '#ecf0f1',
    fontSize: 14,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  restartButtonIcon: {
    fontSize: 18,
  },
  // Idle State Styles
  idleTopSection: {
    flex: 1,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 20,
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
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 20,
    paddingHorizontal: 10,
  },
  idleTitle: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 15,
    letterSpacing: 0.5,
  },
  idleDescription: {
    color: '#CCCCCC',
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 20,
    lineHeight: 20,
    paddingHorizontal: 10,
  },
  idleStatsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderWidth: 1,
    borderColor: '#333333',
    width: '100%',
  },
  idleStat: {
    flex: 1,
    alignItems: 'center',
  },
  idleStatNumber: {
    color: '#00FF00',
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  idleStatLabel: {
    color: '#999999',
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  idleStatDivider: {
    width: 1,
    height: 40,
    backgroundColor: '#333333',
    marginHorizontal: 20,
  },
  idleStartButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#00FF00',
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 30,
    width: '100%',
    gap: 10,
    shadowColor: '#00FF00',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 8,
  },
  idleStartButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
    letterSpacing: 1.5,
  },
  idleStartButtonIcon: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default F1QuizCard;
