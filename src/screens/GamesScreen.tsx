import React from 'react';
import { ScrollView, StatusBar, StyleSheet, Text, View } from 'react-native';
import F1PitStopCard from '../cards/F1PitStopCard';
import F1QuizCard from '../cards/F1QuizCard';
import F1ReactionGridCard from '../cards/F1ReactionGridCard';
import F1StartGameCard from '../cards/F1StartGameCard';
import TopRacerCard from '../cards/TopRacerCard';
import ScreenBannerAd from '../components/ScreenBannerAd';

const GamesScreen: React.FC = () => {
  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0a0a0a" />

      {/* Header */}
      <View style={styles.subtitleContainer}>
        <Text style={styles.subtitle}>MINI-GAMES</Text>
      </View>

      {/* Games Content */}
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Top Racer Game */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionEmoji}>🏁</Text>
            <Text style={styles.sectionTitle}>RACER'S EDGE</Text>
          </View>
          <View style={styles.cardSpacing}>
            <TopRacerCard />
          </View>
        </View>

        {/* F1 Start Reaction Game */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionEmoji}>🏁</Text>
            <Text style={styles.sectionTitle}>START REACTION</Text>
          </View>
          <View style={styles.cardSpacing}>
            <F1StartGameCard />
          </View>
        </View>

        {/* F1 Reaction Grid */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionEmoji}>⚡</Text>
            <Text style={styles.sectionTitle}>REACTION GRID</Text>
          </View>
          <View style={styles.cardSpacing}>
            <F1ReactionGridCard />
          </View>
        </View>

        {/* F1 Pit Stop Challenge */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionEmoji}>🔧</Text>
            <Text style={styles.sectionTitle}>PIT STOP CHALLENGE</Text>
          </View>
          <View style={styles.cardSpacing}>
            <F1PitStopCard />
          </View>
        </View>

        {/* F1 Quiz Challenge */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionEmoji}>🧠</Text>
            <Text style={styles.sectionTitle}>QUIZ CHALLENGE</Text>
          </View>
          <View style={styles.cardSpacing}>
            <F1QuizCard />
          </View>
        </View>

        {/* Coming Soon Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionEmoji}>🚧</Text>
            <Text style={styles.sectionTitle}>COMING SOON</Text>
          </View>
          <View style={styles.comingSoonCard}>
            <Text style={styles.comingSoonText}>
              More exciting F1 mini-games are coming soon!
            </Text>
            <Text style={styles.comingSoonSubtext}>
              Stay tuned for more challenges and competitions
            </Text>
          </View>
        </View>

        {/* Footer Spacing */}
        <View style={styles.footer} />
      </ScrollView>

      {/* Banner Ad */}
      <ScreenBannerAd screenName="Games" />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0a0a0a',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 30,
  },
  subtitleContainer: {
    alignItems: 'center',
    paddingTop: 20,
    paddingBottom: 25,
    paddingHorizontal: 20,
  },
  subtitle: {
    color: '#CCCCCC',
    fontSize: 18,
    textAlign: 'center',
    fontWeight: '500',
    letterSpacing: 0.5,
  },
  section: {
    paddingHorizontal: 20,
    marginBottom: 30,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },
  sectionEmoji: {
    fontSize: 24,
    marginRight: 12,
  },
  sectionTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
    letterSpacing: 1.5,
  },
  cardSpacing: {
    marginBottom: 10,
  },
  comingSoonCard: {
    backgroundColor: '#1a1a1a',
    borderRadius: 16,
    padding: 30,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#2a2a2a',
    borderStyle: 'dashed',
  },
  comingSoonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 10,
  },
  comingSoonSubtext: {
    color: '#AAAAAA',
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
  },
  footer: {
    height: 50,
  },
});

export default GamesScreen;
