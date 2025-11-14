import { MaterialIcons } from '@react-native-vector-icons/material-icons';
import { useNavigation } from '@react-navigation/native';
import React from 'react';
import { StatusBar, StyleSheet, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useLevel } from '../contexts/LevelContext';
import LevelUpCelebration from './LevelUpCelebration';

interface GameScreenWrapperProps {
  children: React.ReactNode;
}

const GameScreenWrapper: React.FC<GameScreenWrapperProps> = ({ children }) => {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const { showLevelUp, newLevel, userRank, dismissLevelUp } = useLevel();

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <StatusBar barStyle="light-content" backgroundColor="#000" />

      {/* Back Button */}
      <TouchableOpacity
        style={styles.backButton}
        onPress={() => navigation.goBack()}
      >
        <MaterialIcons name="arrow-back" size={32} color="#FFFFFF" />
      </TouchableOpacity>

      {/* Game Content */}
      <View style={styles.content}>{children}</View>

      {/* Level Up Celebration - shown above game content */}
      <LevelUpCelebration
        visible={showLevelUp}
        newLevel={newLevel || 1}
        userRank={userRank}
        onAnimationComplete={dismissLevelUp}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  backButton: {
    position: 'absolute',
    top: 50,
    left: 20,
    zIndex: 1000,
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: 'rgba(255, 77, 77, 0.9)',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#FF4D4D',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.5,
    shadowRadius: 8,
    elevation: 8,
  },
  content: {
    flex: 1,
  },
});

export default GameScreenWrapper;
