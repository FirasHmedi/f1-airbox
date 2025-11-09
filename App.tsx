import { MaterialIcons } from '@react-native-vector-icons/material-icons';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { NavigationContainer, useFocusEffect } from '@react-navigation/native';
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
import KnowledgeGamesScreen from './src/screens/KnowledgeGamesScreen';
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

// Shared ad cooldown across all screens (2 minutes)
// Note: Widgets screen has NO cooldown - ads show immediately on landing
const AD_COOLDOWN_MS = 2 * 60 * 1000; // 2 minutes
// Module-level variable to track last ad shown timestamp (not using useRef to avoid hooks at top level)
let lastAdShownTimestamp = 0;

const WidgetsScreenWrapper = ({
  analytics,
  currentUser,
}: {
  analytics: any;
  currentUser: any;
}) => {
  const adInterstitialRef = useRef<AdInterstitialRef>(null);
  const { isAdMobReady, showInterstitialAd } = useAd();
  const shouldShowAdRef = React.useRef(false);
  const hasShownAdThisFocusRef = React.useRef(false); // Track if we've shown ad on this focus event

  React.useEffect(() => {
    if (currentUser) {
      analytics.logScreenView('Widgets');
    }
  }, [analytics, currentUser]);

  // Show full screen ad every time screen comes into focus (when navigating to it)
  useFocusEffect(
    React.useCallback(() => {
      if (!isAdMobReady || !showInterstitialAd) {
        return;
      }

      // Reset the flag when screen comes into focus (new navigation event)
      hasShownAdThisFocusRef.current = false;
      shouldShowAdRef.current = true;

      // Try to show ad immediately if loaded
      const tryShowAd = () => {
        if (
          !shouldShowAdRef.current ||
          !adInterstitialRef.current ||
          !isAdMobReady ||
          !showInterstitialAd
        ) {
          return false;
        }

        const isLoaded =
          adInterstitialRef.current.getIsLoaded?.() ||
          adInterstitialRef.current.isLoaded;

        if (isLoaded && !hasShownAdThisFocusRef.current) {
          // Show ad once per focus event
          hasShownAdThisFocusRef.current = true;
          shouldShowAdRef.current = false; // Prevent showing again on this focus
          lastAdShownTimestamp = Date.now(); // Update global timestamp for other screens
          adInterstitialRef.current.showAd().catch(() => {
            // On error, allow retry on next focus
            hasShownAdThisFocusRef.current = false;
          });
          return true;
        }
        return false;
      };

      // Try immediately
      if (tryShowAd()) {
        return;
      }

      // Retry periodically (only for first landing)
      let retryCount = 0;
      const maxRetries = 40; // Max 20 seconds (40 * 500ms)
      const retryInterval = setInterval(() => {
        retryCount++;
        if (
          retryCount >= maxRetries ||
          !shouldShowAdRef.current ||
          tryShowAd()
        ) {
          clearInterval(retryInterval);
        }
      }, 500);

      return () => {
        shouldShowAdRef.current = false;
        clearInterval(retryInterval);
      };
    }, [isAdMobReady, showInterstitialAd])
  );

  // Show ad when it loads (every time screen is focused)
  const handleAdLoaded = React.useCallback(() => {
    if (adInterstitialRef.current && isAdMobReady && showInterstitialAd) {
      // Only show if we haven't shown it yet on this focus event
      if (hasShownAdThisFocusRef.current) {
        return;
      }

      // Small delay to ensure ad is fully ready
      setTimeout(() => {
        if (
          adInterstitialRef.current &&
          (adInterstitialRef.current.getIsLoaded?.() ||
            adInterstitialRef.current.isLoaded) &&
          !hasShownAdThisFocusRef.current
        ) {
          // Mark as shown and display (once per focus)
          hasShownAdThisFocusRef.current = true;
          shouldShowAdRef.current = false;
          lastAdShownTimestamp = Date.now();
          adInterstitialRef.current.showAd().catch(() => {
            // On error, allow retry on next focus
            hasShownAdThisFocusRef.current = false;
          });
        }
      }, 500);
    }
  }, [isAdMobReady, showInterstitialAd]);

  return (
    <>
      <WidgetsScreen />
      <AdInterstitial
        ref={adInterstitialRef}
        onAdLoaded={handleAdLoaded}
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

const KnowledgeGamesScreenWrapper = ({
  analytics,
  currentUser,
}: {
  analytics: any;
  currentUser: any;
}) => {
  const adInterstitialRef = useRef<AdInterstitialRef>(null);
  const { isAdMobReady, showInterstitialAd } = useAd();
  const shouldShowAdRef = React.useRef(false);

  React.useEffect(() => {
    if (currentUser) {
      analytics.logScreenView('KnowledgeGames');
    }
  }, [analytics, currentUser]);

  // Show full screen ad when screen comes into focus (only if cooldown passed)
  useFocusEffect(
    React.useCallback(() => {
      if (!isAdMobReady || !showInterstitialAd) {
        return;
      }

      // Check cooldown
      const timeSinceLastAd = Date.now() - lastAdShownTimestamp;
      if (timeSinceLastAd < AD_COOLDOWN_MS) {
        return; // Still in cooldown period
      }

      shouldShowAdRef.current = true;

      // Try to show ad immediately if loaded
      const tryShowAd = () => {
        if (
          !shouldShowAdRef.current ||
          !adInterstitialRef.current ||
          !isAdMobReady ||
          !showInterstitialAd
        ) {
          return false;
        }

        const isLoaded =
          adInterstitialRef.current.getIsLoaded?.() ||
          adInterstitialRef.current.isLoaded;

        if (isLoaded) {
          // Check cooldown one more time before showing
          const currentTimeSinceLastAd = Date.now() - lastAdShownTimestamp;
          if (currentTimeSinceLastAd < AD_COOLDOWN_MS) {
            return false; // Cooldown still active
          }

          shouldShowAdRef.current = false; // Prevent showing again
          lastAdShownTimestamp = Date.now(); // Update cooldown timestamp
          adInterstitialRef.current.showAd().catch(() => {
            // On error, allow retry after a delay
            setTimeout(() => {
              shouldShowAdRef.current = true;
            }, 2000);
          });
          return true;
        }
        return false;
      };

      // Try immediately
      if (tryShowAd()) {
        return;
      }

      // Retry periodically
      let retryCount = 0;
      const maxRetries = 40; // Max 20 seconds (40 * 500ms)
      const retryInterval = setInterval(() => {
        retryCount++;
        if (
          retryCount >= maxRetries ||
          !shouldShowAdRef.current ||
          tryShowAd()
        ) {
          clearInterval(retryInterval);
        }
      }, 500);

      return () => {
        shouldShowAdRef.current = false;
        clearInterval(retryInterval);
      };
    }, [isAdMobReady, showInterstitialAd])
  );

  // Show ad when it loads (only if cooldown passed)
  const handleAdLoaded = React.useCallback(() => {
    if (adInterstitialRef.current && isAdMobReady && showInterstitialAd) {
      // Check cooldown
      const timeSinceLastAd = Date.now() - lastAdShownTimestamp;
      if (timeSinceLastAd < AD_COOLDOWN_MS) {
        return; // Still in cooldown
      }

      // Small delay to ensure ad is fully ready
      setTimeout(() => {
        if (
          adInterstitialRef.current &&
          (adInterstitialRef.current.getIsLoaded?.() ||
            adInterstitialRef.current.isLoaded)
        ) {
          // Check cooldown again before showing
          const currentTimeSinceLastAd = Date.now() - lastAdShownTimestamp;
          if (currentTimeSinceLastAd >= AD_COOLDOWN_MS) {
            shouldShowAdRef.current = false; // Prevent showing again
            lastAdShownTimestamp = Date.now(); // Update cooldown timestamp
            adInterstitialRef.current.showAd().catch(() => {
              // On error, allow retry
              shouldShowAdRef.current = true;
            });
          }
        }
      }, 1000);
    }
  }, [isAdMobReady, showInterstitialAd]);

  return (
    <>
      <KnowledgeGamesScreen />
      <AdInterstitial
        ref={adInterstitialRef}
        onAdLoaded={handleAdLoaded}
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
  const adInterstitialRef = useRef<AdInterstitialRef>(null);
  const { isAdMobReady, showInterstitialAd } = useAd();
  const shouldShowAdRef = React.useRef(false);

  React.useEffect(() => {
    if (currentUser) {
      analytics.logScreenView('Standings');
    }
  }, [analytics, currentUser]);

  // Show full screen ad when screen comes into focus (only if cooldown passed)
  useFocusEffect(
    React.useCallback(() => {
      if (!isAdMobReady || !showInterstitialAd) {
        return;
      }

      // Check cooldown
      const timeSinceLastAd = Date.now() - lastAdShownTimestamp;
      if (timeSinceLastAd < AD_COOLDOWN_MS) {
        return; // Still in cooldown period
      }

      shouldShowAdRef.current = true;

      // Try to show ad immediately if loaded
      const tryShowAd = () => {
        if (
          !shouldShowAdRef.current ||
          !adInterstitialRef.current ||
          !isAdMobReady ||
          !showInterstitialAd
        ) {
          return false;
        }

        const isLoaded =
          adInterstitialRef.current.getIsLoaded?.() ||
          adInterstitialRef.current.isLoaded;

        if (isLoaded) {
          // Check cooldown one more time before showing
          const currentTimeSinceLastAd = Date.now() - lastAdShownTimestamp;
          if (currentTimeSinceLastAd < AD_COOLDOWN_MS) {
            return false; // Cooldown still active
          }

          shouldShowAdRef.current = false; // Prevent showing again
          lastAdShownTimestamp = Date.now(); // Update cooldown timestamp
          adInterstitialRef.current.showAd().catch(() => {
            // On error, allow retry after a delay
            setTimeout(() => {
              shouldShowAdRef.current = true;
            }, 2000);
          });
          return true;
        }
        return false;
      };

      // Try immediately
      if (tryShowAd()) {
        return;
      }

      // Retry periodically
      let retryCount = 0;
      const maxRetries = 40; // Max 20 seconds (40 * 500ms)
      const retryInterval = setInterval(() => {
        retryCount++;
        if (
          retryCount >= maxRetries ||
          !shouldShowAdRef.current ||
          tryShowAd()
        ) {
          clearInterval(retryInterval);
        }
      }, 500);

      return () => {
        shouldShowAdRef.current = false;
        clearInterval(retryInterval);
      };
    }, [isAdMobReady, showInterstitialAd])
  );

  // Show ad when it loads (only if cooldown passed)
  const handleAdLoaded = React.useCallback(() => {
    if (adInterstitialRef.current && isAdMobReady && showInterstitialAd) {
      // Check cooldown
      const timeSinceLastAd = Date.now() - lastAdShownTimestamp;
      if (timeSinceLastAd < AD_COOLDOWN_MS) {
        return; // Still in cooldown
      }

      // Small delay to ensure ad is fully ready
      setTimeout(() => {
        if (
          adInterstitialRef.current &&
          (adInterstitialRef.current.getIsLoaded?.() ||
            adInterstitialRef.current.isLoaded)
        ) {
          // Check cooldown again before showing
          const currentTimeSinceLastAd = Date.now() - lastAdShownTimestamp;
          if (currentTimeSinceLastAd >= AD_COOLDOWN_MS) {
            shouldShowAdRef.current = false; // Prevent showing again
            lastAdShownTimestamp = Date.now(); // Update cooldown timestamp
            adInterstitialRef.current.showAd().catch(() => {
              // On error, allow retry
              shouldShowAdRef.current = true;
            });
          }
        }
      }, 1000);
    }
  }, [isAdMobReady, showInterstitialAd]);

  return (
    <>
      <StandingsScreen />
      <AdInterstitial
        ref={adInterstitialRef}
        onAdLoaded={handleAdLoaded}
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

// Helper components for GamesStack screens
const GamesMainScreen = ({
  analytics,
  currentUser,
}: {
  analytics: any;
  currentUser: any;
}) => <GameScreenWrapper analytics={analytics} currentUser={currentUser} />;

const SettingsScreenInStack = ({
  analytics,
  currentUser,
}: {
  analytics: any;
  currentUser: any;
}) => <SettingsScreenWrapper analytics={analytics} currentUser={currentUser} />;

const StandingsScreenInStack = ({
  analytics,
  currentUser,
}: {
  analytics: any;
  currentUser: any;
}) => (
  <StandingsScreenWrapper analytics={analytics} currentUser={currentUser} />
);

// Games Stack Navigator that includes Settings and Standings
const GamesStack = ({
  analytics,
  currentUser,
}: {
  analytics: any;
  currentUser: any;
}) => {
  const GamesMainComponent = React.useMemo(
    () => () =>
      <GamesMainScreen analytics={analytics} currentUser={currentUser} />,
    [analytics, currentUser]
  );

  const SettingsComponent = React.useMemo(
    () => () =>
      <SettingsScreenInStack analytics={analytics} currentUser={currentUser} />,
    [analytics, currentUser]
  );

  const StandingsComponent = React.useMemo(
    () => () =>
      (
        <StandingsScreenInStack
          analytics={analytics}
          currentUser={currentUser}
        />
      ),
    [analytics, currentUser]
  );

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="GamesMain" component={GamesMainComponent} />
      <Stack.Screen name="Settings" component={SettingsComponent} />
      <Stack.Screen name="Standings" component={StandingsComponent} />
    </Stack.Navigator>
  );
};

// Helper components for KnowledgeGamesStack screens
const KnowledgeGamesMainScreen = ({
  analytics,
  currentUser,
}: {
  analytics: any;
  currentUser: any;
}) => (
  <KnowledgeGamesScreenWrapper
    analytics={analytics}
    currentUser={currentUser}
  />
);

const SettingsScreenInKnowledgeStack = ({
  analytics,
  currentUser,
}: {
  analytics: any;
  currentUser: any;
}) => <SettingsScreenWrapper analytics={analytics} currentUser={currentUser} />;

const StandingsScreenInKnowledgeStack = ({
  analytics,
  currentUser,
}: {
  analytics: any;
  currentUser: any;
}) => (
  <StandingsScreenWrapper analytics={analytics} currentUser={currentUser} />
);

// Knowledge Games Stack Navigator that includes Settings and Standings
const KnowledgeGamesStack = ({
  analytics,
  currentUser,
}: {
  analytics: any;
  currentUser: any;
}) => {
  const KnowledgeGamesMainComponent = React.useMemo(
    () => () =>
      (
        <KnowledgeGamesMainScreen
          analytics={analytics}
          currentUser={currentUser}
        />
      ),
    [analytics, currentUser]
  );

  const SettingsComponent = React.useMemo(
    () => () =>
      (
        <SettingsScreenInKnowledgeStack
          analytics={analytics}
          currentUser={currentUser}
        />
      ),
    [analytics, currentUser]
  );

  const StandingsComponent = React.useMemo(
    () => () =>
      (
        <StandingsScreenInKnowledgeStack
          analytics={analytics}
          currentUser={currentUser}
        />
      ),
    [analytics, currentUser]
  );

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen
        name="KnowledgeGamesMain"
        component={KnowledgeGamesMainComponent}
      />
      <Stack.Screen name="Settings" component={SettingsComponent} />
      <Stack.Screen name="Standings" component={StandingsComponent} />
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
            } else if (route.name === 'KnowledgeGames') {
              iconName = 'school';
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
          component={React.useMemo(
            () => () =>
              <GamesStack analytics={analytics} currentUser={currentUser} />,
            [analytics, currentUser]
          )}
        />
        <Tab.Screen
          name="KnowledgeGames"
          options={{ tabBarLabel: 'Knowledge games' }}
          component={React.useMemo(
            () => () =>
              (
                <KnowledgeGamesStack
                  analytics={analytics}
                  currentUser={currentUser}
                />
              ),
            [analytics, currentUser]
          )}
        />
        <Tab.Screen
          name="Widgets"
          options={{ tabBarLabel: 'Widgets' }}
          component={React.useMemo(
            () => () =>
              (
                <WidgetsScreenWrapper
                  analytics={analytics}
                  currentUser={currentUser}
                />
              ),
            [analytics, currentUser]
          )}
        />
      </Tab.Navigator>
    </View>
  );
}

export default App;
