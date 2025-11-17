import { MaterialIcons } from '@react-native-vector-icons/material-icons';
import React from 'react';
import {
  Modal,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

interface MarathonGameModalProps {
  visible: boolean;
  onClose: () => void;
  onNextGame: () => void;
  onRestartGame: () => void;
  onMarkFinished: () => void;
  children: React.ReactNode;
  currentGameIndex: number;
  totalGames: number;
  gameName: string;
  gameFinished: boolean;
}

const MarathonGameModal: React.FC<MarathonGameModalProps> = ({
  visible,
  onClose,
  onNextGame,
  onRestartGame,
  onMarkFinished,
  children,
  currentGameIndex,
  totalGames,
  gameName,
  gameFinished,
}) => {
  const insets = useSafeAreaInsets();
  const isLastGame = currentGameIndex === totalGames - 1;

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="fullScreen"
      onRequestClose={onClose}
    >
      <View style={[styles.container, { paddingTop: insets.top }]}>
        <StatusBar barStyle="light-content" backgroundColor="#000" />

        {/* Header with Marathon Info */}
        <View style={styles.header}>
          <TouchableOpacity style={styles.closeButton} onPress={onClose}>
            <MaterialIcons name="close" size={28} color="#FFFFFF" />
          </TouchableOpacity>

          <View style={styles.marathonInfo}>
            <Text style={styles.marathonBadge}>🏃 MARATHON MODE</Text>
            <Text style={styles.progressText}>
              Game {currentGameIndex + 1} of {totalGames}
            </Text>
            <Text style={styles.gameName}>{gameName}</Text>
          </View>
        </View>

        {/* Game Content */}
        <View style={styles.content}>{children}</View>

        {/* Intermediate Screen - Shows when game is finished */}
        {gameFinished && (
          <View style={styles.intermediateOverlay}>
            <View style={styles.intermediateCard}>
              <Text style={styles.intermediateTitle}>🎮 GAME COMPLETE!</Text>
              <Text style={styles.intermediateSubtitle}>{gameName}</Text>
              <Text style={styles.intermediateProgress}>
                Game {currentGameIndex + 1} of {totalGames}
              </Text>

              <View style={styles.intermediateButtons}>
                <TouchableOpacity
                  style={styles.restartButton}
                  onPress={onRestartGame}
                >
                  <MaterialIcons name="refresh" size={28} color="#FFFFFF" />
                  <Text style={styles.restartButtonText}>Restart</Text>
                </TouchableOpacity>

                {!isLastGame ? (
                  <TouchableOpacity
                    style={styles.nextButton}
                    onPress={onNextGame}
                  >
                    <Text style={styles.nextButtonText}>Next Game</Text>
                    <MaterialIcons
                      name="arrow-forward"
                      size={28}
                      color="#FFFFFF"
                    />
                  </TouchableOpacity>
                ) : (
                  <TouchableOpacity
                    style={styles.finishButton}
                    onPress={onClose}
                  >
                    <Text style={styles.finishButtonText}>Finish</Text>
                    <MaterialIcons
                      name="emoji-events"
                      size={28}
                      color="#FFD700"
                    />
                  </TouchableOpacity>
                )}
              </View>
            </View>
          </View>
        )}
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    backgroundColor: '#0a0a0a',
    borderBottomWidth: 2,
    borderBottomColor: '#FF4D4D',
  },
  closeButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255, 77, 77, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  marathonInfo: {
    flex: 1,
    alignItems: 'center',
    marginLeft: 10,
  },
  marathonBadge: {
    color: '#FF4D4D',
    fontSize: 12,
    fontWeight: 'bold',
    letterSpacing: 1,
    marginBottom: 4,
  },
  progressText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 2,
  },
  gameName: {
    color: '#AAAAAA',
    fontSize: 11,
    fontWeight: '500',
  },
  content: {
    flex: 1,
  },
  intermediateOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.95)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 30,
  },
  intermediateCard: {
    backgroundColor: '#1a1a1a',
    borderRadius: 24,
    padding: 40,
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#FF4D4D',
    width: '100%',
    maxWidth: 400,
  },
  intermediateTitle: {
    color: '#FFFFFF',
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 12,
    textAlign: 'center',
  },
  intermediateSubtitle: {
    color: '#CCCCCC',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
    textAlign: 'center',
  },
  intermediateProgress: {
    color: '#FF4D4D',
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 30,
  },
  intermediateButtons: {
    flexDirection: 'row',
    gap: 16,
    width: '100%',
  },
  restartButton: {
    flex: 1,
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#2a2a2a',
    paddingVertical: 20,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: '#3a3a3a',
    gap: 8,
  },
  restartButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: 'bold',
  },
  nextButton: {
    flex: 1,
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FF4D4D',
    paddingVertical: 20,
    borderRadius: 16,
    gap: 8,
    shadowColor: '#FF4D4D',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.5,
    shadowRadius: 12,
    elevation: 12,
  },
  nextButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: 'bold',
  },
  finishButton: {
    flex: 1,
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFD700',
    paddingVertical: 20,
    borderRadius: 16,
    gap: 8,
    shadowColor: '#FFD700',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.5,
    shadowRadius: 12,
    elevation: 12,
  },
  finishButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: 'bold',
  },
  finishGameButton: {
    position: 'absolute',
    right: 20,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFD700',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 24,
    gap: 8,
    shadowColor: '#FFD700',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.5,
    shadowRadius: 12,
    elevation: 12,
  },
  finishGameButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: 'bold',
  },
});

export default MarathonGameModal;
