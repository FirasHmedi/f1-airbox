#!/usr/bin/env node
/**
 * General Game Breakdown Script
 *
 * Analyzes game data for a specific date or date range
 *
 * Usage:
 *   node analytics/game-breakdown.js MM-DD              # Single date
 *   node analytics/game-breakdown.js MM-DD MM-DD        # Date range
 *
 * Examples:
 *   node analytics/game-breakdown.js 11-18              # November 18 only
 *   node analytics/game-breakdown.js 11-16 11-17        # November 16-17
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

  // Use UTC for all date comparisons
  const now = new Date();
  const year = now.getUTCFullYear();
  const date = new Date(Date.UTC(year, month - 1, day));
  const start = new Date(Date.UTC(year, startMonth - 1, startDay));
  const end = new Date(Date.UTC(year, endMonth - 1, endDay, 23, 59, 59, 999));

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

async function loadGamesFromFirebase() {
  try {
    console.log('Loading games data from Firebase...');
    const gamesRef = ref(database, 'games');
    const timeoutPromise = new Promise((_, reject) => {
      setTimeout(
        () => reject(new Error('Firebase request timeout after 30 seconds')),
        30000
      );
    });
    const snapshotPromise = get(gamesRef);
    const snapshot = await Promise.race([snapshotPromise, timeoutPromise]);
    if (snapshot.exists()) {
      console.log('Games data loaded successfully');
      return snapshot.val();
    } else {
      throw new Error('No games data found in Firebase');
    }
  } catch (error) {
    console.error('Error loading games data:', error.message);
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
      console.error('Usage: node analytics/game-breakdown.js MM-DD [MM-DD]');
      console.error('Examples:');
      console.error(
        '  node analytics/game-breakdown.js 11-18              # Single date'
      );
      console.error(
        '  node analytics/game-breakdown.js 11-16 11-17        # Date range'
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

    const gameData = await loadGamesFromFirebase();
    const usersData = await loadUsersFromFirebase();

    // Generate date range for daily breakdowns
    const dateRange = generateDateRange(startDate, endDate);
    const dailyBreakdowns = {};
    dateRange.forEach(date => {
      dailyBreakdowns[date] = {
        gameBreakdown: {},
        startedCounts: {},
        users: new Set(),
        userGameCounts: new Map(),
        userStartedCounts: new Map(), // Track started events per user per game
        userIdMap: new Map(), // Track userId -> userName mapping for daily breakdowns
      };
    });

    // Breakdown by game type
    const gameBreakdown = {};
    const startedCounts = {};
    const users = new Set();
    const userGameCounts = new Map();
    const userStartedCounts = new Map(); // Track started events per user per game
    const userIdToUserNameMap = new Map(); // Track userId -> userName mapping

    for (const [gameType, gameTypeData] of Object.entries(gameData)) {
      if (gameType === 'globalUserSummary') continue;

      if (gameTypeData && gameTypeData.users) {
        let plays = 0;
        let started = 0;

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
                // Use the original timestamp date (UTC, without 2-hour adjustment) for date matching
                // This ensures events are matched to their actual UTC date, not shifted by timezone adjustments
                // Example: timestamp 1765234164429 = 2025-12-08T22:49:24.429Z matches "12-08"
                const timestampDate = new Date(play.timestamp);
                const month = String(timestampDate.getUTCMonth() + 1).padStart(
                  2,
                  '0'
                );
                const day = String(timestampDate.getUTCDate()).padStart(2, '0');
                const dateStr = `${month}-${day}`;

                // Check if the date matches using the timestamp's actual year (UTC)
                // This handles cases where data spans multiple years (e.g., 2024 vs 2025)
                const timestampYear = timestampDate.getUTCFullYear();
                const [startMonth, startDay] = startDate.split('-').map(Number);
                const [endMonth, endDay] = endDate.split('-').map(Number);

                // Create dates using UTC for comparison
                const playDateObj = new Date(
                  Date.UTC(
                    timestampYear,
                    parseInt(month, 10) - 1,
                    parseInt(day, 10)
                  )
                );
                const startDateObj = new Date(
                  Date.UTC(timestampYear, startMonth - 1, startDay)
                );
                const endDateObj = new Date(
                  Date.UTC(timestampYear, endMonth - 1, endDay, 23, 59, 59, 999)
                );

                if (playDateObj >= startDateObj && playDateObj <= endDateObj) {
                  playDate = dateStr;
                }
              }

              if (playDate) {
                // Check if this is a started event - if started property exists and is truthy, don't count as play
                // Exclude false, 0, empty string, null, and undefined from being considered "started"
                const isStarted =
                  play.started !== undefined &&
                  play.started !== null &&
                  play.started !== false &&
                  play.started !== 0 &&
                  play.started !== '' &&
                  Boolean(play.started);

                if (isStarted) {
                  // Count as started event, don't count in regular plays
                  started++;

                  // Get or generate userName for started events
                  const userName = idToNameMap.has(userId)
                    ? idToNameMap.get(userId)
                    : generateRandomName(userId);
                  users.add(userName);
                  userIdToUserNameMap.set(userId, userName); // Track mapping

                  // Track user started counts
                  if (!userStartedCounts.has(userName)) {
                    userStartedCounts.set(userName, {});
                  }
                  const userStarted = userStartedCounts.get(userName);
                  userStarted[gameType] = (userStarted[gameType] || 0) + 1;

                  // Track daily breakdown for started events
                  if (dailyBreakdowns[playDate]) {
                    const daily = dailyBreakdowns[playDate];
                    daily.startedCounts[gameType] =
                      (daily.startedCounts[gameType] || 0) + 1;

                    // Track user started counts in daily breakdown
                    if (!daily.userStartedCounts.has(userName)) {
                      daily.userStartedCounts.set(userName, {});
                    }
                    const dailyUserStarted =
                      daily.userStartedCounts.get(userName);
                    dailyUserStarted[gameType] =
                      (dailyUserStarted[gameType] || 0) + 1;

                    // Add user to daily users set if not already there
                    daily.users.add(userName);

                    // Track userId mapping for daily breakdowns
                    if (!daily.userIdMap) {
                      daily.userIdMap = new Map();
                    }
                    daily.userIdMap.set(userName, userId);
                  }
                } else {
                  // Regular play event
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
        }

        if (plays > 0) {
          gameBreakdown[gameType] = plays;
        }
        if (started > 0) {
          startedCounts[gameType] = started;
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
        let totalLifetimePlays = null;

        if (userId && usersData[userId]) {
          const userData = usersData[userId];
          createdAt = userData.createdAt
            ? formatUserTimestamp(userData.createdAt)
            : null;
          totalLifetimePlays = userData.totalGamePlays || null;
        }

        // Get started counts for this user
        const startedCountsForUser = userStartedCounts.get(userName) || {};
        const allStartedCount = Object.values(startedCountsForUser).reduce(
          (sum, count) => sum + count,
          0
        );

        return {
          name: userName,
          userId: userId,
          totalPlays: totalPlays,
          gameCounts: counts,
          allStartedCount: allStartedCount,
          startedCounts: startedCountsForUser,
          createdAt: createdAt,
          totalLifetimePlays: totalLifetimePlays,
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
    console.log(`GAME BREAKDOWN: ${dateRangeStr.toUpperCase()}`);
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
        const startedCount = startedCounts[gameType] || 0;
        console.log(
          `  ${index + 1}. ${gameType}: ${count} plays (${percentage}%)${
            startedCount > 0 ? `, ${startedCount} started` : ''
          }`
        );
      });
    }

    // Display started counts if any
    const totalStarted = Object.values(startedCounts).reduce(
      (sum, count) => sum + count,
      0
    );
    if (totalStarted > 0) {
      console.log('\n🚀 GAME STARTS (started events, not counted in plays)');
      console.log('-'.repeat(80));
      const sortedStarted = Object.entries(startedCounts).sort(
        (a, b) => b[1] - a[1]
      );
      sortedStarted.forEach(([gameType, count], index) => {
        console.log(`  ${index + 1}. ${gameType}: ${count} started`);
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
            const startedCount = daily.startedCounts[gameType] || 0;
            console.log(
              `  ${index + 1}. ${gameType}: ${count} plays (${percentage}%)${
                startedCount > 0 ? `, ${startedCount} started` : ''
              }`
            );
          });

          // Display started counts for daily breakdown if any
          const dailyTotalStarted = Object.values(daily.startedCounts).reduce(
            (sum, count) => sum + count,
            0
          );
          if (dailyTotalStarted > 0) {
            console.log(
              '\n🚀 GAME STARTS (started events, not counted in plays):'
            );
            const dailySortedStarted = Object.entries(daily.startedCounts).sort(
              (a, b) => b[1] - a[1]
            );
            dailySortedStarted.forEach(([gameType, count], index) => {
              console.log(`  ${index + 1}. ${gameType}: ${count} started`);
            });
          }

          const dailyUserStats = Array.from(daily.users)
            .map(userName => {
              const counts = daily.userGameCounts.get(userName) || {};
              const totalPlays = Object.values(counts).reduce(
                (sum, count) => sum + count,
                0
              );

              // Get started counts for this user
              const startedCountsForUser =
                daily.userStartedCounts.get(userName) || {};
              const allStartedCount = Object.values(
                startedCountsForUser
              ).reduce((sum, count) => sum + count, 0);

              // Get userId from daily mapping
              const userId = daily.userIdMap
                ? daily.userIdMap.get(userName)
                : null;

              // Get user metadata from usersData
              let createdAt = null;
              let totalLifetimePlays = null;

              if (userId && usersData[userId]) {
                const userData = usersData[userId];
                createdAt = userData.createdAt
                  ? formatUserTimestamp(userData.createdAt)
                  : null;
                totalLifetimePlays = userData.totalGamePlays || null;
              }

              return {
                name: userName,
                userId: userId,
                totalPlays: totalPlays,
                gameCounts: counts,
                allStartedCount: allStartedCount,
                startedCounts: startedCountsForUser,
                createdAt: createdAt,
                totalLifetimePlays: totalLifetimePlays,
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
            startedCounts: daily.startedCounts,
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
              let totalLifetimePlays = null;

              if (userId && usersData[userId]) {
                const userData = usersData[userId];
                createdAt = userData.createdAt
                  ? formatUserTimestamp(userData.createdAt)
                  : null;
                totalLifetimePlays = userData.totalGamePlays || null;
              }

              return {
                name: user.name,
                userId: userId,
                totalPlays: user.totalPlays,
                gameCounts: user.gameCounts,
                allStartedCount: user.allStartedCount,
                startedCounts: user.startedCounts,
                createdAt: createdAt,
                totalLifetimePlays: totalLifetimePlays,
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
      startedCounts: startedCounts,
      sortedGames: sortedGames.map(([game, count]) => ({
        game,
        plays: count,
        percentage:
          totalPlays > 0 ? ((count / totalPlays) * 100).toFixed(1) : 0,
      })),
      users: userStats.map(user => ({
        name: user.name,
        userId: user.userId,
        totalPlays: user.totalPlays,
        gameCounts: user.gameCounts,
        allStartedCount: user.allStartedCount,
        startedCounts: user.startedCounts,
        createdAt: user.createdAt,
        totalLifetimePlays: user.totalLifetimePlays,
      })),
    };

    // Add daily breakdowns if date range
    if (startDate !== endDate && Object.keys(dailyOutput).length > 0) {
      output.dailyBreakdowns = dailyOutput;
    }

    const outputFile = `/Users/firashmedi/f1-widgi/analytics/game-breakdown-${dateStr}.json`;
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
