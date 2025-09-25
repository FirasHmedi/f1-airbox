import React, { useEffect, useState } from 'react';
import {
  FlatList,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

import {
  fetchConstructorStandings,
  fetchDriverStandings,
  fetchRaceResults,
} from '../api/standings';
import { CONSTRUCTOR_COLORS, DRIVER_FLAGS } from '../utils/constants';
import { FALLBACK_DRIVERS, FALLBACK_TEAMS } from '../utils/fallbackData';
import { formatPoints } from '../utils/helpers';
import { DriverItem, RaceResult, TabType, TeamItem } from '../utils/types';

const StandingScreen = () => {
  const [activeTab, setActiveTab] = useState<TabType>('Teams');
  const [teams, setTeams] = useState<TeamItem[]>(FALLBACK_TEAMS);
  const [drivers, setDrivers] = useState<DriverItem[]>(FALLBACK_DRIVERS);
  const [races, setRaces] = useState<RaceResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [isApiData, setIsApiData] = useState(false);
  const [hasFetched, setHasFetched] = useState(false);

  useEffect(() => {
    if (hasFetched) return; // Only fetch once

    setLoading(true);
    Promise.all([
      fetchConstructorStandings(),
      fetchDriverStandings(),
      fetchRaceResults(),
    ])
      .then(([teamsData, driversData, racesData]) => {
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
        if (racesData?.length) {
          setRaces(racesData);
          setIsApiData(true);
        }
        setHasFetched(true);
      })
      .catch(() => {
        // Keep fallback data, isApiData stays false
        setHasFetched(true);
      })
      .finally(() => setLoading(false));
  }, [hasFetched]);

  const renderTeamItem = ({ item }: { item: TeamItem }) => (
    <TouchableOpacity style={styles.card}>
      <Text style={styles.rank}>{item.id}</Text>
      <View
        style={[
          styles.teamColorCircle,
          { backgroundColor: CONSTRUCTOR_COLORS[item.name] || '#666' },
        ]}
      />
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
      <Text style={styles.flag}>{DRIVER_FLAGS[item.name] || '🏁'}</Text>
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
          <Text style={styles.raceDetailValue}>{item.winningDriver}</Text>
        </View>
        <View style={styles.raceDetailItem}>
          <Text style={styles.raceDetailLabel}>Team</Text>
          <Text style={styles.raceDetailValue}>{item.team}</Text>
        </View>
        <View style={styles.raceDetailItem}>
          <Text style={styles.raceDetailLabel}>Laps</Text>
          <Text style={styles.raceDetailValue}>{item.laps}</Text>
        </View>
        <View style={styles.raceDetailItem}>
          <Text style={styles.raceDetailLabel}>Time</Text>
          <Text style={styles.raceDetailValue}>{item.time}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Header with Background */}
      <View style={styles.headerBackground}>
        <View style={styles.headerContent}>
          <Text style={styles.headerText}>Standings</Text>
        </View>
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
          <TouchableOpacity
            style={[styles.tab, activeTab === 'Races' && styles.activeTab]}
            onPress={() => setActiveTab('Races')}
          >
            <Text
              style={[
                styles.tabText,
                activeTab === 'Races' && styles.activeTabText,
              ]}
            >
              Races
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Tabs */}

      {/* List */}
      {loading ? (
        <View style={{ padding: 24 }}>
          <Text style={{ color: '#fff' }}>Loading standings…</Text>
        </View>
      ) : activeTab === 'Teams' ? (
        <FlatList
          data={teams}
          keyExtractor={item => item.id}
          renderItem={renderTeamItem}
          contentContainerStyle={{ paddingVertical: 20 }}
        />
      ) : activeTab === 'Drivers' ? (
        <FlatList
          data={drivers}
          keyExtractor={item => item.id}
          renderItem={renderDriverItem}
          contentContainerStyle={{ paddingVertical: 20 }}
        />
      ) : (
        <FlatList
          data={races.slice().reverse()}
          keyExtractor={item => item.id}
          renderItem={renderRaceItem}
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
    justifyContent: 'flex-start',
    paddingHorizontal: 40,
    paddingTop: 50,
    paddingBottom: 8,
    backgroundColor: '#1a1a1a',
  },
  headerContent: {
    paddingTop: 10,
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
    margin: 12,
    padding: 2,
  },
  tab: {
    flex: 1,
    paddingVertical: 4,
    borderRadius: 20,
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
  teamColorCircle: {
    width: 16,
    height: 16,
    borderRadius: 8,
    marginRight: 12,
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
});

export default StandingScreen;
