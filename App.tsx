import { MaterialIcons } from '@react-native-vector-icons/material-icons';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import React, { useRef } from 'react';
import { StatusBar, View } from 'react-native';
import {
  SafeAreaProvider,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';
import AdInterstitial, {
  AdInterstitialRef,
} from './src/components/AdInterstitial';
import ErrorBoundary from './src/components/ErrorBoundary';
import { AdProvider, useAd } from './src/contexts/AdContext';
import {
  AnalyticsProvider,
  useAnalytics,
} from './src/contexts/AnalyticsContext';
import { IAPProvider } from './src/contexts/IAPContext';
import { NotificationProvider } from './src/contexts/NotificationContext';
import { UserProvider, useUser } from './src/contexts/UserContext';
import { UserPreferencesProvider } from './src/contexts/UserPreferencesContext';
import GameScreen from './src/screens/GameScreen';
import SettingsScreen from './src/screens/SettingsScreen';
import StandingsScreen from './src/screens/StandingsScreen';
import WidgetsScreen from './src/screens/WidgetsScreen';
import { ensureAnalyticsEnabled } from './src/utils/analytics';

const Tab = createBottomTabNavigator();
const Stack = createStackNavigator();

// Screen wrapper components for analytics tracking
const GameScreenWrapper = ({
  analytics,
  currentUser,
}: {
  analytics: any;
  currentUser: any;
}) => {
  React.useEffect(() => {
    if (currentUser) {
      analytics.logScreenView('Games');
    }
  }, [analytics, currentUser]);

  return <GameScreen />;
};

const SettingsScreenWrapper = ({
  analytics,
  currentUser,
}: {
  analytics: any;
  currentUser: any;
}) => {
  React.useEffect(() => {
    if (currentUser) {
      console.log('📊 Analytics: Settings screen viewed');
      analytics.logScreenView('Settings');
    }
  }, [analytics, currentUser]);

  return <SettingsScreen />;
};

const WidgetsScreenWrapper = ({
  analytics,
  currentUser,
}: {
  analytics: any;
  currentUser: any;
}) => {
  const adInterstitialRef = useRef<AdInterstitialRef>(null);
  const { isAdMobReady, showInterstitialAd } = useAd();

  React.useEffect(() => {
    if (currentUser) {
      analytics.logScreenView('Widgets');

      // Show full screen ad when entering widgets page
      let retryCount = 0;
      const maxRetries = 15; // Max 7.5 seconds (15 * 500ms)

      const checkAndShowAd = () => {
        if (adInterstitialRef.current && isAdMobReady && showInterstitialAd) {
          const isLoaded =
            adInterstitialRef.current.getIsLoaded?.() ||
            adInterstitialRef.current.isLoaded;
          if (isLoaded) {
            adInterstitialRef.current.showAd().catch(() => {});
          } else if (retryCount < maxRetries) {
            retryCount++;
            setTimeout(checkAndShowAd, 500);
          }
        }
      };

      // Start checking after 3 seconds to give ad time to load
      const timer = setTimeout(checkAndShowAd, 3000);

      return () => clearTimeout(timer);
    }
  }, [analytics, currentUser, isAdMobReady, showInterstitialAd]);

  return (
    <>
      <WidgetsScreen />
      <AdInterstitial
        ref={adInterstitialRef}
        onAdLoaded={() => {}}
        onAdClosed={() => {
          // Reload ad after closing
          if (adInterstitialRef.current) {
            adInterstitialRef.current.loadAd();
          }
        }}
        onAdFailedToLoad={() => {}}
      />
    </>
  );
};

const StandingsScreenWrapper = ({
  analytics,
  currentUser,
}: {
  analytics: any;
  currentUser: any;
}) => {
  React.useEffect(() => {
    if (currentUser) {
      console.log('📊 Analytics: Standings screen viewed');
      analytics.logScreenView('Standings');
    }
  }, [analytics, currentUser]);

  return <StandingsScreen />;
};

// Games Stack Navigator that includes Settings and Standings
const GamesStack = ({
  analytics,
  currentUser,
}: {
  analytics: any;
  currentUser: any;
}) => {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen
        name="GamesMain"
        component={() => (
          <GameScreenWrapper analytics={analytics} currentUser={currentUser} />
        )}
      />
      <Stack.Screen
        name="Settings"
        component={() => (
          <SettingsScreenWrapper
            analytics={analytics}
            currentUser={currentUser}
          />
        )}
      />
      <Stack.Screen
        name="Standings"
        component={() => (
          <StandingsScreenWrapper
            analytics={analytics}
            currentUser={currentUser}
          />
        )}
      />
    </Stack.Navigator>
  );
};

function App() {
  // Ensure analytics is enabled only in production when app starts
  React.useEffect(() => {
    if (__DEV__) {
      console.log(
        '📊 Analytics: Skipping analytics initialization in development mode'
      );
    } else {
      ensureAnalyticsEnabled();
    }
  }, []);

  return (
    <ErrorBoundary>
      <SafeAreaProvider testID="app-root">
        <StatusBar barStyle={'dark-content'} />
        <UserProvider>
          <IAPProvider>
            <NotificationProvider>
              <UserPreferencesProvider>
                <AdProvider>
                  <AnalyticsProvider>
                    <AppContent />
                  </AnalyticsProvider>
                </AdProvider>
              </UserPreferencesProvider>
            </NotificationProvider>
          </IAPProvider>
        </UserProvider>
      </SafeAreaProvider>
    </ErrorBoundary>
  );
}

function AppContent() {
  const analytics = useAnalytics();
  const { currentUser } = useUser();

  return (
    <View testID="app-root" style={{ flex: 1, backgroundColor: '#000000' }}>
      <NavigationContainer
        theme={{
          dark: true,
          colors: {
            primary: '#000000',
            background: '#000000',
            card: '#000000',
            text: '#FFFFFF',
            border: '#000000',
            notification: '#000000',
          },
          fonts: {
            regular: {
              fontFamily: 'System',
              fontWeight: '400' as const,
            },
            medium: {
              fontFamily: 'System',
              fontWeight: '500' as const,
            },
            bold: {
              fontFamily: 'System',
              fontWeight: '700' as const,
            },
            heavy: {
              fontFamily: 'System',
              fontWeight: '900' as const,
            },
          },
        }}
      >
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          <Stack.Screen name="MainTabs" component={MainTabNavigator} />
        </Stack.Navigator>
      </NavigationContainer>
    </View>
  );
}

function MainTabNavigator() {
  const analytics = useAnalytics();
  const { currentUser } = useUser();
  const insets = useSafeAreaInsets();

  return (
    <View style={{ flex: 1 }}>
      <Tab.Navigator
        screenOptions={({ route }) => ({
          headerShown: false,
          tabBarStyle: {
            backgroundColor: 'black',
            borderTopWidth: 0,
            height: 36 + insets.bottom, // Further reduced height
            paddingBottom: Math.max(insets.bottom - 4, 0), // Further reduced bottom padding
            paddingTop: 0,
            paddingHorizontal: 0,
            elevation: 0,
            shadowOpacity: 0,
          },
          tabBarIcon: ({ color }) => {
            let iconName: string = 'circle'; // Default fallback icon
            if (route.name === 'Games') {
              iconName = 'sports-esports';
            } else if (route.name === 'Widgets') {
              iconName = 'widgets';
            }
            // Settings icon removed since it's not shown in tab bar
            return (
              <MaterialIcons
                name={iconName as any}
                size={20} // Keeping icon size at 20
                color={color}
              />
            );
          },
          tabBarActiveTintColor: '#fff',
          tabBarInactiveTintColor: '#666666',
          tabBarShowLabel: true, // Show text labels
          tabBarLabelStyle: {
            fontSize: 10,
            fontWeight: '500' as const,
            marginTop: -6, // Further reduced margin to tighten spacing
            marginBottom: -2, // Negative margin to reduce bottom spacing
          },
          lazy: true, // Enable lazy loading for better performance
          unmountOnBlur: false, // Keep screens mounted to prevent re-initialization
        })}
        screenListeners={{
          tabPress: e => {
            const routeName = e.target?.split('-')[0];
            console.log('📊 Analytics: Tab pressed -', routeName);
            analytics.logTabSwitch('Main', routeName || 'Unknown');
          },
        }}
      >
        <Tab.Screen
          name="Games"
          options={{ tabBarLabel: 'Games' }}
          component={() => (
            <GamesStack analytics={analytics} currentUser={currentUser} />
          )}
        />
        <Tab.Screen
          name="Widgets"
          options={{ tabBarLabel: 'Widgets' }}
          component={() => (
            <WidgetsScreenWrapper
              analytics={analytics}
              currentUser={currentUser}
            />
          )}
        />
      </Tab.Navigator>
    </View>
  );
}

export default App;
