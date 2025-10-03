import { useNavigation } from '@react-navigation/native';
import { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Dimensions,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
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
import ProButton from '../cards/ProButton';
import QuoteCard from '../cards/QuoteCard';
import RaceCountdownCard from '../cards/RaceCountdownCard';
import RaceScheduleCard from '../cards/RaceScheduleCard';
import TeamCard from '../cards/TeamCard';
import { useIAP } from '../contexts/IAPContext';
import { useUserPreferences } from '../contexts/UserPreferencesContext';
import {
  Quote,
  RaceSchedule,
  calculateCountdownData,
  transformRaceScheduleData,
  transformWidgetsDriverData,
  transformWidgetsTeamData,
} from '../utils';
import {
  MOCK_DRIVER_DATA,
  MOCK_IMAGE_DATA,
  MOCK_LEGEND_DRIVER_DATA,
  MOCK_LEGEND_TEAM_DATA,
  MOCK_QUOTE_DATA,
  MOCK_RACE_SCHEDULE,
  MOCK_TEAM_DATA,
} from '../utils/constants';

// Type for the quote data used by QuoteCard
type QuoteCardData = {
  text: string;
  driverName: string;
};

const { width } = Dimensions.get('window');

const HomeScreen = () => {
  const [quotes, setQuotes] = useState<QuoteCardData>(MOCK_QUOTE_DATA);
  const [quotesLoading, setQuotesLoading] = useState(false);
  const [raceSchedule, setRaceSchedule] = useState<RaceSchedule | null>(null);
  const [countdownData, setCountdownData] = useState<{
    days: string;
    hours: string;
    minutes: string;
  } | null>(null);
  const [driverData, setDriverData] = useState<any>(MOCK_DRIVER_DATA);
  const [driver2Data, setDriver2Data] = useState<any>(null); // Second driver data (optional)
  const [teamData, setTeamData] = useState<any>(MOCK_TEAM_DATA);
  const [raceDataLoading, setRaceDataLoading] = useState(false);
  const [raceDataError, setRaceDataError] = useState<string | null>(null);
  const [driverDataLoading, setDriverDataLoading] = useState(false);
  const [teamDataLoading, setTeamDataLoading] = useState(false);
  const fadeAnim = useRef(new Animated.Value(0.8)).current; // Start with higher opacity
  const slideAnim = useRef(new Animated.Value(20)).current; // Start with smaller offset
  const navigation = useNavigation();

  // Initialize IAP service
  const { initializeIAP, isProUser, refreshProStatus } = useIAP();

  // User preferences context
  const { userSelections } = useUserPreferences();

  // Refresh pro status on component mount
  useEffect(() => {
    refreshProStatus();
  }, [refreshProStatus]);

  const handleProButtonPress = () => {
    // Navigate to Settings page where Pro content is now located
    navigation.navigate('Settings' as never);
  };

  const loadQuotes = async () => {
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
    } catch (error) {
      console.error('Failed to fetch quotes:', error);
      // Keep using mock data as fallback
    } finally {
      setQuotesLoading(false);
    }
  };

  const loadRaceData = async () => {
    try {
      setRaceDataLoading(true);
      setDriverDataLoading(true);
      setTeamDataLoading(true);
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
        setDriverDataLoading(false);
      } else {
        console.log('⚠️ No drivers data received, keeping mock data');
        setDriverDataLoading(false);
      }

      if (teamsData && teamsData.length > 0) {
        console.log('🏎️ Teams data received:', teamsData.length, 'teams');
        const transformedTeamData = transformWidgetsTeamData(
          teamsData,
          driversData || [],
          userSelections
        );
        console.log('🏎️ Transformed team data:', transformedTeamData);
        setTeamData(transformedTeamData);
        setTeamDataLoading(false);
      } else {
        console.log('⚠️ No teams data received, keeping mock data');
        setTeamDataLoading(false);
      }
    } catch (error) {
      console.error('Failed to fetch race data:', error);
      setRaceDataError('Failed to load race data');
      setDriverDataLoading(false);
      setTeamDataLoading(false);
      // Keep using mock data as fallback
    } finally {
      setRaceDataLoading(false);
    }
  };

  useEffect(() => {
    // Load quotes and race data in background without blocking UI
    loadQuotes();
    loadRaceData();
  }, []); // Remove initializeIAP dependency to prevent re-runs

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
      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Header Section with Gradient Effect */}
        <Animated.View
          style={[
            styles.header,
            {
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }],
            },
          ]}
        >
          {/* Title Section */}
          <View style={styles.titleContainer}>
            <Text style={styles.mainTitle}>F1 WIDGETS</Text>
            <View style={styles.titleUnderline} />
          </View>

          {/* Pro Button below title */}
          <View style={styles.proButtonContainer}>
            <ProButton onPress={handleProButtonPress} variant="home" />
          </View>

          <View style={styles.headerAccent}>
            <View style={styles.accentLine} />
            <Text style={styles.accentText}>PREMIUM RACING EXPERIENCE</Text>
            <View style={styles.accentLine} />
          </View>
        </Animated.View>

        {/* Race Information Section */}
        <Animated.View
          style={[
            styles.section,
            {
              opacity: fadeAnim,
              transform: [{ translateX: slideAnim }],
            },
          ]}
        >
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionEmoji}>🏁</Text>
            <Text style={styles.sectionTitle}>RACE INFO</Text>
          </View>
          <View style={styles.sectionDescription}>
            <Text style={styles.descriptionText}>
              Live race schedules and countdown timers
            </Text>
          </View>
          <View style={styles.cardSpacing}>
            <RaceScheduleCard
              raceSchedule={
                raceSchedule
                  ? transformRaceScheduleData(raceSchedule)
                  : MOCK_RACE_SCHEDULE
              }
            />
          </View>
          <View style={styles.cardSpacing}>
            <RaceCountdownCard
              raceCountdown={
                raceSchedule
                  ? transformRaceScheduleData(raceSchedule)
                  : MOCK_RACE_SCHEDULE
              }
              countdownData={countdownData}
            />
          </View>
        </Animated.View>

        {/* Season Section */}
        <Animated.View
          style={[
            styles.section,
            {
              opacity: fadeAnim,
              transform: [{ translateX: slideAnim }],
            },
          ]}
        >
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionEmoji}>🏆</Text>
            <Text style={styles.sectionTitle}>SEASON</Text>
          </View>
          <View style={styles.sectionDescription}>
            <Text style={styles.descriptionText}>
              2024 championship standings and statistics
            </Text>
          </View>
          <View style={styles.cardSpacing}>
            <TeamCard teamData={teamData} isLoading={teamDataLoading} />
          </View>
          <View style={styles.cardSpacing}>
            <DriverCard driverData={driverData} isLoading={driverDataLoading} />
          </View>
          {driver2Data && (
            <View style={styles.cardSpacing}>
              <DriverCard
                driverData={driver2Data}
                isLoading={driverDataLoading}
              />
            </View>
          )}
        </Animated.View>

        {/* Legends Section */}
        <Animated.View
          style={[
            styles.section,
            {
              opacity: fadeAnim,
              transform: [{ translateX: slideAnim }],
            },
          ]}
        >
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionEmoji}>⭐</Text>
            <Text style={styles.sectionTitle}>F1 LEGENDS</Text>
          </View>
          <View style={styles.sectionDescription}>
            <Text style={styles.descriptionText}>
              Hall of fame drivers and legendary teams
            </Text>
          </View>
          <View style={styles.cardSpacing}>
            <LegendCard legendDriver={MOCK_LEGEND_DRIVER_DATA} />
          </View>
          <View style={styles.cardSpacing}>
            <LegendTeamCard legendTeam={MOCK_LEGEND_TEAM_DATA} />
          </View>
        </Animated.View>

        {/* Inspiration Section */}
        <Animated.View
          style={[
            styles.section,
            {
              opacity: fadeAnim,
              transform: [{ translateX: slideAnim }],
            },
          ]}
        >
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionEmoji}>💬</Text>
            <Text style={styles.sectionTitle}>INSPIRATION</Text>
          </View>
          <View style={styles.sectionDescription}>
            <Text style={styles.descriptionText}>
              Motivational quotes from F1 legends
            </Text>
          </View>
          <View style={styles.cardSpacing}>
            <QuoteCard quoteData={quotes} />
          </View>
        </Animated.View>

        {/* Media Section */}
        <Animated.View
          style={[
            styles.section,
            {
              opacity: fadeAnim,
              transform: [{ translateX: slideAnim }],
            },
          ]}
        >
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionEmoji}>📸</Text>
            <Text style={styles.sectionTitle}>F1 GALLERY</Text>
          </View>
          <View style={styles.sectionDescription}>
            <Text style={styles.descriptionText}>
              Stunning F1 circuit and car photography
            </Text>
          </View>
          <View style={styles.cardSpacing}>
            <ImageCard imageData={MOCK_IMAGE_DATA} />
          </View>
        </Animated.View>

        {/* Footer Spacing */}
        <View style={styles.footer} />
      </ScrollView>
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
    borderBottomColor: '#1a1a1a',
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
    paddingVertical: 18,
    paddingHorizontal: 25,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#2a2a2a',
    marginTop: 10,
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
  },
  statNumber: {
    color: '#FF4D4D',
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 3,
  },
  statLabel: {
    color: '#CCCCCC',
    fontSize: 13,
    fontWeight: '500',
    letterSpacing: 0.5,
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
  proButtonContainer: {
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 20,
    width: '100%',
  },
  section: {
    marginBottom: 40,
    paddingHorizontal: 15,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
    backgroundColor: '#1a1a1a',
    paddingVertical: 12,
    paddingHorizontal: 15,
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#FF4D4D',
  },
  sectionEmoji: {
    fontSize: 28,
    marginRight: 15,
  },
  sectionTitle: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: 'bold',
    letterSpacing: 1.5,
    flex: 1,
  },
  sectionLine: {
    flex: 1,
    height: 2,
    backgroundColor: '#FF4D4D',
    marginLeft: 15,
    borderRadius: 1,
  },
  sectionDescription: {
    marginBottom: 18,
    paddingLeft: 8,
    backgroundColor: '#1a1a1a',
    paddingVertical: 10,
    paddingHorizontal: 15,
    borderRadius: 10,
    borderLeftWidth: 3,
    borderLeftColor: '#FF4D4D',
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
    backgroundColor: '#1a1a1a',
    borderWidth: 1,
    borderColor: '#2a2a2a',
    shadowColor: '#000000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  footer: {
    height: 40,
  },
});
export default HomeScreen;
