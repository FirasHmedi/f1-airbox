import { useFocusEffect } from '@react-navigation/native';
import React, { useState } from 'react';
import {
  Alert,
  Image,
  Linking,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import IAPDebugCard from '../cards/IAPDebugCard';
import { useIAP } from '../contexts/IAPContext';
import { useUserPreferences } from '../contexts/UserPreferencesContext';
import DriverTeamSearchModal from '../modal/DriverTeamSearchModal';
import PrivacyPolicyModal from '../modal/PrivacyPolicyModal';
import TermsOfUseModal from '../modal/TermsOfUseModal';
import WidgetInstructionModal from '../modal/WidgetInstructionModal';
import { fetchRateLinkFromFirebase } from '../services/firebaseService';
import { DRIVER_LOGOS, TEAM_COLORS, TEAM_LOGOS } from '../utils/constants';
import { logEvent, recordError } from '../utils/crashlytics';
import { simulatePurchase } from '../utils/testSecureStorage';
import { DriverItem, TeamItem } from '../utils/types';

// Use React Native's built-in __DEV__ flag

const SettingsScreen = () => {
  const {
    isProUser,
    purchaseProVersion,
    restorePurchases,
    isLoading,
    refreshProStatus,
    clearProData,
  } = useIAP();

  // User preferences context
  const { userSelections, setUserSelections, clearUserSelections } =
    useUserPreferences();

  const [isModalVisible, setIsModalVisible] = useState(false);
  const [modalMode, setModalMode] = useState<'drivers' | 'teams'>('drivers');
  const [currentDriverSlot, setCurrentDriverSlot] = useState<
    'driver1' | 'driver2'
  >('driver1');
  const [isFeaturesExpanded, setIsFeaturesExpanded] = useState(false);
  const [isDebugExpanded, setIsDebugExpanded] = useState(false);
  const [isTermsModalVisible, setIsTermsModalVisible] = useState(false);
  const [isPrivacyModalVisible, setIsPrivacyModalVisible] = useState(false);
  const [isWidgetInstructionModalVisible, setIsWidgetInstructionModalVisible] =
    useState(false);

  // Refresh pro status when SettingsScreen comes into focus
  useFocusEffect(
    React.useCallback(() => {
      refreshProStatus();
    }, [refreshProStatus])
  );

  const handleOpenDriverModal = (driverSlot: 'driver1' | 'driver2') => {
    setCurrentDriverSlot(driverSlot);
    setModalMode('drivers');
    setIsModalVisible(true);
  };

  const handleOpenTeamModal = () => {
    setModalMode('teams');
    setIsModalVisible(true);
  };

  const handleCloseModal = () => {
    setIsModalVisible(false);
  };

  const handleSelectDriver = async (driver: DriverItem) => {
    // Check if the driver is already selected in the other slot
    const otherSlot = currentDriverSlot === 'driver1' ? 'driver2' : 'driver1';
    if (
      userSelections[otherSlot] &&
      userSelections[otherSlot].id === driver.id
    ) {
      console.log('Driver already selected in the other slot');
      return; // Prevent selecting the same driver twice
    }

    const newSelections = { ...userSelections, [currentDriverSlot]: driver };
    await setUserSelections(newSelections);
    console.log(`Selected ${currentDriverSlot}:`, driver.name);
  };

  const handleSelectTeam = async (team: TeamItem) => {
    const newSelections = { ...userSelections, team };
    await setUserSelections(newSelections);
    console.log('Selected team:', team.name);
  };

  const handleClearPreferences = async () => {
    try {
      logEvent('SettingsScreen: Clear preferences pressed');
      await clearUserSelections();
      // Show success feedback
      Alert.alert('Success', 'Preferences cleared successfully!');
    } catch (error) {
      console.error('Failed to clear preferences:', error);
      recordError(error instanceof Error ? error : new Error(String(error)));
      logEvent('SettingsScreen: Clear preferences failed');
      Alert.alert('Error', 'Failed to clear preferences. Please try again.');
    }
  };

  // Contact handlers
  const handleEmailPress = () => {
    Linking.openURL('mailto:fwidgi@gmail.com');
    logEvent('SettingsScreen: Email pressed');
  };

  const handleTikTokPress = () => {
    Linking.openURL('https://www.tiktok.com/@fwidgis');
    logEvent('SettingsScreen: TikTok pressed');
  };

  const handleXPress = () => {
    Linking.openURL('https://x.com/FWidgi19978');
    logEvent('SettingsScreen: X pressed');
  };

  const handleInstagramPress = () => {
    Linking.openURL('https://www.instagram.com/fwidgis/');
    logEvent('SettingsScreen: Instagram pressed');
  };

  // Terms of Use handler
  const handleTermsPress = () => {
    setIsTermsModalVisible(true);
    logEvent('SettingsScreen: Terms of Use pressed');
  };

  const handleCloseTermsModal = () => {
    setIsTermsModalVisible(false);
  };

  // Privacy Policy handler
  const handlePrivacyPress = () => {
    setIsPrivacyModalVisible(true);
    logEvent('SettingsScreen: Privacy Policy pressed');
  };

  const handleClosePrivacyModal = () => {
    setIsPrivacyModalVisible(false);
  };

  // Widget instruction modal handlers
  const handleWidgetInstructionPress = () => {
    setIsWidgetInstructionModalVisible(true);
    logEvent('SettingsScreen: Widget instructions pressed');
  };

  const handleCloseWidgetInstructionModal = () => {
    setIsWidgetInstructionModalVisible(false);
  };

  // Rate us handler - Android only
  const handleRateUsPress = async () => {
    try {
      logEvent('SettingsScreen: Rate us pressed');

      // Fetch rate link from Firebase
      const rateLink = await fetchRateLinkFromFirebase();

      if (rateLink) {
        // Use the link from Firebase
        await Linking.openURL(rateLink);
        console.log('🔗 Opened rate link from Firebase:', rateLink);
      } else {
        // Fallback to generic Google Play Store search
        const fallbackUrl = 'https://play.google.com/store/search?q=f1+widgi';
        await Linking.openURL(fallbackUrl);
        console.log('🔗 Opened fallback rate link:', fallbackUrl);
      }
    } catch (error) {
      console.error('❌ Failed to open rate link:', error);
      recordError(error instanceof Error ? error : new Error(String(error)));

      // Final fallback - show alert with manual instructions
      Alert.alert(
        'Rate F1 Widgi',
        'Please search for "F1 Widgi" in the Google Play Store to rate our app!',
        [{ text: 'OK' }]
      );
    }
  };

  // Pro screen handlers

  const handleRestorePurchases = async () => {
    try {
      logEvent('SettingsScreen: Restore purchases pressed');
      await restorePurchases();
      await refreshProStatus();
    } catch (error) {
      console.error('Restore failed:', error);
      recordError(error instanceof Error ? error : new Error(String(error)));
      logEvent('SettingsScreen: Restore failed');
    }
  };

  const handleTestGetPro = async () => {
    try {
      logEvent('SettingsScreen: Test purchase pressed');
      await simulatePurchase(`test_purchase_${Date.now()}`);
      await refreshProStatus();
    } catch (error) {
      console.error('Test purchase failed:', error);
      recordError(error instanceof Error ? error : new Error(String(error)));
      logEvent('SettingsScreen: Test purchase failed');
    }
  };

  const handleClearProData = async () => {
    try {
      logEvent('SettingsScreen: Clear pro data pressed');
      await clearProData();

      // Force refresh pro status to ensure context is updated
      await refreshProStatus();
      console.log('SettingsScreen: Pro status refreshed after clear');

      Alert.alert('Success', 'Pro data cleared successfully!');
    } catch (error) {
      console.error('Failed to clear pro data:', error);
      recordError(error instanceof Error ? error : new Error(String(error)));
      logEvent('SettingsScreen: Clear pro data failed');
      Alert.alert('Error', 'Failed to clear pro data. Please try again.');
    }
  };

  const toggleFeatures = () => {
    setIsFeaturesExpanded(!isFeaturesExpanded);
  };

  const toggleDebug = () => {
    setIsDebugExpanded(!isDebugExpanded);
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.scrollContent}
    >
      {/* Pro Screen Content */}
      <View style={styles.proHeader}>
        <Text style={styles.proSubtitle}>
          Unlock the ultimate F1 experience
        </Text>
      </View>

      {/* Pro Status */}
      {isProUser && (
        <View style={styles.statusContainer}>
          <View style={[styles.statusBadge, styles.proBadge]}>
            <Text style={styles.statusText}>✓ PRO ACTIVE</Text>
          </View>
        </View>
      )}

      {/* Action Buttons */}
      <View style={styles.actionsContainer}>
        <TouchableOpacity
          style={[styles.restoreButton, isLoading && styles.buttonDisabled]}
          onPress={handleRestorePurchases}
          disabled={isLoading}
        >
          <Text style={styles.restoreButtonText}>
            {isLoading ? 'Restoring...' : 'Restore Purchase'}
          </Text>
        </TouchableOpacity>

        {/* Test Button - Only in development */}
        {__DEV__ && (
          <TouchableOpacity
            style={[styles.clearButton, isLoading && styles.buttonDisabled]}
            onPress={handleTestGetPro}
            disabled={isLoading}
          >
            <Text style={styles.clearButtonText}>Test Get Pro</Text>
          </TouchableOpacity>
        )}

        {/* Clear Pro Data Button - Only in development */}
        {__DEV__ && (
          <TouchableOpacity
            style={[styles.clearButton, isLoading && styles.buttonDisabled]}
            onPress={handleClearProData}
            disabled={isLoading}
          >
            <Text style={styles.clearButtonText}>Clear Pro Data</Text>
          </TouchableOpacity>
        )}

        {/* Debug Pro Status Button - Only in development */}
        {__DEV__ && (
          <TouchableOpacity
            style={[styles.clearButton, isLoading && styles.buttonDisabled]}
            onPress={async () => {
              console.log('Current isProUser status:', isProUser);
              await refreshProStatus();
              console.log('Refreshed isProUser status:', isProUser);
              Alert.alert('Debug', `Current pro status: ${isProUser}`);
            }}
            disabled={isLoading}
          >
            <Text style={styles.clearButtonText}>Debug Pro Status</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Pro Features */}
      <View style={styles.featuresContainer}>
        <TouchableOpacity style={styles.sectionHeader} onPress={toggleFeatures}>
          <Text style={styles.sectionTitle}>Pro Features</Text>
          <Text style={styles.expandIcon}>
            {isFeaturesExpanded ? '▼' : '▶'}
          </Text>
        </TouchableOpacity>

        {isFeaturesExpanded && (
          <>
            <View style={styles.featureItem}>
              <Text style={styles.featureIcon}>📱</Text>
              <View style={styles.featureContent}>
                <Text style={styles.featureTitle}>Premium Widgets</Text>
                <Text style={styles.featureDescription}>
                  Access to exclusive F1 widgets with real-time data, race
                  schedules, and driver standings
                </Text>
              </View>
            </View>

            <View style={styles.featureItem}>
              <Text style={styles.featureIcon}>🚫</Text>
              <View style={styles.featureContent}>
                <Text style={styles.featureTitle}>Ad-Free Experience</Text>
                <Text style={styles.featureDescription}>
                  Enjoy uninterrupted F1 content without any advertisements
                </Text>
              </View>
            </View>

            <View style={styles.featureItem}>
              <Text style={styles.featureIcon}>⚡</Text>
              <View style={styles.featureContent}>
                <Text style={styles.featureTitle}>Priority Updates</Text>
                <Text style={styles.featureDescription}>
                  Get the latest features and updates before everyone else
                </Text>
              </View>
            </View>

            <View style={styles.featureItem}>
              <Text style={styles.featureIcon}>🎯</Text>
              <View style={styles.featureContent}>
                <Text style={styles.featureTitle}>Advanced Analytics</Text>
                <Text style={styles.featureDescription}>
                  Detailed race statistics, lap times, and performance insights
                </Text>
              </View>
            </View>
          </>
        )}
      </View>

      {/* IAP Debug Card - Only in development */}
      {__DEV__ && (
        <View style={styles.debugContainer}>
          <TouchableOpacity style={styles.sectionHeader} onPress={toggleDebug}>
            <Text style={styles.sectionTitle}>Debug Information</Text>
            <Text style={styles.expandIcon}>{isDebugExpanded ? '▼' : '▶'}</Text>
          </TouchableOpacity>

          {isDebugExpanded && <IAPDebugCard />}
        </View>
      )}

      {/* Preferences */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Preferences</Text>
        <Text style={styles.sectionDescription}>
          Tap anytime to change your favorite driver or team on your dashboard.
        </Text>
        <View style={styles.teamButtons}>
          {/* Driver 1 */}
          <TouchableOpacity
            style={[
              styles.teamButton,
              {
                backgroundColor: userSelections.driver1
                  ? TEAM_COLORS[userSelections.driver1.team] || '#666'
                  : '#666',
              },
            ]}
            onPress={() => handleOpenDriverModal('driver1')}
          >
            {userSelections.driver1 ? (
              <>
                <View
                  style={[
                    styles.driverLogoContainer,
                    {
                      backgroundColor: '#FFFFFF',
                    },
                  ]}
                >
                  <Image
                    source={
                      DRIVER_LOGOS[userSelections.driver1.name] ||
                      DRIVER_LOGOS['Max Verstappen']
                    }
                    style={styles.driverLogo}
                    resizeMode="stretch"
                  />
                </View>
                <Text style={styles.teamNumber}>
                  #{userSelections.driver1.id}
                </Text>
                <Text style={styles.driverName}>
                  {userSelections.driver1.name}
                </Text>
              </>
            ) : (
              <View style={styles.plusButtonContainer}>
                <Text style={styles.plusIcon}>+</Text>
              </View>
            )}
          </TouchableOpacity>

          {/* Driver 2 */}
          <TouchableOpacity
            style={[
              styles.teamButton,
              {
                backgroundColor: userSelections.driver2
                  ? TEAM_COLORS[userSelections.driver2.team] || '#666'
                  : '#666',
              },
            ]}
            onPress={() => handleOpenDriverModal('driver2')}
          >
            {userSelections.driver2 ? (
              <>
                <View
                  style={[
                    styles.driverLogoContainer,
                    {
                      backgroundColor: '#FFFFFF',
                    },
                  ]}
                >
                  <Image
                    source={
                      DRIVER_LOGOS[userSelections.driver2.name] ||
                      DRIVER_LOGOS['Max Verstappen']
                    }
                    style={styles.driverLogo}
                    resizeMode="stretch"
                  />
                </View>
                <Text style={styles.teamNumber}>
                  #{userSelections.driver2.id}
                </Text>
                <Text style={styles.driverName}>
                  {userSelections.driver2.name}
                </Text>
              </>
            ) : (
              <View style={styles.plusButtonContainer}>
                <Text style={styles.plusIcon}>+</Text>
              </View>
            )}
          </TouchableOpacity>

          {/* Team */}
          <TouchableOpacity
            style={[
              styles.teamButton,
              {
                backgroundColor: userSelections.team
                  ? TEAM_COLORS[userSelections.team.name] || '#666'
                  : '#666',
              },
            ]}
            onPress={handleOpenTeamModal}
          >
            {userSelections.team ? (
              <>
                <View
                  style={[
                    styles.teamLogoContainer,
                    {
                      backgroundColor: '#FFFFFF',
                    },
                  ]}
                >
                  <Image
                    source={
                      TEAM_LOGOS[userSelections.team.name] || TEAM_LOGOS.McLaren
                    }
                    style={styles.teamLogo}
                    resizeMode="contain"
                  />
                </View>
                <View style={styles.teamInfo}>
                  {userSelections.team.car && (
                    <Text style={styles.teamNumber}>
                      {userSelections.team.car}
                    </Text>
                  )}
                  <Text style={styles.driverName}>
                    {userSelections.team.name}
                  </Text>
                </View>
              </>
            ) : (
              <View style={styles.plusButtonContainer}>
                <Text style={styles.plusIcon}>+</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>

        {/* Clear Preferences Button - Only in development */}
        {__DEV__ && (
          <TouchableOpacity
            style={[
              styles.clearPreferencesButton,
              isLoading && styles.buttonDisabled,
            ]}
            onPress={handleClearPreferences}
            disabled={isLoading}
          >
            <Text style={styles.clearPreferencesButtonText}>
              Clear Preferences
            </Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Contact us */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Contact us</Text>
        <Text style={styles.sectionDescription}>
          Reach out to us through any of these channels
        </Text>

        {/* Contact Icons */}
        <View style={styles.contactIconsContainer}>
          <TouchableOpacity
            style={styles.contactIconButton}
            onPress={handleEmailPress}
          >
            <Text style={styles.contactIcon}>📧</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.contactIconButton}
            onPress={handleTikTokPress}
          >
            <Text style={styles.contactIcon}>🎵</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.contactIconButton}
            onPress={handleXPress}
          >
            <Text style={styles.contactIcon}>🐦</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.contactIconButton}
            onPress={handleInstagramPress}
          >
            <Text style={styles.contactIcon}>📷</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Widget Instructions */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}> Instructions</Text>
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
              <Text style={styles.widgetInstructionButtonSubtitle}>
                Step-by-step guide with video tutorial
              </Text>
            </View>
            <Text style={styles.widgetInstructionButtonArrow}>→</Text>
          </View>
        </TouchableOpacity>
      </View>

      {/* Rate us */}
      <View style={styles.section}>
        <View style={styles.rateUsHeader}>
          <Text style={styles.rateUsTitle}>Rate us</Text>
          <TouchableOpacity
            style={styles.rateUsIconButton}
            onPress={handleRateUsPress}
          >
            <Text style={styles.rateUsIcon}>⭐</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Legal Links */}
      <View style={styles.section}>
        <View style={styles.legalLinksContainer}>
          <TouchableOpacity onPress={handleTermsPress}>
            <Text style={styles.legalLinkText}>Terms of Use</Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={handlePrivacyPress}>
            <Text style={styles.legalLinkText}>Privacy Policy</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Driver/Team Search Modal */}
      <DriverTeamSearchModal
        visible={isModalVisible}
        onClose={handleCloseModal}
        onSelectDriver={handleSelectDriver}
        onSelectTeam={handleSelectTeam}
        selectedDriver={
          modalMode === 'drivers'
            ? currentDriverSlot === 'driver1'
              ? userSelections.driver1
              : userSelections.driver2
            : undefined
        }
        selectedTeam={modalMode === 'teams' ? userSelections.team : undefined}
        mode={modalMode}
        otherSelectedDriver={
          modalMode === 'drivers'
            ? currentDriverSlot === 'driver1'
              ? userSelections.driver2
              : userSelections.driver1
            : undefined
        }
      />

      {/* Terms of Use Modal */}
      <TermsOfUseModal
        visible={isTermsModalVisible}
        onClose={handleCloseTermsModal}
      />

      {/* Privacy Policy Modal */}
      <PrivacyPolicyModal
        visible={isPrivacyModalVisible}
        onClose={handleClosePrivacyModal}
      />

      {/* Widget Instruction Modal */}
      <WidgetInstructionModal
        visible={isWidgetInstructionModalVisible}
        onClose={handleCloseWidgetInstructionModal}
      />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1A1A1A',
    paddingTop: 40,
  },
  scrollContent: {
    paddingBottom: 50, // Extra padding to prevent cropping
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 30,
    backgroundColor: '#1F1F1F',
    borderBottomWidth: 1,
    borderBottomColor: '#FF0000',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  userInfo: {
    flex: 1,
  },
  name: {
    color: '#FFF',
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  username: {
    color: '#BBB',
    fontSize: 16,
    marginBottom: 2,
  },
  userTitle: {
    color: '#FF0000',
    fontSize: 14,
    fontWeight: '600',
  },
  headerIcons: {
    flexDirection: 'row',
    gap: 15,
  },
  iconButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#333',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerDivider: {
    height: 2,
    backgroundColor: '#FF0000',
    marginHorizontal: 0,
    opacity: 0.8,
  },
  section: {
    padding: 6,
  },
  sectionTitle: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  sectionDescription: {
    color: '#BBB',
    fontSize: 14,
    marginBottom: 10,
  },
  teamButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  teamButton: {
    backgroundColor: '#666',
    padding: 15,
    borderRadius: 15,
    width: '30%',
    aspectRatio: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  teamNumber: {
    color: '#FFF',
    fontSize: 24,
    fontWeight: 'bold',
  },
  teamArrow: {
    color: '#FFF',
    fontSize: 16,
  },
  driverName: {
    color: '#FFF',
    fontSize: 10,
    textAlign: 'center',
    marginTop: 2,
  },
  teamInfo: {
    alignItems: 'center',
  },
  plusButtonContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
  },
  plusIcon: {
    color: '#FFF',
    fontSize: 40,
    fontWeight: 'bold',
  },
  driverLogoContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginBottom: 8,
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
  teamLogoContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginBottom: 8,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 4,
  },
  teamLogo: {
    width: 28,
    height: 28,
  },
  settingsItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#333',
  },
  settingsText: {
    color: '#FFF',
    fontSize: 16,
  },
  arrow: {
    color: '#BBB',
    fontSize: 16,
  },
  supportIconsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 15,
  },
  supportIconButton: {
    backgroundColor: '#1a1a1a',
    borderRadius: 50,
    width: 60,
    height: 60,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#2a2a2a',
  },
  supportIcon: {
    fontSize: 28,
  },
  // Pro screen styles
  proHeader: {
    padding: 20,
    paddingTop: 60,
    alignItems: 'center',
    backgroundColor: '#1a1a1a',
  },
  proTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 8,
  },
  proSubtitle: {
    fontSize: 18,
    color: '#CCCCCC',
    textAlign: 'center',
    fontWeight: '700',
  },
  statusContainer: {
    padding: 20,
    alignItems: 'center',
  },
  statusBadge: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 2,
  },
  proBadge: {
    backgroundColor: '#FF4D4D',
    borderColor: '#FF4D4D',
  },
  freeBadge: {
    backgroundColor: '#FF4D4D',
    borderColor: '#FF4D4D',
  },
  statusText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  featuresContainer: {
    padding: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  expandIcon: {
    color: '#CCCCCC',
    fontSize: 16,
    fontWeight: 'bold',
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 20,
    padding: 16,
    backgroundColor: '#1a1a1a',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#2a2a2a',
  },
  featureIcon: {
    fontSize: 24,
    marginRight: 16,
    marginTop: 2,
  },
  featureContent: {
    flex: 1,
  },
  featureTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  featureDescription: {
    fontSize: 14,
    color: '#CCCCCC',
    lineHeight: 20,
  },
  debugContainer: {
    padding: 20,
  },
  actionsContainer: {
    padding: 20,
    paddingTop: 10,
    alignItems: 'center',
    backgroundColor: '#1a1a1a',
  },
  restoreButton: {
    backgroundColor: '#2a2a2a',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#3a3a3a',
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  restoreButtonText: {
    color: '#CCCCCC',
    fontSize: 16,
    fontWeight: '500',
  },
  clearButton: {
    backgroundColor: '#FF6B6B',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
    marginTop: 10,
  },
  clearButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '500',
    textAlign: 'center',
  },
  clearPreferencesButton: {
    backgroundColor: '#FF6B6B',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
    marginTop: 15,
    alignSelf: 'center',
  },
  clearPreferencesButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '500',
    textAlign: 'center',
  },
  // Contact icon styles
  contactIconsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 20,
    marginTop: 10,
    marginBottom: 20, // Extra margin to ensure visibility
  },
  contactIconButton: {
    backgroundColor: '#2a2a2a',
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#3a3a3a',
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 50,
    minHeight: 50,
  },
  contactIcon: {
    fontSize: 24,
  },
  // Widget instruction styles
  widgetInstructionButton: {
    backgroundColor: '#2a2a2a',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#3a3a3a',
    marginTop: 15,
  },
  widgetInstructionButtonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
  },
  widgetInstructionButtonIcon: {
    fontSize: 32,
    marginRight: 15,
  },
  widgetInstructionButtonText: {
    flex: 1,
  },
  widgetInstructionButtonTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  widgetInstructionButtonSubtitle: {
    fontSize: 14,
    color: '#CCCCCC',
  },
  widgetInstructionButtonArrow: {
    fontSize: 20,
    color: '#FF4D4D',
    fontWeight: 'bold',
  },
  // Rate us styles
  rateUsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  rateUsTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#ffffff',
  },
  rateUsIconButton: {
    padding: 4,
  },
  rateUsIcon: {
    fontSize: 28,
  },
  // Legal links styles
  legalLinksContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  legalLinkText: {
    color: '#e10600',
    fontSize: 16,
    textDecorationLine: 'underline',
  },
  // Save button styles
  saveButtonContainer: {
    paddingHorizontal: 20,
    paddingVertical: 20,
    paddingBottom: 60, // Extra padding for safe area and prevent cropping
  },
  saveButton: {
    backgroundColor: '#E10600',
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
});

export default SettingsScreen;
