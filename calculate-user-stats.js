/**
 * Script to calculate total games played and level for each user
 * Run with: node calculate-user-stats.js
 */

const { initializeApp } = require('firebase/app');
const { getDatabase, ref, get, set } = require('firebase/database');

// Firebase configuration (same as in your app)
const firebaseConfig = {
  apiKey: 'AIzaSyCqxmDiLQeh9UJSX2c7E9OmpLz_9uOGFS8',
  authDomain: 'widgis.firebaseapp.com',
  databaseURL: 'https://widgis-default-rtdb.europe-west1.firebasedatabase.app/', // Production database
  projectId: 'widgis',
  storageBucket: 'widgis.firebasestorage.app',
  messagingSenderId: '924390121565',
  appId: '1:924390121565:android:173522519dd732e36eadb4',
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const database = getDatabase(app);

// All game paths where user attempts are stored
const GAME_PATHS = [
  'games/bingo/users',
  'games/quiz/users',
  'games/wordle/users',
  'games/tapPrecision/users',
  'games/patternMemory/users',
  'games/simonMemory/users',
  'games/connections/users',
  'games/higherlower/users',
  'games/driverle/users',
  'games/teammatetimeline/users',
  'games/hotcold/users',
  'games/topRacer/users',
  'games/raceStart/users',
  'games/reactionGrid/users',
  'games/pitStop/users',
];

/**
 * Calculate level based on game plays
 * Level progression:
 * - 0 games = Level 1
 * - 1 game = Level 2
 * - 3 games = Level 3
 * - 10 games = Level 4
 * - After that, each 10 games = +1 level
 */
function calculateLevel(gamesPlayed) {
  let level;
  let gamesForCurrentLevel;
  let gamesForNextLevel;
  let progress;

  if (gamesPlayed === 0) {
    level = 1;
    gamesForCurrentLevel = 0;
    gamesForNextLevel = 1;
    progress = 0;
  } else if (gamesPlayed === 1) {
    level = 2;
    gamesForCurrentLevel = 1;
    gamesForNextLevel = 3;
    progress = 0; // Just reached Level 2
  } else if (gamesPlayed === 2) {
    level = 2;
    gamesForCurrentLevel = 1;
    gamesForNextLevel = 3;
    progress = (gamesPlayed - 1) / (3 - 1); // 1/2 = 0.5
  } else if (gamesPlayed === 3) {
    level = 3;
    gamesForCurrentLevel = 3;
    gamesForNextLevel = 10;
    progress = 0; // Just reached Level 3
  } else if (gamesPlayed < 10) {
    level = 3;
    gamesForCurrentLevel = 3;
    gamesForNextLevel = 10;
    progress = (gamesPlayed - 3) / (10 - 3);
  } else {
    // Level 4 and above: each 10 games = +1 level
    level = 4 + Math.floor((gamesPlayed - 10) / 10);
    gamesForCurrentLevel = 10 + (level - 4) * 10;
    gamesForNextLevel = gamesForCurrentLevel + 10;
    progress = (gamesPlayed - gamesForCurrentLevel) / 10;
  }

  // Clamp progress between 0 and 1
  progress = Math.max(0, Math.min(1, progress));

  return {
    level,
    progress,
    gamesForCurrentLevel,
    gamesForNextLevel,
    gamesPlayed,
  };
}

/**
 * Count total games played for a user across all game types
 */
async function countTotalGamesPlayed(userId) {
  let totalGames = 0;

  for (const gamePath of GAME_PATHS) {
    try {
      const userGameRef = ref(database, `${gamePath}/${userId}`);
      const snapshot = await get(userGameRef);

      if (snapshot.exists()) {
        const attempts = snapshot.val();
        // Attempts can be an array or an object
        if (Array.isArray(attempts)) {
          totalGames += attempts.length;
        } else if (typeof attempts === 'object' && attempts !== null) {
          // If it's an object, count the number of keys/entries
          totalGames += Object.keys(attempts).length;
        }
      }
    } catch (error) {
      console.error(
        `❌ Error counting games for ${gamePath} for user ${userId}:`,
        error
      );
    }
  }

  return totalGames;
}

/**
 * Main function to calculate and update user stats
 */
async function calculateUserStats() {
  console.log('🚀 Starting to calculate user stats...\n');

  try {
    // Get all users
    const usersRef = ref(database, 'users');
    const usersSnapshot = await get(usersRef);

    if (!usersSnapshot.exists()) {
      console.log('❌ No users found in Firebase');
      return;
    }

    const users = usersSnapshot.val();
    const userIds = Object.keys(users);
    const totalUsers = userIds.length;

    console.log(`📊 Found ${totalUsers} users to process\n`);

    let updatedCount = 0;
    let skippedCount = 0;
    let errorCount = 0;

    // Process each user
    for (let i = 0; i < userIds.length; i++) {
      const userId = userIds[i];
      const user = users[userId];

      try {
        console.log(
          `[${i + 1}/${totalUsers}] Processing user: ${user.name || userId}`
        );

        // Count total games played
        const totalGamesPlayed = await countTotalGamesPlayed(userId);
        console.log(`   📈 Total games played: ${totalGamesPlayed}`);

        // Calculate level
        const levelInfo = calculateLevel(totalGamesPlayed);
        const level = levelInfo.level;
        console.log(`   🎯 Calculated level: ${level}`);

        // Update user object (ensure id field is set)
        const updatedUser = {
          ...user,
          id: user.id || userId, // Ensure id field is set
          totalGamePlays: totalGamesPlayed,
          level: level,
        };

        // Save updated user to Firebase
        const userRef = ref(database, `users/${userId}`);
        await set(userRef, updatedUser);

        console.log(
          `   ✅ Updated user: ${
            user.name || userId
          } - ${totalGamesPlayed} games, Level ${level}\n`
        );
        updatedCount++;
      } catch (error) {
        console.error(`   ❌ Error processing user ${userId}:`, error.message);
        errorCount++;
      }
    }

    console.log('\n🎉 User stats calculation complete!');
    console.log(`✅ Successfully updated: ${updatedCount} users`);
    console.log(`⏭️  Skipped: ${skippedCount} users`);
    console.log(`❌ Errors: ${errorCount} users`);
  } catch (error) {
    console.error('❌ Error calculating user stats:', error);
  }
}

// Run the script
calculateUserStats()
  .then(() => {
    console.log('\n✨ Script completed successfully');
    process.exit(0);
  })
  .catch(error => {
    console.error('\n💥 Script failed:', error);
    process.exit(1);
  });
