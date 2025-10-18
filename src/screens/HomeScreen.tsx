import { MaterialIcons } from '@react-native-vector-icons/material-icons';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Animated,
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
import GoProButton from '../components/GoProButton';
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

const HomeScreen = () => {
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
  const fadeAnim = useRef(new Animated.Value(0.8)).current; // Start with higher opacity
  const slideAnim = useRef(new Animated.Value(20)).current; // Start with smaller offset
  const navigation = useNavigation();

  // Initialize IAP service
  const { isProUser, refreshProStatus, error } = useIAP();

  // User preferences context
  const { userSelections } = useUserPreferences();

  // Refresh pro status when HomeScreen comes into focus
  useFocusEffect(
    useCallback(() => {
      console.log('HomeScreen: Refreshing pro status on focus');
      refreshProStatus();
    }, [refreshProStatus])
  );

  // Refresh pro status on component mount
  useEffect(() => {
    refreshProStatus();
  }, [refreshProStatus]);

  const handlePremiumRequired = () => {
    setShowPremiumModal(true);
  };

  const handleWidgetInstructionPress = () => {
    logWidgetInteraction('widget_instructions', 'opened');
    setShowInstructionsModal(true);
  };

  const handleSettingsPress = () => {
    // Navigate to Settings screen in the stack
    (navigation as any).navigate('Settings');
  };

  const handleMiniGamesPress = () => {
    // Navigate to Games screen in the tab navigator
    navigation.navigate('Games' as never);
  };

  const handleChatPress = () => {
    // Navigate to Messages screen in the tab navigator
    navigation.navigate('Messages' as never);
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

  useEffect(() => {
    // Faster, lighter animations
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 250,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0a0a0a" />

      {/* Header with Go Pro, Chat and Settings Buttons */}
      <View style={styles.headerBackground}>
        <View style={styles.headerContent}>
          <View style={styles.goProButtonContainer}>
            <GoProButton onPress={() => setShowPremiumModal(true)} />
          </View>
          <View style={styles.headerRightButtons}>
            <TouchableOpacity
              style={styles.chatButton}
              onPress={handleChatPress}
            >
              <View style={styles.chatIconContainer}>
                <MaterialIcons name="chat" size={24} color="#FFFFFF" />
                <View style={styles.notificationBadge} />
              </View>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.settingsButton}
              onPress={handleSettingsPress}
            >
              <MaterialIcons name="settings" size={24} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
        </View>
      </View>

      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* PRO Status Badge */}
        {isProUser && (
          <View style={styles.proStatusContainer}>
            <View style={styles.proStatusBadge}>
              <Text style={styles.proStatusText}>PRO ACTIVE ✓</Text>
            </View>
          </View>
        )}

        {/* Error Message Display */}
        {error && (
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        )}

        {/* Try Mini-games Button */}
        <Animated.View
          style={[
            styles.section,
            styles.sectionSpacing,
            {
              opacity: fadeAnim,
              transform: [{ translateX: slideAnim }],
            },
          ]}
        >
          <TouchableOpacity
            style={styles.miniGamesButton}
            onPress={handleMiniGamesPress}
          >
            <View style={styles.miniGamesButtonContent}>
              <MaterialIcons
                name="sports-esports"
                size={32}
                color="#FFFFFF"
                style={styles.miniGamesButtonIcon}
              />
              <View style={styles.miniGamesButtonText}>
                <Text style={styles.miniGamesButtonTitle}>MINI GAMES</Text>
              </View>
              <MaterialIcons
                name="chevron-right"
                size={32}
                color="#FFFFFF"
                style={styles.miniGamesButtonArrow}
              />
            </View>
          </TouchableOpacity>
        </Animated.View>

        {/* Welcome Message */}
        <Animated.View
          style={[
            styles.section,
            styles.sectionSpacing,
            {
              opacity: fadeAnim,
              transform: [{ translateX: slideAnim }],
            },
          ]}
        >
          <View style={styles.welcomeContainer}>
            <Text style={styles.welcomeText}>Top widgets</Text>
          </View>
        </Animated.View>

        {/* Race Information Section */}
        <Animated.View
          style={[
            styles.section,
            styles.sectionSpacing,
            {
              opacity: fadeAnim,
              transform: [{ translateX: slideAnim }],
            },
          ]}
        >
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
        </Animated.View>

        {/* Season Section */}
        <Animated.View
          style={[
            styles.section,
            styles.sectionSpacing,
            {
              opacity: fadeAnim,
              transform: [{ translateX: slideAnim }],
            },
          ]}
        >
          <View style={styles.cardSpacing}>
            <TeamCard teamData={teamData} />
          </View>
          <View style={driver2Data ? styles.cardSpacing : {}}>
            <DriverCard driverData={driverData} />
          </View>
          {driver2Data && (
            <View>
              <DriverCard
                driverData={driver2Data}
                onPremiumRequired={handlePremiumRequired}
              />
            </View>
          )}
        </Animated.View>

        {/* Legends Section */}
        <Animated.View
          style={[
            styles.section,
            styles.sectionSpacing,
            {
              opacity: fadeAnim,
              transform: [{ translateX: slideAnim }],
            },
          ]}
        >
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
        </Animated.View>

        {/* Inspiration Section */}
        <Animated.View
          style={[
            styles.section,
            styles.sectionSpacing,
            {
              opacity: fadeAnim,
              transform: [{ translateX: slideAnim }],
            },
          ]}
        >
          <View>
            <QuoteCard quoteData={quotes} />
          </View>
        </Animated.View>

        {/* News Section */}
        <Animated.View
          style={[
            styles.section,
            styles.sectionSpacing,
            {
              opacity: fadeAnim,
              transform: [{ translateX: slideAnim }],
            },
          ]}
        >
          <View>
            <NewsCard newsData={news} />
          </View>
        </Animated.View>

        {/* Media Section */}
        <Animated.View
          style={[
            styles.section,
            styles.sectionSpacing,
            {
              opacity: fadeAnim,
              transform: [{ translateX: slideAnim }],
            },
          ]}
        >
          <View>
            <ImageCard imageData={MOCK_IMAGE_DATA} />
          </View>
        </Animated.View>

        {/* Widget Instructions Section */}
        <Animated.View
          style={[
            styles.section,
            styles.sectionSpacing,
            {
              opacity: fadeAnim,
              transform: [{ translateX: slideAnim }],
            },
          ]}
        >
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
        </Animated.View>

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
  header: {
    alignItems: 'center',
    paddingTop: 60,
    paddingBottom: 30,
    paddingHorizontal: 20,
    backgroundColor: '#0a0a0a',
    borderBottomWidth: 1,
    borderBottomColor: '#2980b9',
  },
  titleContainer: {
    alignItems: 'center',
    marginBottom: 20,
  },
  mainTitle: {
    color: '#FFFFFF',
    fontSize: 38,
    fontWeight: '900',
    textAlign: 'center',
    letterSpacing: 4,
  },
  titleUnderline: {
    width: 100,
    height: 4,
    backgroundColor: '#FF4D4D',
    marginTop: 10,
    borderRadius: 2,
  },
  subtitle: {
    color: '#CCCCCC',
    fontSize: 16,
    textAlign: 'center',
    fontWeight: '500',
    letterSpacing: 1,
    marginBottom: 25,
  },
  headerStats: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1a1a1a',
    paddingVertical: 15,
    paddingHorizontal: 20,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: '#2a2a2a',
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
  },
  statNumber: {
    color: '#FF4D4D',
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 2,
  },
  statLabel: {
    color: '#CCCCCC',
    fontSize: 12,
    fontWeight: '500',
  },
  statDivider: {
    width: 1,
    height: 30,
    backgroundColor: '#2a2a2a',
    marginHorizontal: 15,
  },
  headerAccent: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 20,
    paddingVertical: 10,
  },
  accentLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#FF4D4D',
    opacity: 0.6,
  },
  accentText: {
    color: '#FF4D4D',
    fontSize: 12,
    fontWeight: 'bold',
    letterSpacing: 2,
    marginHorizontal: 15,
    opacity: 0.8,
  },
  welcomeContainer: {
    alignItems: 'center',
    marginTop: 4,
  },
  welcomeText: {
    color: '#CCCCCC',
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
    lineHeight: 24,
  },
  proStatusContainer: {
    alignItems: 'center',
    marginTop: 15,
    marginBottom: 10,
  },
  proStatusBadge: {
    backgroundColor: '#4CAF50',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#45A049',
  },
  proStatusText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  section: {
    paddingHorizontal: 15,
  },
  sectionSpacing: {
    marginBottom: 20,
  },
  sectionLine: {
    flex: 1,
    height: 2,
    marginLeft: 15,
    borderRadius: 1,
  },
  sectionDescription: {
    marginBottom: 18,
    paddingLeft: 8,
    paddingVertical: 10,
    paddingHorizontal: 15,
    borderRadius: 10,
    borderLeftWidth: 3,
  },
  descriptionText: {
    color: '#CCCCCC',
    fontSize: 15,
    fontStyle: 'italic',
    letterSpacing: 0.5,
    lineHeight: 20,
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
  // Header styles
  headerBackground: {
    // Removed background color for transparency
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 8,
  },
  goProButtonContainer: {
    // Go Pro button on the far left
  },
  headerRightButtons: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  chatButton: {
    padding: 8,
    borderRadius: 8,
    marginRight: 8,
    // Removed background color for transparency
  },
  chatIconContainer: {
    position: 'relative',
  },
  notificationBadge: {
    position: 'absolute',
    top: -2,
    right: -2,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#FF4D4D',
    borderWidth: 1,
    borderColor: '#FFFFFF',
  },
  settingsButton: {
    padding: 8,
    borderRadius: 8,
    // Removed background color for transparency
  },
  widgetsTitleContainer: {
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 20,
    marginBottom: 10,
  },
  widgetsTitle: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: 'bold',
    letterSpacing: 2,
    textAlign: 'center',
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
  // Mini-games button styles
  miniGamesButton: {
    backgroundColor: '#c0392b',
    borderRadius: 16,
    marginTop: 12,
    shadowColor: '#34495e',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  miniGamesButtonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
  },
  miniGamesButtonIcon: {
    marginRight: 15,
    shadowColor: 'rgba(0, 0, 0, 0.3)',
    shadowOffset: { width: 1, height: 1 },
    shadowOpacity: 0.5,
    shadowRadius: 2,
    elevation: 3,
  },
  miniGamesButtonText: {
    flex: 1,
  },
  miniGamesButtonTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 0,
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  miniGamesButtonArrow: {
    shadowColor: 'rgba(0, 0, 0, 0.3)',
    shadowOffset: { width: 1, height: 1 },
    shadowOpacity: 0.5,
    shadowRadius: 2,
    elevation: 3,
  },
  // Error display styles
  errorContainer: {
    backgroundColor: '#2a2a1a',
    borderColor: '#ffcc00',
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    marginHorizontal: 20,
    marginVertical: 8,
  },
  errorText: {
    color: '#ffdd44',
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
  },
});
export default HomeScreen;
