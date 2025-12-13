import { MaterialIcons } from '@react-native-vector-icons/material-icons';
import React from 'react';
import {
  Modal,
  StatusBar,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useLevel } from '../contexts/LevelContext';
import LevelUpCelebration from './LevelUpCelebration';
import ScreenBannerAd from './ScreenBannerAd';

interface GameModalProps {
  visible: boolean;
  onClose: () => void;
  children: React.ReactNode;
}

const GameModal: React.FC<GameModalProps> = ({
  visible,
  onClose,
  children,
}) => {
  const insets = useSafeAreaInsets();
  const { showLevelUp, newLevel, userRank, dismissLevelUp } = useLevel();

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="fullScreen"
      onRequestClose={onClose}
    >
      <View style={[styles.container, { paddingTop: insets.top }]}>
        <StatusBar barStyle="light-content" backgroundColor="#000" />

        {/* Close Button */}
        <TouchableOpacity style={styles.closeButton} onPress={onClose}>
          <MaterialIcons name="close" size={32} color="#FFFFFF" />
        </TouchableOpacity>

        {/* Game Content */}
        <View style={styles.content}>{children}</View>

        {/* Banner Ad - shown at bottom when game is displayed */}
        <ScreenBannerAd />

        {/* Level Up Celebration - shown above game content when in modal */}
        <LevelUpCelebration
          visible={showLevelUp}
          newLevel={newLevel || 1}
          userRank={userRank}
          onAnimationComplete={dismissLevelUp}
        />
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  closeButton: {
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
    shadowColor: '#E10600',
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

export default GameModal;
