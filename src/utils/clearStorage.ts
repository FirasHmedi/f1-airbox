/**
 * Clear Storage Utility
 * Helper function to clear all stored data
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

export const clearAllStorage = async (): Promise<void> => {
    try {
        // Clear all AsyncStorage data
        await AsyncStorage.multiRemove([
            'user_selections',
            'selected_driver', // Legacy key
        ]);
        console.log('✅ Storage cleared successfully!');
    } catch (error) {
        console.error('❌ Failed to clear storage:', error);
    }
};

// Uncomment the line below to clear storage on import
// clearAllStorage();
