import {
  AuthorizationStatus,
  getInitialNotification,
  getMessaging,
  getToken,
  onMessage,
  onNotificationOpenedApp,
  requestPermission,
  setBackgroundMessageHandler,
  subscribeToTopic,
  unsubscribeFromTopic,
} from '@react-native-firebase/messaging';
import { PermissionsAndroid, Platform } from 'react-native';

export interface NotificationData {
  title: string;
  body: string;
  data?: { [key: string]: string };
}

class FCMService {
  private token: string | null = null;

  /**
   * Request notification permissions
   */
  async requestPermission(): Promise<boolean> {
    try {
      if (Platform.OS === 'android') {
        // Request Android 13+ notification permission
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS,
          {
            title: 'Airbox Notifications',
            message:
              'Airbox would like to send you notifications about race updates, driver news, and app features.',
            buttonNeutral: 'Ask Me Later',
            buttonNegative: 'Cancel',
            buttonPositive: 'OK',
          }
        );

        if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
          console.log('Notification permission denied');
          return false;
        }
      }

      // Request FCM permission
      const authStatus = await requestPermission(getMessaging());
      const enabled =
        authStatus === AuthorizationStatus.AUTHORIZED ||
        authStatus === AuthorizationStatus.PROVISIONAL;

      if (enabled) {
        console.log('Notification permission granted');
        return true;
      } else {
        console.log('Notification permission denied');
        return false;
      }
    } catch (error) {
      console.error('Error requesting notification permission:', error);
      return false;
    }
  }

  /**
   * Get FCM token
   */
  async getToken(): Promise<string | null> {
    try {
      const token = await getToken(getMessaging());
      this.token = token;
      console.log('FCM Token:', token);
      return token;
    } catch (error) {
      console.error('Error getting FCM token:', error);
      return null;
    }
  }

  /**
   * Subscribe to a topic
   */
  async subscribeToTopic(topic: string): Promise<boolean> {
    try {
      await subscribeToTopic(getMessaging(), topic);
      console.log(`Subscribed to topic: ${topic}`);
      return true;
    } catch (error) {
      console.error(`Error subscribing to topic ${topic}:`, error);
      return false;
    }
  }

  /**
   * Unsubscribe from a topic
   */
  async unsubscribeFromTopic(topic: string): Promise<boolean> {
    try {
      await unsubscribeFromTopic(getMessaging(), topic);
      console.log(`Unsubscribed from topic: ${topic}`);
      return true;
    } catch (error) {
      console.error(`Error unsubscribing from topic ${topic}:`, error);
      return false;
    }
  }

  /**
   * Setup notification handlers
   */
  setupNotificationHandlers() {
    // Handle background messages
    setBackgroundMessageHandler(getMessaging(), async remoteMessage => {
      console.log('Background message received:', remoteMessage);
    });

    // Handle foreground messages
    onMessage(getMessaging(), async remoteMessage => {
      console.log('Foreground message received:', remoteMessage);

      // Handle foreground messages silently
      if (remoteMessage.notification) {
        // Notification received - no popup needed
      }
    });

    // Handle notification opened app
    onNotificationOpenedApp(getMessaging(), remoteMessage => {
      console.log('Notification opened app:', remoteMessage);
      // Handle navigation based on notification data
      this.handleNotificationNavigation(remoteMessage);
    });

    // Check if app was opened by a notification
    getInitialNotification(getMessaging()).then(remoteMessage => {
      if (remoteMessage) {
        console.log('App opened by notification:', remoteMessage);
        this.handleNotificationNavigation(remoteMessage);
      }
    });
  }

  /**
   * Handle navigation based on notification data
   */
  private handleNotificationNavigation(remoteMessage: any) {
    const data = remoteMessage.data;
    if (data) {
      // Navigate based on notification data
      // You can add navigation logic here based on the data payload
      console.log('Notification data:', data);
    }
  }

  /**
   * Initialize FCM service
   */
  async initialize(): Promise<boolean> {
    try {
      // Request permissions
      const hasPermission = await this.requestPermission();
      if (!hasPermission) {
        return false;
      }

      // Get token
      await this.getToken();

      // Setup handlers
      this.setupNotificationHandlers();

      // Subscribe to default topics
      await this.subscribeToTopic('f1_widgi_general');
      await this.subscribeToTopic('f1_widgi_race_updates');

      console.log('FCM service initialized successfully');
      return true;
    } catch (error) {
      console.error('Error initializing FCM service:', error);
      return false;
    }
  }

  /**
   * Get current token
   */
  getCurrentToken(): string | null {
    return this.token;
  }
}

export default new FCMService();
