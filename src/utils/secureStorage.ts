/* eslint-disable no-bitwise */
// Secure storage utilities for storing sensitive purchase data
// Uses encryption to protect purchase tokens and user data
// Bitwise operations are intentional for encryption/decryption

import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  storePurchaseInFirebase,
  verifyPurchaseInFirebase,
} from '../services/firebasePurchaseService';

// Secure storage keys (obfuscated)
const SECURE_KEYS = {
  PRO_DATA: 'f1w_pro_data_v2', // Versioned to handle updates
  DEVICE_ID: 'f1w_device_id',
  INTEGRITY_HASH: 'f1w_integrity_v2',
};

// Simple encryption key (in production, use a more secure method)
const ENCRYPTION_KEY = 'F1WidgiPro2025!@#';

// Device-specific salt for additional security
const getDeviceSalt = async (): Promise<string> => {
  try {
    let deviceId = await AsyncStorage.getItem(SECURE_KEYS.DEVICE_ID);
    if (!deviceId) {
      // Generate a device-specific ID
      deviceId = `f1w_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      await AsyncStorage.setItem(SECURE_KEYS.DEVICE_ID, deviceId);
    }
    return deviceId;
  } catch (error) {
    console.error('Failed to get device salt:', error);
    return 'default_salt';
  }
};

// Simple XOR encryption (for basic obfuscation)
const encrypt = (text: string, key: string): string => {
  let result = '';
  for (let i = 0; i < text.length; i++) {
    result += String.fromCharCode(
      text.charCodeAt(i) ^ key.charCodeAt(i % key.length)
    );
  }
  // Simple base64 encoding for React Native
  return encodeBase64(result);
};

const decrypt = (encryptedText: string, key: string): string => {
  try {
    const decoded = decodeBase64(encryptedText);
    let result = '';
    for (let i = 0; i < decoded.length; i++) {
      result += String.fromCharCode(
        decoded.charCodeAt(i) ^ key.charCodeAt(i % key.length)
      );
    }
    return result;
  } catch (error) {
    console.error('Decryption failed:', error);
    return '';
  }
};

// Simple base64 encoding/decoding for React Native
const encodeBase64 = (str: string): string => {
  const chars =
    'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
  let result = '';
  let i = 0;

  while (i < str.length) {
    const a = str.charCodeAt(i++);
    const b = i < str.length ? str.charCodeAt(i++) : 0;
    const c = i < str.length ? str.charCodeAt(i++) : 0;

    const bitmap = (a << 16) | (b << 8) | c;

    result += chars.charAt((bitmap >> 18) & 63);
    result += chars.charAt((bitmap >> 12) & 63);
    result += i - 2 < str.length ? chars.charAt((bitmap >> 6) & 63) : '=';
    result += i - 1 < str.length ? chars.charAt(bitmap & 63) : '=';
  }

  return result;
};

const decodeBase64 = (str: string): string => {
  const chars =
    'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
  let result = '';
  let i = 0;

  str = str.replace(/[^A-Za-z0-9+/=]/g, '');

  while (i < str.length) {
    const encoded1 = chars.indexOf(str.charAt(i++));
    const encoded2 = chars.indexOf(str.charAt(i++));
    const encoded3 = chars.indexOf(str.charAt(i++));
    const encoded4 = chars.indexOf(str.charAt(i++));

    if (encoded1 === -1 || encoded2 === -1) break;

    const bitmap =
      (encoded1 << 18) | (encoded2 << 12) | (encoded3 << 6) | encoded4;

    result += String.fromCharCode((bitmap >> 16) & 255);
    if (encoded3 !== 64 && encoded3 !== -1) {
      result += String.fromCharCode((bitmap >> 8) & 255);
    }
    if (encoded4 !== 64 && encoded4 !== -1) {
      result += String.fromCharCode(bitmap & 255);
    }
  }

  return result;
};

// Generate integrity hash
const generateHash = (data: string): string => {
  let hash = 0;
  if (data.length === 0) return hash.toString();

  for (let i = 0; i < data.length; i++) {
    const char = data.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash = hash & hash; // Convert to 32-bit integer
  }
  return Math.abs(hash).toString(36);
};

// Purchase data interface
interface PurchaseData {
  isProUser: boolean;
  purchaseToken: string;
  purchaseDate: number;
  deviceId: string;
  version: string;
}

// Store purchase data securely
export const storePurchaseData = async (
  purchaseToken: string
): Promise<boolean> => {
  try {
    const deviceId = await getDeviceSalt();
    const purchaseData: PurchaseData = {
      isProUser: true,
      purchaseToken,
      purchaseDate: Date.now(),
      deviceId,
      version: '2.0', // Version for future compatibility
    };

    const dataString = JSON.stringify(purchaseData);
    const deviceKey = ENCRYPTION_KEY + deviceId;
    const encryptedData = encrypt(dataString, deviceKey);
    const integrityHash = generateHash(dataString + deviceId);

    // Store encrypted data and integrity hash locally
    await AsyncStorage.setItem(SECURE_KEYS.PRO_DATA, encryptedData);
    await AsyncStorage.setItem(SECURE_KEYS.INTEGRITY_HASH, integrityHash);

    // Store purchase data in Firebase for backup and analytics
    const firebaseSuccess = await storePurchaseInFirebase(
      purchaseToken,
      deviceId
    );
    if (!firebaseSuccess) {
      console.warn(
        '⚠️ Failed to store purchase in Firebase, but local storage succeeded'
      );
    }

    console.log('Purchase data stored securely (local + Firebase)');
    return true;
  } catch (error) {
    console.error('Failed to store purchase data:', error);
    return false;
  }
};

// Retrieve and verify purchase data
export const getPurchaseData = async (): Promise<PurchaseData | null> => {
  try {
    const encryptedData = await AsyncStorage.getItem(SECURE_KEYS.PRO_DATA);
    const storedHash = await AsyncStorage.getItem(SECURE_KEYS.INTEGRITY_HASH);

    if (!encryptedData || !storedHash) {
      return null;
    }

    const deviceId = await getDeviceSalt();
    const deviceKey = ENCRYPTION_KEY + deviceId;
    const decryptedData = decrypt(encryptedData, deviceKey);

    if (!decryptedData) {
      console.log('Failed to decrypt purchase data');
      return null;
    }

    // Verify integrity
    const expectedHash = generateHash(decryptedData + deviceId);
    if (expectedHash !== storedHash) {
      console.log('Purchase data integrity check failed - possible tampering');
      return null;
    }

    const purchaseData: PurchaseData = JSON.parse(decryptedData);

    // Additional validation
    if (!purchaseData.isProUser || !purchaseData.purchaseToken) {
      console.log('Invalid purchase data structure');
      return null;
    }

    // Check if data is from same device (optional security check)
    if (purchaseData.deviceId !== deviceId) {
      console.log('Purchase data from different device - may need restore');
      // Still return the data, but log the difference
    }

    return purchaseData;
  } catch (error) {
    console.error('Failed to retrieve purchase data:', error);
    return null;
  }
};

// Check if user is pro (with security validation)
export const isProUser = async (): Promise<boolean> => {
  try {
    const purchaseData = await getPurchaseData();
    console.log('isProUser: purchaseData =', purchaseData);

    // Only return true if we have valid purchase data AND it's marked as pro
    if (purchaseData && purchaseData.isProUser === true) {
      // Additional verification: check if purchase token exists and is not empty
      if (
        purchaseData.purchaseToken &&
        purchaseData.purchaseToken.trim() !== ''
      ) {
        console.log('isProUser: returning true - valid pro data found');
        return true;
      }
    }
    console.log('isProUser: returning false - no valid pro data');
    return false;
  } catch (error) {
    console.error('Failed to check pro status:', error);
    return false;
  }
};

// Verify purchase against Firebase (for additional security)
export const verifyPurchaseWithFirebase = async (
  purchaseToken: string
): Promise<boolean> => {
  try {
    console.log('🔍 Verifying purchase with Firebase...');
    const firebasePurchase = await verifyPurchaseInFirebase(purchaseToken);

    if (firebasePurchase) {
      console.log('✅ Purchase verified in Firebase');
      return true;
    } else {
      console.log('❌ Purchase not found in Firebase');
      return false;
    }
  } catch (error) {
    console.error('❌ Failed to verify purchase with Firebase:', error);
    return false;
  }
};

// Get purchase token securely
export const getPurchaseToken = async (): Promise<string | null> => {
  try {
    const purchaseData = await getPurchaseData();
    return purchaseData?.purchaseToken || null;
  } catch (error) {
    console.error('Failed to get purchase token:', error);
    return null;
  }
};

// Clear all purchase data (for testing or logout)
export const clearPurchaseData = async (): Promise<boolean> => {
  try {
    await AsyncStorage.removeItem(SECURE_KEYS.PRO_DATA);
    await AsyncStorage.removeItem(SECURE_KEYS.INTEGRITY_HASH);
    await AsyncStorage.removeItem(SECURE_KEYS.DEVICE_ID);
    console.log('All purchase data cleared');
    return true;
  } catch (error) {
    console.error('Failed to clear purchase data:', error);
    return false;
  }
};

// Validate purchase data integrity (for debugging)
export const validatePurchaseData = async (): Promise<{
  isValid: boolean;
  hasData: boolean;
  isTampered: boolean;
  deviceMatch: boolean;
}> => {
  try {
    const encryptedData = await AsyncStorage.getItem(SECURE_KEYS.PRO_DATA);
    const storedHash = await AsyncStorage.getItem(SECURE_KEYS.INTEGRITY_HASH);

    if (!encryptedData || !storedHash) {
      return {
        isValid: false,
        hasData: false,
        isTampered: false,
        deviceMatch: false,
      };
    }

    const deviceId = await getDeviceSalt();
    const deviceKey = ENCRYPTION_KEY + deviceId;
    const decryptedData = decrypt(encryptedData, deviceKey);

    if (!decryptedData) {
      return {
        isValid: false,
        hasData: true,
        isTampered: true,
        deviceMatch: false,
      };
    }

    const expectedHash = generateHash(decryptedData + deviceId);
    const isTampered = expectedHash !== storedHash;

    let deviceMatch = false;
    try {
      const purchaseData: PurchaseData = JSON.parse(decryptedData);
      deviceMatch = purchaseData.deviceId === deviceId;
    } catch {
      // Invalid JSON
    }

    return {
      isValid: !isTampered && deviceMatch,
      hasData: true,
      isTampered,
      deviceMatch,
    };
  } catch (error) {
    console.error('Failed to validate purchase data:', error);
    return {
      isValid: false,
      hasData: false,
      isTampered: true,
      deviceMatch: false,
    };
  }
};

// Force clear all pro data and start fresh
export const forceClearAllProData = async (): Promise<void> => {
  try {
    await AsyncStorage.removeItem(SECURE_KEYS.PRO_DATA);
    await AsyncStorage.removeItem(SECURE_KEYS.INTEGRITY_HASH);
    await AsyncStorage.removeItem(SECURE_KEYS.DEVICE_ID);
    // Also clear any legacy keys
    await AsyncStorage.removeItem('is_pro_user');
    await AsyncStorage.removeItem('purchase_token');
    console.log('All pro data cleared - fresh start without pro status');
  } catch (error) {
    console.error('Failed to force clear all pro data:', error);
  }
};

// Migration from old storage format (if needed)
export const migrateFromOldStorage = async (): Promise<boolean> => {
  try {
    // Check if old storage exists
    const oldIsPro = await AsyncStorage.getItem('is_pro_user');
    const oldToken = await AsyncStorage.getItem('purchase_token');

    if (oldIsPro === 'true' && oldToken) {
      console.log('Migrating from old storage format...');
      const success = await storePurchaseData(oldToken);

      if (success) {
        // Remove old storage keys
        await AsyncStorage.removeItem('is_pro_user');
        await AsyncStorage.removeItem('purchase_token');
        console.log('Migration completed successfully - legacy keys removed');
        return true;
      }
    }

    // Clean up legacy keys even if no migration needed
    await AsyncStorage.removeItem('is_pro_user');
    await AsyncStorage.removeItem('purchase_token');
    console.log('Legacy storage keys cleaned up');
    return false;
  } catch (error) {
    console.error('Migration failed:', error);
    return false;
  }
};
