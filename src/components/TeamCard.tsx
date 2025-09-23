// TeamWidgetCard.tsx
import React from 'react';
import { View, Text, StyleSheet,Image } from 'react-native';

interface Driver {
  name: string;
  code: string;
}

interface TeamCardProps {
  teamName: string;
  drivers: Driver[];
  position: string;
  points: string;
  wins: string;
  podiums: string;
  poles: string;
  teamColor: string; // For the accent color (e.g., "#FF2800" for Ferrari red)
}

const TeamCard: React.FC<TeamCardProps> = ({
  teamName,
  drivers,
  position,
  points,
  wins,
  podiums,
  poles,
  teamColor,
}) => {
  return (
    <View style={styles.card}>
      <View style={styles.left}>
      <Image
          source={require('../assets/img/sf250.jpg')}
          style={styles.TeamImage}
        />
      </View>
      <View style={styles.right}>
        <View>
          <Text style={styles.teamName}>{teamName}</Text>
          <View  style={styles.drivers}>
            <Text style={[styles.CarName, { color: teamColor }]} >SF-25</Text> 
            <Text  style={styles.CarName} >{drivers.map(driver => driver.code).join(' | ')} </Text> 
          </View>
        </View>
        <View style={styles.statsRow}>
          <View style={styles.statContainer}>
            <Text style={styles.statValue}>{position}</Text>
            <Text style={styles.statLabel}>POS</Text>
          </View>
          <View style={styles.statContainer}>
            <Text style={[styles.statValue, { color: teamColor }]} >{points}</Text>
            <Text style={styles.statLabel}>PTS</Text>
          </View>
        </View>
        <View style={styles.achievementsRow}>
          <View style={styles.achievementContainer}>
            <Text style={styles.achievementValue}>{wins}</Text>
            <Text style={styles.achievementLabel}>Wins</Text>
          </View>
          <View style={styles.achievementContainer}>
            <Text style={styles.achievementValue}>{podiums}</Text>
            <Text style={styles.achievementLabel}>Podiums</Text>
          </View>
          <View style={styles.achievementContainer}>
            <Text style={styles.achievementValue}>{poles}</Text>
            <Text style={styles.achievementLabel}>Poles</Text>
          </View>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#1C1C1E',
    borderRadius: 15,
    padding: 15,
    margin: 10,
    marginTop: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: 250,
  },
  left: {
    width: '55%',
    flexDirection: 'column',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    height: '100%',
  },
  right: {
    width: '40%',
    flexDirection: 'column',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    height: '100%',
  },
  TeamImage:{
    width: '100%',
    height: "100%",
    borderRadius:10
  },
  teamName: {
    color: '#FFFFFF',
    fontSize: 25,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  drivers: {
    flexDirection: 'row',
    alignItems: 'center'
  },
  CarName: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
    marginRight:5
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: "60%",
    marginBottom: 15,
  },
  statContainer: {
    alignItems: 'flex-start',
    marginEnd:10
  },
  statValue: {
    color: '#FFFFFF',
    fontSize: 30,
    fontWeight: 'bold',
    marginBottom: 2,
  },
  statLabel: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '500',
  },
  achievementsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
  },
  achievementContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  achievementValue: {
    color: '#FFFFFF',
    fontSize: 25,
    fontWeight: 'bold',
    marginBottom: 2,
  },
  achievementLabel: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '500',
  },
});

export default TeamCard;