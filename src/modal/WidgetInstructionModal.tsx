import React from 'react';
import {
  Dimensions,
  Linking,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

interface WidgetInstructionModalProps {
  visible: boolean;
  onClose: () => void;
}

const { width } = Dimensions.get('window');

const WidgetInstructionModal: React.FC<WidgetInstructionModalProps> = ({
  visible,
  onClose,
}) => {
  const handleVideoPress = () => {
    // You can replace this with your actual video URL
    const videoUrl =
      'https://www.youtube.com/watch?v=your-widget-tutorial-video';
    Linking.openURL(videoUrl).catch(err =>
      console.error('Failed to open video:', err)
    );
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>How to Add Widgets</Text>
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <Text style={styles.closeButtonText}>✕</Text>
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          {/* Video Section */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>📹 Watch Tutorial Video</Text>
            <TouchableOpacity
              style={styles.videoButton}
              onPress={handleVideoPress}
            >
              <Text style={styles.videoButtonText}>▶️ Play Video Tutorial</Text>
            </TouchableOpacity>
            <Text style={styles.sectionDescription}>
              Watch our step-by-step video guide to learn how to add Pitlane
              widgets to your home screen.
            </Text>
          </View>

          {/* Step-by-Step Instructions */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              📱 Step-by-Step Instructions
            </Text>

            <View style={styles.stepContainer}>
              <View style={styles.stepNumber}>
                <Text style={styles.stepNumberText}>1</Text>
              </View>
              <View style={styles.stepContent}>
                <Text style={styles.stepTitle}>Long Press on Home Screen</Text>
                <Text style={styles.stepDescription}>
                  Long press on an empty area of your Android home screen to
                  enter widget mode.
                </Text>
              </View>
            </View>

            <View style={styles.stepContainer}>
              <View style={styles.stepNumber}>
                <Text style={styles.stepNumberText}>2</Text>
              </View>
              <View style={styles.stepContent}>
                <Text style={styles.stepTitle}>Select "Widgets"</Text>
                <Text style={styles.stepDescription}>
                  Tap on "Widgets" from the menu that appears at the bottom of
                  your screen.
                </Text>
              </View>
            </View>

            <View style={styles.stepContainer}>
              <View style={styles.stepNumber}>
                <Text style={styles.stepNumberText}>3</Text>
              </View>
              <View style={styles.stepContent}>
                <Text style={styles.stepTitle}>Find Pitlane Widgets</Text>
                <Text style={styles.stepDescription}>
                  Scroll through the widget list and find "Pitlane Widgets" or
                  "CARS WIDGIS" in the list.
                </Text>
              </View>
            </View>

            <View style={styles.stepContainer}>
              <View style={styles.stepNumber}>
                <Text style={styles.stepNumberText}>4</Text>
              </View>
              <View style={styles.stepContent}>
                <Text style={styles.stepTitle}>Choose Widget Type</Text>
                <Text style={styles.stepDescription}>
                  Select from available widget types: Driver, Team, Race
                  Schedule, Countdown, Quote, or Image widgets.
                </Text>
              </View>
            </View>

            <View style={styles.stepContainer}>
              <View style={styles.stepNumber}>
                <Text style={styles.stepNumberText}>5</Text>
              </View>
              <View style={styles.stepContent}>
                <Text style={styles.stepTitle}>Configure Widget</Text>
                <Text style={styles.stepDescription}>
                  Tap on the widget to configure it - choose your favorite
                  driver or team.
                </Text>
              </View>
            </View>

            <View style={styles.stepContainer}>
              <View style={styles.stepNumber}>
                <Text style={styles.stepNumberText}>6</Text>
              </View>
              <View style={styles.stepContent}>
                <Text style={styles.stepTitle}>Place on Home Screen</Text>
                <Text style={styles.stepDescription}>
                  Drag the widget to your desired location on the home screen
                  and release to place it.
                </Text>
              </View>
            </View>

            <View style={styles.stepContainer}>
              <View style={styles.stepNumber}>
                <Text style={styles.stepNumberText}>7</Text>
              </View>
              <View style={styles.stepContent}>
                <Text style={styles.stepTitle}>Resize if Needed</Text>
                <Text style={styles.stepDescription}>
                  Long press the widget and drag the corners to resize it to
                  your preferred size.
                </Text>
              </View>
            </View>
          </View>

          {/* Available Widgets */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>🏁 Available Widgets</Text>

            <View style={styles.widgetItem}>
              <Text style={styles.widgetEmoji}>🏁</Text>
              <View style={styles.widgetInfo}>
                <Text style={styles.widgetName}>Race Schedule</Text>
                <Text style={styles.widgetDescription}>
                  Upcoming race dates and locations
                </Text>
              </View>
            </View>

            <View style={styles.widgetItem}>
              <Text style={styles.widgetEmoji}>⏰</Text>
              <View style={styles.widgetInfo}>
                <Text style={styles.widgetName}>Countdown Timer</Text>
                <Text style={styles.widgetDescription}>
                  Time remaining until next race
                </Text>
              </View>
            </View>

            <View style={styles.widgetItem}>
              <Text style={styles.widgetEmoji}>🏆</Text>
              <View style={styles.widgetInfo}>
                <Text style={styles.widgetName}>Driver Standings</Text>
                <Text style={styles.widgetDescription}>
                  Your favorite driver's position and points
                </Text>
              </View>
            </View>

            <View style={styles.widgetItem}>
              <Text style={styles.widgetEmoji}>🏎️</Text>
              <View style={styles.widgetInfo}>
                <Text style={styles.widgetName}>Team Standings</Text>
                <Text style={styles.widgetDescription}>
                  Your favorite team's position and points
                </Text>
              </View>
            </View>

            <View style={styles.widgetItem}>
              <Text style={styles.widgetEmoji}>💬</Text>
              <View style={styles.widgetInfo}>
                <Text style={styles.widgetName}>Racing Quotes</Text>
                <Text style={styles.widgetDescription}>
                  Inspirational quotes from racing legends
                </Text>
              </View>
            </View>

            <View style={styles.widgetItem}>
              <Text style={styles.widgetEmoji}>⭐</Text>
              <View style={styles.widgetInfo}>
                <Text style={styles.widgetName}>Legend Cards</Text>
                <Text style={styles.widgetDescription}>
                  Hall of fame drivers and teams
                </Text>
              </View>
            </View>

            <View style={styles.widgetItem}>
              <Text style={styles.widgetEmoji}>📸</Text>
              <View style={styles.widgetInfo}>
                <Text style={styles.widgetName}>Racing Gallery</Text>
                <Text style={styles.widgetDescription}>
                  Stunning racing circuit and car photos
                </Text>
              </View>
            </View>
          </View>

          {/* Tips */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>💡 Pro Tips</Text>

            <View style={styles.tipItem}>
              <Text style={styles.tipBullet}>•</Text>
              <Text style={styles.tipText}>
                You can add multiple widgets of the same type with different
                drivers/teams
              </Text>
            </View>

            <View style={styles.tipItem}>
              <Text style={styles.tipBullet}>•</Text>
              <Text style={styles.tipText}>
                Widgets automatically update with the latest racing data
              </Text>
            </View>

            <View style={styles.tipItem}>
              <Text style={styles.tipBullet}>•</Text>
              <Text style={styles.tipText}>
                Long press any widget to remove or reconfigure it
              </Text>
            </View>

            <View style={styles.tipItem}>
              <Text style={styles.tipBullet}>•</Text>
              <Text style={styles.tipText}>
                Some widgets have different sizes - try resizing to see all
                options
              </Text>
            </View>
          </View>

          {/* Footer */}
          <View style={styles.footer}>
            <Text style={styles.footerText}>
              Need help? Contact us through the Settings page or watch our
              tutorial video above.
            </Text>
          </View>
        </ScrollView>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1A1A1A',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 20,
    backgroundColor: '#1A1A1A',
    borderBottomWidth: 1,
    borderBottomColor: '#333',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  closeButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#333',
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  section: {
    marginBottom: 30,
    paddingTop: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 15,
  },
  sectionDescription: {
    fontSize: 14,
    color: '#CCCCCC',
    lineHeight: 20,
    marginTop: 10,
  },
  videoButton: {
    backgroundColor: 'white',
    paddingVertical: 15,
    paddingHorizontal: 20,
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 10,
  },
  videoButtonText: {
    color: 'black',
    fontSize: 16,
    fontWeight: 'bold',
  },
  stepContainer: {
    flexDirection: 'row',
    marginBottom: 20,
    alignItems: 'flex-start',
  },
  stepNumber: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: 'white',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
    marginTop: 2,
  },
  stepNumberText: {
    color: 'black',
    fontSize: 16,
    fontWeight: 'bold',
  },
  stepContent: {
    flex: 1,
  },
  stepTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 5,
  },
  stepDescription: {
    fontSize: 14,
    color: '#CCCCCC',
    lineHeight: 20,
  },
  widgetItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#222',
    padding: 15,
    borderRadius: 10,
    marginBottom: 10,
  },
  widgetEmoji: {
    fontSize: 24,
    marginRight: 15,
  },
  widgetInfo: {
    flex: 1,
  },
  widgetName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 2,
  },
  widgetDescription: {
    fontSize: 14,
    color: '#CCCCCC',
  },
  tipItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 10,
  },
  tipBullet: {
    color: 'gray',
    fontSize: 16,
    fontWeight: 'bold',
    marginRight: 10,
    marginTop: 2,
  },
  tipText: {
    flex: 1,
    fontSize: 14,
    color: '#CCCCCC',
    lineHeight: 20,
  },
  footer: {
    paddingVertical: 30,
    paddingBottom: 50,
  },
  footerText: {
    fontSize: 14,
    color: '#888',
    textAlign: 'center',
    lineHeight: 20,
  },
});

export default WidgetInstructionModal;
