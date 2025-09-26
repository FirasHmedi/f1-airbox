/**
 * Local Storage Utilities
 * Handles persistent storage for user preferences
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { DriverItem, UserSelections } from './types';

const STORAGE_KEYS = {
    USER_SELECTIONS: 'user_selections',
} as const;

export const saveUserSelections = async (selections: UserSelections): Promise<void> => {
    try {
        await AsyncStorage.setItem(STORAGE_KEYS.USER_SELECTIONS, JSON.stringify(selections));
    } catch (error) {
        console.error('Failed to save user selections:', error);
    }
};

export const getUserSelections = async (): Promise<UserSelections> => {
    try {
        const selectionsData = await AsyncStorage.getItem(STORAGE_KEYS.USER_SELECTIONS);
        return selectionsData ? JSON.parse(selectionsData) : {};
    } catch (error) {
        console.error('Failed to get user selections:', error);
        return {};
    }
};

export const clearUserSelections = async (): Promise<void> => {
    try {
        await AsyncStorage.removeItem(STORAGE_KEYS.USER_SELECTIONS);
    } catch (error) {
        console.error('Failed to clear user selections:', error);
    }
};

// Legacy functions for backward compatibility
export const saveSelectedDriver = async (driver: DriverItem): Promise<void> => {
    const selections = await getUserSelections();
    selections.driver1 = driver;
    await saveUserSelections(selections);
};

export const getSelectedDriver = async (): Promise<DriverItem | null> => {
    const selections = await getUserSelections();
    return selections.driver1 || null;
};
