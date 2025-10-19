import { MaterialIcons } from '@react-native-vector-icons/material-icons';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { useCallback, useEffect, useState } from 'react';
import {
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  fetchRaceSchedule,
  fetchWidgetsDrivers,
  fetchWidgetsTeams,
} from '../api/widgets';
import DriverCard from '../cards/DriverCard';
import RaceCountdownCard from '../cards/RaceCountdownCard';
import RaceScheduleCard from '../cards/RaceScheduleCard';
import TeamCard from '../cards/TeamCard';
import GoProButton from '../components/GoProButton';
import { useAnalytics } from '../contexts/AnalyticsContext';
import { useIAP } from '../contexts/IAPContext';
import { useUserPreferences } from '../contexts/UserPreferencesContext';
import PremiumSubscriptionModal from '../modal/PremiumSubscriptionModal';
import {
  RaceSchedule,
  calculateCountdownData,
  transformRaceScheduleData,
  transformWidgetsDriverData,
  transformWidgetsTeamData,
} from '../utils';
import { MOCK_DRIVER_DATA, MOCK_TEAM_DATA } from '../utils/constants';

const HomeScreen = () => {
  const [raceSchedule, setRaceSchedule] = useState<RaceSchedule | null>(null);
  const [driverData, setDriverData] = useState<any>(MOCK_DRIVER_DATA);
  const [driver2Data, setDriver2Data] = useState<any>(null); // Second driver data (optional)
  const [teamData, setTeamData] = useState<any>(MOCK_TEAM_DATA);
  const [, setRaceDataError] = useState<string | null>(null);
  const [countdownData, setCountdownData] = useState<any>(null);
  const [showPremiumModal, setShowPremiumModal] = useState(false);
  const navigation = useNavigation();

  // Initialize IAP service
  const { isProUser, refreshProStatus, error } = useIAP();

  // User preferences context
  const { userSelections } = useUserPreferences();

  // Analytics context
  const analytics = useAnalytics();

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

  const handleSettingsPress = () => {
    // Track settings button click
    analytics.logWidgetClick('settings_button', 'home_screen');
    // Navigate to Settings screen in the stack
    (navigation as any).navigate('Settings');
  };

  const handleMiniGamesPress = () => {
    // Track mini games button click
    analytics.logWidgetClick('mini_games_button', 'home_screen');
    // Navigate to Games screen in the tab   navigator
    navigation.navigate('Games' as never);
  };

  const handleChatPress = () => {
    // Track chat button click
    analytics.logWidgetClick('chat_button', 'home_screen');
    // Navigate to Info screen and then to Messages tab
    navigation.navigate('Info' as never);
  };

  const handleHubPress = () => {
    // Track hub button click
    analytics.logWidgetClick('hub_button', 'home_screen');
    // Navigate to Info screen
    navigation.navigate('Info' as never);
  };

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
        // Calculate countdown data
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
    // Load race data in background without blocking UI
    loadRaceData();
  }, [loadRaceData]); // Add dependencies to prevent warnings

  // Reload race data when user selections change
  useEffect(() => {
    // Always reload race data when userSelections change, even if empty (cleared preferences)
    loadRaceData();
  }, [userSelections]);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0a0a0a" />

      {/* Header with PRO Status, Go Pro, Chat and Settings Buttons */}
      <View style={styles.headerBackground}>
        <View style={styles.headerContent}>
          <View style={styles.headerLeftSection}>
            {/* PRO Status Badge */}
            {isProUser && (
              <View style={styles.proStatusBadge}>
                <Text style={styles.proStatusText}>PRO ✓</Text>
              </View>
            )}
            <View style={styles.goProButtonContainer}>
              <GoProButton onPress={() => setShowPremiumModal(true)} />
            </View>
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
        {/* Error Message Display */}
        {error && (
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        )}

        {/* Play Mini games Section */}
        <View
          style={[
            styles.section,
            styles.sectionSpacing,
            styles.miniGamesSectionSpacing,
          ]}
        >
          <View style={styles.welcomeContainer}>
            <Text style={styles.welcomeText}>Play Mini games</Text>
          </View>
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
                <Text style={styles.miniGamesButtonTitle}>
                  Start Reaction | Pit Stop | Quiz
                </Text>
              </View>
              <MaterialIcons
                name="chevron-right"
                size={32}
                color="#FFFFFF"
                style={styles.miniGamesButtonArrow}
              />
            </View>
          </TouchableOpacity>
        </View>

        {/* Welcome Message */}
        <View style={[styles.section, styles.sectionSpacing]}>
          <View style={styles.welcomeContainer}>
            <Text style={styles.welcomeText}>Try widgets</Text>
          </View>
        </View>

        {/* Season Section */}
        <View style={[styles.section, styles.sectionSpacing]}>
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
        </View>

        {/* Race Information Section */}
        <View style={[styles.section, styles.sectionSpacing]}>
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

        {/* Hub Section */}
        <View style={[styles.section, styles.sectionSpacing]}>
          <View style={styles.hubTitleContainer}>
            <Text style={styles.hubTitle}>Check Hub</Text>
          </View>
          <TouchableOpacity
            style={styles.hubButton}
            onPress={handleHubPress}
            activeOpacity={0.8}
          >
            <View style={styles.hubButtonContent}>
              <MaterialIcons
                name="public"
                size={24}
                color="#FFFFFF"
                style={styles.hubButtonIcon}
              />
              <View style={styles.hubButtonText}>
                <Text style={styles.hubButtonTitle}>
                  Chat, News, and Standings
                </Text>
              </View>
              <MaterialIcons
                name="chevron-right"
                size={32}
                color="#FFFFFF"
                style={styles.hubButtonArrow}
              />
            </View>
          </TouchableOpacity>
        </View>

        {/* Footer Spacing */}
        <View style={styles.footer} />
      </ScrollView>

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
  proStatusBadge: {
    backgroundColor: '#4CAF50',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#45A049',
  },
  proStatusText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  section: {
    paddingHorizontal: 15,
  },
  sectionSpacing: {
    marginBottom: 20,
  },
  miniGamesSectionSpacing: {
    marginTop: 20,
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
    borderColor: '#666666',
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
  fullWidthCardWrapper: {
    width: '100%',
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
  headerLeftSection: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  goProButtonContainer: {
    marginLeft: 10,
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
    minHeight: 70,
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
    minHeight: 70,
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
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 2,
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  miniGamesList: {
    marginTop: 0,
  },
  miniGamesItem: {
    fontSize: 14,
    color: '#FFFFFF',
    marginBottom: 2,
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
  // Hub section styles
  hubTitleContainer: {
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 20,
    marginBottom: 10,
  },
  hubTitle: {
    color: '#CCCCCC',
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
    lineHeight: 24,
  },
  hubButton: {
    backgroundColor: '#666666',
    borderRadius: 16,
    marginTop: 12,
    minHeight: 60,
    shadowColor: '#34495e',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  hubButtonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    minHeight: 60,
  },
  hubButtonIcon: {
    marginRight: 15,
    shadowColor: 'rgba(0, 0, 0, 0.3)',
    shadowOffset: { width: 1, height: 1 },
    shadowOpacity: 0.5,
    shadowRadius: 2,
    elevation: 3,
  },
  hubButtonText: {
    flex: 1,
  },
  hubButtonTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  hubButtonArrow: {
    shadowColor: 'rgba(0, 0, 0, 0.3)',
    shadowOffset: { width: 1, height: 1 },
    shadowOpacity: 0.5,
    shadowRadius: 2,
    elevation: 3,
  },
});
export default HomeScreen;
