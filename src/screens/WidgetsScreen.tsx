import { MaterialIcons } from '@react-native-vector-icons/material-icons';
import { useFocusEffect } from '@react-navigation/native';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { fetchNews } from '../api/news';
import { fetchQuotes } from '../api/quotes';
import {
  fetchRaceSchedule,
  fetchWidgetsDrivers,
  fetchWidgetsTeams,
} from '../api/widgets';
import DriverCard from '../cards/DriverCard';
import ImageCard from '../cards/ImageCard';
import LegendCard from '../cards/LegendCard';
import LegendTeamCard from '../cards/LegendTeamCard';
import NewsCard from '../cards/NewsCard';
import QuoteCard from '../cards/QuoteCard';
import RaceCountdownCard from '../cards/RaceCountdownCard';
import RaceScheduleCard from '../cards/RaceScheduleCard';
import TeamCard from '../cards/TeamCard';
import AdInterstitial, {
  AdInterstitialRef,
} from '../components/AdInterstitial';
import ScreenBannerAd from '../components/ScreenBannerAd';
import { useAd } from '../contexts/AdContext';
import { useAnalytics } from '../contexts/AnalyticsContext';
import { useIAP } from '../contexts/IAPContext';
import { useUserPreferences } from '../contexts/UserPreferencesContext';
import PremiumSubscriptionModal from '../modal/PremiumSubscriptionModal';
import WidgetInstructionModal from '../modal/WidgetInstructionModal';
import {
  News,
  Quote,
  RaceSchedule,
  calculateCountdownData,
  transformRaceScheduleData,
  transformWidgetsDriverData,
  transformWidgetsTeamData,
} from '../utils';
import { logWidgetInteraction } from '../utils/analytics';
import {
  MOCK_DRIVER_DATA,
  MOCK_IMAGE_DATA,
  MOCK_LEGEND_DRIVER_DATA,
  MOCK_LEGEND_TEAM_DATA,
  MOCK_NEWS_DATA,
  MOCK_QUOTE_DATA,
  MOCK_TEAM_DATA,
} from '../utils/constants';

// Type for the quote data used by QuoteCard
type QuoteCardData = {
  text: string;
  driverName: string;
};

const WidgetsScreen = () => {
  const [quotes, setQuotes] = useState<QuoteCardData>(MOCK_QUOTE_DATA);
  const [, setQuotesLoading] = useState(false);
  const [news, setNews] = useState<News>(MOCK_NEWS_DATA);
  const [, setNewsLoading] = useState(false);
  const [raceSchedule, setRaceSchedule] = useState<RaceSchedule | null>(null);
  const [countdownData, setCountdownData] = useState<{
    days: string;
    hours: string;
    minutes: string;
  } | null>(null);
  const [driverData, setDriverData] = useState<any>(MOCK_DRIVER_DATA);
  const [driver2Data, setDriver2Data] = useState<any>(null); // Second driver data (optional)
  const [teamData, setTeamData] = useState<any>(MOCK_TEAM_DATA);
  const [, setRaceDataError] = useState<string | null>(null);
  const [showInstructionsModal, setShowInstructionsModal] = useState(false);
  const [showPremiumModal, setShowPremiumModal] = useState(false);

  // Initialize services
  const { isProUser: _isProUser, refreshProStatus } = useIAP();
  const analytics = useAnalytics();
  const { userSelections } = useUserPreferences();

  // Ad context
  const { isAdMobReady, showInterstitialAd: shouldShowInterstitialAd } =
    useAd();

  // Interstitial ad ref
  const interstitialAdRef = useRef<AdInterstitialRef>(null);

  // Refresh pro status when WidgetsScreen comes into focus
  useFocusEffect(
    useCallback(() => {
      refreshProStatus();
    }, [refreshProStatus])
  );

  // Show interstitial ad when screen opens
  useFocusEffect(
    useCallback(() => {
      let retryCount = 0;
      const maxRetries = 10; // Max 5 seconds (10 * 500ms)

      const showAd = () => {
        if (
          !isAdMobReady ||
          !shouldShowInterstitialAd ||
          !interstitialAdRef.current ||
          _isProUser
        ) {
          return;
        }

        // Check if ad is loaded
        if (interstitialAdRef.current.isLoaded) {
          console.log('📱 Showing interstitial ad on WidgetsScreen');
          interstitialAdRef.current.showAd().then(() => {
            // Reload ad after showing
            if (interstitialAdRef.current) {
              interstitialAdRef.current.loadAd();
            }
          });
        } else if (retryCount < maxRetries) {
          console.log(
            `⏳ WidgetsScreen ad not loaded yet, waiting... (${retryCount}/${maxRetries})`
          );
          retryCount++;
          // Retry after a short delay
          setTimeout(showAd, 500);
        } else {
          console.log('⚠️ WidgetsScreen ad failed to load after max retries');
        }
      };

      // Small delay to ensure UI is ready
      setTimeout(showAd, 1500);
    }, [isAdMobReady, shouldShowInterstitialAd, _isProUser])
  );

  // Track screen view
  useEffect(() => {
    analytics.logScreenView('Widgets');
  }, [analytics]);

  // Refresh pro status on component mount
  useEffect(() => {
    refreshProStatus();
  }, [refreshProStatus]);

  const handlePremiumRequired = () => {
    setShowPremiumModal(true);
  };

  const handleWidgetInstructionPress = async () => {
    await analytics.logWidgetClick('widget_instructions', 'widgets_screen');
    logWidgetInteraction('widget_instructions', 'opened');
    setShowInstructionsModal(true);
  };

  const loadQuotes = useCallback(async () => {
    try {
      setQuotesLoading(true);
      const fetchedQuotes: Quote[] = await fetchQuotes();

      if (fetchedQuotes.length > 0) {
        // Pick a random quote from the fetched quotes
        const randomQuote =
          fetchedQuotes[Math.floor(Math.random() * fetchedQuotes.length)];
        setQuotes({
          text: randomQuote.quote,
          driverName: randomQuote.driver,
        });
      }
    } catch (fetchError) {
      console.error('Failed to fetch quotes:', fetchError);
      // Keep using mock data as fallback
    } finally {
      setQuotesLoading(false);
    }
  }, []);

  const loadNews = useCallback(async () => {
    try {
      setNewsLoading(true);
      const fetchedNews = await fetchNews();

      if (fetchedNews) {
        setNews(fetchedNews);
      }
    } catch (fetchError) {
      console.error('Failed to fetch news:', fetchError);
      // Keep using mock data as fallback
    } finally {
      setNewsLoading(false);
    }
  }, []);

  const loadRaceData = useCallback(async () => {
    try {
      setRaceDataError(null);

      const [scheduleData, driversData, teamsData] = await Promise.all([
        fetchRaceSchedule(),
        fetchWidgetsDrivers(),
        fetchWidgetsTeams(),
      ]);

      if (scheduleData) {
        setRaceSchedule(scheduleData);
        // Calculate countdown from race schedule
        const countdown = calculateCountdownData(scheduleData);
        setCountdownData(countdown);
      }

      // Only update driver data if we have valid data and user selections have changed
      if (driversData && driversData.length > 0) {
        console.log('🏎️ Drivers data received:', driversData.length, 'drivers');
        const transformedDriverData = transformWidgetsDriverData(
          driversData,
          userSelections,
          'driver1'
        );
        console.log('🏎️ Transformed driver data:', transformedDriverData);
        setDriverData(transformedDriverData);

        // Transform second driver if selected
        if (userSelections.driver2) {
          const transformedDriver2Data = transformWidgetsDriverData(
            driversData,
            userSelections,
            'driver2'
          );
          console.log('🏎️ Transformed driver2 data:', transformedDriver2Data);
          setDriver2Data(transformedDriver2Data);
        } else {
          setDriver2Data(null);
        }
      }

      // Only update team data if we have valid data and user selections have changed
      if (teamsData && teamsData.length > 0) {
        console.log('🏎️ Teams data received:', teamsData.length, 'teams');
        const transformedTeamData = transformWidgetsTeamData(
          teamsData,
          driversData || [],
          userSelections
        );
        console.log('🏎️ Transformed team data:', transformedTeamData);
        setTeamData(transformedTeamData);
      }
    } catch (fetchError) {
      console.error('Failed to fetch race data:', fetchError);
      setRaceDataError('Failed to load race data');
      // Keep using mock data as fallback
    }
  }, [userSelections]);

  useEffect(() => {
    // Load quotes, news, and race data in background without blocking UI
    loadQuotes();
    loadNews();
    loadRaceData();
  }, [loadQuotes, loadNews, loadRaceData]); // Add dependencies to prevent warnings

  // Reload race data when user selections change
  useEffect(() => {
    // Always reload race data when userSelections change, even if empty (cleared preferences)
    loadRaceData();
  }, [userSelections]);

  // Calculate countdown once when race schedule is loaded
  useEffect(() => {
    if (!raceSchedule) return;

    const countdown = calculateCountdownData(raceSchedule);
    setCountdownData(countdown);
  }, [raceSchedule]);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0a0a0a" />

      {/* Subtitle */}
      <View style={styles.subtitleContainer}>
        <Text style={styles.subtitle}>Set widgets in Homescreen</Text>
      </View>

      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Race Information Section */}
        <View style={[styles.section, styles.sectionSpacing]}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionEmoji}>🏁</Text>
            <Text style={styles.sectionTitle}>RACE INFORMATION</Text>
          </View>
          <View style={styles.raceCardsContainer}>
            <View style={styles.raceCardWrapper}>
              {raceSchedule && (
                <RaceScheduleCard
                  raceSchedule={transformRaceScheduleData(raceSchedule)}
                />
              )}
            </View>
            <View style={styles.raceCardWrapper}>
              {raceSchedule && countdownData && (
                <RaceCountdownCard
                  raceCountdown={transformRaceScheduleData(raceSchedule)}
                  countdownData={countdownData}
                />
              )}
            </View>
          </View>
        </View>

        {/* Season Section */}
        <View style={[styles.section, styles.sectionSpacing]}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionEmoji}>🏎️</Text>
            <Text style={styles.sectionTitle}>DRIVERS & TEAMS</Text>
          </View>
          <View style={styles.cardSpacing}>
            <TeamCard teamData={teamData} />
          </View>
          <View style={driver2Data ? styles.cardSpacing : {}}>
            <DriverCard
              driverData={driverData}
              onPremiumRequired={handlePremiumRequired}
            />
          </View>
          {driver2Data && (
            <View>
              <DriverCard
                driverData={driver2Data}
                onPremiumRequired={handlePremiumRequired}
              />
            </View>
          )}
        </View>

        {/* Legends Section */}
        <View style={[styles.section, styles.sectionSpacing]}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionEmoji}>👑</Text>
            <Text style={styles.sectionTitle}>F1 LEGENDS</Text>
          </View>
          <View style={styles.cardSpacing}>
            <LegendCard
              legendDriver={MOCK_LEGEND_DRIVER_DATA}
              onPremiumRequired={handlePremiumRequired}
            />
          </View>
          <View>
            <LegendTeamCard
              legendTeam={MOCK_LEGEND_TEAM_DATA}
              onPremiumRequired={handlePremiumRequired}
            />
          </View>
        </View>

        {/* Inspiration Section */}
        <View style={[styles.section, styles.sectionSpacing]}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionEmoji}>💬</Text>
            <Text style={styles.sectionTitle}>INSPIRATION</Text>
          </View>
          <View>
            <QuoteCard
              quoteData={quotes}
              onPremiumRequired={handlePremiumRequired}
            />
          </View>
        </View>

        {/* News Section */}
        <View style={[styles.section, styles.sectionSpacing]}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionEmoji}>📰</Text>
            <Text style={styles.sectionTitle}>F1 NEWS</Text>
          </View>
          <View>
            <NewsCard
              newsData={news}
              onPremiumRequired={handlePremiumRequired}
            />
          </View>
        </View>

        {/* Media Section */}
        <View style={[styles.section, styles.sectionSpacing]}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionEmoji}>📸</Text>
            <Text style={styles.sectionTitle}>MEDIA</Text>
          </View>
          <View>
            <ImageCard
              imageData={MOCK_IMAGE_DATA}
              onPremiumRequired={handlePremiumRequired}
            />
          </View>
        </View>

        {/* Widget Instructions Section */}
        <View style={[styles.section, styles.sectionSpacing]}>
          <TouchableOpacity
            style={styles.widgetInstructionButton}
            onPress={handleWidgetInstructionPress}
          >
            <View style={styles.widgetInstructionButtonContent}>
              <Text style={styles.widgetInstructionButtonIcon}>📱</Text>
              <View style={styles.widgetInstructionButtonText}>
                <Text style={styles.widgetInstructionButtonTitle}>
                  How to Add Widgets
                </Text>
              </View>
              <MaterialIcons
                name="chevron-right"
                size={32}
                color="#FF4D4D"
                style={styles.widgetInstructionButtonArrow}
              />
            </View>
          </TouchableOpacity>
        </View>

        {/* Footer Spacing */}
        <View style={styles.footer} />
      </ScrollView>

      {/* Widget Instructions Modal */}
      <WidgetInstructionModal
        visible={showInstructionsModal}
        onClose={() => setShowInstructionsModal(false)}
      />

      {/* Premium Subscription Modal */}
      <PremiumSubscriptionModal
        visible={showPremiumModal}
        onClose={() => setShowPremiumModal(false)}
      />

      {/* Banner Ad */}
      <ScreenBannerAd screenName="Widgets" />

      {/* Interstitial Ad */}
      <AdInterstitial
        ref={interstitialAdRef}
        onAdLoaded={() =>
          console.log('✅ WidgetsScreen interstitial ad loaded')
        }
        onAdFailedToLoad={error =>
          console.log('❌ WidgetsScreen interstitial ad failed:', error)
        }
        onAdClosed={() => {
          console.log('📱 WidgetsScreen interstitial ad closed');
          // Reload ad after closing
          if (interstitialAdRef.current) {
            interstitialAdRef.current.loadAd();
          }
        }}
        onAdOpened={() =>
          console.log('📱 WidgetsScreen interstitial ad opened')
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0a0a0a',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 30,
  },
  subtitleContainer: {
    alignItems: 'center',
    paddingTop: 20,
    paddingBottom: 15,
    paddingHorizontal: 20,
  },
  subtitle: {
    color: '#CCCCCC',
    fontSize: 18,
    textAlign: 'center',
    fontWeight: '500',
    letterSpacing: 0.5,
  },
  section: {
    paddingHorizontal: 15,
  },
  sectionSpacing: {
    marginBottom: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },
  sectionEmoji: {
    fontSize: 24,
    marginRight: 12,
  },
  sectionTitle: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
    letterSpacing: 1.5,
  },
  cardSpacing: {
    marginBottom: 25,
    borderRadius: 20,
    overflow: 'hidden',
    borderWidth: 1,
  },
  raceCardsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  raceCardWrapper: {
    width: '48%',
    borderRadius: 20,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#666666',
  },
  footer: {
    height: 40,
  },
  // Widget instruction styles
  widgetInstructionButton: {
    backgroundColor: '#2a2a2a',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#3a3a3a',
    marginTop: 10,
    marginBottom: 10,
  },
  widgetInstructionButtonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 6,
  },
  widgetInstructionButtonIcon: {
    fontSize: 24,
    marginRight: 10,
  },
  widgetInstructionButtonText: {
    flex: 1,
  },
  widgetInstructionButtonTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 0,
  },
  widgetInstructionButtonArrow: {
    shadowColor: 'rgba(0, 0, 0, 0.3)',
    shadowOffset: { width: 1, height: 1 },
    shadowOpacity: 0.5,
    shadowRadius: 2,
    elevation: 3,
  },
});

export default WidgetsScreen;
