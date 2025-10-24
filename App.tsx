import { MaterialIcons } from '@react-native-vector-icons/material-icons';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import React, { useRef } from 'react';
import { StatusBar, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import AdInterstitial, {
  AdInterstitialRef,
} from './src/components/AdInterstitial';
import ErrorBoundary from './src/components/ErrorBoundary';
import { AdProvider } from './src/contexts/AdContext';
import {
  AnalyticsProvider,
  useAnalytics,
} from './src/contexts/AnalyticsContext';
import { IAPProvider } from './src/contexts/IAPContext';
import { NotificationProvider } from './src/contexts/NotificationContext';
import { UserProvider, useUser } from './src/contexts/UserContext';
import { UserPreferencesProvider } from './src/contexts/UserPreferencesContext';
import CommunityScreen from './src/screens/CommunityScreen';
import DiscussionDetailScreen from './src/screens/DiscussionDetailScreen';
import DiscussionsListScreen from './src/screens/DiscussionsListScreen';
import GamesScreen from './src/screens/GamesScreen';
import HomeScreen from './src/screens/HomeScreen';
import SettingsScreen from './src/screens/SettingsScreen';
import StandingsScreen from './src/screens/StandingsScreen';
import WidgetsScreen from './src/screens/WidgetsScreen';
import { ensureAnalyticsEnabled } from './src/utils/analytics';

const Tab = createBottomTabNavigator();
const Stack = createStackNavigator();

// Screen wrapper components for analytics tracking
const HomeScreenWrapper = ({
  analytics,
  currentUser,
}: {
  analytics: any;
  currentUser: any;
}) => {
  React.useEffect(() => {
    if (currentUser) {
      console.log('📊 Analytics: Home screen viewed');
      analytics.logScreenView('Home');
    }
  }, [analytics, currentUser]);

  return <HomeScreen />;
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

const GamesScreenWrapper = ({
  analytics,
  currentUser,
}: {
  analytics: any;
  currentUser: any;
}) => {
  React.useEffect(() => {
    if (currentUser) {
      console.log('📊 Analytics: Games screen viewed');
      analytics.logScreenView('Games');
    }
  }, [analytics, currentUser]);

  return <GamesScreen />;
};

const WidgetsScreenWrapper = ({
  analytics,
  currentUser,
}: {
  analytics: any;
  currentUser: any;
}) => {
  const adInterstitialRef = useRef<AdInterstitialRef>(null);

  React.useEffect(() => {
    if (currentUser) {
      console.log('📊 Analytics: Widgets screen viewed');
      analytics.logScreenView('Widgets');

      // Show full screen ad when entering widgets page
      const timer = setTimeout(() => {
        if (adInterstitialRef.current) {
          console.log('🎯 Showing full screen ad for Widgets page');
          adInterstitialRef.current.showAd().catch(console.error);
        }
      }, 2000); // Show ad after 2 seconds

      return () => clearTimeout(timer);
    }
  }, [analytics, currentUser]);

  return (
    <>
      <WidgetsScreen />
      <AdInterstitial
        ref={adInterstitialRef}
        onAdClosed={() => {
          console.log('📱 Widgets page ad closed');
        }}
        onAdFailedToLoad={error => {
          console.log('❌ Widgets page ad failed to load:', error);
        }}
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

const DiscussionsListScreenWrapper = ({
  analytics,
  currentUser,
}: {
  analytics: any;
  currentUser: any;
}) => {
  React.useEffect(() => {
    if (currentUser) {
      console.log('📊 Analytics: Discussions list screen viewed');
      analytics.logScreenView('DiscussionsList');
    }
  }, [analytics, currentUser]);

  return <DiscussionsListScreen />;
};

const DiscussionDetailScreenWrapper = ({
  analytics,
  currentUser,
}: {
  analytics: any;
  currentUser: any;
}) => {
  React.useEffect(() => {
    if (currentUser) {
      console.log('📊 Analytics: Discussion detail screen viewed');
      analytics.logScreenView('DiscussionDetail');
    }
  }, [analytics, currentUser]);

  return <DiscussionDetailScreen />;
};

// Home Stack Navigator that includes Settings and Standings
const HomeStack = ({
  analytics,
  currentUser,
}: {
  analytics: any;
  currentUser: any;
}) => {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen
        name="HomeMain"
        component={() => (
          <HomeScreenWrapper analytics={analytics} currentUser={currentUser} />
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

// Community Screen Wrapper that includes ad management
const CommunityScreenWrapper = ({
  analytics,
  currentUser,
}: {
  analytics: any;
  currentUser: any;
}) => {
  const adInterstitialRef = useRef<AdInterstitialRef>(null);

  React.useEffect(() => {
    if (currentUser) {
      console.log('📊 Analytics: Community screen viewed');
      analytics.logScreenView('Community');

      // Show full screen ad when entering community page
      const timer = setTimeout(() => {
        if (adInterstitialRef.current) {
          console.log('🎯 Showing full screen ad for Community page');
          adInterstitialRef.current.showAd().catch(console.error);
        }
      }, 2000); // Show ad after 2 seconds

      return () => clearTimeout(timer);
    }
  }, [analytics, currentUser]);

  return (
    <>
      <CommunityScreen analytics={analytics} currentUser={currentUser} />
      <AdInterstitial
        ref={adInterstitialRef}
        onAdClosed={() => {
          console.log('📱 Community page ad closed');
        }}
        onAdFailedToLoad={error => {
          console.log('❌ Community page ad failed to load:', error);
        }}
      />
    </>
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
    <View testID="app-root" style={{ flex: 1 }}>
      <NavigationContainer>
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          <Stack.Screen name="MainTabs" component={MainTabNavigator} />
          <Stack.Screen
            name="DiscussionDetail"
            component={() => (
              <DiscussionDetailScreenWrapper
                analytics={analytics}
                currentUser={currentUser}
              />
            )}
          />
        </Stack.Navigator>
      </NavigationContainer>
    </View>
  );
}

function MainTabNavigator() {
  const analytics = useAnalytics();
  const { currentUser } = useUser();

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarStyle: {
          backgroundColor: 'black',
          borderTopWidth: 0,
          height: 60, // Increased height to accommodate labels
          paddingBottom: 8,
          paddingTop: 8,
        },
        tabBarIcon: ({ color }) => {
          let iconName = '';
          if (route.name === 'Home') {
            iconName = 'home';
          } else if (route.name === 'Widgets') {
            iconName = 'widgets';
          } else if (route.name === 'Games') {
            iconName = 'sports-esports';
          } else if (route.name === 'Info') {
            iconName = 'public';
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
        tabBarActiveTintColor: '#fff',
        tabBarInactiveTintColor: '#666666',
        tabBarShowLabel: true, // Show text labels
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '500',
          marginTop: 2,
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
        name="Home"
        options={{ tabBarLabel: 'Home' }}
        component={() => (
          <HomeStack analytics={analytics} currentUser={currentUser} />
        )}
      />
      <Tab.Screen
        name="Games"
        options={{ tabBarLabel: 'Games' }}
        component={() => (
          <GamesScreenWrapper analytics={analytics} currentUser={currentUser} />
        )}
      />
      <Tab.Screen
        name="Info"
        options={{ tabBarLabel: 'Community' }}
        component={() => (
          <CommunityScreenWrapper
            analytics={analytics}
            currentUser={currentUser}
          />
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
  );
}

export default App;
