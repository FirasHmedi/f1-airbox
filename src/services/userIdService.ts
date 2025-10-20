import DeviceInfo from 'react-native-device-info';

/**
 * Get the current user ID using Android ID
 * @returns The Android ID as user ID
 */
export const getUserId = async (): Promise<string> => {
  try {
    const androidId = await DeviceInfo.getAndroidId();
    return androidId;
  } catch (error) {
    console.error('Failed to get Android ID:', error);
    throw new Error('Failed to get user ID');
  }
};

/**
 * Note: Android ID cannot be reset as it's a device identifier
 * It only changes on factory reset or device change
 */
