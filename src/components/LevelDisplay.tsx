/**
 * Level Display Component
 * Shows user level with progress bar
 */

import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { LevelInfo } from '../utils/levelUtils';

interface LevelDisplayProps {
  levelInfo: LevelInfo;
  style?: any;
}

const LevelDisplay: React.FC<LevelDisplayProps> = ({ levelInfo, style }) => {
  const progressPercentage = levelInfo.progress * 100;

  return (
    <View style={[styles.container, style]}>
      <Text style={styles.levelText}>Level {levelInfo.level}</Text>
      <View style={styles.progressBarContainer}>
        <View style={styles.progressBar}>
          <View
            style={[
              styles.progressBarFill,
              { width: `${progressPercentage}%` },
            ]}
          />
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'flex-start',
    minWidth: 60,
    marginRight: 8,
  },
  levelText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 5,
    textAlign: 'left',
  },
  progressBarContainer: {
    width: '100%',
  },
  progressBar: {
    height: 6,
    backgroundColor: '#808080', // Grey background
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: '#FFFFFF', // White for active progress
    borderRadius: 3,
  },
});

export default LevelDisplay;
