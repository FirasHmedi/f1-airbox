import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text } from 'react-native';
import { fetchQuotes } from '../api/quotes';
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
import { Quote } from '../utils/types';

// Type for the quote data used by QuoteCard
type QuoteCardData = {
  text: string;
  driverName: string;
};

const HomeScreen = () => {
  const [quotes, setQuotes] = useState<QuoteCardData>(MOCK_QUOTE_DATA);
  const [quotesLoading, setQuotesLoading] = useState(false);

  useEffect(() => {
    const loadQuotes = async () => {
      try {
        setQuotesLoading(true);
        const fetchedQuotes: Quote[] = await fetchQuotes();

        if (fetchedQuotes.length > 0) {
          // Pick a random quote from the fetched quotes
          const randomQuote =
            fetchedQuotes[Math.floor(Math.random() * fetchedQuotes.length)];
          setQuotes({
            text: randomQuote.quote,
            driverName: randomQuote.driver,
          });
        }
      } catch (error) {
        console.error('Failed to fetch quotes:', error);
        // Keep using mock data as fallback
      } finally {
        setQuotesLoading(false);
      }
    };

    loadQuotes();
  }, []);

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
      <QuoteCard quoteData={quotes} />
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
