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
import HomeScreen from './src/screens/HomeScreen';
import ProScreen from './src/screens/ProScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import StandingScreen from './src/screens/StandingScreen';

const Tab = createBottomTabNavigator();

function App() {
  return (
    <ErrorBoundary>
      <SafeAreaProvider testID="app-root">
        <StatusBar barStyle={'dark-content'} />
        <IAPProvider>
          <NotificationProvider>
            <AppContent />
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
              backgroundColor: '#000',
              borderTopWidth: 0,
              height: 70,
            },
            tabBarIcon: ({ color, size, focused }) => {
              let iconSymbol = '';
              if (route.name === 'Home') {
                iconSymbol = '🏠';
              } else if (route.name === 'Standing') {
                iconSymbol = '🏆';
              } else if (route.name === 'Profile') {
                iconSymbol = '👤';
              } else if (route.name === 'Pro') {
                iconSymbol = '⭐';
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
          <Tab.Screen name="Profile" component={ProfileScreen} />
          <Tab.Screen name="Pro" component={ProScreen} />
        </Tab.Navigator>
      </NavigationContainer>
    </View>
  );
}

export default App;
