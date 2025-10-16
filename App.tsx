import { MaterialIcons } from '@react-native-vector-icons/material-icons';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { NavigationContainer } from '@react-navigation/native';
import React from 'react';
import { StatusBar, StyleSheet, View } from 'react-native';
import { BannerAdSize } from 'react-native-google-mobile-ads';
import {
  SafeAreaProvider,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';
import AdBanner from './src/components/AdBanner';
import ErrorBoundary from './src/components/ErrorBoundary';
import { AdProvider, useAd } from './src/contexts/AdContext';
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
  const safeAreaInsets = useSafeAreaInsets();
  const { isAdMobReady, showBannerAd } = useAd();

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
            tabBarIcon: ({ color, size, focused }) => {
              let iconName = '';
              if (route.name === 'Home') {
                iconName = 'home';
              } else if (route.name === 'Games') {
                iconName = 'sports-esports';
              } else if (route.name === 'Info') {
                iconName = 'info';
              } else if (route.name === 'Messages') {
                iconName = 'message';
              } else if (route.name === 'Settings') {
                iconName = 'settings';
              }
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
          <Tab.Screen name="Home" component={HomeScreenWrapper} />
          <Tab.Screen name="Games" component={GamesScreenWrapper} />
          <Tab.Screen name="Messages" component={MessagingScreenWrapper} />
          <Tab.Screen name="Info" component={StandingScreenWrapper} />
          <Tab.Screen name="Settings" component={SettingsScreenWrapper} />
        </Tab.Navigator>
      </NavigationContainer>

      {/* Banner Ad Below Tabs */}
      {isAdMobReady && showBannerAd && (
        <View style={styles.bannerAdContainer}>
          <AdBanner
            size={BannerAdSize.ADAPTIVE_BANNER}
            style={styles.bannerAd}
            onAdLoaded={() => console.log('✅ App banner ad loaded')}
            onAdFailedToLoad={error =>
              console.log('❌ App banner ad failed:', error)
            }
          />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  bannerAdContainer: {
    backgroundColor: '#1a1a1a',
    borderTopWidth: 1,
    borderTopColor: '#2a2a2a',
    borderBottomWidth: 1,
    borderBottomColor: '#2a2a2a',
    paddingVertical: 4, // Reduced padding
    paddingHorizontal: 10,
    transform: [{ scaleY: 0.8 }], // 20% smaller height
  },
  bannerAd: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default App;
