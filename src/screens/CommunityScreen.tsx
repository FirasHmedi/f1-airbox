import { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import {
  SafeAreaView,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';
import ScreenBannerAd from '../components/ScreenBannerAd';
import { useAnalytics } from '../contexts/AnalyticsContext';
import CreateDiscussionModal from '../modal/CreateDiscussionModal';
import DiscussionDetailScreen from './DiscussionDetailScreen';
import DiscussionsListScreen from './DiscussionsListScreen';
import MessagingScreen from './MessagingScreen';

import AdInterstitial, {
  AdInterstitialRef,
} from '../components/AdInterstitial';
import { useAd } from '../contexts/AdContext';
import { useIAP } from '../contexts/IAPContext';

const CommunityScreen = () => {
  const insets = useSafeAreaInsets();
  const { isAdMobReady, showInterstitialAd: shouldShowInterstitialAd } =
    useAd();
  const { isProUser } = useIAP();
  const analytics = useAnalytics();

  // Community navigation state
  const [showDiscussionsList, setShowDiscussionsList] = useState(true);
  const [_selectedDiscussionId, setSelectedDiscussionId] = useState<
    string | null
  >(null);
  const [showCreateDiscussionModal, setShowCreateDiscussionModal] =
    useState(false);

  // Interstitial ad ref
  const interstitialAdRef = useRef<AdInterstitialRef>(null);
  const [hasShownInitialAd, setHasShownInitialAd] = useState(false);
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

  // Show ad when component mounts (first time entering Community page)
  useEffect(() => {
    console.log('🔍 Community page mount check:', {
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

  return (
    <SafeAreaView style={[styles.container, { paddingTop: insets.top }]}>
      {/* Header with Background */}
      <View style={styles.headerBackground}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Community</Text>
        </View>
      </View>

      {/* Content */}
      {showDiscussionsList ? (
        <DiscussionsListScreen
          onDiscussionSelect={(discussionId: string) => {
            setSelectedDiscussionId(discussionId);
            setShowDiscussionsList(false);
          }}
        />
      ) : _selectedDiscussionId === 'general-chat' ? (
        <MessagingScreen
          onBackToDiscussions={() => {
            setShowDiscussionsList(true);
            setSelectedDiscussionId(null);
          }}
        />
      ) : (
        <DiscussionDetailScreen
          discussionId={_selectedDiscussionId!}
          onBack={() => {
            setShowDiscussionsList(true);
            setSelectedDiscussionId(null);
          }}
        />
      )}

      {/* Interstitial Ad Component */}
      <AdInterstitial
        ref={interstitialAdRef}
        onAdLoaded={() =>
          console.log('✅ Community page interstitial ad loaded')
        }
        onAdFailedToLoad={error =>
          console.log('❌ Community page interstitial ad failed:', error)
        }
        onAdClosed={() =>
          console.log('📱 Community page interstitial ad closed')
        }
        onAdOpened={() =>
          console.log('📱 Community page interstitial ad opened')
        }
      />

      {/* Banner Ad */}
      <ScreenBannerAd screenName="Community" />

      {/* Create Discussion Modal */}
      <CreateDiscussionModal
        visible={showCreateDiscussionModal}
        onClose={() => setShowCreateDiscussionModal(false)}
        onDiscussionCreated={() => {
          // Refresh discussions list
          setShowCreateDiscussionModal(false);
        }}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  headerBackground: {
    backgroundColor: '#000',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 15,
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 10,
  },
  sectionTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
    letterSpacing: 2,
    textAlign: 'center',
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
  teamLogo: {
    width: 28,
    height: 28,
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
  fab: {
    position: 'absolute',
    bottom: 100, // Above banner ad
    right: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#E10600',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 4.65,
  },
});

export default CommunityScreen;
