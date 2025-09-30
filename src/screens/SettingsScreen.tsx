import { useFocusEffect, useNavigation } from '@react-navigation/native';
import React, { useState } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import IAPDebugCard from '../cards/IAPDebugCard';
import ProButton from '../cards/ProButton';
import { useIAP } from '../contexts/IAPContext';
import { useUserPreferences } from '../contexts/UserPreferencesContext';
import DriverTeamSearchModal from '../modal/DriverTeamSearchModal';
import { clearAllStorage } from '../utils/clearStorage';
import { logEvent, recordError } from '../utils/crashlytics';
import { getTeamColor } from '../utils/teamColors';
import { simulatePurchase } from '../utils/testSecureStorage';
import { DriverItem, TeamItem } from '../utils/types';

// Use React Native's built-in __DEV__ flag

const SettingsScreen = () => {
  const navigation = useNavigation();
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

  const handleClearStorage = async () => {
    await clearAllStorage();
    setUserSelections({});
    console.log('Storage cleared and state reset!');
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

  // Pro screen handlers
  const handleGetProPress = async () => {
    if (!isProUser) {
      try {
        logEvent('SettingsScreen: Purchase button pressed');
        await purchaseProVersion();
        await refreshProStatus();
      } catch (error) {
        console.error('Purchase failed:', error);
        recordError(error instanceof Error ? error : new Error(String(error)));
        logEvent('SettingsScreen: Purchase failed');
      }
    }
  };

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
    } catch (error) {
      console.error('Failed to clear pro data:', error);
      recordError(error instanceof Error ? error : new Error(String(error)));
      logEvent('SettingsScreen: Clear pro data failed');
    }
  };

  const toggleFeatures = () => {
    setIsFeaturesExpanded(!isFeaturesExpanded);
  };

  const toggleDebug = () => {
    setIsDebugExpanded(!isDebugExpanded);
  };

  return (
    <ScrollView style={styles.container}>
      {/* Pro Screen Content */}
      <View style={styles.proHeader}>
        <Text style={styles.proTitle}>F1 Widgi Pro</Text>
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
        <ProButton
          onPress={handleGetProPress}
          variant="pro"
          style={styles.getProButton}
        />

        <TouchableOpacity
          style={[styles.restoreButton, isLoading && styles.buttonDisabled]}
          onPress={handleRestorePurchases}
          disabled={isLoading}
        >
          <Text style={styles.restoreButtonText}>
            {isLoading ? 'Restoring...' : 'Restore Purchases'}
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
                  ? getTeamColor(userSelections.driver1.team)
                  : '#FF0000', // Default red when no driver selected
              },
            ]}
            onPress={() => handleOpenDriverModal('driver1')}
          >
            {userSelections.driver1 ? (
              <>
                <Text style={styles.teamNumber}>
                  {userSelections.driver1.id}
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
                  ? getTeamColor(userSelections.driver2.team)
                  : '#00F', // Default blue when no driver selected
              },
            ]}
            onPress={() => handleOpenDriverModal('driver2')}
          >
            {userSelections.driver2 ? (
              <>
                <Text style={styles.teamNumber}>
                  {userSelections.driver2.id}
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
                  ? getTeamColor(userSelections.team.name)
                  : '#FF0000', // Default red when no team selected
              },
            ]}
            onPress={handleOpenTeamModal}
          >
            {userSelections.team ? (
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

      {/* Help and Support */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Contact us</Text>
        <Text style={styles.sectionDescription}>
          Reach out to us through any of these channels
        </Text>

        <View style={styles.supportIconsContainer}>
          <TouchableOpacity style={styles.supportIconButton}>
            <Text style={styles.supportIcon}>📧</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.supportIconButton}>
            <Text style={styles.supportIcon}>📱</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.supportIconButton}>
            <Text style={styles.supportIcon}>🐦</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.supportIconButton}>
            <Text style={styles.supportIcon}>💬</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.supportIconButton}>
            <Text style={styles.supportIcon}>📖</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.supportIconButton}>
            <Text style={styles.supportIcon}>⭐</Text>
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
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1A1A1A',
    paddingTop: 40,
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
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: '#333',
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
    backgroundColor: '#FF0000',
    padding: 10,
    borderRadius: 10,
    width: '30%',
    alignItems: 'center',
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
  teamLogo: {
    width: 40,
    height: 40,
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
    fontSize: 16,
    color: '#CCCCCC',
    textAlign: 'center',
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
    backgroundColor: '#00d4aa',
    borderColor: '#00d4aa',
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
  getProButton: {
    marginBottom: 15,
    width: '100%',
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
});

export default SettingsScreen;
