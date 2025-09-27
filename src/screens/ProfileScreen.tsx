import React, { useEffect, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import DriverTeamSearchModal from '../modal/DriverTeamSearchModal';
import { clearAllStorage } from '../utils/clearStorage';
import { getUserSelections, saveUserSelections } from '../utils/storage';
import { getTeamColor } from '../utils/teamColors';
import { DriverItem, TeamItem, UserSelections } from '../utils/types';

const ProfileScreen = () => {
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [modalMode, setModalMode] = useState<'drivers' | 'teams'>('drivers');
  const [currentDriverSlot, setCurrentDriverSlot] = useState<
    'driver1' | 'driver2'
  >('driver1');
  const [userSelections, setUserSelections] = useState<UserSelections>({});

  // Load user selections from storage on component mount
  useEffect(() => {
    const loadUserSelections = async () => {
      const selections = await getUserSelections();
      setUserSelections(selections);
    };
    loadUserSelections();
  }, []);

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
    setUserSelections(newSelections);
    await saveUserSelections(newSelections);
    console.log(`Selected ${currentDriverSlot}:`, driver.name);
  };

  const handleSelectTeam = async (team: TeamItem) => {
    const newSelections = { ...userSelections, team };
    setUserSelections(newSelections);
    await saveUserSelections(newSelections);
    console.log('Selected team:', team.name);
  };

  const handleClearStorage = async () => {
    await clearAllStorage();
    setUserSelections({});
    console.log('Storage cleared and state reset!');
  };

  return (
    <ScrollView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.userInfo}>
          <Text style={styles.name}>Hani</Text>
          <Text style={styles.username}>@Hani.deghais</Text>
          <Text style={styles.userTitle}>F1 Enthusiast</Text>
        </View>
        <View style={styles.headerIcons}>
          <TouchableOpacity style={styles.iconButton}>
            <Icon name="settings" size={20} color="#FFF" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.iconButton}>
            <Icon name="language" size={20} color="#FFF" />
          </TouchableOpacity>
        </View>
      </View>
      <View style={styles.headerDivider} />

      {/* My Team Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>My team</Text>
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
      </View>

      {/* Settings Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Settings</Text>
        <Text style={styles.sectionDescription}>
          Settings and subscription can be managed here.
        </Text>
        <TouchableOpacity style={styles.settingsItem}>
          <Text style={styles.settingsText}>Subscription</Text>
          <Text style={styles.arrow}>›</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.settingsItem}>
          <Text style={styles.settingsText}>Settings</Text>
          <Text style={styles.arrow}>›</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.settingsItem}
          onPress={handleClearStorage}
        >
          <Text style={styles.settingsText}>Clear Storage (Test)</Text>
          <Text style={styles.arrow}>🗑️</Text>
        </TouchableOpacity>
      </View>

      {/* PRO Banner */}
      <TouchableOpacity style={styles.proBanner}>
        <Text style={styles.proText}>ULTRA</Text>
        <Text style={styles.proDescription}>
          Get ULTRA home screen widgets, and build your dream F1 team.
        </Text>
      </TouchableOpacity>

      {/* Help and Support */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Help and Support</Text>
        <Text style={styles.sectionDescription}>
          If you're loving our app or have any issues? Reach out to us using the
          channels below.
        </Text>
        <TouchableOpacity style={styles.supportItem}>
          <Text style={styles.supportText}>Mail</Text>
          <Text style={styles.arrow}>›</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.supportItem}>
          <Text style={styles.supportText}>WhatsApp</Text>
          <Text style={styles.arrow}>›</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.supportItem}>
          <Text style={styles.supportText}>Instagram</Text>
          <Text style={styles.arrow}>›</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.supportItem}>
          <Text style={styles.supportText}>Threads</Text>
          <Text style={styles.arrow}>›</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.supportItem}>
          <Text style={styles.supportText}>X (Twitter)</Text>
          <Text style={styles.arrow}>›</Text>
        </TouchableOpacity>
      </View>

      {/* Rate Experience */}
      <TouchableOpacity style={styles.rateBanner}>
        <Text style={styles.rateText}>rate your experience</Text>
      </TouchableOpacity>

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
  proBanner: {
    backgroundColor: '#00F',
    padding: 15,
    margin: 20,
    borderRadius: 10,
    alignItems: 'center',
  },
  proText: {
    color: '#FFF',
    fontSize: 20,
    fontWeight: 'bold',
  },
  proDescription: {
    color: '#FFF',
    fontSize: 14,
    textAlign: 'center',
  },
  supportItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#333',
  },
  supportText: {
    color: '#FFF',
    fontSize: 16,
  },
  rateBanner: {
    backgroundColor: '#FF4500',
    padding: 15,
    margin: 20,
    marginBottom: 50,
    borderRadius: 10,
    alignItems: 'center',
  },
  rateText: {
    color: '#FFF',
    fontSize: 20,
    fontWeight: 'bold',
  },
});

export default ProfileScreen;
