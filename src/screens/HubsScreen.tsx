import { useEffect, useRef, useState } from 'react';
import {
  FlatList,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  SafeAreaView,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';
import Dropdown, { DropdownOption } from '../components/Dropdown';
import GoProButton from '../components/GoProButton';
import ScreenBannerAd from '../components/ScreenBannerAd';
import { useAnalytics } from '../contexts/AnalyticsContext';
import DiscussionsListScreen from './DiscussionsListScreen';
import MessagingScreen from './MessagingScreen';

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
// Removed useUser import - now receiving currentUser as prop
import PremiumSubscriptionModal from '../modal/PremiumSubscriptionModal';
import firebaseNewsService, { NewsItem } from '../services/firebaseNewsService';
import { DRIVER_LOGOS, TEAM_COLORS, TEAM_LOGOS } from '../utils/constants';
import { FALLBACK_DRIVERS, FALLBACK_TEAMS } from '../utils/fallbackData';
import { formatPoints } from '../utils/helpers';
import { DriverItem, RaceResult, TabType, TeamItem } from '../utils/types';

const HubsScreen = () => {
  const insets = useSafeAreaInsets();
  const { isAdMobReady, showInterstitialAd: shouldShowInterstitialAd } =
    useAd();
  const { isProUser } = useIAP();
  const analytics = useAnalytics();

  // Main tabs: Community, Standings, and News
  const [activeMainTab, setActiveMainTab] = useState<
    'Community' | 'Standings' | 'News'
  >('Community');

  // Community navigation state
  const [showDiscussionsList, setShowDiscussionsList] = useState(true);
  const [selectedDiscussionId, setSelectedDiscussionId] = useState<
    string | null
  >(null);

  // Standings dropdown options
  const [activeStandingsTab, setActiveStandingsTab] =
    useState<TabType>('Drivers');
  const [teams, setTeams] = useState<TeamItem[]>(FALLBACK_TEAMS);
  const [drivers, setDrivers] = useState<DriverItem[]>(FALLBACK_DRIVERS);
  const [races, setRaces] = useState<RaceResult[]>([]);

  // News state
  const [news, setNews] = useState<NewsItem[]>([]);
  const [filteredNews, setFilteredNews] = useState<NewsItem[]>([]);
  const [activeNewsTab, setActiveNewsTab] = useState<
    'All' | 'Race' | 'Driver' | 'Team' | 'Technical' | 'General'
  >('All');

  // Loading states
  const [loading, setLoading] = useState(false);
  const [isApiData, setIsApiData] = useState(false);
  const [hasFetched, setHasFetched] = useState(false);
  const [racesLoading, setRacesLoading] = useState(false);
  const [newsLoading, setNewsLoading] = useState(false);
  const [showPremiumModal, setShowPremiumModal] = useState(false);

  // Interstitial ad ref
  const interstitialAdRef = useRef<AdInterstitialRef>(null);
  const [hasShownInitialAd, setHasShownInitialAd] = useState(false);
  const [previousTab, setPreviousTab] = useState<TabType | null>(null);
  const [lastAdShown, setLastAdShown] = useState<number>(0);
  const AD_COOLDOWN = 3000; // 3 seconds cooldown between ads

  // Dropdown options for standings
  const standingsOptions: DropdownOption[] = [
    { label: 'Drivers', value: 'Drivers' },
    { label: 'Teams', value: 'Teams' },
    { label: 'Races', value: 'Races' },
  ];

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

    // Check cooldown period
    if (timeSinceLastAd < AD_COOLDOWN) {
      console.log('⏰ Ad cooldown active, skipping ad');
      return;
    }

    if (
      !isAdMobReady ||
      !shouldShowInterstitialAd ||
      !interstitialAdRef.current ||
      isProUser
    ) {
      console.log('❌ Interstitial ad conditions not met', {
        isAdMobReady,
        shouldShowInterstitialAd,
        hasRef: !!interstitialAdRef.current,
        isProUser,
      });
      return;
    }

    try {
      console.log('🚀 Attempting to show interstitial ad...');
      const success = await interstitialAdRef.current.showAd();
      if (success) {
        console.log('✅ Interstitial ad shown successfully');
        setLastAdShown(now);
        // Load a new ad for next time
        interstitialAdRef.current.loadAd();
      } else {
        console.log('⚠️ Interstitial ad not ready to show');
      }
    } catch (error) {
      console.error('❌ Failed to show interstitial ad:', error);
    }
  };

  // Show ad when component mounts (first time entering Info page)
  useEffect(() => {
    console.log('🔍 Info page mount check:', {
      isAdMobReady,
      shouldShowInterstitialAd,
      hasShownInitialAd,
    });

    if (
      isAdMobReady &&
      shouldShowInterstitialAd &&
      !hasShownInitialAd &&
      !isProUser
    ) {
      console.log('🚀 Showing initial interstitial ad...');
      // Small delay to ensure smooth transition
      const timer = setTimeout(() => {
        showInterstitialAd();
        setHasShownInitialAd(true);
      }, 1000);

      return () => clearTimeout(timer);
    }
  }, [isAdMobReady, shouldShowInterstitialAd, hasShownInitialAd, isProUser]);

  useEffect(() => {
    if (hasFetched) return; // Only fetch once

    console.log('🚀 StandingScreen: Starting API fetch...');
    setLoading(true);
    Promise.all([fetchConstructorStandings(), fetchDriverStandings()])
      .then(([teamsData, driversData]) => {
        console.log('📊 StandingScreen: API data received:', {
          teams: teamsData?.length || 0,
          drivers: driversData?.length || 0,
        });

        if (teamsData?.length) {
          setTeams(
            teamsData.map(t => ({
              id: String(t.position),
              name: t.name,
              points: t.points,
            }))
          );
          setIsApiData(true);
        }
        if (driversData?.length) {
          setDrivers(
            driversData.map(d => ({
              id: String(d.position),
              name: d.driver,
              team: d.team,
              points: d.points,
            }))
          );
          setIsApiData(true);
        }
        setHasFetched(true);
      })
      .catch(error => {
        console.error('❌ StandingScreen: API fetch failed:', error);
        // Keep fallback data, isApiData stays false
        setHasFetched(true);
      })
      .finally(() => {
        console.log('✅ StandingScreen: API fetch completed');
        setLoading(false);
      });
  }, [hasFetched]);

  // Fetch races when Races tab is selected
  const fetchRaces = async () => {
    if (races.length > 0 || racesLoading) return; // Already fetched or currently loading

    console.log('🏁 StandingScreen: Fetching race results...');
    setRacesLoading(true);
    try {
      const racesData = await fetchRaceResults();
      if (racesData?.length) {
        setRaces(racesData);
        setIsApiData(true);
        console.log(
          '🏁 StandingScreen: Races set:',
          racesData.slice(0, 3).map(r => `${r.id}. ${r.country}`)
        );
      }
    } catch (error) {
      console.error('❌ StandingScreen: Race fetch failed:', error);
      // Keep empty races array on error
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

  // Fetch news when News main tab is selected
  useEffect(() => {
    if (activeMainTab === 'News') {
      fetchNews();
    }
  }, [activeMainTab]);

  const fetchNews = async () => {
    setNewsLoading(true);
    try {
      const newsData = await firebaseNewsService.fetchNews();
      setNews(newsData);
      setFilteredNews(newsData);
    } catch (error) {
      console.error('Error fetching news:', error);
    } finally {
      setNewsLoading(false);
    }
  };

  // Filter news based on active news tab
  const filterNewsByCategory = (category: string) => {
    if (category === 'All') {
      setFilteredNews(news);
    } else {
      const filtered = news.filter(
        item => item.category.toLowerCase() === category.toLowerCase()
      );
      setFilteredNews(filtered);
    }
  };

  // Handle news tab change
  const handleNewsTabChange = (
    tab: 'All' | 'Race' | 'Driver' | 'Team' | 'Technical' | 'General'
  ) => {
    setActiveNewsTab(tab);
    filterNewsByCategory(tab);
    // Log tab switch for news sub-tabs
    analytics.logTabSwitch('Info_News', tab);
  };

  const renderTeamItem = ({ item }: { item: TeamItem }) => (
    <TouchableOpacity style={styles.card}>
      <Text style={styles.rank}>#{item.id}</Text>
      <View
        style={[
          styles.teamLogoContainer,
          { backgroundColor: TEAM_COLORS[item.name] || '#666' },
        ]}
      >
        <Image
          source={TEAM_LOGOS[item.name] || TEAM_LOGOS.McLaren}
          style={styles.teamLogo}
          resizeMode="contain"
        />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.title}>{item.name}</Text>
        {!!item.car && <Text style={styles.subtitle}>{item.car}</Text>}
      </View>
      <Text style={[styles.points, !isApiData && styles.fallbackPoints]}>
        {formatPoints(item.points, isApiData)}
      </Text>
    </TouchableOpacity>
  );

  const renderDriverItem = ({ item }: { item: DriverItem }) => (
    <TouchableOpacity style={styles.card}>
      <Text style={styles.rank}>#{item.id}</Text>
      <View
        style={[
          styles.driverLogoContainer,
          { backgroundColor: TEAM_COLORS[item.team] || '#666' },
        ]}
      >
        <Image
          source={DRIVER_LOGOS[item.name] || DRIVER_LOGOS['Max Verstappen']}
          style={styles.driverLogo}
          resizeMode="contain"
        />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.title}>{item.name}</Text>
        <Text style={styles.subtitle}>{item.team}</Text>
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

  const getCategoryColor = (category: string) => {
    const colors = {
      race: '#E10600', // F1 Red
      driver: '#FFD700', // Gold
      team: '#00BFFF', // Blue
      technical: '#32CD32', // Green
      general: '#9370DB', // Purple
    };
    return colors[category.toLowerCase() as keyof typeof colors] || '#E10600';
  };

  const renderNewsItem = ({ item }: { item: NewsItem }) => (
    <View style={styles.newsCard}>
      <View style={styles.newsHeader}>
        <View
          style={[
            styles.newsCategory,
            { backgroundColor: getCategoryColor(item.category) },
          ]}
        >
          <Text style={styles.newsCategoryText}>
            {item.category.toUpperCase()}
          </Text>
        </View>
        <Text style={styles.newsDate}>
          {new Date(item.publishedAt).toLocaleDateString()}
        </Text>
      </View>
      <Text style={styles.newsTitle}>{item.title}</Text>
      <Text style={styles.newsContent}>{item.content}</Text>
      <View style={styles.newsFooter}>
        <Text style={styles.newsAuthor}>By {item.author}</Text>
        <View style={styles.newsTags}>
          {item.tags.slice(0, 2).map((tag, index) => (
            <View key={index} style={styles.newsTag}>
              <Text style={styles.newsTagText}>{tag}</Text>
            </View>
          ))}
        </View>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={[styles.container, { paddingTop: insets.top }]}>
      {/* Header with Background */}
      <View style={styles.headerBackground}>
        <View style={styles.tabContainer}>
          <TouchableOpacity
            style={[
              styles.tab,
              activeMainTab === 'Community' && styles.activeTab,
            ]}
            onPress={() => {
              setActiveMainTab('Community');
              analytics.logTabSwitch('Info', 'Community');
            }}
          >
            <Text
              style={[
                styles.tabText,
                activeMainTab === 'Community' && styles.activeTabText,
              ]}
            >
              Community
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.tab,
              activeMainTab === 'Standings' && styles.activeTab,
            ]}
            onPress={() => {
              setActiveMainTab('Standings');
              analytics.logTabSwitch('Info', 'Standings');
            }}
          >
            <Text
              style={[
                styles.tabText,
                activeMainTab === 'Standings' && styles.activeTabText,
              ]}
            >
              Standings
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tab, activeMainTab === 'News' && styles.activeTab]}
            onPress={() => {
              setActiveMainTab('News');
              analytics.logTabSwitch('Info', 'News');
            }}
          >
            <Text
              style={[
                styles.tabText,
                activeMainTab === 'News' && styles.activeTabText,
              ]}
            >
              News
            </Text>
          </TouchableOpacity>
        </View>
        <View style={styles.goProButtonContainer}>
          <GoProButton onPress={() => setShowPremiumModal(true)} />
        </View>
      </View>

      {/* Content */}
      {activeMainTab === 'Community' ? (
        /* Community Tab */
        showDiscussionsList ? (
          <DiscussionsListScreen
            onDiscussionSelect={(discussionId: string) => {
              setSelectedDiscussionId(discussionId);
              setShowDiscussionsList(false);
            }}
          />
        ) : (
          <MessagingScreen
            onBackToDiscussions={() => {
              setShowDiscussionsList(true);
              setSelectedDiscussionId(null);
            }}
          />
        )
      ) : activeMainTab === 'Standings' ? (
        <View style={styles.standingsContainer}>
          {/* Dropdown for Standings */}
          <View style={styles.dropdownContainer}>
            <Dropdown
              options={standingsOptions}
              selectedValue={activeStandingsTab}
              onValueChange={value => {
                setActiveStandingsTab(value as TabType);
                analytics.logTabSwitch('Info_Standings', value);
              }}
              placeholder="Select standings type"
            />
          </View>

          {/* Standings Content */}
          {loading ? (
            <View style={{ padding: 24 }}>
              <Text style={{ color: '#fff' }}>Loading standings…</Text>
            </View>
          ) : activeStandingsTab === 'Races' && racesLoading ? (
            <View style={{ padding: 24 }}>
              <Text style={{ color: '#fff' }}>Loading race results…</Text>
            </View>
          ) : activeStandingsTab === 'Teams' ? (
            <FlatList
              data={teams}
              keyExtractor={item => item.id}
              renderItem={renderTeamItem}
              contentContainerStyle={{ paddingVertical: 20 }}
            />
          ) : activeStandingsTab === 'Drivers' ? (
            <FlatList
              data={drivers}
              keyExtractor={item => item.id}
              renderItem={renderDriverItem}
              contentContainerStyle={{ paddingVertical: 20 }}
            />
          ) : (
            <FlatList
              data={races}
              keyExtractor={item => item.id}
              renderItem={renderRaceItem}
              contentContainerStyle={{ paddingVertical: 20 }}
            />
          )}
        </View>
      ) : /* News Tab */
      newsLoading ? (
        <View style={{ padding: 24, alignItems: 'center' }}>
          <Text style={{ color: '#fff' }}>Loading news...</Text>
        </View>
      ) : (
        <View style={{ flex: 1 }}>
          {/* News Sub-tabs */}
          <View style={styles.newsTabContainer}>
            <TouchableOpacity
              style={[
                styles.newsTab,
                activeNewsTab === 'All' && styles.activeNewsTab,
              ]}
              onPress={() => handleNewsTabChange('All')}
            >
              <Text
                style={[
                  styles.newsTabText,
                  activeNewsTab === 'All' && styles.activeNewsTabText,
                ]}
              >
                All
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.newsTab,
                activeNewsTab === 'Race' && styles.activeNewsTab,
              ]}
              onPress={() => handleNewsTabChange('Race')}
            >
              <Text
                style={[
                  styles.newsTabText,
                  activeNewsTab === 'Race' && styles.activeNewsTabText,
                ]}
              >
                Race
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.newsTab,
                activeNewsTab === 'Driver' && styles.activeNewsTab,
              ]}
              onPress={() => handleNewsTabChange('Driver')}
            >
              <Text
                style={[
                  styles.newsTabText,
                  activeNewsTab === 'Driver' && styles.activeNewsTabText,
                ]}
              >
                Driver
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.newsTab,
                activeNewsTab === 'Team' && styles.activeNewsTab,
              ]}
              onPress={() => handleNewsTabChange('Team')}
            >
              <Text
                style={[
                  styles.newsTabText,
                  activeNewsTab === 'Team' && styles.activeNewsTabText,
                ]}
              >
                Team
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.newsTab,
                activeNewsTab === 'Technical' && styles.activeNewsTab,
              ]}
              onPress={() => handleNewsTabChange('Technical')}
            >
              <Text
                style={[
                  styles.newsTabText,
                  activeNewsTab === 'Technical' && styles.activeNewsTabText,
                ]}
              >
                Technical
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.newsTab,
                activeNewsTab === 'General' && styles.activeNewsTab,
              ]}
              onPress={() => handleNewsTabChange('General')}
            >
              <Text
                style={[
                  styles.newsTabText,
                  activeNewsTab === 'General' && styles.activeNewsTabText,
                ]}
              >
                General
              </Text>
            </TouchableOpacity>
          </View>

          {/* News List */}
          <FlatList
            data={filteredNews}
            keyExtractor={item => item.id}
            renderItem={renderNewsItem}
            contentContainerStyle={{ paddingVertical: 20 }}
          />
        </View>
      )}

      {/* Interstitial Ad Component */}
      <AdInterstitial
        ref={interstitialAdRef}
        onAdLoaded={() => console.log('✅ Info page interstitial ad loaded')}
        onAdFailedToLoad={error =>
          console.log('❌ Info page interstitial ad failed:', error)
        }
        onAdClosed={() => console.log('📱 Info page interstitial ad closed')}
        onAdOpened={() => console.log('📱 Info page interstitial ad opened')}
      />

      {/* Premium Subscription Modal */}
      <PremiumSubscriptionModal
        visible={showPremiumModal}
        onClose={() => setShowPremiumModal(false)}
      />

      {/* Banner Ad */}
      <ScreenBannerAd screenName="Info" />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  headerBackground: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 8,
    backgroundColor: '#1a1a1a',
  },
  goProButtonContainer: {
    // Go Pro button on the right
  },
  headerText: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: '#222',
    borderRadius: 25,
    margin: 2,
    padding: 2,
    alignSelf: 'center',
  },
  tab: {
    flex: 1,
    paddingVertical: 8,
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
  teamColorCircle: {
    width: 16,
    height: 16,
    borderRadius: 8,
    marginRight: 12,
  },
  teamLogoContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 12,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 4,
  },
  teamLogo: {
    width: 28,
    height: 28,
  },
  driverLogoContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 12,
    justifyContent: 'flex-start',
    alignItems: 'center',
    padding: 0,
    overflow: 'hidden',
  },
  driverLogo: {
    width: 40,
    height: 120,
    resizeMode: 'stretch',
    position: 'absolute',
    top: 0,
  },
  flag: {
    fontSize: 24,
    marginRight: 12,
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
  driverFlag: {
    fontSize: 16,
    marginLeft: 8,
  },
  upcomingText: {
    color: '#888',
    fontStyle: 'italic',
  },
  // News styles
  newsCard: {
    backgroundColor: '#1a1a1a',
    borderRadius: 12,
    padding: 16,
    marginHorizontal: 20,
    marginBottom: 12,
  },
  newsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  newsCategory: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  newsCategoryText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: 'bold',
  },
  newsDate: {
    color: '#666',
    fontSize: 12,
  },
  newsTitle: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 8,
    lineHeight: 22,
  },
  newsContent: {
    color: '#ccc',
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 12,
  },
  newsFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  newsAuthor: {
    color: '#666',
    fontSize: 12,
    fontStyle: 'italic',
  },
  newsTags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  newsTag: {
    backgroundColor: '#333',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    marginLeft: 4,
  },
  newsTagText: {
    color: '#fff',
    fontSize: 10,
  },
  // News sub-tab styles
  newsTabContainer: {
    flexDirection: 'row',
    backgroundColor: '#1a1a1a',
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#333',
  },
  newsTab: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginRight: 8,
    borderRadius: 16,
    backgroundColor: '#333',
  },
  activeNewsTab: {
    backgroundColor: '#E10600',
  },
  newsTabText: {
    color: '#ccc',
    fontSize: 12,
    fontWeight: 'bold',
  },
  activeNewsTabText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  // New styles for dropdown and standings container
  standingsContainer: {
    flex: 1,
  },
  dropdownContainer: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#1a1a1a',
    borderBottomWidth: 1,
    borderBottomColor: '#333',
  },
});

export default HubsScreen;
