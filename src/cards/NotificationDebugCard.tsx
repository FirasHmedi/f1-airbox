import React, { useState } from 'react';
import { Alert, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useNotifications } from '../contexts/NotificationContext';

const NotificationDebugCard: React.FC = () => {
  const {
    isInitialized,
    hasPermission,
    fcmToken,
    initializeNotifications,
    subscribeToTopic,
    unsubscribeFromTopic,
  } = useNotifications();

  const [isLoading, setIsLoading] = useState(false);

  const handleInitialize = async () => {
    setIsLoading(true);
    try {
      const success = await initializeNotifications();
      if (success) {
        Alert.alert('Success', 'Notifications initialized successfully!');
      } else {
        Alert.alert('Error', 'Failed to initialize notifications');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to initialize notifications');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubscribeToGeneral = async () => {
    const success = await subscribeToTopic('f1_widgi_general');
    Alert.alert(
      success ? 'Success' : 'Error',
      success ? 'Subscribed to general notifications' : 'Failed to subscribe'
    );
  };

  const handleSubscribeToRaceUpdates = async () => {
    const success = await subscribeToTopic('f1_widgi_race_updates');
    Alert.alert(
      success ? 'Success' : 'Error',
      success ? 'Subscribed to race updates' : 'Failed to subscribe'
    );
  };

  const handleUnsubscribeFromGeneral = async () => {
    const success = await unsubscribeFromTopic('f1_widgi_general');
    Alert.alert(
      success ? 'Success' : 'Error',
      success
        ? 'Unsubscribed from general notifications'
        : 'Failed to unsubscribe'
    );
  };

  const handleUnsubscribeFromRaceUpdates = async () => {
    const success = await unsubscribeFromTopic('f1_widgi_race_updates');
    Alert.alert(
      success ? 'Success' : 'Error',
      success ? 'Unsubscribed from race updates' : 'Failed to unsubscribe'
    );
  };

  const copyTokenToClipboard = () => {
    if (fcmToken) {
      // You can add clipboard functionality here if needed
      Alert.alert('FCM Token', fcmToken);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Push Notifications Debug</Text>

      <View style={styles.infoRow}>
        <Text style={styles.label}>Initialized:</Text>
        <Text
          style={[styles.value, isInitialized ? styles.success : styles.error]}
        >
          {isInitialized ? 'Yes' : 'No'}
        </Text>
      </View>

      <View style={styles.infoRow}>
        <Text style={styles.label}>Permission:</Text>
        <Text
          style={[styles.value, hasPermission ? styles.success : styles.error]}
        >
          {hasPermission ? 'Granted' : 'Denied'}
        </Text>
      </View>

      <View style={styles.infoRow}>
        <Text style={styles.label}>FCM Token:</Text>
        <Text style={styles.value}>
          {fcmToken ? `${fcmToken.substring(0, 20)}...` : 'Not available'}
        </Text>
      </View>

      <TouchableOpacity
        style={[styles.button, isLoading && styles.buttonDisabled]}
        onPress={handleInitialize}
        disabled={isLoading}
      >
        <Text style={styles.buttonText}>
          {isLoading ? 'Initializing...' : 'Initialize Notifications'}
        </Text>
      </TouchableOpacity>

      {fcmToken && (
        <TouchableOpacity style={styles.button} onPress={copyTokenToClipboard}>
          <Text style={styles.buttonText}>Show FCM Token</Text>
        </TouchableOpacity>
      )}

      <View style={styles.sectionDivider} />
      <Text style={styles.sectionTitle}>Topic Subscriptions</Text>

      <TouchableOpacity
        style={styles.topicButton}
        onPress={handleSubscribeToGeneral}
      >
        <Text style={styles.topicButtonText}>Subscribe to General</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.topicButton}
        onPress={handleSubscribeToRaceUpdates}
      >
        <Text style={styles.topicButtonText}>Subscribe to Race Updates</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.topicButton}
        onPress={handleUnsubscribeFromGeneral}
      >
        <Text style={styles.topicButtonText}>Unsubscribe from General</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.topicButton}
        onPress={handleUnsubscribeFromRaceUpdates}
      >
        <Text style={styles.topicButtonText}>
          Unsubscribe from Race Updates
        </Text>
      </TouchableOpacity>

      <View style={styles.noteContainer}>
        <Text style={styles.note}>
          Use the Firebase Console to send test notifications to this device
          using the FCM token above.
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#1a1a1a',
    borderRadius: 15,
    padding: 20,
    marginVertical: 10,
    borderWidth: 1,
    borderColor: '#2a2a2a',
  },
  title: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15,
    textAlign: 'center',
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  label: {
    color: '#CCCCCC',
    fontSize: 14,
    fontWeight: '500',
  },
  value: {
    color: '#FFFFFF',
    fontSize: 14,
    flex: 1,
    textAlign: 'right',
  },
  success: {
    color: '#FF4D4D',
  },
  error: {
    color: '#FF4D4D',
  },
  button: {
    backgroundColor: '#E10600',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    marginVertical: 5,
  },
  buttonDisabled: {
    backgroundColor: '#666',
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  sectionDivider: {
    height: 1,
    backgroundColor: '#333',
    marginVertical: 15,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 10,
    textAlign: 'center',
  },
  topicButton: {
    backgroundColor: '#2a2a2a',
    paddingVertical: 10,
    paddingHorizontal: 15,
    borderRadius: 6,
    marginVertical: 3,
  },
  topicButtonText: {
    color: '#FFFFFF',
    fontSize: 12,
    textAlign: 'center',
  },
  noteContainer: {
    marginTop: 15,
    padding: 10,
    backgroundColor: '#2a2a2a',
    borderRadius: 8,
  },
  note: {
    color: '#AAAAAA',
    fontSize: 12,
    fontStyle: 'italic',
    textAlign: 'center',
  },
});

export default NotificationDebugCard;
