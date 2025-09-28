import { Platform } from 'react-native';

// Alternative approach using direct broadcast intent
export const forceUpdateWidgetsAlternative = (): void => {
  if (Platform.OS === 'android') {
    try {
      // Use the Android SharedPreferences to trigger a widget update
      // We'll set a timestamp that widgets can check to force updates
      const timestamp = Date.now().toString();

      // This will be handled by the Android side
      console.log('Triggering widget update with timestamp:', timestamp);

      // We can also use a different approach - set a flag in SharedPreferences
      // that widgets can check to force an update
      const { NativeModules } = require('react-native');
      const { AndroidSharedPreferences } = NativeModules;

      if (AndroidSharedPreferences) {
        AndroidSharedPreferences.setString('widget_force_update', timestamp)
          .then(() => {
            console.log('Widget force update flag set');
          })
          .catch((error: any) => {
            console.error('Failed to set widget force update flag:', error);
          });
      }
    } catch (error) {
      console.warn('Failed to force update widgets (alternative):', error);
    }
  }
};
