import { Alert } from 'react-native';
import { clearPurchaseData } from '../utils/secureStorage';

/**
 * Utility functions for testing IAP functionality
 * These should only be used during development/testing
 */

export const resetIAPState = async () => {
  try {
    await clearPurchaseData();
    Alert.alert(
      'IAP State Reset',
      'Pro status has been cleared. Restart the app to test purchase flow.'
    );
  } catch (error) {
    console.error('Failed to reset IAP state:', error);
    Alert.alert('Error', 'Failed to reset IAP state');
  }
};

export const logIAPDebugInfo = (
  connected: boolean,
  products: any[],
  isProUser: boolean
) => {
  console.log('=== IAP Debug Info ===');
  console.log('Connected to Google Play:', connected);
  console.log('Products loaded:', products.length);
  console.log(
    'Products:',
    products.map(p => ({ id: p.productId, title: p.title, price: p.price }))
  );
  console.log('Is Pro User:', isProUser);
  console.log('=====================');
};

// Development-only function to simulate pro status
export const simulateProPurchase = async () => {
  try {
    const AsyncStorage =
      require('@react-native-async-storage/async-storage').default;
    await AsyncStorage.setItem('is_pro_user', 'true');
    await AsyncStorage.setItem('purchase_token', 'test_token_' + Date.now());
    Alert.alert(
      'Simulated Purchase',
      'Pro status has been set for testing purposes.'
    );
  } catch (error) {
    console.error('Failed to simulate purchase:', error);
    Alert.alert('Error', 'Failed to simulate purchase');
  }
};
