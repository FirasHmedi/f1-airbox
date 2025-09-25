import React from 'react';
import { ScrollView, StyleSheet, Text } from 'react-native';
import DriverCard from '../cards/DriverCard';
import LegendCard from '../cards/LegendCard';
import LegendTeamCard from '../cards/LegendTeamCard';
import QuoteCard from '../cards/QuoteCard';
import RaceCountdownCard from '../cards/RaceCountdownCard';
import RaceScheduleCard from '../cards/RaceScheduleCard';
import TeamCard from '../cards/TeamCard';
const HomeScreen = () => {
  return (
    <ScrollView style={styles.container}>
      <Text style={styles.Title}>Our Widgets</Text>
      <Text style={styles.widgetsTitle}>Race Schedule</Text>
      <RaceScheduleCard
        race="BAHRAIN"
        location="SAKHIR"
        dateRange="03 - 05 MAR"
        sessions={[
          {
            date: '20',
            day: 'FRI',
            title: 'Practice 1',
            time: '03:30 AM - 04:30 AM',
          },
          {
            date: '20',
            day: 'FRI',
            title: 'Qualifying 1',
            time: '03:30 AM - 04:30 AM',
          },
          {
            date: '21',
            day: 'SAT',
            title: 'Practice 2',
            time: '03:30 AM - 04:30 AM',
          },
          {
            date: '21',
            day: 'SAT',
            title: 'Sprint',
            time: '03:30 AM - 04:30 AM',
          },
        ]}
        raceNumber="06"
        raceDay="30 APR 03:30 AM"
        circuitImageUrl="'../assets/img/bahrain.png'"
      />
      <Text style={styles.widgetsTitle}>Team</Text>
      <TeamCard
        teamName="Ferrari"
        teamCar="SF-25"
        drivers={[
          { name: 'Charles Leclerc', code: 'LEC' },
          { name: 'Lewis Hamilton', code: 'HAM' },
        ]}
        position="03"
        points="286"
        wins="0"
        podiums="5"
        poles="1"
        teamColor="red"
        teamImageUrl="'../assets/img/sf250.jpg'"
      />
      <Text style={styles.widgetsTitle}>Driver</Text>
      <DriverCard
        DriverName="ALB"
        DriverNumber="23"
        TeamName="Williams"
        position="03"
        points="286"
        wins="0"
        podiums="5"
        poles="1"
        DriverColor="#0066CA"
        driverImageUrl="'../assets/img/alex-albon.jpg'"
      />
      <Text style={styles.widgetsTitle}>Race CountDown</Text>
      <RaceCountdownCard
        race="BAHRAIN"
        location="SAKHIR"
        dateRange="03 - 05 MAR"
        raceNumber="06"
        raceDay="30 APR 03:30 AM"
        circuitImageUrl="'../assets/img/bahrain.png'"
      />
      <Text style={styles.widgetsTitle}>Legend</Text>
      <LegendCard
        legendFirstName="Aryton"
        legendLastName="SENNA"
        nbWdc="3"
        careerPoints="3094"
        wins="53"
        podiums="126"
        poles="69"
        legendColor="gold"
        legendImageUrl="'../assets/img/senna.jpg'"
      />
      <Text style={styles.widgetsTitle}>Lenged TEAM</Text>
      <LegendTeamCard
        legendTeamName="FERRARI"
        nbWdc="15"
        nbWcc="16"
        wins="250"
        podiums="621"
        poles="590"
        legendTeamColor="red"
        legendTeamImageUrl="'../assets/img/ferrari.jpg'"
      />
      <Text style={styles.widgetsTitle}>Quote</Text>
      <QuoteCard
        text="If you no longer go for a gap that exists, you’re no longer a racing driver"
        driverName="Senna "
      />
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
