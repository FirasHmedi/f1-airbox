#!/usr/bin/env node
/**
 * Games Analytics Breakdown Script
 *
 * Analyzes games-analytics data for a specific date or date range
 *
 * Usage:
 *   node analytics/games-analytics-breakdown.js MM-DD              # Single date
 *   node analytics/games-analytics-breakdown.js MM-DD MM-DD        # Date range
 *
 * Examples:
 *   node analytics/games-analytics-breakdown.js 11-18              # November 18 only
 *   node analytics/games-analytics-breakdown.js 11-16 11-17        # November 16-17
 */

const fs = require('fs');
const { initializeApp, deleteApp } = require('firebase/app');
const { getDatabase, ref, get } = require('firebase/database');

// Load known mappings from combined_analytics.js
const path = require('path');
const originalScript = fs.readFileSync(
  path.join(__dirname, 'combined_analytics.js'),
  'utf8'
);

let knownMappings = {};
try {
  const startIdx = originalScript.indexOf('const knownMappings = {');
  if (startIdx !== -1) {
    let braceCount = 0;
    let inString = false;
    let stringChar = null;
    let i = startIdx + 'const knownMappings = '.length;
    while (i < originalScript.length && originalScript[i] !== '{') i++;
    if (i < originalScript.length) {
      braceCount = 1;
      i++;
      while (i < originalScript.length && braceCount > 0) {
        const char = originalScript[i];
        if (!inString && (char === '"' || char === "'")) {
          inString = true;
          stringChar = char;
        } else if (
          inString &&
          char === stringChar &&
          originalScript[i - 1] !== '\\'
        ) {
          inString = false;
          stringChar = null;
        } else if (!inString) {
          if (char === '{') braceCount++;
          else if (char === '}') braceCount--;
        }
        i++;
      }
      const mappingsStr = originalScript.substring(
        startIdx + 'const knownMappings = '.length,
        i
      );
      // eslint-disable-next-line no-eval
      knownMappings = eval(mappingsStr);
    }
  }
} catch (e) {
  console.error('Error parsing knownMappings, using empty object:', e.message);
  knownMappings = {};
}

const idToNameMap = new Map();

const firebaseConfig = {
  apiKey: 'AIzaSyCqxmDiLQeh9UJSX2c7E9OmpLz_9uOGFS8',
  authDomain: 'widgis.firebaseapp.com',
  databaseURL: 'https://widgis-default-rtdb.europe-west1.firebasedatabase.app/',
  projectId: 'widgis',
  storageBucket: 'widgis.firebasestorage.app',
  messagingSenderId: '924390121565',
  appId: '1:924390121565:android:173522519dd732e36eadb4',
};

const app = initializeApp(firebaseConfig);
const database = getDatabase(app);

function isDateInRange(dateStr, startDate, endDate) {
  if (!dateStr) return false;
  const dateMatch = dateStr.match(/^(\d{2})-(\d{2})/);
  if (!dateMatch) return false;
  const month = parseInt(dateMatch[1], 10);
  const day = parseInt(dateMatch[2], 10);

  let startMonth, startDay, endMonth, endDay;

  if (startDate.includes('-') && startDate.length > 5) {
    const [_year, m, d] = startDate.split('-');
    startMonth = parseInt(m, 10);
    startDay = parseInt(d, 10);
  } else {
    const [m, d] = startDate.split('-');
    startMonth = parseInt(m, 10);
    startDay = parseInt(d, 10);
  }

  if (endDate.includes('-') && endDate.length > 5) {
    const [_year, m, d] = endDate.split('-');
    endMonth = parseInt(m, 10);
    endDay = parseInt(d, 10);
  } else {
    const [m, d] = endDate.split('-');
    endMonth = parseInt(m, 10);
    endDay = parseInt(d, 10);
  }

  const now = new Date();
  const year = now.getFullYear();
  const date = new Date(year, month - 1, day);
  const start = new Date(year, startMonth - 1, startDay);
  const end = new Date(year, endMonth - 1, endDay);
  end.setHours(23, 59, 59, 999);

  return date >= start && date <= end;
}

function generateRandomName(id) {
  const randomNames = [
    'Aaron',
    'Abby',
    'Abigail',
    'Adam',
    'Adelaide',
    'Adeline',
    'Adrian',
    'Adriana',
    'Agatha',
    'Agnes',
    'Alan',
    'Albert',
    'Alejandra',
    'Alex',
    'Alexa',
    'Alexandra',
    'Alexis',
    'Alfreda',
    'Alicia',
    'Alina',
    'Allison',
    'Alma',
    'Altagracia',
    'Amanda',
    'Amber',
    'Amelia',
    'Amparo',
    'Amy',
    'Ana',
    'Anastasia',
    'Andrea',
    'Andrew',
    'Angela',
    'Angelica',
    'Angelina',
    'Anita',
    'Ann',
    'Anna',
    'Anne',
    'Annette',
    'Annie',
    'Antoinette',
    'Antonia',
    'Araceli',
    'Arlene',
    'Arline',
    'Ashley',
    'Audrey',
    'Aurelia',
    'Aurora',
    'Austin',
    'Autumn',
    'Bailey',
    'Barbara',
    'Beatrice',
    'Belinda',
    'Benjamin',
    'Bertha',
    'Bessie',
    'Beth',
    'Betty',
    'Beverly',
    'Blake',
    'Blanche',
    'Bonnie',
    'Brandon',
    'Brenda',
    'Bridget',
    'Brittany',
    'Brooke',
    'Bruce',
    'Camille',
    'Candace',
    'Candice',
    'Carla',
    'Carl',
    'Carmen',
    'Carol',
    'Caroline',
    'Carolyn',
    'Carrie',
    'Casey',
    'Cassandra',
    'Catherine',
    'Cathy',
    'Cecilia',
    'Cecile',
    'Celia',
    'Charles',
    'Charlene',
    'Charlotte',
    'Cheryl',
    'Christopher',
    'Christina',
    'Christine',
    'Cindy',
    'Claire',
    'Clara',
    'Claudia',
    'Cody',
    'Cole',
    'Colin',
    'Colleen',
    'Conner',
    'Connie',
    'Constance',
    'Cora',
    'Courtney',
    'Crystal',
    'Curtis',
    'Cynthia',
    'Daisy',
    'Dakota',
    'Dana',
    'Danielle',
    'Darlene',
    'Dawn',
    'Debbie',
    'Deborah',
    'Debra',
    'Delores',
    'Dennis',
    'Denise',
    'Diana',
    'Diane',
    'Dianne',
    'Dolores',
    'Donald',
    'Donna',
    'Dora',
    'Doris',
    'Dorothy',
    'Douglas',
    'Drew',
    'Dylan',
    'Edith',
    'Edna',
    'Edward',
    'Eileen',
    'Elaine',
    'Elisa',
    'Elizabeth',
    'Ella',
    'Ellis',
    'Elsie',
    'Emily',
    'Emma',
    'Emery',
    'Enid',
    'Erica',
    'Erika',
    'Erin',
    'Esther',
    'Ethel',
    'Eugene',
    'Eva',
    'Evelyn',
    'Faith',
    'Fannie',
    'Faye',
    'Felicia',
    'Felix',
    'Finley',
    'Fiona',
    'Florence',
    'Frances',
    'Francine',
    'Frank',
    'Frankie',
    'Fred',
    'Gabriel',
    'Gabrielle',
    'Gail',
    'Gary',
    'Gayle',
    'Genevieve',
    'George',
    'Georgia',
    'Gerald',
    'Geraldine',
    'Gertrude',
    'Gina',
    'Gladys',
    'Glenn',
    'Gloria',
    'Grace',
    'Gray',
    'Gregory',
    'Gwendolyn',
    'Hannah',
    'Harold',
    'Harriet',
    'Hazel',
    'Heather',
    'Helen',
    'Helena',
    'Henry',
    'Henrietta',
    'Hilda',
    'Holly',
    'Howard',
    'Ida',
    'Ilene',
    'Indigo',
    'Irene',
    'Irma',
    'Isabel',
    'Isabella',
    'Jack',
    'Jackie',
    'Jacqueline',
    'Jacob',
    'James',
    'Jane',
    'Janet',
    'Janice',
    'Jason',
    'Jean',
    'Jeanette',
    'Jeanne',
    'Jeannette',
    'Jeffrey',
    'Jennifer',
    'Jenny',
    'Jeremy',
    'Jessica',
    'Jessie',
    'Jill',
    'Joan',
    'Joann',
    'Joanne',
    'Jodi',
    'Jody',
    'John',
    'Jonathan',
    'Jordan',
    'Jose',
    'Joseph',
    'Josephine',
    'Joshua',
    'Joy',
    'Joyce',
    'Juan',
    'Juanita',
    'Judith',
    'Judy',
    'Julia',
    'Julie',
    'June',
    'Justin',
    'Kai',
    'Karen',
    'Katherine',
    'Kathleen',
    'Kathryn',
    'Kathy',
    'Katie',
    'Kay',
    'Keith',
    'Kelly',
    'Kenneth',
    'Kevin',
    'Kim',
    'Kimberly',
    'Kristen',
    'Kristin',
    'Kristina',
    'Kristine',
    'Kyle',
    'Lane',
    'Larry',
    'Laura',
    'Lauren',
    'Laurie',
    'Lawrence',
    'Leah',
    'Lee',
    'Leigh',
    'Lena',
    'Lenora',
    'Leslie',
    'Lillian',
    'Lillie',
    'Linda',
    'Lindsay',
    'Lindsey',
    'Lisa',
    'Lois',
    'Loretta',
    'Lori',
    'Lorraine',
    'Louis',
    'Louise',
    'Lucas',
    'Lucille',
    'Luis',
    'Luke',
    'Lucy',
    'Lydia',
    'Lynn',
    'Lynne',
    'Mabel',
    'Madeline',
    'Mae',
    'Marcia',
    'Margaret',
    'Margarita',
    'Margie',
    'Maria',
    'Marian',
    'Marie',
    'Marilyn',
    'Marion',
    'Marjorie',
    'Marlene',
    'Mark',
    'Martha',
    'Mary',
    'Maryann',
    'Mason',
    'Mattie',
    'Maureen',
    'Maxine',
    'Megan',
    'Melanie',
    'Melinda',
    'Melissa',
    'Michael',
    'Michelle',
    'Millie',
    'Minnie',
    'Miriam',
    'Molly',
    'Monica',
    'Morgan',
    'Myra',
    'Myrna',
    'Nancy',
    'Natalie',
    'Natasha',
    'Nathan',
    'Nellie',
    'Nicholas',
    'Nicole',
    'Nina',
    'Noah',
    'Norma',
    'Nova',
    'Oliver',
    'Owen',
    'Pamela',
    'Patricia',
    'Patty',
    'Patrick',
    'Paul',
    'Paula',
    'Pauline',
    'Pearl',
    'Peggy',
    'Penny',
    'Peter',
    'Philip',
    'Phoenix',
    'Phyllis',
    'Parker',
    'Quinn',
    'Rachel',
    'Ralph',
    'Randy',
    'Raymond',
    'Rebecca',
    'Regina',
    'Renee',
    'Rhonda',
    'Richard',
    'Rita',
    'River',
    'Robert',
    'Roberta',
    'Robin',
    'Roger',
    'Ronald',
    'Rosa',
    'Rose',
    'Rosemary',
    'Roxanne',
    'Roy',
    'Ruby',
    'Ruth',
    'Ryan',
    'Sage',
    'Sally',
    'Samantha',
    'Samuel',
    'Sandra',
    'Sarah',
    'Scott',
    'Sean',
    'Shannon',
    'Sharon',
    'Sheila',
    'Shelley',
    'Sherry',
    'Shirley',
    'Skyler',
    'Sonia',
    'Stacy',
    'Stella',
    'Stephanie',
    'Stephen',
    'Steven',
    'Sue',
    'Susan',
    'Suzanne',
    'Sylvia',
    'Tammy',
    'Tara',
    'Tatum',
    'Taylor',
    'Teresa',
    'Terri',
    'Terry',
    'Thelma',
    'Theresa',
    'Thomas',
    'Timothy',
    'Tina',
    'Toni',
    'Tonya',
    'Tracy',
    'Tyler',
    'Uma',
    'Valerie',
    'Vale',
    'Vanessa',
    'Vera',
    'Vicki',
    'Vickie',
    'Victoria',
    'Viola',
    'Violet',
    'Virginia',
    'Vivian',
    'Wanda',
    'Walter',
    'Wayne',
    'Wendy',
    'Wilma',
    'William',
    'Willow',
    'Wren',
    'Xander',
    'Ximena',
    'Yara',
    'Yolanda',
    'Yuki',
    'Yvonne',
    'Zachary',
    'Zion',
    'Zoe',
  ];
  if (!idToNameMap.has(id)) {
    const existingNames = new Set(Array.from(idToNameMap.values()));
    let name;
    let attempts = 0;
    do {
      const randomIndex = Math.floor(Math.random() * randomNames.length);
      const baseName = randomNames[randomIndex];
      name = baseName;
      let counter = 1;
      while (existingNames.has(name)) {
        name = `${baseName}${counter}`;
        counter++;
      }
      attempts++;
    } while (existingNames.has(name) && attempts < 100);
    idToNameMap.set(id, name);
  }
  return idToNameMap.get(id);
}

function convertTimestampToDate(timestamp) {
  const date = new Date(timestamp);
  const adjustedDate = new Date(date.getTime() + 2 * 60 * 60 * 1000);
  const month = String(adjustedDate.getUTCMonth() + 1).padStart(2, '0');
  const day = String(adjustedDate.getUTCDate()).padStart(2, '0');
  const hours = String(adjustedDate.getUTCHours()).padStart(2, '0');
  const minutes = String(adjustedDate.getUTCMinutes()).padStart(2, '0');
  const seconds = String(adjustedDate.getUTCSeconds()).padStart(2, '0');
  return `${month}-${day} ${hours}:${minutes}:${seconds}`;
}

async function loadGamesAnalyticsFromFirebase() {
  try {
    console.log('Loading games-analytics data from Firebase...');
    const gamesAnalyticsRef = ref(database, 'games-analytics');
    const timeoutPromise = new Promise((_, reject) => {
      setTimeout(
        () => reject(new Error('Firebase request timeout after 30 seconds')),
        30000
      );
    });
    const snapshotPromise = get(gamesAnalyticsRef);
    const snapshot = await Promise.race([snapshotPromise, timeoutPromise]);
    if (snapshot.exists()) {
      console.log('Games-analytics data loaded successfully');
      return snapshot.val();
    } else {
      throw new Error('No games-analytics data found in Firebase');
    }
  } catch (error) {
    console.error('Error loading games-analytics data:', error.message);
    throw error;
  }
}

async function loadUsersFromFirebase() {
  try {
    console.log('Loading users data from Firebase...');
    const usersRef = ref(database, 'users');
    const timeoutPromise = new Promise((_, reject) => {
      setTimeout(
        () => reject(new Error('Firebase request timeout after 30 seconds')),
        30000
      );
    });
    const snapshotPromise = get(usersRef);
    const snapshot = await Promise.race([snapshotPromise, timeoutPromise]);
    if (snapshot.exists()) {
      console.log('Users data loaded successfully');
      return snapshot.val();
    } else {
      console.log('No users data found in Firebase, returning empty object');
      return {};
    }
  } catch (error) {
    console.error('Error loading users data:', error.message);
    return {};
  }
}

function formatUserTimestamp(timestamp) {
  if (!timestamp) return null;

  // If it's already a formatted string (MM-DD HH:mm:ss), return as is
  if (
    typeof timestamp === 'string' &&
    timestamp.match(/^\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/)
  ) {
    return timestamp;
  }

  // If it's a timestamp number or ISO string, convert it
  try {
    // Convert string numbers to actual numbers for proper Date parsing
    let dateValue = timestamp;
    if (typeof timestamp === 'string' && /^\d+$/.test(timestamp)) {
      dateValue = parseInt(timestamp, 10);
    }

    const date = new Date(dateValue);
    if (isNaN(date.getTime())) return timestamp; // Return original if invalid

    const adjustedDate = new Date(date.getTime() + 2 * 60 * 60 * 1000);
    const month = String(adjustedDate.getUTCMonth() + 1).padStart(2, '0');
    const day = String(adjustedDate.getUTCDate()).padStart(2, '0');
    const hours = String(adjustedDate.getUTCHours()).padStart(2, '0');
    const minutes = String(adjustedDate.getUTCMinutes()).padStart(2, '0');
    const seconds = String(adjustedDate.getUTCSeconds()).padStart(2, '0');
    return `${month}-${day} ${hours}:${minutes}:${seconds}`;
  } catch (e) {
    return timestamp; // Return original if conversion fails
  }
}

function formatDateRange(startDate, endDate) {
  if (startDate === endDate) {
    const [month, day] = startDate.split('-');
    const monthNames = [
      'January',
      'February',
      'March',
      'April',
      'May',
      'June',
      'July',
      'August',
      'September',
      'October',
      'November',
      'December',
    ];
    return `${monthNames[parseInt(month) - 1]} ${parseInt(day)}, 2024`;
  } else {
    const [startMonth, startDay] = startDate.split('-');
    const [endMonth, endDay] = endDate.split('-');
    const monthNames = [
      'January',
      'February',
      'March',
      'April',
      'May',
      'June',
      'July',
      'August',
      'September',
      'October',
      'November',
      'December',
    ];
    if (startMonth === endMonth) {
      return `${monthNames[parseInt(startMonth) - 1]} ${parseInt(
        startDay
      )}-${parseInt(endDay)}, 2024`;
    } else {
      return `${monthNames[parseInt(startMonth) - 1]} ${parseInt(startDay)} - ${
        monthNames[parseInt(endMonth) - 1]
      } ${parseInt(endDay)}, 2024`;
    }
  }
}

function generateDateRange(startDate, endDate) {
  const [startMonth, startDay] = startDate.split('-').map(Number);
  const [endMonth, endDay] = endDate.split('-').map(Number);
  const dates = [];

  if (startMonth === endMonth) {
    for (let day = startDay; day <= endDay; day++) {
      dates.push(
        `${String(startMonth).padStart(2, '0')}-${String(day).padStart(2, '0')}`
      );
    }
  } else {
    // Handle cross-month ranges (assuming same year)
    const daysInMonth = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

    // Add days from start month
    for (let day = startDay; day <= daysInMonth[startMonth - 1]; day++) {
      dates.push(
        `${String(startMonth).padStart(2, '0')}-${String(day).padStart(2, '0')}`
      );
    }

    // Add days from end month
    for (let day = 1; day <= endDay; day++) {
      dates.push(
        `${String(endMonth).padStart(2, '0')}-${String(day).padStart(2, '0')}`
      );
    }
  }

  return dates;
}

async function main() {
  try {
    // Parse command line arguments
    const args = process.argv.slice(2);

    if (args.length === 0) {
      console.error(
        'Usage: node analytics/games-analytics-breakdown.js MM-DD [MM-DD]'
      );
      console.error('Examples:');
      console.error(
        '  node analytics/games-analytics-breakdown.js 11-18              # Single date'
      );
      console.error(
        '  node analytics/games-analytics-breakdown.js 11-16 11-17        # Date range'
      );
      process.exit(1);
    }

    const startDate = args[0];
    const endDate = args[1] || args[0]; // If no end date, use start date

    // Validate date format
    const datePattern = /^\d{2}-\d{2}$/;
    if (!datePattern.test(startDate) || !datePattern.test(endDate)) {
      console.error('Error: Date format must be MM-DD (e.g., 11-18)');
      process.exit(1);
    }

    // Load known mappings
    for (const [id, name] of Object.entries(knownMappings)) {
      idToNameMap.set(id, name);
    }
    console.log('Loaded known ID to name mappings\n');

    const gamesAnalyticsData = await loadGamesAnalyticsFromFirebase();
    const usersData = await loadUsersFromFirebase();

    // Generate date range for daily breakdowns
    const dateRange = generateDateRange(startDate, endDate);
    const dailyBreakdowns = {};
    dateRange.forEach(date => {
      dailyBreakdowns[date] = {
        gameBreakdown: {},
        users: new Set(),
        userGameCounts: new Map(),
        userIdMap: new Map(), // Track userId -> userName mapping for daily breakdowns
      };
    });

    // Breakdown by game type
    const gameBreakdown = {};
    const users = new Set();
    const userGameCounts = new Map();
    const userIdToUserNameMap = new Map(); // Track userId -> userName mapping

    for (const [gameType, gameTypeData] of Object.entries(gamesAnalyticsData)) {
      if (gameTypeData && gameTypeData.users) {
        let plays = 0;

        for (const [userId, userPlays] of Object.entries(gameTypeData.users)) {
          if (Array.isArray(userPlays)) {
            let userPlaysInRange = 0;

            for (const play of userPlays) {
              let playDate = null;

              if (play.date) {
                const dateStr = play.date.match(/^(\d{2}-\d{2})/)?.[1];
                if (dateStr && isDateInRange(dateStr, startDate, endDate)) {
                  playDate = dateStr;
                }
              } else if (play.timestamp) {
                const dateStr = convertTimestampToDate(play.timestamp);
                const dateMatch = dateStr.match(/^(\d{2}-\d{2})/);
                if (
                  dateMatch &&
                  isDateInRange(dateMatch[1], startDate, endDate)
                ) {
                  playDate = dateMatch[1];
                }
              }

              if (playDate) {
                plays++;
                userPlaysInRange++;
                const userName = idToNameMap.has(userId)
                  ? idToNameMap.get(userId)
                  : generateRandomName(userId);
                users.add(userName);
                userIdToUserNameMap.set(userId, userName); // Track mapping

                // Track user game counts
                if (!userGameCounts.has(userName)) {
                  userGameCounts.set(userName, {});
                }
                const userCounts = userGameCounts.get(userName);
                userCounts[gameType] = (userCounts[gameType] || 0) + 1;

                // Track daily breakdown
                if (dailyBreakdowns[playDate]) {
                  const daily = dailyBreakdowns[playDate];
                  daily.gameBreakdown[gameType] =
                    (daily.gameBreakdown[gameType] || 0) + 1;
                  daily.users.add(userName);

                  // Track userId mapping for daily breakdowns
                  if (!daily.userIdMap) {
                    daily.userIdMap = new Map();
                  }
                  daily.userIdMap.set(userName, userId);

                  if (!daily.userGameCounts.has(userName)) {
                    daily.userGameCounts.set(userName, {});
                  }
                  const dailyUserCounts = daily.userGameCounts.get(userName);
                  dailyUserCounts[gameType] =
                    (dailyUserCounts[gameType] || 0) + 1;
                }
              }
            }
          }
        }

        if (plays > 0) {
          gameBreakdown[gameType] = plays;
        }
      }
    }

    // Sort games by play count (descending)
    const sortedGames = Object.entries(gameBreakdown).sort(
      (a, b) => b[1] - a[1]
    );

    // Calculate user statistics
    const userStats = Array.from(users)
      .map(userName => {
        const counts = userGameCounts.get(userName) || {};
        const totalPlays = Object.values(counts).reduce(
          (sum, count) => sum + count,
          0
        );

        // Find userId for this userName
        let userId = null;
        for (const [uid, uname] of userIdToUserNameMap.entries()) {
          if (uname === userName) {
            userId = uid;
            break;
          }
        }

        // Get user metadata from usersData
        let createdAt = null;
        let totalGamePlays = null;

        if (userId && usersData[userId]) {
          const userData = usersData[userId];
          createdAt = userData.createdAt
            ? formatUserTimestamp(userData.createdAt)
            : null;
          totalGamePlays = userData.totalGamePlays || null;
        }

        return {
          name: userName,
          totalPlays: totalPlays,
          gameCounts: counts,
          createdAt: createdAt,
          totalGamePlays: totalGamePlays,
        };
      })
      .sort((a, b) => b.totalPlays - a.totalPlays);

    const totalPlays = Object.values(gameBreakdown).reduce(
      (sum, count) => sum + count,
      0
    );
    const dateRangeStr = formatDateRange(startDate, endDate);

    // Print breakdown
    console.log('='.repeat(80));
    console.log(`GAMES-ANALYTICS BREAKDOWN: ${dateRangeStr.toUpperCase()}`);
    console.log('='.repeat(80));

    console.log('\n📊 OVERALL STATISTICS');
    console.log('-'.repeat(80));
    console.log(`Total unique users: ${users.size}`);
    console.log(`Total game plays: ${totalPlays}`);
    console.log(
      `Average plays per user: ${
        users.size > 0 ? (totalPlays / users.size).toFixed(2) : 0
      }`
    );
    console.log(`Total unique game types: ${sortedGames.length}`);

    console.log('\n🎮 GAMES PLAYED (sorted by play count)');
    console.log('-'.repeat(80));
    if (sortedGames.length === 0) {
      console.log('  No games played in this date range');
    } else {
      sortedGames.forEach(([gameType, count], index) => {
        const percentage =
          totalPlays > 0 ? ((count / totalPlays) * 100).toFixed(1) : 0;
        console.log(
          `  ${index + 1}. ${gameType}: ${count} plays (${percentage}%)`
        );
      });
    }

    console.log('\n👥 TOP USERS BY TOTAL PLAYS');
    console.log('-'.repeat(80));
    const topUsers = userStats.slice(0, 20); // Show top 20 users
    if (topUsers.length === 0) {
      console.log('  No users found');
    } else {
      topUsers.forEach((user, index) => {
        console.log(
          `  ${index + 1}. ${user.name}: ${user.totalPlays} total plays`
        );
        const topGames = Object.entries(user.gameCounts)
          .sort((a, b) => b[1] - a[1])
          .slice(0, 3);
        if (topGames.length > 0) {
          const gameList = topGames
            .map(([game, count]) => `${game} (${count})`)
            .join(', ');
          console.log(`      Top games: ${gameList}`);
        }
      });
    }

    // Daily breakdowns
    let dailyOutput = {};
    if (startDate !== endDate) {
      console.log('\n' + '='.repeat(80));
      console.log('📅 DAILY BREAKDOWNS');
      console.log('='.repeat(80));

      dateRange.forEach(date => {
        const daily = dailyBreakdowns[date];
        const dailyTotalPlays = Object.values(daily.gameBreakdown).reduce(
          (sum, count) => sum + count,
          0
        );

        if (dailyTotalPlays > 0) {
          const [month, day] = date.split('-');
          const monthNames = [
            'January',
            'February',
            'March',
            'April',
            'May',
            'June',
            'July',
            'August',
            'September',
            'October',
            'November',
            'December',
          ];
          const dateLabel = `${monthNames[parseInt(month) - 1]} ${parseInt(
            day
          )}, 2024`;

          console.log(`\n📆 ${dateLabel.toUpperCase()}`);
          console.log('-'.repeat(80));
          console.log(`Total unique users: ${daily.users.size}`);
          console.log(`Total game plays: ${dailyTotalPlays}`);
          console.log(
            `Average plays per user: ${
              daily.users.size > 0
                ? (dailyTotalPlays / daily.users.size).toFixed(2)
                : 0
            }`
          );

          const dailySortedGames = Object.entries(daily.gameBreakdown).sort(
            (a, b) => b[1] - a[1]
          );
          console.log(`Total unique game types: ${dailySortedGames.length}`);

          console.log('\n🎮 GAMES PLAYED:');
          dailySortedGames.forEach(([gameType, count], index) => {
            const percentage =
              dailyTotalPlays > 0
                ? ((count / dailyTotalPlays) * 100).toFixed(1)
                : 0;
            console.log(
              `  ${index + 1}. ${gameType}: ${count} plays (${percentage}%)`
            );
          });

          const dailyUserStats = Array.from(daily.users)
            .map(userName => {
              const counts = daily.userGameCounts.get(userName) || {};
              const totalPlays = Object.values(counts).reduce(
                (sum, count) => sum + count,
                0
              );

              // Get userId from daily mapping
              const userId = daily.userIdMap
                ? daily.userIdMap.get(userName)
                : null;

              // Get user metadata from usersData
              let createdAt = null;
              let totalGamePlays = null;

              if (userId && usersData[userId]) {
                const userData = usersData[userId];
                createdAt = userData.createdAt
                  ? formatUserTimestamp(userData.createdAt)
                  : null;
                totalGamePlays = userData.totalGamePlays || null;
              }

              return {
                name: userName,
                totalPlays: totalPlays,
                gameCounts: counts,
                createdAt: createdAt,
                totalGamePlays: totalGamePlays,
              };
            })
            .sort((a, b) => b.totalPlays - a.totalPlays);

          console.log('\n👥 TOP USERS:');
          const topDailyUsers = dailyUserStats.slice(0, 10);
          if (topDailyUsers.length === 0) {
            console.log('  No users found');
          } else {
            topDailyUsers.forEach((user, index) => {
              console.log(
                `  ${index + 1}. ${user.name}: ${user.totalPlays} total plays`
              );
              const topGames = Object.entries(user.gameCounts)
                .sort((a, b) => b[1] - a[1])
                .slice(0, 3);
              if (topGames.length > 0) {
                const gameList = topGames
                  .map(([game, count]) => `${game} (${count})`)
                  .join(', ');
                console.log(`      Top games: ${gameList}`);
              }
            });
          }

          // Store for JSON output
          dailyOutput[date] = {
            date: dateLabel,
            statistics: {
              totalPlays: dailyTotalPlays,
              uniqueUsers: daily.users.size,
              averagePlaysPerUser:
                daily.users.size > 0
                  ? (dailyTotalPlays / daily.users.size).toFixed(2)
                  : 0,
              totalUniqueGameTypes: dailySortedGames.length,
            },
            games: daily.gameBreakdown,
            sortedGames: dailySortedGames.map(([game, count]) => ({
              game,
              plays: count,
              percentage:
                dailyTotalPlays > 0
                  ? ((count / dailyTotalPlays) * 100).toFixed(1)
                  : 0,
            })),
            users: dailyUserStats.map(user => {
              // Find userId for this userName
              let userId = null;
              for (const [uid, uname] of userIdToUserNameMap.entries()) {
                if (uname === user.name) {
                  userId = uid;
                  break;
                }
              }

              // Get user metadata from usersData
              let createdAt = null;
              let totalGamePlays = null;

              if (userId && usersData[userId]) {
                const userData = usersData[userId];
                createdAt = userData.createdAt
                  ? formatUserTimestamp(userData.createdAt)
                  : null;
                totalGamePlays = userData.totalGamePlays || null;
              }

              return {
                name: user.name,
                totalPlays: user.totalPlays,
                gameCounts: user.gameCounts,
                createdAt: createdAt,
                totalGamePlays: totalGamePlays,
              };
            }),
          };
        }
      });
    }

    // Save to JSON file
    const dateStr =
      startDate === endDate
        ? startDate.replace(/-/g, '')
        : `${startDate.replace(/-/g, '')}-${endDate.replace(/-/g, '')}`;

    const output = {
      dateRange: dateRangeStr,
      startDate: startDate,
      endDate: endDate,
      statistics: {
        totalPlays: totalPlays,
        uniqueUsers: users.size,
        averagePlaysPerUser:
          users.size > 0 ? (totalPlays / users.size).toFixed(2) : 0,
        totalUniqueGameTypes: sortedGames.length,
      },
      games: gameBreakdown,
      sortedGames: sortedGames.map(([game, count]) => ({
        game,
        plays: count,
        percentage:
          totalPlays > 0 ? ((count / totalPlays) * 100).toFixed(1) : 0,
      })),
      users: userStats.map(user => ({
        name: user.name,
        totalPlays: user.totalPlays,
        gameCounts: user.gameCounts,
        createdAt: user.createdAt,
        totalGamePlays: user.totalGamePlays,
      })),
    };

    // Add daily breakdowns if date range
    if (startDate !== endDate && Object.keys(dailyOutput).length > 0) {
      output.dailyBreakdowns = dailyOutput;
    }

    const outputFile = `/Users/firashmedi/f1-widgi/analytics/games-analytics-breakdown-${dateStr}.json`;
    fs.writeFileSync(outputFile, JSON.stringify(output, null, 2), 'utf8');
    console.log(`\n✅ Detailed breakdown saved to: ${outputFile}`);

    await deleteApp(app);
    process.exit(0);
  } catch (error) {
    console.error('Error:', error.message);
    await deleteApp(app);
    process.exit(1);
  }
}

if (require.main === module) {
  process.on('SIGINT', async () => {
    console.log('\nScript interrupted by user');
    try {
      await deleteApp(app);
    } catch (_) {}
    process.exit(0);
  });

  main().catch(async error => {
    console.error('Script failed:', error.message);
    try {
      await deleteApp(app);
    } catch (_) {}
    process.exit(1);
  });
}
