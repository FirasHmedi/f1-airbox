/**
 * Level Up Celebration Component
 * Displays celebration overlay when user reaches a new level
 */

import React, { useEffect, useRef } from 'react';
import { Dimensions, StyleSheet, Text, View } from 'react-native';
import Sound from 'react-native-sound';
import { useTranslation } from '../hooks/useTranslation';

interface LevelUpCelebrationProps {
  visible: boolean;
  newLevel: number;
  userRank: number | null;
  onAnimationComplete: () => void;
}

// Calculate rank tier based on rank
const getRankTier = (
  rank: number | null,
  t: (key: string) => string
): string | null => {
  if (!rank) return null;
  if (rank <= 5) return t('levelUp.top5');
  if (rank <= 10) return t('levelUp.top10');
  if (rank <= 20) return t('levelUp.top20');
  if (rank <= 30) return t('levelUp.top30');
  if (rank <= 40) return t('levelUp.top40');
  if (rank <= 50) return t('levelUp.top50');
  if (rank <= 100) return t('levelUp.top100');
  if (rank <= 200) return t('levelUp.top200');
  if (rank <= 300) return t('levelUp.top300');
  if (rank <= 400) return t('levelUp.top400');
  if (rank <= 500) return t('levelUp.top500');
  return null;
};

const { width, height } = Dimensions.get('window');

const LevelUpCelebration: React.FC<LevelUpCelebrationProps> = ({
  visible,
  newLevel,
  userRank,
  onAnimationComplete,
}) => {
  const { t } = useTranslation();
  const rankTier = getRankTier(userRank, t);
  const soundRef = useRef<Sound | null>(null);

  useEffect(() => {
    if (visible) {
      // Play celebration sound
      try {
        // Enable playback in silence mode (iOS)
        Sound.setCategory('Playback', true);

        // Load sound from native bundle
        // File should be in android/app/src/main/res/raw/level.mp3
        // For iOS, add to Xcode project bundle
        const sound = new Sound('level.mp3', Sound.MAIN_BUNDLE, error => {
          if (!error) {
            soundRef.current = sound;
            sound.setVolume(1.0); // Set volume to 100% (max)

            // Small delay to ensure sound is ready, then play
            setTimeout(() => {
              sound.play(success => {
                // Release the sound resource
                sound.release();
                soundRef.current = null;
              });
            }, 100);
          }
        });
      } catch (error) {
        // Silently handle sound errors
      }

      // Auto-dismiss after 1.5 seconds
      const timer = setTimeout(() => {
        onAnimationComplete();
      }, 1500);

      return () => {
        clearTimeout(timer);
        // Cleanup sound if still playing
        if (soundRef.current) {
          soundRef.current.stop();
          soundRef.current.release();
          soundRef.current = null;
        }
      };
    }
  }, [visible, onAnimationComplete]);

  if (!visible) {
    return null;
  }

  return (
    <View style={styles.overlay} pointerEvents="none">
      {/* Level up message */}
      <View style={styles.container}>
        <Text style={styles.levelUpText}>{t('levelUp.levelUp')}</Text>
        <View style={styles.levelContainer}>
          <Text style={styles.levelNumber} numberOfLines={1}>
            {newLevel}
          </Text>
        </View>
        {rankTier && <Text style={styles.rankTierText}>{rankTier}</Text>}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    width: width,
    height: height,
    zIndex: 9999,
    justifyContent: 'center',
    alignItems: 'center',
  },
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.95)',
    borderRadius: 22,
    padding: 28,
    shadowColor: '#E10600',
    shadowOffset: {
      width: 0,
      height: 0,
    },
    shadowOpacity: 0.8,
    shadowRadius: 20,
    elevation: 20,
  },
  levelUpText: {
    fontSize: 31,
    fontWeight: 'bold',
    color: '#FFD700',
    textShadowColor: '#E10600',
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 4,
    marginBottom: 17,
    letterSpacing: 1.5,
  },
  levelContainer: {
    width: 66,
    height: 66,
    borderRadius: 33,
    backgroundColor: '#E10600',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 0,
    shadowColor: '#FFD700',
    shadowOffset: {
      width: 0,
      height: 0,
    },
    shadowOpacity: 1,
    shadowRadius: 15,
    elevation: 15,
  },
  levelNumber: {
    fontSize: 35,
    fontWeight: 'bold',
    color: '#FFFFFF',
    textShadowColor: '#000000',
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 4,
  },
  rankTierText: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#FFF',
    marginTop: 12,
    letterSpacing: 1,
  },
});

export default LevelUpCelebration;
