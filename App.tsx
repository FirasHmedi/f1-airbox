import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { NavigationContainer } from '@react-navigation/native';
import React from 'react';
import { StatusBar, Text, View } from 'react-native';
import {
  SafeAreaProvider,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';
import ErrorBoundary from './src/components/ErrorBoundary';
import { IAPProvider } from './src/contexts/IAPContext';
import { NotificationProvider } from './src/contexts/NotificationContext';
import { UserPreferencesProvider } from './src/contexts/UserPreferencesContext';
import HomeScreen from './src/screens/HomeScreen';
import MessagingScreen from './src/screens/MessagingScreen';
import SettingsScreen from './src/screens/SettingsScreen';
import StandingScreen from './src/screens/StandingScreen';

const Tab = createBottomTabNavigator();

function App() {
  return (
    <ErrorBoundary>
      <SafeAreaProvider testID="app-root">
        <StatusBar barStyle={'dark-content'} />
        <IAPProvider>
          <NotificationProvider>
            <UserPreferencesProvider>
              <AppContent />
            </UserPreferencesProvider>
          </NotificationProvider>
        </IAPProvider>
      </SafeAreaProvider>
    </ErrorBoundary>
  );
}

function AppContent() {
  const safeAreaInsets = useSafeAreaInsets();

  return (
    <View testID="app-root" style={{ flex: 1 }}>
      <NavigationContainer>
        <Tab.Navigator
          screenOptions={({ route }) => ({
            headerShown: false,
            tabBarStyle: {
              backgroundColor: 'black',
              borderTopWidth: 0,
            },
            tabBarIcon: ({ color, size, focused }) => {
              let iconSymbol = '';
              if (route.name === 'Home') {
                iconSymbol = '🏠';
              } else if (route.name === 'Standing') {
                iconSymbol = '🏆';
              } else if (route.name === 'Messages') {
                iconSymbol = '💬';
              } else if (route.name === 'Settings') {
                iconSymbol = '⚙️';
              }
              return <Text style={{ fontSize: 24 }}>{iconSymbol}</Text>;
            },
            tabBarActiveTintColor: '#E10600', // F1 Red
            tabBarInactiveTintColor: '#666666',
            tabBarShowLabel: false, // Hide text labels, show only icons
            lazy: true, // Enable lazy loading for better performance
            unmountOnBlur: false, // Keep screens mounted to prevent re-initialization
          })}
        >
          <Tab.Screen name="Home" component={HomeScreen} />
          <Tab.Screen name="Standing" component={StandingScreen} />
          <Tab.Screen name="Messages" component={MessagingScreen} />
          <Tab.Screen name="Settings" component={SettingsScreen} />
        </Tab.Navigator>
      </NavigationContainer>
    </View>
  );
}

export default App;
