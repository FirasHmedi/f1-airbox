import { MaterialIcons } from '@react-native-vector-icons/material-icons';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import React from 'react';
import { StatusBar, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import ErrorBoundary from './src/components/ErrorBoundary';
import { AdProvider } from './src/contexts/AdContext';
import { IAPProvider } from './src/contexts/IAPContext';
import { NotificationProvider } from './src/contexts/NotificationContext';
import { UserPreferencesProvider } from './src/contexts/UserPreferencesContext';
import GamesScreen from './src/screens/GamesScreen';
import HomeScreen from './src/screens/HomeScreen';
import MessagingScreen from './src/screens/MessagingScreen';
import SettingsScreen from './src/screens/SettingsScreen';
import StandingScreen from './src/screens/StandingScreen';
import { ensureAnalyticsEnabled, logScreenView } from './src/utils/analytics';

const Tab = createBottomTabNavigator();
const Stack = createStackNavigator();

// Screen wrapper components for analytics tracking
const HomeScreenWrapper = () => {
  React.useEffect(() => {
    logScreenView('Home');
  }, []);
  return <HomeScreen />;
};

const MessagingScreenWrapper = () => {
  React.useEffect(() => {
    logScreenView('Messages');
  }, []);
  return <MessagingScreen />;
};

const StandingScreenWrapper = () => {
  React.useEffect(() => {
    logScreenView('Info');
  }, []);
  return <StandingScreen />;
};

const SettingsScreenWrapper = () => {
  React.useEffect(() => {
    logScreenView('Settings');
  }, []);
  return <SettingsScreen />;
};

const GamesScreenWrapper = () => {
  React.useEffect(() => {
    logScreenView('Games');
  }, []);
  return <GamesScreen />;
};

// Home Stack Navigator that includes Settings
const HomeStack = () => {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="HomeMain" component={HomeScreenWrapper} />
      <Stack.Screen name="Settings" component={SettingsScreenWrapper} />
    </Stack.Navigator>
  );
};

function App() {
  // Ensure analytics is always enabled when app starts
  React.useEffect(() => {
    ensureAnalyticsEnabled();
  }, []);

  return (
    <ErrorBoundary>
      <SafeAreaProvider testID="app-root">
        <StatusBar barStyle={'dark-content'} />
        <IAPProvider>
          <NotificationProvider>
            <UserPreferencesProvider>
              <AdProvider>
                <AppContent />
              </AdProvider>
            </UserPreferencesProvider>
          </NotificationProvider>
        </IAPProvider>
      </SafeAreaProvider>
    </ErrorBoundary>
  );
}

function AppContent() {
  return (
    <View testID="app-root" style={{ flex: 1 }}>
      <NavigationContainer>
        <Tab.Navigator
          screenOptions={({ route }) => ({
            headerShown: false,
            tabBarStyle: {
              backgroundColor: 'black',
              borderTopWidth: 0,
              height: 36, // Reduced tab height
              paddingBottom: 0,
              paddingTop: 0,
            },
            tabBarIcon: ({ color }) => {
              let iconName = '';
              if (route.name === 'Home') {
                iconName = 'home';
              } else if (route.name === 'Games') {
                iconName = 'sports-esports';
              } else if (route.name === 'Info') {
                iconName = 'emoji-events';
              } else if (route.name === 'Messages') {
                iconName = 'message';
              }
              // Settings icon removed since it's not shown in tab bar
              return (
                <MaterialIcons
                  name={iconName as any}
                  size={24} // Smaller icon size
                  color={color}
                />
              );
            },
            tabBarActiveTintColor: '#E10600', // F1 Red
            tabBarInactiveTintColor: '#666666',
            tabBarShowLabel: false, // Hide text labels, show only icons
            lazy: true, // Enable lazy loading for better performance
            unmountOnBlur: false, // Keep screens mounted to prevent re-initialization
          })}
        >
          <Tab.Screen name="Home" component={HomeStack} />
          <Tab.Screen name="Games" component={GamesScreenWrapper} />
          <Tab.Screen name="Messages" component={MessagingScreenWrapper} />
          <Tab.Screen name="Info" component={StandingScreenWrapper} />
        </Tab.Navigator>
      </NavigationContainer>
    </View>
  );
}

export default App;
