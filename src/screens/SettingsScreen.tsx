import { MaterialIcons } from '@react-native-vector-icons/material-icons';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import React, { useEffect, useState } from 'react';
import {
  Alert,
  Linking,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import IAPDebugCard from '../cards/IAPDebugCard';
import ProButton from '../cards/ProButton';
import { useIAP } from '../contexts/IAPContext';
import { useUser } from '../contexts/UserContext';
import { useUserPreferences } from '../contexts/UserPreferencesContext';
import { useTranslation } from '../hooks/useTranslation';
import DriverTeamSearchModal from '../modal/DriverTeamSearchModal';
import EditUserNameModal from '../modal/EditUserNameModal';
import LanguageSelectorModal from '../modal/LanguageSelectorModal';
import PrivacyPolicyModal from '../modal/PrivacyPolicyModal';
import TermsOfUseModal from '../modal/TermsOfUseModal';
import WidgetInstructionModal from '../modal/WidgetInstructionModal';
import { getCurrentPrice } from '../services/firebasePricingService';
import { fetchRateLinkFromFirebase } from '../services/firebaseService';
import userService from '../services/userService';
import { TEAM_COLORS } from '../utils/constants';
import { logEvent, recordError } from '../utils/crashlytics';
import {
  clearAllLocalStorage,
  getBackgroundMusicEnabled,
  getGameSoundsEnabled,
  saveBackgroundMusicEnabled,
  saveGameSoundsEnabled,
} from '../utils/storage';
import { simulatePurchase } from '../utils/testSecureStorage';
import { DriverItem, TeamItem } from '../utils/types';

// Use React Native's built-in __DEV__ flag

const SettingsScreen = () => {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();

  const {
    isProUser,
    purchaseProVersion,
    restorePurchases,
    isLoading,
    refreshProStatus,
    clearProData,
  } = useIAP();

  // User context
  const { currentUser, refreshUser } = useUser();

  // User preferences context
  const { userSelections, setUserSelections, clearUserSelections } =
    useUserPreferences();

  const [isModalVisible, setIsModalVisible] = useState(false);
  const [modalMode, setModalMode] = useState<'drivers' | 'teams'>('drivers');
  const [currentDriverSlot, setCurrentDriverSlot] = useState<
    'driver1' | 'driver2'
  >('driver1');
  const [isDebugExpanded, setIsDebugExpanded] = useState(false);
  const [isTermsModalVisible, setIsTermsModalVisible] = useState(false);
  const [isPrivacyModalVisible, setIsPrivacyModalVisible] = useState(false);
  const [isWidgetInstructionModalVisible, setIsWidgetInstructionModalVisible] =
    useState(false);
  const [isEditUserNameModalVisible, setIsEditUserNameModalVisible] =
    useState(false);
  const [isLanguageModalVisible, setIsLanguageModalVisible] = useState(false);
  const [, setPrice] = useState<number>(1.99);
  const [musicEnabled, setMusicEnabled] = useState(true);
  const [gameSoundsEnabled, setGameSoundsEnabled] = useState(true);

  // Fetch dynamic pricing on component mount
  useEffect(() => {
    const fetchPrice = async () => {
      try {
        const currentPrice = await getCurrentPrice();
        setPrice(currentPrice);
      } catch (fetchError) {
        console.error('Error fetching price:', fetchError);
        // Keep default price of 1.99
      }
    };

    fetchPrice();
  }, []);

  // Load music preference on mount
  useEffect(() => {
    const loadMusicPreference = async () => {
      const enabled = await getBackgroundMusicEnabled();
      setMusicEnabled(enabled);
    };
    loadMusicPreference();
  }, []);

  // Load game sounds preference on mount
  useEffect(() => {
    const loadGameSoundsPreference = async () => {
      const enabled = await getGameSoundsEnabled();
      setGameSoundsEnabled(enabled);
    };
    loadGameSoundsPreference();
  }, []);

  // Handle music toggle
  const handleToggleMusic = async () => {
    const newValue = !musicEnabled;
    setMusicEnabled(newValue);
    await saveBackgroundMusicEnabled(newValue);
    logEvent('SettingsScreen: Background music toggled');
  };

  // Handle game sounds toggle
  const handleToggleGameSounds = async () => {
    const newValue = !gameSoundsEnabled;
    setGameSoundsEnabled(newValue);
    await saveGameSoundsEnabled(newValue);
    logEvent('SettingsScreen: Game sounds toggled');
  };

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
      // Success - no popup needed
    } catch (clearError) {
      console.error('Failed to clear preferences:', clearError);
      recordError(
        clearError instanceof Error ? clearError : new Error(String(clearError))
      );
      logEvent('SettingsScreen: Clear preferences failed');
      // Error logged - no popup needed
    }
  };

  const handleClearLocalStorage = () => {
    Alert.alert(t('settings.clearAllData'), t('settings.clearAllDataMessage'), [
      {
        text: t('common.cancel'),
        style: 'cancel',
      },
      {
        text: t('settings.clearAll'),
        style: 'destructive',
        onPress: async () => {
          try {
            logEvent('SettingsScreen: Clear localStorage pressed');
            await clearAllLocalStorage();
            // Refresh user and preferences after clearing
            await refreshUser();
            await clearUserSelections();
            Alert.alert(t('common.success'), t('settings.allDataCleared'));
          } catch (clearError) {
            console.error('Failed to clear localStorage:', clearError);
            recordError(
              clearError instanceof Error
                ? clearError
                : new Error(String(clearError))
            );
            logEvent('SettingsScreen: Clear localStorage failed');
            Alert.alert(t('common.error'), t('settings.clearDataError'));
          }
        },
      },
    ]);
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
    Linking.openURL('https://www.instagram.com/airbox_widgets/');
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
        const fallbackUrl =
          'https://play.google.com/store/apps/details?id=com.widgis.carswidgis';
        await Linking.openURL(fallbackUrl);
        console.log('🔗 Opened fallback rate link:', fallbackUrl);
      }
    } catch (rateError) {
      console.error('❌ Failed to open rate link:', rateError);
      recordError(
        rateError instanceof Error ? rateError : new Error(String(rateError))
      );
    }
  };

  // Pro screen handlers

  const handleTestGetPro = async () => {
    try {
      logEvent('SettingsScreen: Test purchase pressed');
      await simulatePurchase(`test_purchase_${Date.now()}`);
      await refreshProStatus();
    } catch (testError) {
      console.error('Test purchase failed:', testError);
      recordError(
        testError instanceof Error ? testError : new Error(String(testError))
      );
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

      // Success - no popup needed
    } catch (clearError) {
      console.error('Failed to clear pro data:', clearError);
      recordError(
        clearError instanceof Error ? clearError : new Error(String(clearError))
      );
      logEvent('SettingsScreen: Clear pro data failed');
      // Error logged - no popup needed
    }
  };

  const toggleDebug = () => {
    setIsDebugExpanded(!isDebugExpanded);
  };

  const handleClosePress = () => {
    navigation.goBack();
  };

  // Edit user name handlers
  const handleEditUserNamePress = () => {
    setIsEditUserNameModalVisible(true);
    logEvent('SettingsScreen: Edit user name pressed');
  };

  const handleCloseEditUserNameModal = () => {
    setIsEditUserNameModalVisible(false);
  };

  // Language selector handlers
  const handleLanguagePress = () => {
    setIsLanguageModalVisible(true);
    logEvent('SettingsScreen: Language selector pressed');
  };

  const handleCloseLanguageModal = () => {
    setIsLanguageModalVisible(false);
  };

  const handleSaveUserName = async (newName: string) => {
    try {
      await userService.updateUserName(newName);
      await refreshUser(); // Refresh user context
      logEvent('SettingsScreen: User name saved');
    } catch (error) {
      console.error('Failed to save user name:', error);
      recordError(error instanceof Error ? error : new Error(String(error)));
      logEvent('SettingsScreen: User name save failed');
      throw error; // Re-throw to let modal handle it
    }
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* Close Button */}
      <TouchableOpacity style={styles.closeButton} onPress={handleClosePress}>
        <MaterialIcons name="close" size={32} color="#FFFFFF" />
      </TouchableOpacity>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Settings Title */}
        <View style={styles.settingsTitleContainer}>
          <Text style={styles.settingsTitle}>{t('settings.title')}</Text>
        </View>

        {/* Purchase Section for Non-Pro Users */}
        {!isProUser && (
          <View style={styles.purchaseSection}>
            <Text style={styles.supportText}>{t('settings.supportText')}</Text>
            <ProButton
              onPress={purchaseProVersion}
              variant="home"
              isLoading={isLoading}
              onRestorePress={async () => {
                try {
                  const result = await restorePurchases();

                  if (result.success) {
                    Alert.alert(
                      t('common.success'),
                      t('errors.restoreSuccess')
                    );
                  } else if (result.purchasesFound === false) {
                    Alert.alert(
                      t('pro.restorePurchase'),
                      t('errors.restoreNoPurchases')
                    );
                  } else {
                    Alert.alert(
                      t('common.error'),
                      result.message || t('errors.restoreFailed')
                    );
                  }
                } catch (error) {
                  console.error('Restore failed:', error);
                  Alert.alert(t('common.error'), t('errors.restoreFailed'));
                }
              }}
              showRestoreButton={!isProUser}
            />
          </View>
        )}

        {/* Pro Status Section for Pro Users */}
        {isProUser && (
          <View style={styles.statusContainer}>
            <View style={styles.proStatusRow}>
              <View style={[styles.statusBadge, styles.proBadge]}>
                <Text style={styles.statusText}>{t('settings.proActive')}</Text>
              </View>
            </View>
          </View>
        )}

        {currentUser && (
          <View style={styles.statusContainer}>
            <TouchableOpacity onPress={handleEditUserNamePress}>
              <View style={styles.userNameRow}>
                <Text style={styles.userNameText}>{currentUser.name}</Text>
                <View style={styles.editButton}>
                  <MaterialIcons name="edit" size={26} color="#CCCCCC" />
                </View>
              </View>
            </TouchableOpacity>
          </View>
        )}

        {/* Action Buttons */}
        <View style={styles.actionsContainer}>
          {/* Test Button - Only in development */}
          {__DEV__ && (
            <TouchableOpacity
              style={[styles.clearButton, isLoading && styles.buttonDisabled]}
              onPress={handleTestGetPro}
              disabled={isLoading}
            >
              <Text style={styles.clearButtonText}>
                {t('settings.testGetPro')}
              </Text>
            </TouchableOpacity>
          )}

          {/* Clear Pro Data Button - Only in development */}
          {__DEV__ && (
            <TouchableOpacity
              style={[styles.clearButton, isLoading && styles.buttonDisabled]}
              onPress={handleClearProData}
              disabled={isLoading}
            >
              <Text style={styles.clearButtonText}>
                {t('settings.clearProData')}
              </Text>
            </TouchableOpacity>
          )}

          {/* Clear LocalStorage Button */}
          {__DEV__ && (
            <TouchableOpacity
              style={[styles.clearButton, styles.clearStorageButton]}
              onPress={handleClearLocalStorage}
            >
              <Text style={styles.clearButtonText}>
                {t('settings.clearLocalStorage')}
              </Text>
            </TouchableOpacity>
          )}
        </View>

        {/* IAP Debug Card - Only in development */}
        {__DEV__ && (
          <View style={styles.debugContainer}>
            <TouchableOpacity
              style={styles.sectionHeader}
              onPress={toggleDebug}
            >
              <Text style={styles.sectionTitle}>
                {t('settings.debugInformation')}
              </Text>
              <Text style={styles.expandIcon}>
                {isDebugExpanded ? '▼' : '▶'}
              </Text>
            </TouchableOpacity>

            {isDebugExpanded && <IAPDebugCard />}
          </View>
        )}

        {/* Rate us */}
        <View style={styles.section}>
          <TouchableOpacity
            style={styles.rateUsIconButton}
            onPress={handleRateUsPress}
          >
            <View style={styles.rateUsHeader}>
              <Text style={styles.rateUsTitle}>{t('settings.rateUs')}</Text>

              <MaterialIcons name="star" size={24} color="#FFD700" />
            </View>
          </TouchableOpacity>
        </View>

        {/* Background Music Toggle */}
        <View style={styles.section}>
          <TouchableOpacity
            style={styles.musicToggleButton}
            onPress={handleToggleMusic}
          >
            <View style={styles.musicToggleButtonContent}>
              <MaterialIcons
                name={musicEnabled ? 'music-note' : 'music-off'}
                size={24}
                color="#FFFFFF"
              />
              <View style={styles.musicToggleButtonText}>
                <Text style={styles.musicToggleButtonTitle}>
                  {t('settings.backgroundMusic')}
                </Text>
              </View>
              <View
                style={[
                  styles.toggleSwitch,
                  musicEnabled && styles.toggleSwitchActive,
                ]}
              >
                <View
                  style={[
                    styles.toggleSwitchThumb,
                    musicEnabled && styles.toggleSwitchThumbActive,
                  ]}
                />
              </View>
            </View>
          </TouchableOpacity>
        </View>

        {/* Game Sounds Toggle */}
        <View style={styles.section}>
          <TouchableOpacity
            style={styles.musicToggleButton}
            onPress={handleToggleGameSounds}
          >
            <View style={styles.musicToggleButtonContent}>
              <MaterialIcons
                name={gameSoundsEnabled ? 'volume-up' : 'volume-off'}
                size={24}
                color="#FFFFFF"
              />
              <View style={styles.musicToggleButtonText}>
                <Text style={styles.musicToggleButtonTitle}>
                  {t('settings.gameSounds')}
                </Text>
              </View>
              <View
                style={[
                  styles.toggleSwitch,
                  gameSoundsEnabled && styles.toggleSwitchActive,
                ]}
              >
                <View
                  style={[
                    styles.toggleSwitchThumb,
                    gameSoundsEnabled && styles.toggleSwitchThumbActive,
                  ]}
                />
              </View>
            </View>
          </TouchableOpacity>
        </View>

        {/* Preferences */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('settings.preferences')}</Text>
          <Text style={styles.sectionDescription}>
            {t('settings.preferencesDescription')}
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
                {t('settings.clearPreferences')}
              </Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Widget Instructions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}> {t('settings.instructions')}</Text>
          <TouchableOpacity
            style={styles.widgetInstructionButton}
            onPress={handleWidgetInstructionPress}
          >
            <View style={styles.widgetInstructionButtonContent}>
              <Text style={styles.widgetInstructionButtonIcon}>📱</Text>
              <View style={styles.widgetInstructionButtonText}>
                <Text style={styles.widgetInstructionButtonTitle}>
                  {t('settings.howToAddWidgets')}
                </Text>
                <Text style={styles.widgetInstructionButtonSubtitle}>
                  {t('settings.widgetInstructionsSubtitle')}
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

        {/* Language Selector */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('settings.language')}</Text>
          <TouchableOpacity
            style={styles.languageButton}
            onPress={handleLanguagePress}
          >
            <View style={styles.languageButtonContent}>
              <MaterialIcons name="language" size={24} color="#FFFFFF" />
              <View style={styles.languageButtonText}>
                <Text style={styles.languageButtonTitle}>
                  {t('settings.language')}
                </Text>
                <Text style={styles.languageButtonSubtitle}>
                  {t('settings.languageDescription')}
                </Text>
              </View>
              <MaterialIcons
                name="chevron-right"
                size={32}
                color="#FF4D4D"
                style={styles.languageButtonArrow}
              />
            </View>
          </TouchableOpacity>
        </View>

        {/* Contact us */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('settings.contactUs')}</Text>
          <Text style={styles.sectionDescription}>
            {t('settings.contactUsDescription')}
          </Text>

          {/* Contact Icons */}
          <View style={styles.contactIconsContainer}>
            <TouchableOpacity
              style={styles.contactIconButton}
              onPress={handleEmailPress}
            >
              <MaterialIcons name="email" size={20} color="#FFFFFF" />
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.contactIconButton}
              onPress={handleTikTokPress}
            >
              <MaterialIcons name="music-note" size={20} color="#FFFFFF" />
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.contactIconButton}
              onPress={handleXPress}
            >
              <Text style={styles.xIcon}>X</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.contactIconButton}
              onPress={handleInstagramPress}
            >
              <MaterialIcons name="camera-alt" size={20} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Legal Links */}
        <View style={styles.section}>
          <View style={styles.legalLinksContainer}>
            <TouchableOpacity onPress={handleTermsPress}>
              <Text style={styles.legalLinkText}>
                {t('settings.termsOfUse')}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={handlePrivacyPress}>
              <Text style={styles.legalLinkText}>
                {t('settings.privacyPolicy')}
              </Text>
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

        {/* Edit User Name Modal */}
        <EditUserNameModal
          visible={isEditUserNameModalVisible}
          onClose={handleCloseEditUserNameModal}
          currentUserName={currentUser?.name || ''}
          onSave={handleSaveUserName}
        />

        {/* Language Selector Modal */}
        <LanguageSelectorModal
          visible={isLanguageModalVisible}
          onClose={handleCloseLanguageModal}
        />
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0a0a0a',
  },
  closeButton: {
    position: 'absolute',
    top: 50,
    left: 20,
    zIndex: 1000,
    width: 60,
    height: 60,
    borderRadius: 25,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 50, // Extra padding to prevent cropping
  },
  settingsTitleContainer: {
    alignItems: 'center',
    marginBottom: 20,
    paddingHorizontal: 20,
  },
  settingsTitle: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: 'bold',
    letterSpacing: 2,
    textAlign: 'center',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 30,
    backgroundColor: '#1a1a1a',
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
    padding: 8,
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
    justifyContent: 'center',
    gap: 8,
  },
  teamButton: {
    backgroundColor: '#666',
    padding: 6,
    borderRadius: 8,
    width: 72,
    height: 72,
    alignItems: 'center',
    justifyContent: 'center',
  },
  teamNumber: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: 'bold',
  },
  teamArrow: {
    color: '#FFF',
    fontSize: 16,
  },
  driverName: {
    color: '#FFF',
    fontSize: 6,
    textAlign: 'center',
    marginTop: 1,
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
    fontSize: 23,
    fontWeight: 'bold',
  },
  driverLogo: {
    width: 22,
    height: 65,
    resizeMode: 'stretch',
    position: 'absolute',
    top: 0,
  },
  teamLogo: {
    width: 17,
    height: 17,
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
  proStatusRow: {
    alignItems: 'center',
    gap: 12,
  },
  statusBadge: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 2,
  },
  userNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  userNameText: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: 'bold',
  },
  editButton: {
    padding: 4,
  },
  proBadge: {
    backgroundColor: '#E10600',
    borderColor: '#C10500',
  },
  freeBadge: {
    backgroundColor: '#FF4D4D',
    borderColor: '#FF4D4D',
  },
  statusText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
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
    paddingBottom: 0,
    alignItems: 'center',
    backgroundColor: '#0a0a0a',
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
  clearStorageButton: {
    backgroundColor: '#E10600',
    marginTop: 15,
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
    paddingVertical: 8,
    paddingHorizontal: 8,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#3a3a3a',
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 42,
    minHeight: 42,
  },
  xIcon: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: 'bold',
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
    padding: 16,
  },
  widgetInstructionButtonIcon: {
    fontSize: 28,
    marginRight: 12,
  },
  widgetInstructionButtonText: {
    flex: 1,
  },
  widgetInstructionButtonTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 3,
  },
  widgetInstructionButtonSubtitle: {
    fontSize: 12,
    color: '#CCCCCC',
  },
  widgetInstructionButtonArrow: {
    shadowColor: 'rgba(0, 0, 0, 0.3)',
    shadowOffset: { width: 1, height: 1 },
    shadowOpacity: 0.5,
    shadowRadius: 2,
    elevation: 3,
  },
  // Language button styles
  languageButton: {
    backgroundColor: '#2a2a2a',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#3a3a3a',
    marginTop: 15,
  },
  languageButtonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
  },
  languageButtonText: {
    flex: 1,
    marginLeft: 12,
  },
  languageButtonTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 3,
  },
  languageButtonSubtitle: {
    fontSize: 12,
    color: '#CCCCCC',
  },
  languageButtonArrow: {
    shadowColor: 'rgba(0, 0, 0, 0.3)',
    shadowOffset: { width: 1, height: 1 },
    shadowOpacity: 0.5,
    shadowRadius: 2,
    elevation: 3,
  },
  // Music toggle button styles
  musicToggleButton: {
    backgroundColor: '#2a2a2a',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#3a3a3a',
    marginTop: 15,
  },
  musicToggleButtonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
  },
  musicToggleButtonText: {
    flex: 1,
    marginLeft: 12,
  },
  musicToggleButtonTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 3,
  },
  musicToggleButtonSubtitle: {
    fontSize: 12,
    color: '#CCCCCC',
  },
  toggleSwitch: {
    width: 50,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#666',
    justifyContent: 'center',
    padding: 2,
  },
  toggleSwitchActive: {
    backgroundColor: '#E10600',
  },
  toggleSwitchThumb: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: '#FFFFFF',
    alignSelf: 'flex-start',
  },
  toggleSwitchThumbActive: {
    alignSelf: 'flex-end',
  },
  // Rate us styles
  rateUsHeader: {
    width: 160,
    height: 60,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#2a2a2a',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#3a3a3a',
  },
  rateUsTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#ffffff',
  },
  rateUsIconButton: {
    padding: 4,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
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
  // Purchase section styles
  purchaseSection: {
    backgroundColor: '#0a0a0a',
    borderRadius: 16,
    padding: 12,
    marginHorizontal: 12,
    marginVertical: 4,
    alignItems: 'center',
  },
  supportText: {
    color: '#CCCCCC',
    fontSize: 14,
    marginBottom: 8,
    textAlign: 'center',
  },
});

export default SettingsScreen;
