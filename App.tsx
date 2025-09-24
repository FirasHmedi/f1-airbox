/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 *
 * @format
 */

import { NewAppScreen } from '@react-native/new-app-screen';
import { StatusBar, StyleSheet, useColorScheme, View } from 'react-native';
import {
  SafeAreaProvider,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';
import RaceScheduleCard from './src/components/RaceScheduleCard';
import TeamCard from './src/components/TeamCard';
import DriverCard from './src/components/DriverCard';
function App() {
  const isDarkMode = useColorScheme() === 'dark';

  return (
    <SafeAreaProvider>
      <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />
      <AppContent />
    </SafeAreaProvider>
  );
}

function AppContent() {
  const safeAreaInsets = useSafeAreaInsets();

  return (
    <View style={styles.container} testID="app-root">
      {/*<NewAppScreen
        templateFileName="App.tsx"
        safeAreaInsets={safeAreaInsets}</NewAppScreen>*/}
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
      <TeamCard
        teamName="Ferrari"
        teamCar='SF-25'
        drivers={[
          { name: 'Charles Leclerc', code: 'LEC' },
          { name: 'Lewis Hamilton', code: 'HAM' },
        ]}
        position="03"
        points="286"
        wins="0"
        podiums="5"
        poles="1"
        teamColor="#FF2800"
        teamImageUrl="'../assets/img/sf250.jpg'"
      />
      <DriverCard
        DriverName="ALB"
        DriverNumber="23"
        TeamName='Williams'
        position="03"
        points="286"
        wins="0"
        podiums="5"
        poles="1"
        DriverColor="#0066CA"
        driverImageUrl="'../assets/img/sf250.jpg'"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});

export default App;
