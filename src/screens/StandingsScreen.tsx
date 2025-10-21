import { MaterialIcons } from '@react-native-vector-icons/material-icons';
import { useNavigation } from '@react-navigation/native';
import { useEffect, useRef, useState } from 'react';
import {
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  SafeAreaView,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';
import ScreenBannerAd from '../components/ScreenBannerAd';
import { useAnalytics } from '../contexts/AnalyticsContext';

import {
  fetchConstructorStandings,
  fetchDriverStandings,
  fetchRaceResults,
} from '../api/standings';
import AdInterstitial, {
  AdInterstitialRef,
} from '../components/AdInterstitial';
import { useAd } from '../contexts/AdContext';
import { useIAP } from '../contexts/IAPContext';
import { DRIVER_FLAGS } from '../utils/constants';
import { FALLBACK_DRIVERS, FALLBACK_TEAMS } from '../utils/fallbackData';
import { formatPoints } from '../utils/helpers';
import { getTeamColor } from '../utils/teamColors';
import { DriverItem, RaceResult, TabType, TeamItem } from '../utils/types';

const StandingsScreen = () => {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const { isAdMobReady, showInterstitialAd: shouldShowInterstitialAd } =
    useAd();
  const { isProUser } = useIAP();
  const analytics = useAnalytics();

  // Standings dropdown options
  const [activeStandingsTab, setActiveStandingsTab] =
    useState<TabType>('Drivers');
  const [teams, setTeams] = useState<TeamItem[]>(FALLBACK_TEAMS);
  const [drivers, setDrivers] = useState<DriverItem[]>(FALLBACK_DRIVERS);
  const [races, setRaces] = useState<RaceResult[]>([]);

  // Loading states
  const [loading, setLoading] = useState(false);
  const [isApiData, setIsApiData] = useState(false);
  const [hasFetched, setHasFetched] = useState(false);
  const [racesLoading, setRacesLoading] = useState(false);

  // Interstitial ad ref
  const interstitialAdRef = useRef<AdInterstitialRef>(null);
  const [hasShownInitialAd, setHasShownInitialAd] = useState(false);
  const [previousTab, setPreviousTab] = useState<TabType | null>(null);
  const [lastAdShown, setLastAdShown] = useState<number>(0);
  const AD_COOLDOWN = 3000; // 3 seconds cooldown between ads

  // Function to show interstitial ad
  const showInterstitialAd = async () => {
    const now = Date.now();
    const timeSinceLastAd = now - lastAdShown;

    console.log('🔍 showInterstitialAd called:', {
      isAdMobReady,
      shouldShowInterstitialAd,
      hasRef: !!interstitialAdRef.current,
      timeSinceLastAd,
      cooldownRemaining: Math.max(0, AD_COOLDOWN - timeSinceLastAd),
    });

    if (
      isAdMobReady &&
      shouldShowInterstitialAd &&
      interstitialAdRef.current &&
      timeSinceLastAd >= AD_COOLDOWN
    ) {
      console.log('🚀 Showing interstitial ad...');
      try {
        await interstitialAdRef.current.showAd();
        setLastAdShown(now);
        console.log('✅ Interstitial ad shown successfully');
      } catch (error) {
        console.error('❌ Error showing interstitial ad:', error);
      }
    } else {
      console.log('⏸️ Ad not shown:', {
        isAdMobReady,
        shouldShowInterstitialAd,
        hasRef: !!interstitialAdRef.current,
        timeSinceLastAd,
        cooldownRemaining: Math.max(0, AD_COOLDOWN - timeSinceLastAd),
      });
    }
  };

  // Fetch drivers and teams data
  const fetchStandingsData = async () => {
    if (hasFetched) return;

    setLoading(true);
    try {
      const [driversData, teamsData] = await Promise.all([
        fetchDriverStandings(),
        fetchConstructorStandings(),
      ]);

      if (driversData && driversData.length > 0) {
        const transformedDrivers = driversData.map((driver: any) => ({
          id: driver.position?.toString() || driver.id,
          name: driver.driver || driver.name,
          team: driver.team,
          points: driver.points || 0,
        }));
        setDrivers(transformedDrivers);
        setIsApiData(true);
        console.log('🏎️ Drivers data fetched:', transformedDrivers.length);
      }

      if (teamsData && teamsData.length > 0) {
        const transformedTeams = teamsData.map((team: any) => ({
          id: team.position?.toString() || team.id,
          name: team.name,
          car: team.car,
          points: team.points || 0,
        }));
        setTeams(transformedTeams);
        setIsApiData(true);
        console.log('🏁 Teams data fetched:', transformedTeams.length);
      }

      setHasFetched(true);
    } catch (error) {
      console.error('Error fetching standings data:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchRaces = async () => {
    setRacesLoading(true);
    try {
      const racesData = await fetchRaceResults();
      if (racesData && racesData.length > 0) {
        setRaces(racesData);
        setIsApiData(true);
        console.log('🏁 Races data fetched:', racesData.length);
      }
    } catch (error) {
      console.error('Error fetching races data:', error);
    } finally {
      setRacesLoading(false);
    }
  };

  // Fetch races when Races tab is selected
  useEffect(() => {
    if (activeStandingsTab === 'Races') {
      fetchRaces();
    }
  }, [activeStandingsTab]);

  // Show interstitial ad when switching tabs (except for initial load)
  useEffect(() => {
    console.log('🔍 Tab switch check:', {
      activeStandingsTab,
      previousTab,
      hasShownInitialAd,
      isAdMobReady,
      shouldShowInterstitialAd,
    });

    // Only show ad on tab switch if:
    // 1. We've already shown the initial ad
    // 2. The tab actually changed (not the initial mount)
    // 3. AdMob is ready and interstitial ads are enabled
    if (
      hasShownInitialAd &&
      previousTab !== null &&
      previousTab !== activeStandingsTab &&
      isAdMobReady &&
      shouldShowInterstitialAd &&
      !isProUser
    ) {
      console.log('🚀 Showing tab switch interstitial ad...');
      // Small delay to ensure smooth tab transition
      const timer = setTimeout(() => {
        showInterstitialAd();
      }, 500);

      return () => clearTimeout(timer);
    }

    // Update previous tab for next comparison
    setPreviousTab(activeStandingsTab);
  }, [
    activeStandingsTab,
    previousTab,
    hasShownInitialAd,
    isAdMobReady,
    shouldShowInterstitialAd,
    isProUser,
  ]);

  // Load data on mount
  useEffect(() => {
    fetchStandingsData();
  }, []);

  // Show initial ad after a delay
  useEffect(() => {
    const timer = setTimeout(() => {
      if (isAdMobReady && shouldShowInterstitialAd && !isProUser) {
        console.log('🚀 Showing initial interstitial ad...');
        showInterstitialAd();
        setHasShownInitialAd(true);
      }
    }, 2000); // 2 second delay

    return () => clearTimeout(timer);
  }, [isAdMobReady, shouldShowInterstitialAd, isProUser]);

  const renderDriverItem = ({ item }: { item: DriverItem }) => (
    <TouchableOpacity style={styles.card}>
      <Text style={styles.rank}>#{item.id}</Text>
      <View style={styles.driverInfo}>
        <View style={styles.driverNameContainer}>
          <Text style={styles.driverFlag}>
            {DRIVER_FLAGS[item.name] || '🏁'}
          </Text>
          <View style={styles.flagSpacer} />
          <Text style={styles.title}>{item.name}</Text>
        </View>
      </View>
      <Text style={[styles.points, !isApiData && styles.fallbackPoints]}>
        {formatPoints(item.points, isApiData)}
      </Text>
    </TouchableOpacity>
  );

  const renderTeamItem = ({ item }: { item: TeamItem }) => (
    <TouchableOpacity style={styles.card}>
      <Text style={styles.rank}>#{item.id}</Text>
      <View style={styles.teamInfo}>
        <View style={styles.teamNameContainer}>
          <View
            style={[
              styles.teamColorCircle,
              { backgroundColor: getTeamColor(item.name) },
            ]}
          />
          <Text style={styles.title}>{item.name}</Text>
        </View>
        {!!item.car && <Text style={styles.subtitle}>{item.car}</Text>}
      </View>
      <Text style={[styles.points, !isApiData && styles.fallbackPoints]}>
        {formatPoints(item.points, isApiData)}
      </Text>
    </TouchableOpacity>
  );

  const renderRaceItem = ({ item }: { item: RaceResult }) => (
    <TouchableOpacity style={styles.raceCard}>
      <View style={styles.raceHeader}>
        <Text style={styles.raceFlag}>{item.flag}</Text>
        <View style={{ flex: 1 }}>
          <Text style={styles.raceName}>{item.name}</Text>
          <Text style={styles.raceCountry}>{item.country}</Text>
        </View>
        <Text style={styles.raceDate}>{item.date}</Text>
      </View>
      <View style={styles.raceDetails}>
        <View style={styles.raceDetailItem}>
          <Text style={styles.raceDetailLabel}>Winner</Text>
          <View style={styles.raceDetailValueContainer}>
            <Text style={styles.raceDetailValue}>{item.winningDriver}</Text>
            <Text style={styles.driverFlag}>{item.driverFlag}</Text>
          </View>
        </View>
        <View style={styles.raceDetailItem}>
          <Text style={styles.raceDetailLabel}>Team</Text>
          <Text style={styles.raceDetailValue}>{item.team}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={[styles.container, { paddingTop: insets.top }]}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <MaterialIcons name="arrow-back" size={24} color="#fff" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Standings</Text>
        </View>
      </View>

      {/* Content */}
      <View style={styles.content}>
        {/* Tabs for Standings */}
        <View style={styles.tabContainer}>
          <TouchableOpacity
            style={[
              styles.tab,
              activeStandingsTab === 'Drivers' && styles.activeTab,
            ]}
            onPress={() => {
              setActiveStandingsTab('Drivers');
              analytics.logTabSwitch('Standings', 'Drivers');
            }}
          >
            <Text
              style={[
                styles.tabText,
                activeStandingsTab === 'Drivers' && styles.activeTabText,
              ]}
            >
              Drivers
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.tab,
              activeStandingsTab === 'Teams' && styles.activeTab,
            ]}
            onPress={() => {
              setActiveStandingsTab('Teams');
              analytics.logTabSwitch('Standings', 'Teams');
            }}
          >
            <Text
              style={[
                styles.tabText,
                activeStandingsTab === 'Teams' && styles.activeTabText,
              ]}
            >
              Teams
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.tab,
              activeStandingsTab === 'Races' && styles.activeTab,
            ]}
            onPress={() => {
              setActiveStandingsTab('Races');
              analytics.logTabSwitch('Standings', 'Races');
            }}
          >
            <Text
              style={[
                styles.tabText,
                activeStandingsTab === 'Races' && styles.activeTabText,
              ]}
            >
              Races
            </Text>
          </TouchableOpacity>
        </View>

        {/* Standings Content */}
        {loading ? (
          <View style={styles.loadingContainer}>
            <Text style={styles.loadingText}>Loading standings…</Text>
          </View>
        ) : activeStandingsTab === 'Races' && racesLoading ? (
          <View style={styles.loadingContainer}>
            <Text style={styles.loadingText}>Loading race results…</Text>
          </View>
        ) : activeStandingsTab === 'Teams' ? (
          <FlatList
            data={teams}
            keyExtractor={item => item.id}
            renderItem={renderTeamItem}
            contentContainerStyle={styles.listContainer}
            showsVerticalScrollIndicator={false}
          />
        ) : activeStandingsTab === 'Drivers' ? (
          <FlatList
            data={drivers}
            keyExtractor={item => item.id}
            renderItem={renderDriverItem}
            contentContainerStyle={styles.listContainer}
            showsVerticalScrollIndicator={false}
          />
        ) : (
          <FlatList
            data={races}
            keyExtractor={item => item.id}
            renderItem={renderRaceItem}
            contentContainerStyle={styles.listContainer}
            showsVerticalScrollIndicator={false}
          />
        )}
      </View>

      {/* Banner Ad */}
      <ScreenBannerAd screenName="Standings" />

      {/* Interstitial Ad */}
      <AdInterstitial
        ref={interstitialAdRef}
        onAdLoaded={() =>
          console.log('✅ Standings page interstitial ad loaded')
        }
        onAdFailedToLoad={error =>
          console.log('❌ Standings page interstitial ad failed:', error)
        }
        onAdClosed={() =>
          console.log('📱 Standings page interstitial ad closed')
        }
        onAdOpened={() =>
          console.log('📱 Standings page interstitial ad opened')
        }
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#333',
    backgroundColor: '#111',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  backButton: {
    marginRight: 12,
    padding: 4,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#E10600',
  },
  content: {
    flex: 1,
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: '#222',
    borderRadius: 25,
    margin: 16,
    padding: 2,
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  activeTab: {
    backgroundColor: '#fff',
  },
  tabText: {
    color: '#aaa',
    fontSize: 14,
    fontWeight: 'bold',
  },
  activeTabText: {
    color: '#000',
    fontWeight: 'bold',
  },
  listContainer: {
    paddingVertical: 20,
  },
  loadingContainer: {
    padding: 24,
    alignItems: 'center',
  },
  loadingText: {
    color: '#fff',
    fontSize: 16,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#111',
    padding: 16,
    borderRadius: 16,
    marginHorizontal: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 5,
  },
  rank: {
    fontSize: 20,
    color: '#AAAAAA',
    marginRight: 12,
    fontWeight: 'bold',
  },
  driverInfo: {
    flex: 1,
  },
  driverNameContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  driverFlag: {
    fontSize: 16,
  },
  flagSpacer: {
    width: 20,
  },
  teamColorCircle: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 8,
  },
  teamInfo: {
    flex: 1,
  },
  teamNameContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  title: {
    fontSize: 16,
    color: '#fff',
    fontWeight: 'bold',
  },
  subtitle: {
    fontSize: 14,
    color: '#888',
  },
  points: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#f39c12',
  },
  fallbackPoints: {
    color: '#666',
    fontStyle: 'italic',
  },
  raceCard: {
    backgroundColor: '#111',
    padding: 16,
    borderRadius: 16,
    marginHorizontal: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 5,
  },
  raceHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  raceFlag: {
    fontSize: 24,
    marginRight: 12,
  },
  raceName: {
    fontSize: 16,
    color: '#fff',
    fontWeight: 'bold',
  },
  raceCountry: {
    fontSize: 14,
    color: '#888',
  },
  raceDate: {
    fontSize: 12,
    color: '#aaa',
  },
  raceDetails: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  raceDetailItem: {
    width: '48%',
    marginBottom: 8,
  },
  raceDetailLabel: {
    fontSize: 12,
    color: '#888',
    marginBottom: 2,
  },
  raceDetailValue: {
    fontSize: 14,
    color: '#fff',
    fontWeight: '600',
  },
  raceDetailValueContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
});

export default StandingsScreen;
