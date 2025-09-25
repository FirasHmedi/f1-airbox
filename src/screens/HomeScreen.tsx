import React from 'react';
import { ScrollView, StyleSheet, Text } from 'react-native';
import DriverCard from '../cards/DriverCard';
import LegendCard from '../cards/LegendCard';
import LegendTeamCard from '../cards/LegendTeamCard';
import QuoteCard from '../cards/QuoteCard';
import RaceCountdownCard from '../cards/RaceCountdownCard';
import RaceScheduleCard from '../cards/RaceScheduleCard';
import TeamCard from '../cards/TeamCard';
import {
  MOCK_DRIVER_DATA,
  MOCK_LEGEND_DRIVER_DATA,
  MOCK_LEGEND_TEAM_DATA,
  MOCK_QUOTE_DATA,
  MOCK_RACE_SCHEDULE,
  MOCK_TEAM_DATA,
} from '../utils/constants';

const HomeScreen = () => {
  return (
    <ScrollView style={styles.container}>
      <Text style={styles.Title}>Widgets</Text>
      <Text style={styles.widgetsTitle}>Race Schedule</Text>
      <RaceScheduleCard raceSchedule={MOCK_RACE_SCHEDULE} />
      <Text style={styles.widgetsTitle}>Team</Text>
      <TeamCard teamData={MOCK_TEAM_DATA} />
      <Text style={styles.widgetsTitle}>Driver</Text>
      <DriverCard driverData={MOCK_DRIVER_DATA} />
      <Text style={styles.widgetsTitle}>Race Countdown</Text>
      <RaceCountdownCard raceCountdown={MOCK_RACE_SCHEDULE} />
      <Text style={styles.widgetsTitle}>Legend Driver</Text>
      <LegendCard legendDriver={MOCK_LEGEND_DRIVER_DATA} />
      <Text style={styles.widgetsTitle}>Legend TEAM</Text>
      <LegendTeamCard legendTeam={MOCK_LEGEND_TEAM_DATA} />
      <Text style={styles.widgetsTitle}>Quote</Text>
      <QuoteCard quoteData={MOCK_QUOTE_DATA} />
    </ScrollView>
  );
};
const styles = StyleSheet.create({
  Title: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 30,
    textAlign: 'center',
    marginTop: 30,
  },
  container: {
    flex: 1,
    padding: 10,
    backgroundColor: 'black',
  },
  widgetsTitle: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 20,
    marginTop: 10,
    marginBottom: 10,
  },
});
export default HomeScreen;
