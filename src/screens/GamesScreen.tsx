import React from 'react';
import { ScrollView, StatusBar, StyleSheet, Text, View } from 'react-native';
import F1PitStopCard from '../cards/F1PitStopCard';
import F1QuizCard from '../cards/F1QuizCard';
import F1RacingCard from '../cards/F1RacingCard';
import F1ReactionGridCard from '../cards/F1ReactionGridCard';
import F1StartGameCard from '../cards/F1StartGameCard';
import ScreenBannerAd from '../components/ScreenBannerAd';

const GamesScreen: React.FC = () => {
  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0a0a0a" />

      {/* Header */}
      <View style={styles.header}>
        <View style={styles.titleContainer}>
          <Text style={styles.mainTitle}>MINI-GAMES</Text>
          <View style={styles.titleUnderline} />
        </View>
      </View>

      {/* Games Content */}
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* F1 Start Reaction Game */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionEmoji}>🏁</Text>
            <Text style={styles.sectionTitle}>F1 START REACTION</Text>
          </View>
          <View style={styles.cardSpacing}>
            <F1StartGameCard />
          </View>
        </View>

        {/* F1 Pit Stop Challenge */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionEmoji}>🔧</Text>
            <Text style={styles.sectionTitle}>F1 PIT STOP CHALLENGE</Text>
          </View>
          <View style={styles.cardSpacing}>
            <F1PitStopCard />
          </View>
        </View>

        {/* F1 Quiz Challenge */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionEmoji}>🧠</Text>
            <Text style={styles.sectionTitle}>F1 QUIZ CHALLENGE</Text>
          </View>
          <View style={styles.cardSpacing}>
            <F1QuizCard />
          </View>
        </View>

        {/* F1 Reaction Grid */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionEmoji}>⚡</Text>
            <Text style={styles.sectionTitle}>F1 REACTION GRID</Text>
          </View>
          <View style={styles.cardSpacing}>
            <F1ReactionGridCard />
          </View>
        </View>

        {/* F1 Racing */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionEmoji}>🏎️</Text>
            <Text style={styles.sectionTitle}>F1 RACING</Text>
          </View>
          <View style={styles.cardSpacing}>
            <F1RacingCard />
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
  header: {
    alignItems: 'center',
    paddingTop: 20,
    paddingBottom: 15,
    paddingHorizontal: 20,
    backgroundColor: '#0a0a0a',
    borderBottomWidth: 1,
    borderBottomColor: '#1a1a1a',
  },
  titleContainer: {
    alignItems: 'center',
    marginBottom: 8,
  },
  mainTitle: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: '900',
    textAlign: 'center',
    letterSpacing: 2,
  },
  titleUnderline: {
    width: 60,
    height: 3,
    backgroundColor: '#FF4D4D',
    marginTop: 5,
    borderRadius: 2,
  },
  subtitle: {
    color: '#CCCCCC',
    fontSize: 14,
    textAlign: 'center',
    fontWeight: '500',
    letterSpacing: 0.5,
    marginBottom: 10,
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
    fontSize: 18,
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
