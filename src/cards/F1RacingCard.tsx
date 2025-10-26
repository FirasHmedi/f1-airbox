import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Dimensions,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  GestureHandlerRootView,
  State,
  TapGestureHandler,
} from 'react-native-gesture-handler';

const STORAGE_KEY = 'f1_racing_best_lap_time';
const { width: SCREEN_WIDTH } = Dimensions.get('window');

// Game settings
const TRACK_WIDTH = SCREEN_WIDTH - 80; // Leave padding
const TRACK_HEIGHT = 320;
const CAR_SIZE = 28; // Bigger for emoji
const TRACK_BORDER = 40;
const INNER_TRACK_WIDTH = TRACK_WIDTH - TRACK_BORDER * 2;
const INNER_TRACK_HEIGHT = TRACK_HEIGHT - TRACK_BORDER * 2;
const MAX_SPEED = 3.5;
const FRICTION = 0.92;
const ACCELERATION = 0.35;

type GameState = 'idle' | 'playing' | 'result';

interface CarPosition {
  x: number;
  y: number;
  vx: number; // velocity x
  vy: number; // velocity y
  rotation: number; // rotation angle in degrees
}

const F1RacingCard: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>('idle');
  const [score, setScore] = useState(0); // Number of laps completed
  const [currentLapTime, setCurrentLapTime] = useState<number>(0); // Current lap time in ms
  const [lastLapTime, setLastLapTime] = useState<number | null>(null); // Last completed lap time
  const [bestLapTime, setBestLapTime] = useState<number | null>(null); // Best lap time
  const [carPosition, setCarPosition] = useState<CarPosition>({
    x: 10,
    y: (TRACK_HEIGHT - TRACK_BORDER * 2) / 2 - CAR_SIZE / 2,
    vx: 0,
    vy: 0,
    rotation: 90, // facing upward/forward initially
  });
  const [pressedButtons, setPressedButtons] = useState<Set<string>>(new Set());

  const gameLoopRef = useRef<number | null>(null);
  const gameTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const resetTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const carPosRef = useRef<CarPosition>({
    x: 10,
    y: (TRACK_HEIGHT - TRACK_BORDER * 2) / 2 - CAR_SIZE / 2,
    vx: 0,
    vy: 0,
    rotation: 90,
  });
  const pressedButtonsRef = useRef<Set<string>>(new Set());
  const lapsRef = useRef(0);
  const lastCheckpointRef = useRef<'start' | 'mid'>('start');
  const lapStartTimeRef = useRef<number>(0); // Track when current lap started
  const hasLeftStartLineRef = useRef<boolean>(false); // Track if car has left start line
  const lapCompleteCooldownRef = useRef<boolean>(false); // Prevent double-counting laps
  const bestLapTimeRef = useRef<number | null>(null); // Track best lap in ref for immediate comparison

  // Gesture refs for multi-touch (SAME AS GRID GAME!)
  const upButtonRef = React.createRef();
  const downButtonRef = React.createRef();
  const leftButtonRef = React.createRef();
  const rightButtonRef = React.createRef();

  // Load best lap time on mount
  useEffect(() => {
    loadBestLapTime();
  }, []);

  const loadBestLapTime = async () => {
    try {
      const storedBest = await AsyncStorage.getItem(STORAGE_KEY);
      if (storedBest) {
        const bestTime = parseInt(storedBest, 10);
        setBestLapTime(bestTime);
        bestLapTimeRef.current = bestTime; // Also update ref for immediate access
      }
    } catch (error) {
      console.error('Failed to load best lap time:', error);
    }
  };

  const saveBestLapTime = async (lapTime: number) => {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, lapTime.toString());
      setBestLapTime(lapTime);
      bestLapTimeRef.current = lapTime; // Also update ref for immediate access
    } catch (error) {
      console.error('Failed to save best lap time:', error);
    }
  };

  const formatLapTime = (ms: number): string => {
    const totalSeconds = ms / 1000;
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = Math.floor(totalSeconds % 60);
    const milliseconds = Math.floor((ms % 1000) / 10);
    return `${minutes}:${seconds.toString().padStart(2, '0')}.${milliseconds
      .toString()
      .padStart(2, '0')}`;
  };

  const checkCollision = (pos: CarPosition): boolean => {
    const maxX = TRACK_WIDTH - TRACK_BORDER * 2 - CAR_SIZE;
    const maxY = TRACK_HEIGHT - TRACK_BORDER * 2 - CAR_SIZE;

    // Check if car hit the outer walls (car should stay INSIDE the track)
    if (pos.x < 0 || pos.x > maxX) {
      console.log(`🚧 Wall collision! x: ${pos.x}, maxX: ${maxX}`);
      return true;
    }
    if (pos.y < 0 || pos.y > maxY) {
      console.log(`🚧 Wall collision! y: ${pos.y}, maxY: ${maxY}`);
      return true;
    }

    // Check if car hit the circular inner grass island
    const circleRadius =
      (Math.min(INNER_TRACK_WIDTH, INNER_TRACK_HEIGHT) * 0.55) / 2;
    const circleCenterX = (TRACK_WIDTH - TRACK_BORDER * 2) / 2;
    const circleCenterY = (TRACK_HEIGHT - TRACK_BORDER * 2) / 2;

    // Car center position
    const carCenterX = pos.x + CAR_SIZE / 2;
    const carCenterY = pos.y + CAR_SIZE / 2;

    // Distance from car center to circle center
    const distance = Math.sqrt(
      Math.pow(carCenterX - circleCenterX, 2) +
        Math.pow(carCenterY - circleCenterY, 2)
    );

    // Check if car is colliding with the circle (car radius is half of CAR_SIZE)
    if (distance < circleRadius + CAR_SIZE / 2) {
      console.log(
        `🚧 Circle collision! Distance: ${distance}, Circle radius: ${circleRadius}`
      );
      return true;
    }

    return false;
  };

  const checkLapComplete = (pos: CarPosition) => {
    // Lap detection: cross checkpoints
    const trackCenterY = (TRACK_HEIGHT - TRACK_BORDER * 2) / 2;
    const checkpointZone = 30;

    const isAtStartLine =
      pos.x < 30 && Math.abs(pos.y - trackCenterY) < checkpointZone;
    const isAtMidPoint =
      pos.x > TRACK_WIDTH - TRACK_BORDER * 2 - 30 &&
      Math.abs(pos.y - trackCenterY) < checkpointZone;

    // Track if car has left the start line
    if (!isAtStartLine && !hasLeftStartLineRef.current) {
      hasLeftStartLineRef.current = true;
      console.log('✓ Car left start line - lap timing will begin');
    }

    // Reset cooldown when leaving start line after completing a lap
    if (!isAtStartLine && lapCompleteCooldownRef.current) {
      lapCompleteCooldownRef.current = false;
    }

    if (
      isAtMidPoint &&
      lastCheckpointRef.current === 'start' &&
      hasLeftStartLineRef.current
    ) {
      lastCheckpointRef.current = 'mid';
      console.log('✓ Checkpoint: Mid point');
    } else if (
      isAtStartLine &&
      lastCheckpointRef.current === 'mid' &&
      hasLeftStartLineRef.current &&
      !lapCompleteCooldownRef.current // Prevent double-counting
    ) {
      // Lap completed!
      lapCompleteCooldownRef.current = true; // Set cooldown to prevent immediate re-trigger

      const currentTime = Date.now();
      const lapTime = currentTime - lapStartTimeRef.current;

      // Only count laps that are at least 1 second (prevent false triggers)
      if (lapTime >= 1000) {
        lapsRef.current++;
        setScore(lapsRef.current);
        setLastLapTime(lapTime);

        // Check if this is a new best lap time (lower is better)
        // Use ref for immediate comparison to avoid async state issues
        if (!bestLapTimeRef.current || lapTime < bestLapTimeRef.current) {
          saveBestLapTime(lapTime);
          console.log(`🏆 NEW BEST LAP! ${formatLapTime(lapTime)}`);
        }

        // Start timing next lap
        lapStartTimeRef.current = currentTime;
        setCurrentLapTime(0); // Reset current lap display immediately
        lastCheckpointRef.current = 'start';

        console.log(
          `🏁 Lap ${lapsRef.current} completed! Time: ${formatLapTime(lapTime)}`
        );
      } else {
        console.log(`⚠️ Lap time too short (${lapTime}ms), not counting`);
      }
    }
  };

  const gameLoop = useCallback(() => {
    const buttons = pressedButtonsRef.current;
    const pos = carPosRef.current;

    // Apply button input to velocity (OLD SIMPLE WAY)
    let inputX = 0;
    let inputY = 0;

    if (buttons.has('left')) inputX -= 1;
    if (buttons.has('right')) inputX += 1;
    if (buttons.has('up')) inputY -= 1;
    if (buttons.has('down')) inputY += 1;

    pos.vx += inputX * ACCELERATION;
    pos.vy += inputY * ACCELERATION;

    // Apply friction
    pos.vx *= FRICTION;
    pos.vy *= FRICTION;

    // Limit max speed
    const speed = Math.sqrt(pos.vx * pos.vx + pos.vy * pos.vy);
    if (speed > MAX_SPEED) {
      const ratio = MAX_SPEED / speed;
      pos.vx *= ratio;
      pos.vy *= ratio;
    }

    // Calculate rotation based on velocity direction (car faces where it's moving)
    if (speed > 0.5) {
      // Only rotate if car is moving
      const angle = Math.atan2(pos.vy, pos.vx) * (180 / Math.PI);
      pos.rotation = angle + 180; // Add 180 because emoji faces left by default
    }

    // Update position
    const newPos = {
      ...pos,
      x: pos.x + pos.vx,
      y: pos.y + pos.vy,
    };

    // Check collision
    if (checkCollision(newPos)) {
      // Stop the car on collision
      newPos.vx = 0;
      newPos.vy = 0;
      // Don't update position
      newPos.x = pos.x;
      newPos.y = pos.y;
    }

    // Check lap completion
    checkLapComplete(newPos);

    // Update refs and state
    carPosRef.current = newPos;
    setCarPosition({ ...newPos });

    // Continue loop
    gameLoopRef.current = requestAnimationFrame(gameLoop);
  }, []);

  const startGame = useCallback(() => {
    // Clear any existing reset timeout
    if (resetTimeoutRef.current) {
      clearTimeout(resetTimeoutRef.current);
      resetTimeoutRef.current = null;
    }

    setGameState('playing');
    setScore(0);
    lapsRef.current = 0;
    lastCheckpointRef.current = 'start';
    hasLeftStartLineRef.current = false; // Reset - car starts at start line
    lapCompleteCooldownRef.current = false; // Reset cooldown

    // Reset lap timing
    setLastLapTime(null);
    setCurrentLapTime(0);
    lapStartTimeRef.current = Date.now();

    // Reset car position
    const initialPos = {
      x: 10,
      y: (TRACK_HEIGHT - TRACK_BORDER * 2) / 2 - CAR_SIZE / 2,
      vx: 0,
      vy: 0,
      rotation: 90, // facing upward/forward
    };

    console.log('🏎️ Starting game - Car position:', initialPos);
    console.log('📏 Track dimensions:', {
      width: TRACK_WIDTH - TRACK_BORDER * 2,
      height: TRACK_HEIGHT - TRACK_BORDER * 2,
      maxX: TRACK_WIDTH - TRACK_BORDER * 2 - CAR_SIZE,
      maxY: TRACK_HEIGHT - TRACK_BORDER * 2 - CAR_SIZE,
    });

    carPosRef.current = initialPos;
    setCarPosition(initialPos);
    setPressedButtons(new Set());
    pressedButtonsRef.current = new Set();

    // Update current lap time display
    gameTimerRef.current = setInterval(() => {
      setCurrentLapTime(Date.now() - lapStartTimeRef.current);
    }, 100); // Update every 100ms for smoother display

    // Start game loop
    gameLoopRef.current = requestAnimationFrame(gameLoop);
  }, [gameLoop]);

  // const _endGame = useCallback(() => {
  //   // Stop game loop
  //   if (gameLoopRef.current) {
  //     cancelAnimationFrame(gameLoopRef.current);
  //     gameLoopRef.current = null;
  //   }

  //   // Stop timer
  //   if (gameTimerRef.current) {
  //     clearInterval(gameTimerRef.current);
  //     gameTimerRef.current = null;
  //   }

  //   // Clear all pressed buttons
  //   pressedButtonsRef.current.clear();
  //   setPressedButtons(new Set());

  //   setGameState('result');

  //   // Clear any existing reset timeout
  //   if (resetTimeoutRef.current) {
  //     clearTimeout(resetTimeoutRef.current);
  //   }

  //   // Reset after 5 seconds
  //   resetTimeoutRef.current = setTimeout(() => {
  //     setGameState('idle');
  //     setScore(0);
  //     setLastLapTime(null);
  //     setCurrentLapTime(0);
  //     resetTimeoutRef.current = null;
  //   }, 5000);
  // }, []);

  const handlePress = useCallback(() => {
    if (gameState === 'idle' || gameState === 'result') {
      startGame();
    }
  }, [gameState, startGame]);

  const handleButtonPress = (direction: string) => {
    if (gameState !== 'playing') return;

    pressedButtonsRef.current.add(direction);
    setPressedButtons(new Set(pressedButtonsRef.current));
    console.log(
      `🎮 Pressed: ${Array.from(pressedButtonsRef.current).join(', ')}`
    );
  };

  const handleButtonRelease = (direction: string) => {
    pressedButtonsRef.current.delete(direction);
    setPressedButtons(new Set(pressedButtonsRef.current));
    console.log(
      `🎮 Released ${direction}. Active: ${Array.from(
        pressedButtonsRef.current
      ).join(', ')}`
    );
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (gameLoopRef.current) {
        cancelAnimationFrame(gameLoopRef.current);
      }
      if (gameTimerRef.current) {
        clearInterval(gameTimerRef.current);
      }
      if (resetTimeoutRef.current) {
        clearTimeout(resetTimeoutRef.current);
      }
    };
  }, []);

  const getDisplayText = () => {
    switch (gameState) {
      case 'idle':
        return 'TAP TO START';

      case 'result':
        return `Total Laps: ${score}`;
      default:
        return '';
    }
  };

  const getSubText = () => {
    if (gameState === 'result') {
      if (bestLapTime && lastLapTime && lastLapTime <= bestLapTime) {
        return `🏆 NEW BEST LAP! ${formatLapTime(bestLapTime)}`;
      } else if (bestLapTime) {
        return `Best Lap: ${formatLapTime(bestLapTime)}`;
      } else if (score >= 3) {
        return '🔥 Great driving!';
      } else if (score >= 1) {
        return '👍 Good job!';
      } else {
        return '🎯 Keep practicing!';
      }
    }
    return '';
  };

  return (
    <GestureHandlerRootView style={styles.cardContainer}>
      <TouchableOpacity
        onPress={handlePress}
        activeOpacity={gameState === 'playing' ? 1 : 0.9}
        style={{ flex: 1 }}
        disabled={gameState === 'playing'}
      >
        <View style={styles.card}>
          {/* Title - hide during gameplay */}
          {gameState !== 'playing' && (
            <View style={styles.header}>
              <Text style={styles.title}>🏎️ F1 RACING</Text>
            </View>
          )}

          {/* Lap Info (only during gameplay) */}
          {gameState === 'playing' && (
            <View style={styles.lapInfoContainer}>
              <View style={styles.lapInfoRow}>
                <Text style={styles.lapInfoLabel}>Current:</Text>
                <Text style={styles.lapInfoValue}>
                  {formatLapTime(currentLapTime)}
                </Text>
              </View>
              {lastLapTime && (
                <View style={styles.lapInfoRow}>
                  <Text style={styles.lapInfoLabel}>Last:</Text>
                  <Text style={styles.lapInfoValue}>
                    {formatLapTime(lastLapTime)}
                  </Text>
                </View>
              )}
              {bestLapTime && (
                <View style={styles.lapInfoRow}>
                  <Text style={styles.lapInfoLabel}>Best:</Text>
                  <Text style={[styles.lapInfoValue, styles.bestLapValue]}>
                    {formatLapTime(bestLapTime)}
                  </Text>
                </View>
              )}
            </View>
          )}

          {/* Track - always show in idle and playing */}
          {(gameState === 'playing' || gameState === 'idle') && (
            <View style={styles.trackContainer}>
              {/* Grass background */}
              <View style={styles.grassBackground}>
                {/* Asphalt track */}
                <View style={styles.track}>
                  {/* Inner grass island */}
                  <View style={styles.innerGrass}>
                    {/* Gravel trap */}
                    <View style={styles.gravelTrap} />
                  </View>

                  {/* Start/Finish line (horizontal checkered pattern) */}
                  <View style={styles.startFinishArea}>
                    <View style={styles.checkeredColumn}>
                      <View style={styles.checkeredSquare} />
                      <View
                        style={[
                          styles.checkeredSquare,
                          styles.checkeredSquareDark,
                        ]}
                      />
                    </View>
                    <View style={styles.checkeredColumn}>
                      <View
                        style={[
                          styles.checkeredSquare,
                          styles.checkeredSquareDark,
                        ]}
                      />
                      <View style={styles.checkeredSquare} />
                    </View>
                    <View style={styles.checkeredColumn}>
                      <View style={styles.checkeredSquare} />
                      <View
                        style={[
                          styles.checkeredSquare,
                          styles.checkeredSquareDark,
                        ]}
                      />
                    </View>
                    <View style={styles.checkeredColumn}>
                      <View
                        style={[
                          styles.checkeredSquare,
                          styles.checkeredSquareDark,
                        ]}
                      />
                      <View style={styles.checkeredSquare} />
                    </View>
                  </View>

                  {/* Car - show in both idle and playing states */}
                  <View
                    style={[
                      styles.car,
                      {
                        left: gameState === 'idle' ? 10 : carPosition.x,
                        top:
                          gameState === 'idle'
                            ? (TRACK_HEIGHT - TRACK_BORDER * 2) / 2 -
                              CAR_SIZE / 2
                            : carPosition.y,
                        transform: [
                          {
                            rotate:
                              gameState === 'idle'
                                ? '90deg'
                                : `${carPosition.rotation}deg`,
                          },
                        ],
                      },
                    ]}
                  >
                    <Text style={styles.carEmoji}>🏎️</Text>
                  </View>
                </View>
              </View>
            </View>
          )}

          {/* Display Text */}
          <View style={styles.mainDisplay}>
            {gameState === 'idle' ? (
              <View style={styles.idleTextContainer}>
                <TouchableOpacity
                  style={styles.idleStartButton}
                  onPress={startGame}
                >
                  <Text style={styles.idleStartButtonText}>TAP TO START</Text>
                  <Text style={styles.idleStartButtonIcon}>▶</Text>
                </TouchableOpacity>
              </View>
            ) : gameState === 'result' ? (
              <>
                <Text style={styles.resultText}>{getDisplayText()}</Text>
                <Text style={styles.subText}>{getSubText()}</Text>
                <TouchableOpacity
                  style={styles.restartButton}
                  onPress={startGame}
                >
                  <Text style={styles.restartButtonText}>START AGAIN</Text>
                  <Text style={styles.restartButtonIcon}>🔄</Text>
                </TouchableOpacity>
              </>
            ) : null}
          </View>
        </View>
      </TouchableOpacity>

      {/* Controls - Only show during gameplay */}
      {gameState === 'playing' && (
        <View style={styles.controlsContainer}>
          <View style={styles.dpadContainer}>
            {/* Up button */}
            <View style={styles.dpadRow}>
              <TapGestureHandler
                ref={upButtonRef as any}
                onHandlerStateChange={({ nativeEvent }) => {
                  if (nativeEvent.state === State.BEGAN) {
                    handleButtonPress('up');
                  } else if (
                    nativeEvent.state === State.END ||
                    nativeEvent.state === State.CANCELLED ||
                    nativeEvent.state === State.FAILED
                  ) {
                    handleButtonRelease('up');
                  }
                }}
                simultaneousHandlers={[
                  downButtonRef,
                  leftButtonRef,
                  rightButtonRef,
                ]}
                shouldCancelWhenOutside={false}
                maxDurationMs={999999}
              >
                <View
                  style={[
                    styles.dpadButton,
                    pressedButtons.has('up') && styles.dpadButtonActive,
                  ]}
                >
                  <Text style={styles.dpadButtonText}>▲</Text>
                </View>
              </TapGestureHandler>
            </View>

            {/* Left, Down, and Right buttons */}
            <View style={styles.dpadRow}>
              <TapGestureHandler
                ref={leftButtonRef as any}
                onHandlerStateChange={({ nativeEvent }) => {
                  if (nativeEvent.state === State.BEGAN) {
                    handleButtonPress('left');
                  } else if (
                    nativeEvent.state === State.END ||
                    nativeEvent.state === State.CANCELLED ||
                    nativeEvent.state === State.FAILED
                  ) {
                    handleButtonRelease('left');
                  }
                }}
                simultaneousHandlers={[
                  upButtonRef,
                  downButtonRef,
                  rightButtonRef,
                ]}
                shouldCancelWhenOutside={false}
                maxDurationMs={999999}
              >
                <View
                  style={[
                    styles.dpadButton,
                    pressedButtons.has('left') && styles.dpadButtonActive,
                  ]}
                >
                  <Text style={styles.dpadButtonText}>◀</Text>
                </View>
              </TapGestureHandler>

              <TapGestureHandler
                ref={downButtonRef as any}
                onHandlerStateChange={({ nativeEvent }) => {
                  if (nativeEvent.state === State.BEGAN) {
                    handleButtonPress('down');
                  } else if (
                    nativeEvent.state === State.END ||
                    nativeEvent.state === State.CANCELLED ||
                    nativeEvent.state === State.FAILED
                  ) {
                    handleButtonRelease('down');
                  }
                }}
                simultaneousHandlers={[
                  upButtonRef,
                  leftButtonRef,
                  rightButtonRef,
                ]}
                shouldCancelWhenOutside={false}
                maxDurationMs={999999}
              >
                <View
                  style={[
                    styles.dpadButton,
                    pressedButtons.has('down') && styles.dpadButtonActive,
                  ]}
                >
                  <Text style={styles.dpadButtonText}>▼</Text>
                </View>
              </TapGestureHandler>

              <TapGestureHandler
                ref={rightButtonRef as any}
                onHandlerStateChange={({ nativeEvent }) => {
                  if (nativeEvent.state === State.BEGAN) {
                    handleButtonPress('right');
                  } else if (
                    nativeEvent.state === State.END ||
                    nativeEvent.state === State.CANCELLED ||
                    nativeEvent.state === State.FAILED
                  ) {
                    handleButtonRelease('right');
                  }
                }}
                simultaneousHandlers={[
                  upButtonRef,
                  downButtonRef,
                  leftButtonRef,
                ]}
                shouldCancelWhenOutside={false}
                maxDurationMs={999999}
              >
                <View
                  style={[
                    styles.dpadButton,
                    pressedButtons.has('right') && styles.dpadButtonActive,
                  ]}
                >
                  <Text style={styles.dpadButtonText}>▶</Text>
                </View>
              </TapGestureHandler>
            </View>
          </View>
        </View>
      )}
    </GestureHandlerRootView>
  );
};

const styles = StyleSheet.create({
  cardContainer: {
    marginVertical: 8,
    shadowColor: '#9D00FF',
    shadowOffset: {
      width: 0,
      height: 0,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  card: {
    backgroundColor: '#000000',
    borderRadius: 16,
    padding: 20,
    minHeight: 420,
    borderWidth: 2,
    borderColor: '#9D00FF',
  },
  header: {
    alignItems: 'center',
    marginBottom: 10,
  },
  title: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
    letterSpacing: 1.5,
  },
  lapInfoContainer: {
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#9D00FF',
    marginBottom: 10,
    marginHorizontal: 10,
    marginTop: 15,
  },
  lapInfoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 2,
  },
  lapInfoLabel: {
    color: '#AAAAAA',
    fontSize: 11,
    fontWeight: '600',
  },
  lapInfoValue: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
    fontFamily: 'monospace',
  },
  bestLapValue: {
    color: '#FFD700',
  },
  trackContainer: {
    alignItems: 'center',
    marginBottom: 15,
    marginTop: 15,
    position: 'relative',
  },
  grassBackground: {
    width: TRACK_WIDTH + 20,
    height: TRACK_HEIGHT + 20,
    backgroundColor: '#2d5016', // Dark grass green
    borderRadius: 45,
    padding: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 6,
  },
  track: {
    width: TRACK_WIDTH,
    height: TRACK_HEIGHT,
    backgroundColor: '#3a3a3a', // Asphalt gray
    borderWidth: TRACK_BORDER,
    borderColor: '#2d5016', // Green grass
    borderRadius: 60,
    position: 'relative',
    overflow: 'hidden',
  },
  innerGrass: {
    position: 'absolute',
    width: Math.min(INNER_TRACK_WIDTH, INNER_TRACK_HEIGHT) * 0.55,
    height: Math.min(INNER_TRACK_WIDTH, INNER_TRACK_HEIGHT) * 0.55,
    left:
      (TRACK_WIDTH - TRACK_BORDER * 2) / 2 -
      (Math.min(INNER_TRACK_WIDTH, INNER_TRACK_HEIGHT) * 0.55) / 2,
    top:
      (TRACK_HEIGHT - TRACK_BORDER * 2) / 2 -
      (Math.min(INNER_TRACK_WIDTH, INNER_TRACK_HEIGHT) * 0.55) / 2,
    backgroundColor: '#2d5016', // Grass
    borderRadius: 999, // Perfect circle
    borderWidth: 3,
    borderColor: '#8B4513', // Brown for track edge
  },
  gravelTrap: {
    position: 'absolute',
    width: '40%',
    height: '40%',
    left: '30%',
    top: '30%',
    backgroundColor: '#b8936a', // Gravel color
    borderRadius: 999, // Perfect circle
  },
  // Start/Finish line (horizontal checkered)
  startFinishArea: {
    position: 'absolute',
    width: 60,
    height: 8,
    left: 0,
    top: (TRACK_HEIGHT - TRACK_BORDER * 2) / 2 - 4,
    flexDirection: 'row',
    overflow: 'hidden',
  },
  checkeredColumn: {
    flexDirection: 'column',
    flex: 1,
  },
  checkeredSquare: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  checkeredSquareDark: {
    backgroundColor: '#000000',
  },
  car: {
    position: 'absolute',
    justifyContent: 'center',
    alignItems: 'center',
  },
  carEmoji: {
    fontSize: 32,
    lineHeight: 32,
    textAlign: 'center',
    opacity: 1,
  },
  mainDisplay: {
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 50,
  },
  displayText: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: 'bold',
    textAlign: 'center',
    letterSpacing: 1.2,
  },
  resultText: {
    color: '#FFD700',
    fontSize: 28,
    fontWeight: '900',
  },
  subText: {
    color: '#FFD700',
    fontSize: 14,
    fontWeight: 'bold',
    marginTop: 8,
    marginBottom: 15,
    textAlign: 'center',
  },
  restartButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#9D00FF',
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 25,
    width: '100%',
    gap: 8,
    shadowColor: '#9D00FF',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 8,
  },
  restartButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
    letterSpacing: 1.5,
  },
  restartButtonIcon: {
    color: '#FFFFFF',
    fontSize: 16,
  },
  // Idle State Styles
  idleTextContainer: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
  },
  idleStartButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#9D00FF',
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 30,
    width: '100%',
    gap: 10,
    shadowColor: '#9D00FF',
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
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.2)',
  },
  stat: {
    alignItems: 'center',
  },
  statLabel: {
    color: '#AAAAAA',
    fontSize: 12,
    marginBottom: 4,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  statValue: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: 'bold',
  },
  // D-Pad Controls Styles
  controlsContainer: {
    position: 'absolute',
    bottom: 10,
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 1000,
    elevation: 1000,
  },
  dpadContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  dpadRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 10,
  },
  dpadButton: {
    width: 50,
    height: 50,
    borderRadius: 8,
    backgroundColor: 'rgba(157, 0, 255, 0.3)',
    borderWidth: 2,
    borderColor: '#9D00FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  dpadSpacer: {
    width: 50,
    height: 50,
  },
  dpadButtonActive: {
    backgroundColor: '#9D00FF',
  },
  dpadButtonText: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: 'bold',
  },
});

export default F1RacingCard;
