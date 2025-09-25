import React, { useState } from 'react';
import {
  FlatList,
  ImageBackground,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

const teamStandings = [
  { id: '01', name: 'McLaren', car: 'MCL39', points: 623 },
  { id: '02', name: 'Mercedes', car: 'F1 W16', points: 290 },
  { id: '03', name: 'Ferrari', car: 'SF-25', points: 286 },
  { id: '04', name: 'Red Bull', car: 'RB21', points: 272 },
  { id: '05', name: 'Williams', car: 'FW47', points: 101 },
  { id: '06', name: 'Racing Bulls', car: 'VCARB 02', points: 72 },
];

const driverStandings = [
  { id: '01', name: 'Oscar Piastri', team: 'McLaren', points: 324 },
  { id: '02', name: 'Lando Norris', team: 'McLaren', points: 299 },
  { id: '03', name: 'Max Verstappen', team: 'Red Bull', points: 255 },
  { id: '04', name: 'George Russell', team: 'Mercedes', points: 212 },
  { id: '05', name: 'Charles Leclerc', team: 'Ferrari', points: 165 },
  { id: '06', name: 'Lewis Hamilton', team: 'Ferrari', points: 121 },
];

const RankingScreen = () => {
  const [activeTab, setActiveTab] = useState<'Teams' | 'Drivers'>('Teams');

  const renderTeamItem = ({ item }: any) => (
    <TouchableOpacity style={styles.card}>
      <Text style={styles.rank}>{item.id}</Text>
      <View style={{ flex: 1 }}>
        <Text style={styles.title}>{item.name}</Text>
        <Text style={styles.subtitle}>{item.car}</Text>
      </View>
      <Text style={styles.points}>{item.points} pts</Text>
    </TouchableOpacity>
  );

  const renderDriverItem = ({ item }: any) => (
    <TouchableOpacity style={styles.card}>
      <Text style={styles.rank}>#{item.id}</Text>
      <View style={{ flex: 1 }}>
        <Text style={styles.title}>{item.name}</Text>
        <Text style={styles.subtitle}>{item.team}</Text>
      </View>
      <Text style={styles.points}>{item.points} pts</Text>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Header with Background */}
      <ImageBackground
        source={require('../assets/img/alex-albon.jpg')}
        style={styles.headerBackground}
        imageStyle={styles.headerImage}
      >
        <Text style={styles.headerText}>Standings</Text>
        <View style={styles.tabContainer}>
          <TouchableOpacity
            style={[styles.tab, activeTab === 'Drivers' && styles.activeTab]}
            onPress={() => setActiveTab('Drivers')}
          >
            <Text
              style={[
                styles.tabText,
                activeTab === 'Drivers' && styles.activeTabText,
              ]}
            >
              Drivers
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tab, activeTab === 'Teams' && styles.activeTab]}
            onPress={() => setActiveTab('Teams')}
          >
            <Text
              style={[
                styles.tabText,
                activeTab === 'Teams' && styles.activeTabText,
              ]}
            >
              Teams
            </Text>
          </TouchableOpacity>
        </View>
      </ImageBackground>

      {/* Tabs */}

      {/* List */}
      {activeTab === 'Teams' ? (
        <FlatList
          data={teamStandings}
          keyExtractor={item => item.id}
          renderItem={renderTeamItem}
          contentContainerStyle={{ paddingVertical: 20 }}
        />
      ) : (
        <FlatList
          data={driverStandings}
          keyExtractor={item => item.id}
          renderItem={renderDriverItem}
          contentContainerStyle={{ paddingVertical: 20 }}
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  headerBackground: {
    height: 320,
    justifyContent: 'flex-start',
    paddingHorizontal: 40,
    paddingVertical: 25,
  },
  headerImage: {
    resizeMode: 'cover',
    opacity: 0.9,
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
    borderRadius: 30,
    margin: 16,
    padding: 4,
  },
  tab: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 25,
    alignItems: 'center',
  },
  activeTab: {
    backgroundColor: '#fff',
  },
  tabText: {
    color: '#aaa',
    fontSize: 16,
    fontWeight: '600',
  },
  activeTabText: {
    color: '#000',
    fontWeight: '700',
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
});

export default RankingScreen;
