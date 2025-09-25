import React from 'react';
import {
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

const ProfileScreen = () => {
  return (
    <ScrollView style={styles.container}>
      {/* Header with Profile Image Placeholder */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.profileImage}>
          <Image
            source={require('../assets/img/alex-albon.jpg')}
            style={styles.image}
          />
        </TouchableOpacity>
        <View style={styles.userInfo}>
          <Text style={styles.name}>Hani</Text>
          <Text style={styles.username}>@Hani.deghais</Text>
        </View>
        <View style={styles.headerIcons}>
          <TouchableOpacity>
            <Text style={styles.icon}>🌐</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* My Team Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>My team</Text>
        <Text style={styles.sectionDescription}>
          Tap anytime to change your favorite driver or team on your dashboard.
        </Text>
        <View style={styles.teamButtons}>
          <TouchableOpacity style={styles.teamButton}>
            <Text style={styles.teamNumber}>16</Text>
            <Text style={styles.teamArrow}>👇</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.teamButton, styles.blueButton]}>
            <Text style={styles.teamNumber}>1</Text>
            <Text style={styles.teamArrow}>👇</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.teamButton}>
            <Image
              source={require('../assets/img/ferrari.jpg')}
              style={styles.teamLogo}
            />
            <Text style={styles.teamArrow}>👇</Text>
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
    backgroundColor: '#FF0000',
    height: 150,
  },
  profileImage: {
    width: 100,
    height: 100,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  image: {
    width: 50,
    height: 50,
  },
  headerIcons: {
    flexDirection: 'row',
    gap: 10,
  },
  icon: {
    fontSize: 20,
    color: '#FFF',
  },
  userInfo: {
    padding: 20,
    alignItems: 'center',
  },
  name: {
    color: '#FFF',
    fontSize: 24,
    fontWeight: 'bold',
  },
  username: {
    color: '#BBB',
    fontSize: 16,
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
  blueButton: {
    backgroundColor: '#00F',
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
