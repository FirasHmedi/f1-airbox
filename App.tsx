import { MaterialIcons } from '@react-native-vector-icons/material-icons';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import React, { useRef } from 'react';
import { AppState, StatusBar, View } from 'react-native';
import {
  SafeAreaProvider,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';
import Sound from 'react-native-sound';
import F1BingoCard from './src/cards/F1BingoCard';
import F1DriverleCard from './src/cards/F1DriverleCard';
import F1HigherLowerCard from './src/cards/F1HigherLowerCard';
import F1HotColdCard from './src/cards/F1HotColdCard';
import F1PitStopCard from './src/cards/F1PitStopCard';
import F1QuizCard from './src/cards/F1QuizCard';
import F1ReactionGridCard from './src/cards/F1ReactionGridCard';
import F1StartGameCard from './src/cards/F1StartGameCard';
import SimonMemoryCard from './src/cards/SimonMemoryCard';
import TapPrecisionCard from './src/cards/TapPrecisionCard';
import TopRacerCard from './src/cards/TopRacerCard';
import AdInterstitial, {
  AdInterstitialRef,
} from './src/components/AdInterstitial';
import ErrorBoundary from './src/components/ErrorBoundary';
import GameScreenWrapper from './src/components/GameScreenWrapper';
import LevelUpCelebration from './src/components/LevelUpCelebration';
import OfflineModal from './src/components/OfflineModal';
import RateUsPopup from './src/components/RateUsPopup';
import ScreenBannerAd from './src/components/ScreenBannerAd';
import { AdProvider, useAd } from './src/contexts/AdContext';
import {
  AnalyticsProvider,
  useAnalytics,
} from './src/contexts/AnalyticsContext';
import { IAPProvider } from './src/contexts/IAPContext';
import { LevelProvider, useLevel } from './src/contexts/LevelContext';
import { NetworkProvider } from './src/contexts/NetworkContext';
import { NotificationProvider } from './src/contexts/NotificationContext';
import { RateUsProvider, useRateUs } from './src/contexts/RateUsContext';
import { UserProvider, useUser } from './src/contexts/UserContext';
import { UserPreferencesProvider } from './src/contexts/UserPreferencesContext';
import { UsersProvider, useUsers } from './src/contexts/UsersContext';
import { useTranslation } from './src/hooks/useTranslation';
import GameScreen from './src/screens/GameScreen';
import KnowledgeGamesScreen from './src/screens/KnowledgeGamesScreen';
import LeaderboardScreen from './src/screens/LeaderboardScreen';
import SettingsScreen from './src/screens/SettingsScreen';
import { ensureAnalyticsEnabled } from './src/utils/analytics';
import {
  getBackgroundMusicEnabled,
  getRateUsPopupShown,
  getTotalGamePlays,
  setRateUsPopupShown,
} from './src/utils/storage';

const Tab = createBottomTabNavigator();
const Stack = createStackNavigator();

// Screen wrapper components for analytics tracking
const GameScreenAnalyticsWrapper = ({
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
      analytics.logScreenView('Settings');
    }
  }, [analytics, currentUser]);

  return <SettingsScreen />;
};

// Note: Cooldown is now managed centrally in AdContext (90 seconds)

const KnowledgeGamesScreenWrapper = ({
  analytics,
  currentUser,
}: {
  analytics: any;
  currentUser: any;
}) => {
  React.useEffect(() => {
    if (currentUser) {
      analytics.logScreenView('KnowledgeGames');
    }
  }, [analytics, currentUser]);

  return <KnowledgeGamesScreen />;
};

// Helper components for GamesStack screens
const GamesMainScreen = () => <GameScreen />;

const SettingsScreenInStack = ({
  analytics,
  currentUser,
}: {
  analytics: any;
  currentUser: any;
}) => <SettingsScreenWrapper analytics={analytics} currentUser={currentUser} />;

const LeaderboardScreenInStack = ({
  analytics,
  currentUser,
}: {
  analytics: any;
  currentUser: any;
}) => <LeaderboardScreen />;

// Games Stack Navigator that includes Settings and Standings
const GamesStack = ({
  analytics,
  currentUser,
}: {
  analytics: any;
  currentUser: any;
}) => {
  const GamesMainComponent = React.useMemo(() => () => <GamesMainScreen />, []);

  const SettingsComponent = React.useMemo(
    () => () =>
      <SettingsScreenInStack analytics={analytics} currentUser={currentUser} />,
    [analytics, currentUser]
  );

  const LeaderboardComponent = React.useMemo(
    () => () =>
      (
        <LeaderboardScreenInStack
          analytics={analytics}
          currentUser={currentUser}
        />
      ),
    [analytics, currentUser]
  );

  // Generic game screen that routes based on gameId param
  const GameScreenComponent = ({ route }: any) => {
    const { gameId } = route.params || {};
    switch (gameId) {
      case 'pitstop':
        return (
          <GameScreenWrapper>
            <F1PitStopCard />
          </GameScreenWrapper>
        );
      case 'topracer':
        return (
          <GameScreenWrapper>
            <TopRacerCard />
          </GameScreenWrapper>
        );
      case 'reactiongrid':
        return (
          <GameScreenWrapper>
            <F1ReactionGridCard />
          </GameScreenWrapper>
        );
      case 'startreaction':
        return (
          <GameScreenWrapper>
            <F1StartGameCard />
          </GameScreenWrapper>
        );
      case 'simon':
        return (
          <GameScreenWrapper>
            <SimonMemoryCard />
          </GameScreenWrapper>
        );
      case 'tapprecision':
        return (
          <GameScreenWrapper>
            <TapPrecisionCard />
          </GameScreenWrapper>
        );
      default:
        return null;
    }
  };

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="GamesMain" component={GamesMainComponent} />
      <Stack.Screen name="Game" component={GameScreenComponent} />
      <Stack.Screen name="Settings" component={SettingsComponent} />
      <Stack.Screen name="Leaderboard" component={LeaderboardComponent} />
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

const LeaderboardScreenInKnowledgeStack = ({
  analytics,
  currentUser,
}: {
  analytics: any;
  currentUser: any;
}) => <LeaderboardScreen />;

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

  const LeaderboardComponent = React.useMemo(
    () => () =>
      (
        <LeaderboardScreenInKnowledgeStack
          analytics={analytics}
          currentUser={currentUser}
        />
      ),
    [analytics, currentUser]
  );

  // Generic quiz game screen that routes based on gameId param
  const QuizGameScreenComponent = ({ route }: any) => {
    const { gameId } = route.params || {};
    switch (gameId) {
      case 'quiz':
        return (
          <GameScreenWrapper>
            <F1QuizCard />
          </GameScreenWrapper>
        );
      case 'driverle':
        return (
          <GameScreenWrapper>
            <F1DriverleCard />
          </GameScreenWrapper>
        );
      case 'hotcold':
        return (
          <GameScreenWrapper>
            <F1HotColdCard />
          </GameScreenWrapper>
        );
      case 'bingo':
        return (
          <GameScreenWrapper>
            <F1BingoCard />
          </GameScreenWrapper>
        );
      case 'higherlower':
        return (
          <GameScreenWrapper>
            <F1HigherLowerCard />
          </GameScreenWrapper>
        );
      default:
        return null;
    }
  };

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen
        name="KnowledgeGamesMain"
        component={KnowledgeGamesMainComponent}
      />
      <Stack.Screen name="QuizGame" component={QuizGameScreenComponent} />
      <Stack.Screen name="Settings" component={SettingsComponent} />
      <Stack.Screen name="Leaderboard" component={LeaderboardComponent} />
    </Stack.Navigator>
  );
};

function App() {
  // Ensure analytics is enabled only in production when app starts
  React.useEffect(() => {
    if (!__DEV__) {
      ensureAnalyticsEnabled();
    }
  }, []);

  return (
    <ErrorBoundary>
      <SafeAreaProvider testID="app-root">
        <StatusBar barStyle={'dark-content'} />
        <NetworkProvider>
          <UserProvider>
            <UsersProvider>
              <IAPProvider>
                <NotificationProvider>
                  <UserPreferencesProvider>
                    <LevelProviderWrapper>
                      <RateUsProvider>
                        <AdProvider>
                          <AnalyticsProvider>
                            <AppInitializer />
                            <BackgroundMusic />
                            <AppContent />
                          </AnalyticsProvider>
                        </AdProvider>
                      </RateUsProvider>
                    </LevelProviderWrapper>
                  </UserPreferencesProvider>
                </NotificationProvider>
              </IAPProvider>
            </UsersProvider>
          </UserProvider>
        </NetworkProvider>
      </SafeAreaProvider>
    </ErrorBoundary>
  );
}

// Component to fetch users once at app start and load total game plays
function AppInitializer() {
  const { refreshUsers } = useUsers();

  React.useEffect(() => {
    // Fetch users once when app starts
    refreshUsers();
  }, [refreshUsers]);

  return null;
}

// Component to play background music
function BackgroundMusic() {
  const bgMusicRef = useRef<Sound | null>(null);
  const [musicEnabled, setMusicEnabled] = React.useState(false); // Start disabled until preference loads
  const checkIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const hasInitializedRef = useRef(false);
  const isSoundLoadedRef = useRef<boolean>(false);
  const isPlayingRef = useRef<boolean>(false);
  const wasPlayingBeforeBackgroundRef = useRef<boolean>(false);
  const appStateRef = useRef<string>(AppState.currentState);

  React.useEffect(() => {
    // Initialize Sound category early
    try {
      Sound.setCategory('Playback', true);
    } catch (error) {}

    // Load preference on mount
    const loadPreference = async () => {
      const enabled = await getBackgroundMusicEnabled();
      setMusicEnabled(enabled);
      hasInitializedRef.current = true;
    };
    loadPreference();

    // Check preference periodically (every 500ms) to allow real-time toggling
    checkIntervalRef.current = setInterval(async () => {
      const enabled = await getBackgroundMusicEnabled();
      setMusicEnabled(prev => {
        if (prev !== enabled) {
          return enabled;
        }
        return prev;
      });
    }, 500);

    return () => {
      if (checkIntervalRef.current) {
        clearInterval(checkIntervalRef.current);
      }
    };
  }, []);

  React.useEffect(() => {
    // Only control music after initial preference is loaded
    if (!hasInitializedRef.current) {
      // Don't start music until preference is loaded
      return;
    }

    // Don't play music if app is in background
    if (appStateRef.current !== 'active') {
      return;
    }

    if (musicEnabled) {
      if (!bgMusicRef.current || !isSoundLoadedRef.current) {
        // Load and play background music if not already loaded
        Sound.setCategory('Playback', true);
        // Try with extension first, then without if that fails
        const tryLoadSound = (filename: string) => {
          const sound = new Sound(filename, Sound.MAIN_BUNDLE, error => {
            if (error) {
              // If failed with extension, try without
              if (filename.includes('.mp3')) {
                tryLoadSound(filename.replace('.mp3', ''));
                return;
              }
              // Both failed - silently fail
              isSoundLoadedRef.current = false;
              return;
            }
            sound.setVolume(0.1);
            sound.setNumberOfLoops(-1); // Loop forever
            bgMusicRef.current = sound;
            isSoundLoadedRef.current = true;
            // Wait a small delay to ensure sound is ready, then play
            setTimeout(() => {
              // Check app state before playing
              if (appStateRef.current === 'active') {
                sound.play(success => {
                  if (success) {
                    isPlayingRef.current = true;
                  } else {
                    // If playback fails, reload the sound
                    isSoundLoadedRef.current = false;
                    isPlayingRef.current = false;
                    bgMusicRef.current = null;
                    // Retry loading after a short delay
                    setTimeout(() => {
                      if (musicEnabled && appStateRef.current === 'active') {
                        Sound.setCategory('Playback', true);
                        const tryLoadRetry = (filename: string) => {
                          const retrySound = new Sound(
                            filename,
                            Sound.MAIN_BUNDLE,
                            error => {
                              if (error) {
                                if (filename.includes('.mp3')) {
                                  tryLoadRetry(filename.replace('.mp3', ''));
                                  return;
                                }
                                return;
                              }
                              retrySound.setVolume(0.1);
                              retrySound.setNumberOfLoops(-1);
                              bgMusicRef.current = retrySound;
                              isSoundLoadedRef.current = true;
                              if (appStateRef.current === 'active') {
                                retrySound.play(success => {
                                  if (success) {
                                    isPlayingRef.current = true;
                                  }
                                });
                              }
                            }
                          );
                        };
                        tryLoadRetry('bg.mp3');
                      }
                    }, 1000);
                  }
                });
              }
            }, 100);
          });
        };
        tryLoadSound('bg.mp3');
      } else {
        // If sound already exists, reset position, re-configure, and play it
        try {
          bgMusicRef.current.stop();
          bgMusicRef.current.setCurrentTime(0);
          bgMusicRef.current.setVolume(0.1);
          bgMusicRef.current.setNumberOfLoops(-1);
          // Small delay to ensure sound is ready
          setTimeout(() => {
            // Check app state before playing
            if (appStateRef.current === 'active') {
              bgMusicRef.current?.play(success => {
                if (success) {
                  isPlayingRef.current = true;
                } else {
                  // If playback fails, reload the sound
                  isSoundLoadedRef.current = false;
                  isPlayingRef.current = false;
                  const oldSound = bgMusicRef.current;
                  bgMusicRef.current = null;
                  if (oldSound) {
                    try {
                      oldSound.release();
                    } catch (e) {}
                  }
                  // Retry loading
                  if (appStateRef.current === 'active') {
                    Sound.setCategory('Playback', true);
                    const tryLoadRetry = (filename: string) => {
                      const retrySound = new Sound(
                        filename,
                        Sound.MAIN_BUNDLE,
                        error => {
                          if (error) {
                            if (filename.includes('.mp3')) {
                              tryLoadRetry(filename.replace('.mp3', ''));
                              return;
                            }
                            return;
                          }
                          retrySound.setVolume(0.1);
                          retrySound.setNumberOfLoops(-1);
                          bgMusicRef.current = retrySound;
                          isSoundLoadedRef.current = true;
                          if (appStateRef.current === 'active') {
                            retrySound.play(success => {
                              if (success) {
                                isPlayingRef.current = true;
                              }
                            });
                          }
                        }
                      );
                    };
                    tryLoadRetry('bg.mp3');
                  }
                }
              });
            }
          }, 50);
        } catch (error) {}
      }
    } else {
      // Stop music if disabled (but don't release so we can resume later)
      if (bgMusicRef.current) {
        try {
          bgMusicRef.current.stop();
          isPlayingRef.current = false;
        } catch (error) {}
        // Don't release here - we'll release on unmount only
      }
    }
  }, [musicEnabled]);

  // Handle app state changes (background/foreground)
  React.useEffect(() => {
    const subscription = AppState.addEventListener('change', nextAppState => {
      appStateRef.current = nextAppState;

      if (nextAppState === 'background' || nextAppState === 'inactive') {
        // App is going to background - immediately stop music
        if (bgMusicRef.current && isSoundLoadedRef.current) {
          try {
            const wasPlaying = isPlayingRef.current;
            wasPlayingBeforeBackgroundRef.current = wasPlaying;

            // Aggressively stop: set volume to 0, stop, and reset
            bgMusicRef.current.setVolume(0);
            bgMusicRef.current.stop();
            bgMusicRef.current.setCurrentTime(0);
            isPlayingRef.current = false;
          } catch (error) {
            // Silently handle errors - try to stop anyway
            try {
              if (bgMusicRef.current) {
                bgMusicRef.current.setVolume(0);
                bgMusicRef.current.stop();
              }
            } catch (e) {}
            wasPlayingBeforeBackgroundRef.current = false;
            isPlayingRef.current = false;
          }
        } else {
          wasPlayingBeforeBackgroundRef.current = false;
        }
      } else if (nextAppState === 'active') {
        // App is coming to foreground - resume music if it was playing
        // Use a small delay to ensure app is fully active
        setTimeout(async () => {
          // Check current music preference
          const currentMusicEnabled = await getBackgroundMusicEnabled();

          if (
            currentMusicEnabled &&
            wasPlayingBeforeBackgroundRef.current &&
            bgMusicRef.current &&
            isSoundLoadedRef.current
          ) {
            try {
              // Restore volume and play
              bgMusicRef.current.setVolume(0.1);
              bgMusicRef.current.play(success => {
                if (success) {
                  isPlayingRef.current = true;
                } else {
                  isPlayingRef.current = false;
                  // If play fails, try to reset and play again
                  try {
                    bgMusicRef.current?.stop();
                    bgMusicRef.current?.setCurrentTime(0);
                    bgMusicRef.current?.play(playSuccess => {
                      if (playSuccess) {
                        isPlayingRef.current = true;
                      }
                    });
                  } catch (e) {
                    isPlayingRef.current = false;
                  }
                }
              });
              wasPlayingBeforeBackgroundRef.current = false;
            } catch (error) {
              // If resume fails, try to reload and play
              try {
                if (bgMusicRef.current) {
                  bgMusicRef.current.setVolume(0.1);
                  bgMusicRef.current.stop();
                  bgMusicRef.current.setCurrentTime(0);
                  bgMusicRef.current.play(success => {
                    if (success) {
                      isPlayingRef.current = true;
                    } else {
                      isPlayingRef.current = false;
                    }
                  });
                  wasPlayingBeforeBackgroundRef.current = false;
                }
              } catch (e) {
                isPlayingRef.current = false;
                wasPlayingBeforeBackgroundRef.current = false;
              }
            }
          } else {
            // Reset flag if we're not resuming
            wasPlayingBeforeBackgroundRef.current = false;
          }
        }, 100);
      }
    });

    return () => {
      subscription.remove();
    };
  }, [musicEnabled]);

  // Cleanup on unmount only (separate useEffect)
  React.useEffect(() => {
    return () => {
      if (bgMusicRef.current) {
        try {
          bgMusicRef.current.stop();
          bgMusicRef.current.release();
        } catch (error) {}
        bgMusicRef.current = null;
        isSoundLoadedRef.current = false;
        isPlayingRef.current = false;
      }
      if (checkIntervalRef.current) {
        clearInterval(checkIntervalRef.current);
      }
    };
  }, []);

  return null;
}

// Wrapper component to load total game plays once and pass to LevelProvider
function LevelProviderWrapper({ children }: { children: React.ReactNode }) {
  const [initialTotalGamePlays, setInitialTotalGamePlays] =
    React.useState<number>(0);
  const [isLoading, setIsLoading] = React.useState(true);

  React.useEffect(() => {
    const loadTotalGamePlays = async () => {
      try {
        const count = await getTotalGamePlays();
        setInitialTotalGamePlays(count);
      } catch (error) {
        console.error('Failed to load total game plays:', error);
        setInitialTotalGamePlays(0);
      } finally {
        setIsLoading(false);
      }
    };

    loadTotalGamePlays();
  }, []);

  if (isLoading) {
    return null; // Or a loading spinner if needed
  }

  return (
    <LevelProvider initialTotalGamePlays={initialTotalGamePlays}>
      {children}
    </LevelProvider>
  );
}

function AppContent() {
  const { showLevelUp, newLevel, userRank, dismissLevelUp, totalGamePlays } =
    useLevel();
  const { setInterstitialAdRef } = useAd();
  const { showRateUsPopup, setShowRateUsPopup } = useRateUs();
  const interstitialAdRef = useRef<AdInterstitialRef>(null);

  // Initialize Sound category globally once at app startup
  React.useEffect(() => {
    try {
      Sound.setCategory('Playback', true);
    } catch (error) {
      // Silently handle - sound may not be available
    }
  }, []);

  // Check if rate us popup should be shown
  React.useEffect(() => {
    const checkRateUsPopup = async () => {
      try {
        // Only show if user has played 10+ games
        if (totalGamePlays >= 10) {
          // Check if popup has already been shown
          const hasShown = await getRateUsPopupShown();
          if (!hasShown) {
            setShowRateUsPopup(true);
          }
        }
      } catch (error) {
        console.error('Failed to check rate us popup:', error);
      }
    };

    checkRateUsPopup();
  }, [totalGamePlays, setShowRateUsPopup]);

  const handleRateUsDismiss = React.useCallback(async () => {
    setShowRateUsPopup(false);
    // Mark as shown even if user dismisses
    await setRateUsPopupShown();
  }, []);

  const handleRateUs = React.useCallback(async () => {
    setShowRateUsPopup(false);
    // Mark as shown when user clicks rate us
    await setRateUsPopupShown();
  }, []);

  // Set global interstitial ad ref using callback ref
  const setInterstitialRef = React.useCallback(
    (ref: AdInterstitialRef | null) => {
      interstitialAdRef.current = ref;
      setInterstitialAdRef(ref);
    },
    [setInterstitialAdRef]
  );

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
      <OfflineModal />
      <LevelUpCelebration
        visible={showLevelUp}
        newLevel={newLevel || 1}
        userRank={userRank}
        onAnimationComplete={dismissLevelUp}
      />
      <RateUsPopup
        visible={showRateUsPopup}
        onDismiss={handleRateUsDismiss}
        onRateUs={handleRateUs}
      />
      {/* Global Banner Ad - shown on all screens */}
      <ScreenBannerAd />
      {/* Global Interstitial Ad - triggered when games finish */}
      <AdInterstitial
        ref={setInterstitialRef}
        onAdLoaded={() => {
          // Ad is loaded and ready to show
        }}
        onAdFailedToLoad={() => {}}
        onAdClosed={() => {
          // Ad closed - next ad already loaded after showAd() was called
        }}
        onAdOpened={() => {
          // Ad opened - user is viewing it
        }}
      />
    </View>
  );
}

function MainTabNavigator() {
  const analytics = useAnalytics();
  const { currentUser } = useUser();
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();

  return (
    <View style={{ flex: 1 }}>
      <Tab.Navigator
        screenOptions={({ route }) => ({
          headerShown: false,
          tabBarStyle: {
            backgroundColor: 'black',
            borderWidth: 0,
            height: 24 + insets.bottom, // Increased height to accommodate bottom padding
            paddingBottom: insets.bottom, // Added bottom padding
            paddingTop: 0,
            paddingHorizontal: 0,
            elevation: 0,
            shadowOpacity: 0,
          },
          tabBarIcon: ({ color }) => {
            let iconName: string = 'circle'; // Default fallback icon
            if (route.name === 'Games') {
              iconName = 'sports-esports';
            } else if (route.name === 'KnowledgeGames') {
              iconName = 'quiz';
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
            analytics.logTabSwitch('Main', routeName || 'Unknown');
          },
        }}
      >
        <Tab.Screen
          name="Games"
          options={{ tabBarLabel: t('app.games') }}
          component={React.useMemo(
            () => () =>
              <GamesStack analytics={analytics} currentUser={currentUser} />,
            [analytics, currentUser]
          )}
        />
        <Tab.Screen
          name="KnowledgeGames"
          options={{ tabBarLabel: t('app.quiz') }}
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
      </Tab.Navigator>
    </View>
  );
}

export default App;
