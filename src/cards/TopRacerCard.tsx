import AsyncStorage from '@react-native-async-storage/async-storage';
import { MaterialIcons } from '@react-native-vector-icons/material-icons';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Animated,
  Dimensions,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import AdRewarded, { AdRewardedRef } from '../components/AdRewarded';
import { useAd } from '../contexts/AdContext';
import { useTranslation } from '../hooks/useTranslation';
import {
  getGlobalBestScore,
  saveRaceScore,
  updateGlobalBestScore,
} from '../services/topRacerService';

const STORAGE_KEY = 'top_racer_best_score';

// Game constants
const SCREEN_WIDTH = Dimensions.get('window').width;
const SCREEN_HEIGHT = Dimensions.get('window').height;
const GAME_WIDTH = SCREEN_WIDTH - 40; // Use almost full width with small padding
const NORMAL_GAME_HEIGHT = SCREEN_HEIGHT - 150; // Full height minus controls (reduced)
const FULLSCREEN_GAME_HEIGHT = SCREEN_HEIGHT - 150; // Full screen height minus controls
const FULLSCREEN_GAME_WIDTH = SCREEN_WIDTH;
const FULLSCREEN_ROAD_WIDTH = FULLSCREEN_GAME_WIDTH * 1.0; // Use 100% width (no grey on sides)
const FULLSCREEN_ROAD_LEFT =
  (FULLSCREEN_GAME_WIDTH - FULLSCREEN_ROAD_WIDTH) / 2;
const ROAD_WIDTH = SCREEN_WIDTH * 1.0; // Use 100% of screen width for road
const ROAD_LEFT = (SCREEN_WIDTH - ROAD_WIDTH) / 2; // Center the road (should be 0)

const PLAYER_SIZE = 36; // Same size as vehicles
const VEHICLE_SIZE = 36; // Reduced from 45 to 36

// Helper function to calculate lane positions (absolute positions from game container left)
const getLanePositions = (isFullScreen: boolean) => {
  const roadLeft = isFullScreen ? FULLSCREEN_ROAD_LEFT : ROAD_LEFT;
  const roadWidth = isFullScreen ? FULLSCREEN_ROAD_WIDTH : ROAD_WIDTH;
  return [
    roadLeft + roadWidth * 0.125, // Lane 0 - centered in first quarter (12.5%)
    roadLeft + roadWidth * 0.375, // Lane 1 - centered in second quarter (37.5%)
    roadLeft + roadWidth * 0.625, // Lane 2 - centered in third quarter (62.5%)
    roadLeft + roadWidth * 0.875, // Lane 3 - centered in fourth quarter (87.5%)
  ];
};

// Default lane positions (normal mode)
const LANE_POSITIONS = getLanePositions(false);

type GameState = 'idle' | 'playing' | 'game_over';

interface Vehicle {
  id: number;
  lane: number;
  y: Animated.Value; // Use Animated.Value for native-driven animation
  speed: number;
  type: 'truck' | 'taxi' | 'car' | 'slowdown' | 'scoreup';
}

interface TopRacerCardProps {
  onGameStateChange?: (isPlaying: boolean) => void;
  onStopGameRef?: (stopFn: (() => void) | null) => void;
}

const TopRacerCard: React.FC<TopRacerCardProps> = ({
  onGameStateChange,
  onStopGameRef,
}) => {
  const { t } = useTranslation();
  const { showInterstitialAdGlobal } = useAd();
  const adRewardedRef = useRef<AdRewardedRef>(null);
  const [isRewardedAdLoaded, setIsRewardedAdLoaded] = useState(false);
  const [gameState, setGameState] = useState<GameState>('idle');
  const [score, setScore] = useState(0);
  const [personalBest, setPersonalBest] = useState<number | null>(null);
  const [globalBest, setGlobalBest] = useState<number | null>(null);
  const [isLoadingGlobal, setIsLoadingGlobal] = useState(false);
  const [isLoadingPersonal, setIsLoadingPersonal] = useState(true);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [isFullScreen] = useState(false);
  const [isSlowedDown, setIsSlowedDown] = useState(false);

  const playerLaneRef = useRef(1);
  const hasLoadedRef = useRef<boolean>(false);
  const playerX = useRef(new Animated.Value(LANE_POSITIONS[1])).current;
  const roadOffset = useRef(new Animated.Value(0)).current;
  const nextVehicleId = useRef(0);
  const gameLoopRef = useRef<number | null>(null);
  const lastTimeRef = useRef(Date.now());
  const lastUpdateTimeRef = useRef(Date.now());
  const scoreRef = useRef(0);
  // Internal speed multiplier based on score (not displayed as level)
  const speedMultiplierRef = useRef(1);
  const vehiclesRef = useRef<Vehicle[]>([]);
  const vehicleAnimatedValuesRef = useRef<Map<number, Animated.Value>>(
    new Map()
  );
  const frameCountRef = useRef(0);
  const gameHeightRef = useRef(NORMAL_GAME_HEIGHT);
  const containerHeightRef = useRef<number | null>(null); // Store actual measured container height
  const playerBottomOffsetRef = useRef<number | null>(null); // Store exact player bottom offset (30% of height)
  const playerBottomYRef = useRef<number | null>(null); // Store exact player bottom Y coordinate
  const playerActualYRef = useRef<number | null>(null); // Store actual rendered Y position from onLayout
  const lanePositionsRef = useRef(LANE_POSITIONS);
  const roadLeftRef = useRef(ROAD_LEFT);
  const roadWidthRef = useRef(ROAD_WIDTH);
  const isSlowedDownRef = useRef(false);
  const slowdownTimerRef = useRef<number | null>(null);
  const spawnVehicleTimersRef = useRef<number[]>([]);
  const isFullScreenRef = useRef(false);
  const gameStateRef = useRef<GameState>('idle');
  const [measuredHeight, setMeasuredHeight] = useState<number | null>(null);
  // const _savedSpeedMultiplierRef = useRef(1);

  // Load best scores (only once)
  useEffect(() => {
    if (hasLoadedRef.current) return;
    hasLoadedRef.current = true;
    loadPersonalBest();
    loadGlobalBest();
  }, []);

  const loadPersonalBest = async () => {
    try {
      setIsLoadingPersonal(true);
      const storedBest = await AsyncStorage.getItem(STORAGE_KEY);
      if (storedBest) {
        setPersonalBest(parseInt(storedBest, 10));
      }
    } catch (error) {
      console.error('Failed to load personal best:', error);
    } finally {
      setIsLoadingPersonal(false);
    }
  };

  const loadGlobalBest = async () => {
    try {
      setIsLoadingGlobal(true);
      const best = await getGlobalBestScore();
      setGlobalBest(best);
    } catch (error) {
      console.error('Failed to load global best:', error);
    } finally {
      setIsLoadingGlobal(false);
    }
  };

  const savePersonalBest = async (newScore: number) => {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, newScore.toString());
      setPersonalBest(newScore);
    } catch (error) {
      console.error('Failed to save personal best:', error);
    }
  };

  const updateGlobalBest = async (newScore: number) => {
    try {
      const success = await updateGlobalBestScore(newScore);
      if (success) {
        setGlobalBest(newScore);
      }
    } catch (error) {
      console.error('Failed to update global best:', error);
    }
  };

  const moveLeft = () => {
    if (playerLaneRef.current > 0) {
      playerLaneRef.current--;
      Animated.timing(playerX, {
        toValue: lanePositionsRef.current[playerLaneRef.current],
        duration: 150,
        useNativeDriver: true,
      }).start();
    }
  };

  const moveRight = () => {
    if (playerLaneRef.current < 3) {
      playerLaneRef.current++;
      Animated.timing(playerX, {
        toValue: lanePositionsRef.current[playerLaneRef.current],
        duration: 150,
        useNativeDriver: true,
      }).start();
    }
  };

  const spawnVehicle = () => {
    // Chance to spawn power-ups: slowdown 8%, score-up 10%
    // Speed multiplier increases with score (every 300 points = 40% speed increase)
    const speedTier = Math.floor(scoreRef.current / 300) + 1;
    const isSlowdownItem = speedTier >= 3 && Math.random() < 0.08;
    const isScoreUpItem = Math.random() < 0.1;

    let types: Array<'taxi' | 'car' | 'slowdown' | 'scoreup'>;
    if (isSlowdownItem) {
      types = ['slowdown'];
    } else if (isScoreUpItem) {
      types = ['scoreup'];
    } else {
      types = ['taxi', 'car'];
    }

    // Find available lanes that won't create an unescapable situation
    const minSpawnDistance = 250; // Minimum distance between vehicles in same lane
    // const _blockCheckDistance = 400; // Distance to check for creating blocks
    const levelStaggerDistance = 100; // Minimum distance between vehicles at similar Y levels

    const occupiedLanes = new Set<number>();

    // Mark lanes that have vehicles too close to top
    vehiclesRef.current.forEach(vehicle => {
      const vehicleY = (vehicle.y as any)._value || 0;
      if (vehicleY < minSpawnDistance) {
        occupiedLanes.add(vehicle.lane);
      }
    });

    // Get available lanes
    const availableLanes = [0, 1, 2, 3].filter(
      lane => !occupiedLanes.has(lane)
    );

    // If no lanes available, don't spawn
    if (availableLanes.length === 0) {
      return;
    }

    // Check how many vehicles are at similar Y levels (to prevent horizontal blocks)
    const vehiclesAtSimilarLevels = new Map<number, number[]>(); // Y level -> array of lanes
    vehiclesRef.current.forEach(vehicle => {
      const vehicleY = (vehicle.y as any)._value || 0;
      const levelBucket = Math.floor(vehicleY / levelStaggerDistance);
      if (!vehiclesAtSimilarLevels.has(levelBucket)) {
        vehiclesAtSimilarLevels.set(levelBucket, []);
      }
      vehiclesAtSimilarLevels.get(levelBucket)!.push(vehicle.lane);
    });

    // Find safe lanes that won't create blocks
    const safeLanes = availableLanes.filter(lane => {
      // Check if spawning in this lane would create more than 2 vehicles at similar levels
      for (const [_levelBucket, lanes] of vehiclesAtSimilarLevels) {
        const newLanes = [...lanes, lane];
        if (newLanes.length > 2) {
          return false; // Would create more than 2 cars at similar level
        }
      }
      return true;
    });

    // If no safe lanes, don't spawn
    if (safeLanes.length === 0) {
      return;
    }

    // Choose random safe lane
    const lane = safeLanes[Math.floor(Math.random() * safeLanes.length)];

    // Vehicles move slower than road (you're overtaking them)
    const baseVehicleSpeed = 3.0; // Slower than road speed but more visible (20% faster)
    // Use the speedTier already calculated at the start of this function
    speedMultiplierRef.current = Math.pow(1.3, speedTier - 1);
    const speedMultiplier = speedMultiplierRef.current;
    const vehicleId = nextVehicleId.current++;
    const vehicleY = new Animated.Value(-VEHICLE_SIZE);
    vehicleAnimatedValuesRef.current.set(vehicleId, vehicleY);
    const vehicle: Vehicle = {
      id: vehicleId,
      lane: lane,
      y: vehicleY,
      speed: baseVehicleSpeed * speedMultiplier,
      type: types[Math.floor(Math.random() * types.length)],
    };
    vehiclesRef.current.push(vehicle);
    // Only update React state when vehicle is spawned
    setVehicles([...vehiclesRef.current]);
  };

  // Rectangle collision detection (same as original game)
  // const _rectangleCollision = (
  //   x1: number,
  //   y1: number,
  //   w1: number,
  //   h1: number,
  //   x2: number,
  //   y2: number,
  //   w2: number,
  //   h2: number,
  //   extra: number = 0
  // ): boolean => {
  //   if (x1 > x2 + w2 + extra || x1 + w1 + extra < x2) return false;
  //   if (y1 > y2 + h2 + extra || y1 + h1 + extra < y2) return false;
  //   return true;
  // };

  const checkCollision = (
    vehicle: Vehicle
  ): { collision: boolean; type: 'crash' | 'collect' } => {
    // Safety check: ensure gameHeightRef is valid
    if (!gameHeightRef.current || gameHeightRef.current <= 0) {
      return { collision: false, type: 'crash' };
    }

    // Get player position (exact visual bounds for collision detection)
    const playerXCenter =
      (playerX as any)._value ||
      lanePositionsRef.current[playerLaneRef.current];

    // Safety check: ensure player position is valid
    if (playerXCenter === undefined || playerXCenter === null) {
      return { collision: false, type: 'crash' };
    }

    // Player is positioned at 30% from bottom, so calculate exact bounds
    const playerXLeft = playerXCenter - PLAYER_SIZE / 2;
    // Use actual rendered position if available, otherwise use calculated position
    let playerYBottom: number;
    if (playerActualYRef.current !== null) {
      // Use actual rendered position + PLAYER_SIZE to get bottom
      playerYBottom = playerActualYRef.current + PLAYER_SIZE;
    } else {
      // Fallback to calculated position
      playerYBottom =
        playerBottomYRef.current ||
        (containerHeightRef.current || gameHeightRef.current) * 0.7;
    }
    if (!playerYBottom || playerYBottom <= 0) {
      return { collision: false, type: 'crash' };
    }
    const playerYTop = playerYBottom - PLAYER_SIZE;
    const playerXRight = playerXLeft + PLAYER_SIZE;

    // Get vehicle position (exact visual bounds for collision detection)
    const vehicleXLeft =
      lanePositionsRef.current[vehicle.lane] - VEHICLE_SIZE / 2;
    const vehicleYTop = (vehicle.y as any)._value || 0;
    const vehicleXRight = vehicleXLeft + VEHICLE_SIZE;
    const vehicleYBottom = vehicleYTop + VEHICLE_SIZE;

    // Safety check: ensure vehicle position is valid
    if (
      vehicleYTop < -VEHICLE_SIZE ||
      vehicleYTop > gameHeightRef.current + VEHICLE_SIZE
    ) {
      return { collision: false, type: 'crash' }; // Vehicle is out of bounds
    }

    // Check X axis overlap (must be in same lane horizontally)
    // Require actual overlap, not just touching
    const xOverlap = playerXLeft < vehicleXRight && playerXRight > vehicleXLeft;
    if (!xOverlap) {
      return { collision: false, type: 'crash' }; // Not in same lane, no collision possible
    }

    // Screen coordinates: Y increases going DOWN
    // Player is at bottom (high Y), vehicles come from top (low Y)
    // Check Y axis overlap - require actual overlap
    const yOverlap = vehicleYTop < playerYBottom && vehicleYBottom > playerYTop;
    if (!yOverlap) {
      return { collision: false, type: 'crash' }; // No vertical overlap
    }

    // Calculate overlap percentages - require at least 60% overlap for more accurate collision
    const MIN_OVERLAP_PERCENT = 0.6;

    // Calculate X axis overlap
    const xOverlapStart = Math.max(playerXLeft, vehicleXLeft);
    const xOverlapEnd = Math.min(playerXRight, vehicleXRight);
    const xOverlapWidth = xOverlapEnd - xOverlapStart;
    const xOverlapPercent = xOverlapWidth / Math.min(PLAYER_SIZE, VEHICLE_SIZE);

    // Calculate Y axis overlap
    const yOverlapStart = Math.max(playerYTop, vehicleYTop);
    const yOverlapEnd = Math.min(playerYBottom, vehicleYBottom);
    const yOverlapHeight = yOverlapEnd - yOverlapStart;
    const yOverlapPercent =
      yOverlapHeight / Math.min(PLAYER_SIZE, VEHICLE_SIZE);

    // Require at least 40% overlap in both X and Y axes
    if (
      xOverlapPercent < MIN_OVERLAP_PERCENT ||
      yOverlapPercent < MIN_OVERLAP_PERCENT
    ) {
      return { collision: false, type: 'crash' }; // Not enough overlap
    }

    // Boxes overlap by at least 20% in both X and Y axis = collision!
    const collisionType =
      vehicle.type === 'slowdown' || vehicle.type === 'scoreup'
        ? 'collect'
        : 'crash';
    return { collision: true, type: collisionType };
  };

  const applySlowdown = () => {
    isSlowedDownRef.current = true;
    setIsSlowedDown(true);

    // Clear any existing timer
    if (slowdownTimerRef.current) {
      clearTimeout(slowdownTimerRef.current);
    }

    // Remove slowdown effect after 5 seconds
    slowdownTimerRef.current = setTimeout(() => {
      isSlowedDownRef.current = false;
      setIsSlowedDown(false);
    }, 5000);
  };

  const applyScoreUp = () => {
    // Add 100 points directly to score
    scoreRef.current += 100;
    setScore(scoreRef.current);
  };

  const gameLoop = () => {
    // Stop the game loop if game is not in playing state (use ref for immediate check)
    if (gameStateRef.current !== 'playing') {
      if (gameLoopRef.current) {
        cancelAnimationFrame(gameLoopRef.current);
        gameLoopRef.current = null;
      }
      return;
    }

    const now = Date.now();
    // Limit to 60 FPS (16.67ms per frame)
    const targetFrameTime = 1000 / 60; // 16.67ms for 60 FPS
    const timeSinceLastUpdate = now - lastUpdateTimeRef.current;

    if (timeSinceLastUpdate < targetFrameTime) {
      // Not enough time has passed, skip this frame
      gameLoopRef.current = requestAnimationFrame(gameLoop);
      return;
    }

    const deltaTime = timeSinceLastUpdate / 16.67; // Keep deltaTime calculation for compatibility
    lastUpdateTimeRef.current = now;
    lastTimeRef.current = now;

    frameCountRef.current++;

    // Calculate speed tier at current score (before increment)
    const currentSpeedTier = Math.floor(scoreRef.current / 300) + 1;

    // Update road animation (player's speed - faster than vehicles)
    const baseRoadSpeed = 3.6; // Your speed (faster than other cars) - adjusted for optimal line animation (20% faster)
    let speedMultiplier = Math.pow(1.3, currentSpeedTier - 1);

    // When slowed, set speed to base speed
    if (isSlowedDownRef.current) {
      speedMultiplier = 1; // Set to base speed
    }

    const roadSpeed = baseRoadSpeed * speedMultiplier;
    const currentOffset = (roadOffset as any)._value || 0;
    const newOffset = (currentOffset + roadSpeed * deltaTime) % 45;
    (roadOffset as any).setValue(newOffset);

    // Update score
    scoreRef.current += 1;

    // Calculate new speed tier after score increment
    const newSpeedTier = Math.floor(scoreRef.current / 300) + 1;
    speedMultiplierRef.current = Math.pow(1.3, newSpeedTier - 1);

    // Update vehicles (they move slower than you - you're overtaking them)
    // Update Animated.Value directly on UI thread - no React state updates
    vehiclesRef.current.forEach(vehicle => {
      const baseVehicleSpeed = 3.0; // Slower than your speed but more visible (20% faster)
      let vehicleSpeedMultiplier = speedMultiplierRef.current;

      // When slowed, set vehicle speed to base speed
      if (isSlowedDownRef.current) {
        vehicleSpeedMultiplier = 1; // Set to base speed
      }

      const currentLevelSpeed = baseVehicleSpeed * vehicleSpeedMultiplier;
      const currentY = (vehicle.y as any)._value || 0;
      (vehicle.y as any).setValue(currentY + currentLevelSpeed * deltaTime);
    });

    // Check collisions
    const collectedVehicleIds: number[] = [];
    for (const vehicle of vehiclesRef.current) {
      const collisionResult = checkCollision(vehicle);
      if (collisionResult.collision) {
        if (collisionResult.type === 'crash') {
          endGame();
          return;
        } else if (collisionResult.type === 'collect') {
          // Collect power-up items
          if (vehicle.type === 'slowdown') {
            applySlowdown();
          } else if (vehicle.type === 'scoreup') {
            applyScoreUp();
          }
          collectedVehicleIds.push(vehicle.id);
        }
      }
    }

    // Remove collected items and off-screen vehicles
    const vehiclesToRemove: number[] = [...collectedVehicleIds];

    // Get player Y position for checking if vehicles are passed - use actual position if available
    const playerYBottom =
      playerActualYRef.current !== null
        ? playerActualYRef.current + PLAYER_SIZE
        : playerBottomYRef.current ||
          (containerHeightRef.current || gameHeightRef.current) * 0.7;

    // Check for off-screen vehicles and vehicles passed by player
    vehiclesRef.current.forEach(vehicle => {
      const currentY = (vehicle.y as any)._value || 0;
      // Remove vehicles when they reach the bottom of the game area
      if (currentY > gameHeightRef.current) {
        vehiclesToRemove.push(vehicle.id);
      }
      // Remove vehicles when player passes them (vehicle is behind player)
      else if (currentY > playerYBottom) {
        vehiclesToRemove.push(vehicle.id);
      }
    });

    // Clean up and remove vehicles
    if (vehiclesToRemove.length > 0) {
      vehiclesToRemove.forEach(id => {
        const animatedValue = vehicleAnimatedValuesRef.current.get(id);
        if (animatedValue) {
          vehicleAnimatedValuesRef.current.delete(id);
        }
      });
      vehiclesRef.current = vehiclesRef.current.filter(
        v => !vehiclesToRemove.includes(v.id)
      );
      // Only update React state when vehicles are removed
      setVehicles([...vehiclesRef.current]);
    }

    // Spawn new vehicles - more in fullscreen mode with minimum guarantees
    const maxVehicles = isFullScreenRef.current ? 6 : 3;
    const minVehicles = isFullScreenRef.current ? 4 : 2;

    // Check if we can spawn safely (never more than 2 cars at similar Y levels)
    const levelStaggerDistance = 100;
    const vehiclesAtSimilarLevels = new Map<number, number[]>(); // Y level -> array of lanes
    vehiclesRef.current.forEach(vehicle => {
      const vehicleY = (vehicle.y as any)._value || 0;
      const levelBucket = Math.floor(vehicleY / levelStaggerDistance);
      if (!vehiclesAtSimilarLevels.has(levelBucket)) {
        vehiclesAtSimilarLevels.set(levelBucket, []);
      }
      vehiclesAtSimilarLevels.get(levelBucket)!.push(vehicle.lane);
    });

    // Check if any level already has 2 or more vehicles
    const hasBlockedLevels = Array.from(vehiclesAtSimilarLevels.values()).some(
      lanes => lanes.length >= 2
    );
    const canSpawn = !hasBlockedLevels;

    // Always spawn if below minimum and it's safe
    if (vehiclesRef.current.length < minVehicles && canSpawn) {
      spawnVehicle();
    }
    // Randomly spawn if between min and max and it's safe
    else if (vehiclesRef.current.length < maxVehicles && canSpawn) {
      // Spawn rate increases with score (use newSpeedTier calculated after score increment)
      if (Math.random() < 0.02 + newSpeedTier * 0.005) {
        spawnVehicle();
      }
    }

    // Vehicles are now animated via Animated.Value - no React state updates needed per frame

    // Update score UI every 5 frames
    if (frameCountRef.current % 5 === 0) {
      setScore(scoreRef.current);
    }

    gameLoopRef.current = requestAnimationFrame(gameLoop);
  };

  const startEventSavedRef = React.useRef(false);

  const startGame = () => {
    // Save attempt with started=true when user clicks start/start again
    if (!startEventSavedRef.current) {
      saveRaceScore(0, true);
      startEventSavedRef.current = true;
    }

    gameStateRef.current = 'playing';
    // Freeze gameHeight when game starts - use current calculated height
    const currentBaseHeight =
      measuredHeight ||
      (isFullScreen ? FULLSCREEN_GAME_HEIGHT : NORMAL_GAME_HEIGHT);
    gameHeightRef.current = currentBaseHeight;
    // Also freeze container height if not already set
    if (!containerHeightRef.current) {
      containerHeightRef.current = currentBaseHeight;
    }
    // Calculate and freeze player bottom position (30% from bottom = 70% from top)
    const containerHeight = containerHeightRef.current;
    const bottomOffset = containerHeight * 0.3;
    playerBottomOffsetRef.current = bottomOffset;
    playerBottomYRef.current = containerHeight - bottomOffset;
    setGameState('playing');
    setScore(0);
    setVehicles([]);
    setIsSlowedDown(false);
    scoreRef.current = 0;
    speedMultiplierRef.current = 1;
    // Clean up vehicle Animated.Values
    vehicleAnimatedValuesRef.current.forEach(value => {
      // Values will be garbage collected when ref is cleared
    });
    vehicleAnimatedValuesRef.current.clear();
    vehiclesRef.current = [];
    nextVehicleId.current = 0;
    playerLaneRef.current = 1;
    lastTimeRef.current = Date.now();
    lastUpdateTimeRef.current = Date.now();
    frameCountRef.current = 0;
    isSlowedDownRef.current = false;

    // Clear any existing slowdown timer
    if (slowdownTimerRef.current) {
      clearTimeout(slowdownTimerRef.current);
      slowdownTimerRef.current = null;
    }

    playerX.setValue(lanePositionsRef.current[1]);
    roadOffset.setValue(0);

    // Clear any existing spawn vehicle timers
    spawnVehicleTimersRef.current.forEach(timer => clearTimeout(timer));
    spawnVehicleTimersRef.current = [];

    // Spawn initial vehicles
    const timer1 = setTimeout(() => spawnVehicle(), 1000);
    const timer2 = setTimeout(() => spawnVehicle(), 2500);
    spawnVehicleTimersRef.current.push(timer1, timer2);

    gameLoopRef.current = requestAnimationFrame(gameLoop);
  };

  const continueGame = () => {
    // Continue game after watching rewarded ad - restart at initial speed but keep score
    const currentScore = scoreRef.current; // Preserve the score
    gameStateRef.current = 'playing';
    // Freeze gameHeight when game continues
    const currentBaseHeight =
      measuredHeight ||
      (isFullScreen ? FULLSCREEN_GAME_HEIGHT : NORMAL_GAME_HEIGHT);
    gameHeightRef.current = currentBaseHeight;
    // Also freeze container height if not already set
    if (!containerHeightRef.current) {
      containerHeightRef.current = currentBaseHeight;
    }
    // Calculate and freeze player bottom position (30% from bottom = 70% from top)
    const containerHeight = containerHeightRef.current;
    const bottomOffset = containerHeight * 0.3;
    playerBottomOffsetRef.current = bottomOffset;
    playerBottomYRef.current = containerHeight - bottomOffset;
    setGameState('playing');
    // Keep the score from before game over
    setScore(currentScore);
    setVehicles([]);
    setIsSlowedDown(false);
    scoreRef.current = currentScore; // Preserve score
    speedMultiplierRef.current = 1; // Reset to initial speed (will increase with score)
    // Clean up vehicle Animated.Values
    vehicleAnimatedValuesRef.current.forEach(value => {
      // Values will be garbage collected when ref is cleared
    });
    vehicleAnimatedValuesRef.current.clear();
    vehiclesRef.current = [];
    nextVehicleId.current = 0;
    playerLaneRef.current = 1;
    lastTimeRef.current = Date.now();
    lastUpdateTimeRef.current = Date.now();
    frameCountRef.current = 0;
    isSlowedDownRef.current = false;

    // Clear any existing slowdown timer
    if (slowdownTimerRef.current) {
      clearTimeout(slowdownTimerRef.current);
      slowdownTimerRef.current = null;
    }

    playerX.setValue(lanePositionsRef.current[1]);
    roadOffset.setValue(0);

    // Clear any existing spawn vehicle timers
    spawnVehicleTimersRef.current.forEach(timer => clearTimeout(timer));
    spawnVehicleTimersRef.current = [];

    // Spawn initial vehicles
    const timer1 = setTimeout(() => spawnVehicle(), 1000);
    const timer2 = setTimeout(() => spawnVehicle(), 2500);
    spawnVehicleTimersRef.current.push(timer1, timer2);

    gameLoopRef.current = requestAnimationFrame(gameLoop);
  };

  const endGame = () => {
    const finalScore = scoreRef.current;

    gameStateRef.current = 'game_over';
    setGameState('game_over');

    if (gameLoopRef.current) {
      cancelAnimationFrame(gameLoopRef.current);
      gameLoopRef.current = null;
    }

    // Clear spawn vehicle timers
    spawnVehicleTimersRef.current.forEach(timer => clearTimeout(timer));
    spawnVehicleTimersRef.current = [];

    roadOffset.setValue(0);

    if (!personalBest || finalScore > personalBest) {
      savePersonalBest(finalScore);
    }

    if (!globalBest || finalScore > globalBest) {
      updateGlobalBest(finalScore);
    }

    saveRaceScore(finalScore, false);
    startEventSavedRef.current = false;

    // Show interstitial ad after game finishes
    showInterstitialAdGlobal().catch(() => {
      // Silently handle errors
    });
  };

  // Memoize callbacks to prevent AdRewarded from re-rendering
  const handleAdLoaded = useCallback(() => {
    setIsRewardedAdLoaded(true);
  }, []);

  const handleAdFailedToLoad = useCallback((error: any) => {
    setIsRewardedAdLoaded(false);
  }, []);

  const handleAdRewarded = useCallback(() => {
    // When user fully watches the ad, continue the game at initial speed
    continueGame();
  }, []);

  const handleAdClosed = useCallback(() => {
    // Reload ad for next time after it's closed
    setIsRewardedAdLoaded(false);
    adRewardedRef.current?.loadAd();
  }, []);

  // Load rewarded ad once when component mounts
  useEffect(() => {
    // Wait a bit for AdMob to initialize, then check/load ad
    const timer = setTimeout(() => {
      const isLoaded = adRewardedRef.current?.getIsLoaded();
      if (isLoaded && !isRewardedAdLoaded) {
        setIsRewardedAdLoaded(true);
      }
    }, 2000);

    // Periodically check if ad is loaded (in case callback didn't fire)
    const checkInterval = setInterval(() => {
      const isLoaded = adRewardedRef.current?.getIsLoaded();
      if (isLoaded && !isRewardedAdLoaded) {
        setIsRewardedAdLoaded(true);
      } else if (!isLoaded && !isRewardedAdLoaded) {
        // Try to reload if not loaded after some time
        adRewardedRef.current?.loadAd();
      }
    }, 5000);

    return () => {
      clearTimeout(timer);
      clearInterval(checkInterval);
    };
  }, [isRewardedAdLoaded]);

  // Cleanup
  useEffect(() => {
    return () => {
      if (gameLoopRef.current) {
        cancelAnimationFrame(gameLoopRef.current);
        gameLoopRef.current = null;
      }
      if (slowdownTimerRef.current) {
        clearTimeout(slowdownTimerRef.current);
        slowdownTimerRef.current = null;
      }
      // Notify parent that game is no longer playing
      if (onGameStateChange) {
        onGameStateChange(false);
      }
      // Clear stop function ref
      if (onStopGameRef) {
        onStopGameRef(null);
      }
      // Clear all spawn vehicle timers
      spawnVehicleTimersRef.current.forEach(timer => clearTimeout(timer));
      spawnVehicleTimersRef.current = [];
    };
  }, []);

  const stopGame = useCallback(() => {
    // Stop game loop
    if (gameLoopRef.current) {
      cancelAnimationFrame(gameLoopRef.current);
      gameLoopRef.current = null;
    }
    // Clear spawn vehicle timers
    spawnVehicleTimersRef.current.forEach(timer => clearTimeout(timer));
    spawnVehicleTimersRef.current = [];
    // Clear slowdown timer
    if (slowdownTimerRef.current) {
      clearTimeout(slowdownTimerRef.current);
      slowdownTimerRef.current = null;
    }
    // Reset game state
    gameStateRef.current = 'idle';
    setGameState('idle');
    setScore(0);
    // Clean up vehicle Animated.Values
    vehicleAnimatedValuesRef.current.clear();
    vehiclesRef.current = [];
    setVehicles([]);
    roadOffset.setValue(0);
    playerX.setValue(LANE_POSITIONS[1]);
    playerLaneRef.current = 1;
  }, []);

  // Register stop function with parent
  useEffect(() => {
    if (onStopGameRef) {
      onStopGameRef(stopGame);
    }
    return () => {
      if (onStopGameRef) {
        onStopGameRef(null);
      }
    };
  }, [stopGame, onStopGameRef]);

  useEffect(() => {
    // Sync ref with state
    gameStateRef.current = gameState;

    // Notify parent when game state changes
    if (onGameStateChange) {
      onGameStateChange(gameState === 'playing');
    }

    // Don't reload ad here - it's loaded once on mount and reloaded after being shown

    if (gameState !== 'playing' && gameLoopRef.current) {
      cancelAnimationFrame(gameLoopRef.current);
      gameLoopRef.current = null;
    }
  }, [gameState, onGameStateChange]);

  const renderVehicle = (vehicle: Vehicle) => {
    // Calculate vehicle position centered on lane
    const laneCenter = lanePositionsRef.current[vehicle.lane];
    const vehicleLeft = laneCenter - VEHICLE_SIZE / 2;

    if (vehicle.type === 'slowdown') {
      // Render slowdown item as a positive power-up
      return (
        <Animated.View
          key={vehicle.id}
          style={[
            styles.vehicle,
            {
              left: vehicleLeft,
              top: vehicle.y, // Animated.Value drives this
            },
          ]}
        >
          <View style={styles.slowdownItem}>
            <Image
              source={require('../assets/game/slowDown.webp')}
              style={styles.slowdownItemImage}
              resizeMode="contain"
            />
          </View>
        </Animated.View>
      );
    }

    if (vehicle.type === 'scoreup') {
      // Render score up item
      return (
        <Animated.View
          key={vehicle.id}
          style={[
            styles.vehicle,
            {
              left: vehicleLeft,
              top: vehicle.y, // Animated.Value drives this
            },
          ]}
        >
          <View style={styles.scoreUpItem}>
            <Text style={styles.scoreUpItemText}>+100</Text>
          </View>
        </Animated.View>
      );
    }

    // Random color for opponent cars (consistent per vehicle)
    const colors = [
      '#4169E1',
      '#FFD700',
      '#8A2BE2',
      '#FFFFFF',
      '#000000',
      '#006400',
    ]; // Blue, Yellow, Violet, White, Black, Dark Green
    const carColor = colors[vehicle.id % colors.length];

    return (
      <Animated.View
        key={vehicle.id}
        style={[
          styles.vehicle,
          {
            left: vehicleLeft,
            top: vehicle.y, // Animated.Value drives this
          },
        ]}
      >
        <View style={[styles.carBody, { backgroundColor: carColor }]}>
          {/* Windshield */}
          <View style={styles.windshield} />
          {/* Wheels */}
          <View style={styles.wheelLeftTop} />
          <View style={styles.wheelRightTop} />
          <View style={styles.wheelLeftBottom} />
          <View style={styles.wheelRightBottom} />
        </View>
      </Animated.View>
    );
  };

  // Use measured height if available, otherwise fall back to calculated height
  const baseHeight =
    measuredHeight ||
    (isFullScreen ? FULLSCREEN_GAME_HEIGHT : NORMAL_GAME_HEIGHT);
  // Use full height - no bottom grey area, controls overlay on top
  // Freeze gameHeight during gameplay - use stored value if playing
  const gameHeight =
    gameState === 'playing' ? gameHeightRef.current || baseHeight : baseHeight;

  // Update game dimensions when fullscreen changes or measured height changes
  // But freeze during gameplay
  useEffect(() => {
    isFullScreenRef.current = isFullScreen;
    // Only update gameHeightRef when not playing
    if (gameState !== 'playing') {
      gameHeightRef.current = gameHeight;
    }
    lanePositionsRef.current = getLanePositions(isFullScreen);
    roadLeftRef.current = isFullScreen ? FULLSCREEN_ROAD_LEFT : ROAD_LEFT;
    roadWidthRef.current = isFullScreen ? FULLSCREEN_ROAD_WIDTH : ROAD_WIDTH;

    // Update player position to current lane in new dimensions
    if (gameState !== 'playing') {
      playerX.setValue(lanePositionsRef.current[playerLaneRef.current]);
    }
  }, [isFullScreen, gameHeight, measuredHeight, gameState]);

  const handleGameContainerLayout = (event: any) => {
    // Don't update layout during gameplay - freeze size once game starts
    if (gameState === 'playing') {
      return;
    }
    const { height } = event.nativeEvent.layout;
    if (
      height > 0 &&
      (!measuredHeight || Math.abs(measuredHeight - height) > 10)
    ) {
      setMeasuredHeight(height);
      containerHeightRef.current = height; // Store actual container height
      // Update player position refs (we know we're not playing here due to early return above)
      const bottomOffset = height * 0.3;
      playerBottomOffsetRef.current = bottomOffset;
      playerBottomYRef.current = height - bottomOffset;
    }
  };

  const gameContent = (
    <View style={[styles.card, isFullScreen && styles.cardFullScreen]}>
      {/* Game Area */}
      <View style={styles.gameContainer} onLayout={handleGameContainerLayout}>
        {/* Road - fills entire container to eliminate dark area */}
        <View
          style={[
            styles.road,
            {
              height: '100%', // Fill entire container
              left: roadLeftRef.current,
              width: roadWidthRef.current,
            },
          ]}
        >
          {/* Lane Lines - Using native driver via Animated.View transform */}
          {[0, 1, 2].map(laneIndex => (
            <Animated.View
              key={laneIndex}
              style={[
                styles.roadLines,
                {
                  left: roadWidthRef.current * (0.25 * (laneIndex + 1)),
                  height: gameHeight * 2.5,
                  transform: [
                    {
                      translateY: roadOffset.interpolate({
                        inputRange: [0, 45],
                        outputRange: [-45, 0],
                      }),
                    },
                  ],
                },
              ]}
            >
              {[...Array(Math.ceil((gameHeight * 2.5) / 60))].map((_, i) => (
                <View key={i} style={styles.roadLine} />
              ))}
            </Animated.View>
          ))}

          {/* Vehicles */}
          {gameState === 'playing' && vehicles.map(renderVehicle)}

          {/* Player */}
          {(gameState === 'playing' || gameState === 'game_over') && (
            <Animated.View
              style={[
                styles.player,
                {
                  // Use stored player bottom offset to match collision detection exactly
                  bottom:
                    playerBottomOffsetRef.current ||
                    (containerHeightRef.current ||
                      gameHeightRef.current ||
                      gameHeight) * 0.3,
                  left: 0,
                  transform: [{ translateX: playerX }],
                },
              ]}
              onLayout={event => {
                // Capture actual rendered Y position for accurate collision detection
                const { y } = event.nativeEvent.layout;
                if (y > 0) {
                  playerActualYRef.current = y;
                }
              }}
            >
              <View
                style={[styles.playerCarBody, { backgroundColor: '#E10600' }]}
              >
                {/* Windshield */}
                <View style={styles.playerWindshield} />
                {/* Wheels */}
                <View style={styles.playerWheelLeftTop} />
                <View style={styles.playerWheelRightTop} />
                <View style={styles.playerWheelLeftBottom} />
                <View style={styles.playerWheelRightBottom} />
              </View>
            </Animated.View>
          )}
        </View>

        {/* Side borders */}
        <View
          style={[
            styles.roadBorder,
            {
              left: roadLeftRef.current + roadWidthRef.current,
              height: gameHeight,
            },
          ]}
        />

        {/* Overlay UI */}
        <View style={styles.overlayUI}>
          {gameState === 'idle' && (
            <View style={styles.idleContainer}>
              <Text style={styles.idleTitle}>{t('gameScreen.racersEdge')}</Text>
              <View style={styles.idleBestScores}>
                <Text style={styles.idleBestScoreText}>
                  {t('common.yourBest')}:{' '}
                  {isLoadingPersonal
                    ? '---'
                    : personalBest !== null
                    ? personalBest
                    : '---'}
                </Text>
                <Text style={styles.idleBestScoreText}>
                  {t('common.globalBest')}:{' '}
                  {isLoadingGlobal
                    ? '---'
                    : globalBest !== null
                    ? globalBest
                    : '---'}
                </Text>
              </View>
              <TouchableOpacity style={styles.startButton} onPress={startGame}>
                <Text style={styles.startButtonText}>
                  {t('games.topRacer.startRace')}
                </Text>
              </TouchableOpacity>
            </View>
          )}

          {gameState === 'playing' && (
            <>
              {/* Score at top left */}
              <View style={styles.statsColumn}>
                <Text style={styles.scoreText}>
                  {t('games.topRacer.score', { score })}
                </Text>
              </View>

              {/* Slowdown indicator */}
              {isSlowedDown && (
                <View style={styles.slowdownIndicator}>
                  <Text style={styles.slowdownIndicatorText}>
                    {t('games.topRacer.speedDown')}
                  </Text>
                </View>
              )}

              {/* Controls at bottom */}
              <View style={styles.controls}>
                <TouchableOpacity
                  style={styles.controlButton}
                  onPress={moveLeft}
                >
                  <Text style={styles.controlButtonText}>◀</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.controlButton}
                  onPress={moveRight}
                >
                  <Text style={styles.controlButtonText}>▶</Text>
                </TouchableOpacity>
              </View>
            </>
          )}

          {gameState === 'game_over' && (
            <View style={styles.gameOverContainer}>
              <Text style={styles.gameOverTitle}>
                {t('common.gameOverTitle')}
              </Text>
              <Text style={styles.finalScoreText}>
                {t('common.scoreLabel')} {score}
              </Text>
              <Text style={styles.bestScoreText}>
                {t('common.yourBest')}:{' '}
                {personalBest !== null ? personalBest : '---'}
              </Text>
              <Text style={styles.bestScoreText}>
                {t('common.globalBest')}:{' '}
                {globalBest !== null ? globalBest : '---'}
              </Text>
              {(!personalBest || score > personalBest) && (
                <Text style={styles.newRecordText}>
                  {t('common.newPersonalBest')}
                </Text>
              )}
              {(!globalBest || score > globalBest) && (
                <Text style={styles.newRecordText}>
                  {t('common.newGlobalRecord')}
                </Text>
              )}
              {isRewardedAdLoaded && (
                <TouchableOpacity
                  style={styles.continueButton}
                  onPress={async () => {
                    try {
                      await adRewardedRef.current?.showAd();
                    } catch (error) {
                      console.error('Error showing rewarded ad:', error);
                    }
                  }}
                >
                  <View style={styles.continueButtonContent}>
                    <Text style={styles.continueButtonText}>
                      {t('common.continue')}
                    </Text>
                    <MaterialIcons
                      name="video-camera-back"
                      size={18}
                      color="#FFFFFF"
                    />
                  </View>
                </TouchableOpacity>
              )}
              <TouchableOpacity
                style={styles.restartButton}
                onPress={startGame}
              >
                <Text style={styles.restartButtonText}>
                  {t('common.raceAgain')}
                </Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </View>
    </View>
  );

  return (
    <View style={styles.cardContainer}>
      {gameContent}
      <AdRewarded
        ref={adRewardedRef}
        onAdLoaded={handleAdLoaded}
        onAdFailedToLoad={handleAdFailedToLoad}
        onAdOpened={() => {}}
        onRewarded={handleAdRewarded}
        onAdClosed={handleAdClosed}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  cardContainer: {
    flex: 1,
    backgroundColor: '#000000',
  },
  card: {
    flex: 1,
    backgroundColor: '#000000',
    justifyContent: 'flex-start',
    alignItems: 'center',
    paddingTop: 10,
    paddingBottom: 0,
  },
  cardFullScreen: {
    paddingTop: 0,
  },
  gameContainer: {
    flex: 1,
    width: '100%',
    maxWidth: '100%',
    backgroundColor: '#404040', // Match road color to eliminate visible dark area
    borderRadius: 12,
    overflow: 'hidden',
    position: 'relative',
    marginHorizontal: 0,
    marginBottom: 0,
    minHeight: 200,
  },
  road: {
    position: 'absolute',
    left: ROAD_LEFT,
    top: 0,
    width: ROAD_WIDTH,
    backgroundColor: '#404040',
  },
  roadLines: {
    position: 'absolute',
    width: 2,
    marginLeft: -1,
  },
  roadLine: {
    width: 2,
    height: 60,
    backgroundColor: '#808080',
    marginBottom: 0,
    borderRadius: 1,
  },
  roadBorder: {
    position: 'absolute',
    top: 0,
    width: 4,
    backgroundColor: '#808080',
  },
  player: {
    position: 'absolute',
    width: PLAYER_SIZE,
    height: PLAYER_SIZE,
    marginLeft: -PLAYER_SIZE / 2, // Centers the car on the translateX position
    alignItems: 'center',
    justifyContent: 'center',
  },
  playerCarBody: {
    width: PLAYER_SIZE * 0.65,
    height: PLAYER_SIZE * 1.1,
    borderRadius: 3,
    borderWidth: 2,
    borderColor: '#000000',
    position: 'relative',
    overflow: 'hidden',
  },
  playerWindshield: {
    position: 'absolute',
    top: 2,
    left: '20%',
    width: '60%',
    height: '25%',
    backgroundColor: 'rgba(173, 216, 230, 0.4)',
    borderRadius: 2,
    borderWidth: 1,
    borderColor: 'rgba(0, 0, 0, 0.3)',
  },
  playerWheelLeftTop: {
    position: 'absolute',
    left: -3,
    top: '25%',
    width: 8,
    height: 6,
    backgroundColor: '#1a1a1a',
    borderRadius: 2,
  },
  playerWheelRightTop: {
    position: 'absolute',
    right: -3,
    top: '25%',
    width: 8,
    height: 6,
    backgroundColor: '#1a1a1a',
    borderRadius: 2,
  },
  playerWheelLeftBottom: {
    position: 'absolute',
    left: -3,
    bottom: '25%',
    width: 8,
    height: 6,
    backgroundColor: '#1a1a1a',
    borderRadius: 2,
  },
  playerWheelRightBottom: {
    position: 'absolute',
    right: -3,
    bottom: '25%',
    width: 8,
    height: 6,
    backgroundColor: '#1a1a1a',
    borderRadius: 2,
  },
  vehicle: {
    position: 'absolute',
    width: VEHICLE_SIZE,
    height: VEHICLE_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  vehicleImage: {
    width: VEHICLE_SIZE,
    height: VEHICLE_SIZE,
  },
  carBody: {
    width: VEHICLE_SIZE * 0.65,
    height: VEHICLE_SIZE * 1.1,
    borderRadius: 3,
    borderWidth: 2,
    borderColor: '#000000',
    position: 'relative',
    overflow: 'hidden',
  },
  windshield: {
    position: 'absolute',
    top: 2,
    left: '20%',
    width: '60%',
    height: '25%',
    backgroundColor: 'rgba(173, 216, 230, 0.4)',
    borderRadius: 2,
    borderWidth: 1,
    borderColor: 'rgba(0, 0, 0, 0.3)',
  },
  wheelLeftTop: {
    position: 'absolute',
    left: -3,
    top: '25%',
    width: 8,
    height: 6,
    backgroundColor: '#1a1a1a',
    borderRadius: 2,
  },
  wheelRightTop: {
    position: 'absolute',
    right: -3,
    top: '25%',
    width: 8,
    height: 6,
    backgroundColor: '#1a1a1a',
    borderRadius: 2,
  },
  wheelLeftBottom: {
    position: 'absolute',
    left: -3,
    bottom: '25%',
    width: 8,
    height: 6,
    backgroundColor: '#1a1a1a',
    borderRadius: 2,
  },
  wheelRightBottom: {
    position: 'absolute',
    right: -3,
    bottom: '25%',
    width: 8,
    height: 6,
    backgroundColor: '#1a1a1a',
    borderRadius: 2,
  },
  overlayUI: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
  },
  idleContainer: {
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.85)',
    padding: 30,
    borderRadius: 16,
    maxWidth: '90%',
  },
  idleTitle: {
    color: '#fff',
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 12,
    textAlign: 'center',
  },
  idleDescription: {
    color: '#FFFFFF',
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 20,
    lineHeight: 20,
  },
  idleBestScores: {
    alignItems: 'center',
    marginBottom: 20,
    width: '100%',
  },
  idleBestScoreText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
    textAlign: 'center',
  },
  startButton: {
    backgroundColor: '#E10600',
    paddingVertical: 14,
    paddingHorizontal: 40,
    borderRadius: 12,
    shadowColor: '#E10600',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 8,
  },
  startButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
    letterSpacing: 1.5,
  },
  statsColumn: {
    position: 'absolute',
    top: 0,
    right: 10,
    flexDirection: 'column',
    alignItems: 'flex-end',
    gap: 8,
    zIndex: 10,
  },
  scoreText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  gameOverContainer: {
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.9)',
    padding: 30,
    borderRadius: 16,
    maxWidth: '90%',
  },
  gameOverTitle: {
    color: '#E10600',
    fontSize: 32,
    fontWeight: 'bold',
    marginBottom: 15,
  },
  finalScoreText: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 15,
  },
  bestScoreText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
    textAlign: 'center',
  },
  newRecordText: {
    color: '#FFD700',
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  continueButton: {
    backgroundColor: '#4CAF50',
    paddingVertical: 12,
    paddingHorizontal: 30,
    borderRadius: 12,
    marginTop: 10,
    marginBottom: 8,
  },
  continueButtonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  continueButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
    textAlign: 'center',
    marginRight: 6,
  },
  restartButton: {
    backgroundColor: '#E10600',
    paddingVertical: 12,
    paddingHorizontal: 30,
    borderRadius: 12,
    marginTop: 10,
  },
  restartButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
    letterSpacing: 1.2,
  },
  controls: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 140, // Increased gap between buttons
    zIndex: 10,
    paddingBottom: 24, // 20px space below buttons (4 + 20)
    paddingTop: 4,
    height: 87, // Button height (59) + 4 top + 24 bottom padding
  },
  controlButton: {
    width: 59, // Increased by 20% from 49
    height: 59, // Increased by 20% from 49
    backgroundColor: '#808080',
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  controlButtonText: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: 'bold',
    lineHeight: 22,
  },
  fullScreenContainer: {
    flex: 1,
    backgroundColor: '#000000',
    justifyContent: 'center',
    alignItems: 'center',
  },
  fullScreenCard: {
    width: SCREEN_WIDTH,
    height: SCREEN_HEIGHT,
    borderRadius: 0,
    margin: 0,
    padding: 0,
    justifyContent: 'center',
    backgroundColor: '#000000',
    borderWidth: 0,
  },
  fullScreenToggleButton: {
    position: 'absolute',
    top: 10,
    right: 10,
    zIndex: 1001,
    backgroundColor: 'rgba(138, 43, 226, 0.9)',
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#8A2BE2',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.6,
    shadowRadius: 6,
    elevation: 8,
    borderWidth: 2,
    borderColor: '#8A2BE2',
  },
  fullScreenToggleButtonText: {
    color: '#000000',
    fontSize: 20,
    fontWeight: 'bold',
    lineHeight: 20,
  },
  slowdownItem: {
    width: VEHICLE_SIZE,
    height: VEHICLE_SIZE,
    backgroundColor: '#4169E1',
    borderRadius: VEHICLE_SIZE / 2,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#00FFFF',
  },
  slowdownItemText: {
    fontSize: 28,
  },
  slowdownItemImage: {
    width: 30,
    height: 30,
    tintColor: '#FFFFFF',
  },
  slowdownIndicator: {
    position: 'absolute',
    top: 30,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  slowdownIndicatorText: {
    color: '#00FFFF',
    fontSize: 16,
    fontWeight: 'bold',
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#00FFFF',
  },
  scoreUpItem: {
    width: VEHICLE_SIZE,
    height: VEHICLE_SIZE,
    backgroundColor: '#FFD700',
    borderRadius: VEHICLE_SIZE / 2,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#FFA500',
  },
  scoreUpItemText: {
    color: '#000000',
    fontSize: 12,
    fontWeight: 'bold',
  },
});

export default TopRacerCard;
