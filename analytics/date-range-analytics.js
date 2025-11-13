#!/usr/bin/env node
const fs = require('fs');
const { initializeApp, deleteApp } = require('firebase/app');
const { getDatabase, ref, get } = require('firebase/database');

// Load known mappings from the original combined_analytics.js file
const path = require('path');
const originalScript = fs.readFileSync(
  path.join(__dirname, 'combined_analytics.js'),
  'utf8'
);

// Extract knownMappings object by finding the const declaration and the closing brace
let knownMappings = {};
try {
  // Find the start of knownMappings
  const startIdx = originalScript.indexOf('const knownMappings = {');
  if (startIdx !== -1) {
    // Find the matching closing brace
    let braceCount = 0;
    let inString = false;
    let stringChar = null;
    let i = startIdx + 'const knownMappings = '.length;

    // Skip the opening brace
    while (i < originalScript.length && originalScript[i] !== '{') i++;
    if (i < originalScript.length) {
      braceCount = 1;
      i++;

      // Find the matching closing brace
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

      // Extract the object content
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

// Map to store all ID to name mappings
const idToNameMap = new Map();

// Firebase configuration
const firebaseConfig = {
  apiKey: 'AIzaSyCqxmDiLQeh9UJSX2c7E9OmpLz_9uOGFS8',
  authDomain: 'widgis.firebaseapp.com',
  databaseURL: 'https://widgis-default-rtdb.europe-west1.firebasedatabase.app/',
  projectId: 'widgis',
  storageBucket: 'widgis.firebasestorage.app',
  messagingSenderId: '924390121565',
  appId: '1:924390121565:android:173522519dd732e36eadb4',
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const database = getDatabase(app);

// Helper function to check if a date string is within range
// Date format: "MM-DD HH:mm:ss" or "MM-DD"
function isDateInRange(dateStr, startDate, endDate) {
  if (!dateStr) return false;

  // Extract date part (MM-DD)
  const dateMatch = dateStr.match(/^(\d{2})-(\d{2})/);
  if (!dateMatch) return false;

  const month = parseInt(dateMatch[1], 10);
  const day = parseInt(dateMatch[2], 10);

  // Parse start and end dates (format: "MM-DD" or "YYYY-MM-DD")
  let startMonth, startDay, endMonth, endDay;

  if (startDate.includes('-') && startDate.length > 5) {
    // Format: "YYYY-MM-DD"
    // eslint-disable-next-line @typescript-eslint/no-unused-vars, no-unused-vars
    const [_year, m, d] = startDate.split('-');
    startMonth = parseInt(m, 10);
    startDay = parseInt(d, 10);
  } else {
    // Format: "MM-DD"
    const [m, d] = startDate.split('-');
    startMonth = parseInt(m, 10);
    startDay = parseInt(d, 10);
  }

  if (endDate.includes('-') && endDate.length > 5) {
    // Format: "YYYY-MM-DD"
    // eslint-disable-next-line @typescript-eslint/no-unused-vars, no-unused-vars
    const [_year, m, d] = endDate.split('-');
    endMonth = parseInt(m, 10);
    endDay = parseInt(d, 10);
  } else {
    // Format: "MM-DD"
    const [m, d] = endDate.split('-');
    endMonth = parseInt(m, 10);
    endDay = parseInt(d, 10);
  }

  // Create date objects for comparison (using current year)
  const now = new Date();
  const year = now.getFullYear();
  const date = new Date(year, month - 1, day);
  const start = new Date(year, startMonth - 1, startDay);
  const end = new Date(year, endMonth - 1, endDay);

  // Include the end date (set to end of day)
  end.setHours(23, 59, 59, 999);

  return date >= start && date <= end;
}

function generateRandomName(id) {
  // Use a simple random name generator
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

function processGameData(
  data,
  gameType = null,
  startDate = null,
  endDate = null
) {
  if (typeof data === 'object' && data !== null) {
    if (Array.isArray(data)) {
      const filtered = data
        .map(item => processGameData(item, gameType, startDate, endDate))
        .filter(item => {
          if (startDate && endDate && item && item.date) {
            return isDateInRange(item.date, startDate, endDate);
          }
          return item !== null && item !== undefined;
        });
      return filtered.length > 0 ? filtered : null;
    } else {
      const result = {};
      for (const [key, value] of Object.entries(data)) {
        if (key === 'timestamp' && typeof value === 'number') {
          result.date = convertTimestampToDate(value);
        } else if (key === 'users' && typeof value === 'object') {
          const usersWithNames = {};
          for (const [userId, userData] of Object.entries(value)) {
            const userName = generateRandomName(userId);
            const processed = processGameData(
              userData,
              gameType,
              startDate,
              endDate
            );
            if (processed !== null && processed !== undefined) {
              // Check if processed data has any entries
              if (Array.isArray(processed)) {
                if (processed.length > 0) {
                  usersWithNames[userName] = processed;
                }
              } else if (
                typeof processed === 'object' &&
                Object.keys(processed).length > 0
              ) {
                usersWithNames[userName] = processed;
              } else if (processed) {
                usersWithNames[userName] = processed;
              }
            }
          }
          if (Object.keys(usersWithNames).length > 0) {
            result[key] = usersWithNames;
          }
        } else {
          const processed = processGameData(
            value,
            gameType,
            startDate,
            endDate
          );
          if (processed !== null && processed !== undefined) {
            result[key] = processed;
          }
        }
      }
      return Object.keys(result).length > 0 ? result : null;
    }
  }
  return data;
}

function parseDateTimeString(dateTimeStr) {
  const now = new Date();
  const year = now.getUTCFullYear();
  const m =
    dateTimeStr &&
    dateTimeStr.match(
      /^([0-1]?\d)-([0-3]?\d)\s+([0-2]?\d):([0-5]?\d):([0-5]?\d)$/
    );
  if (!m) return { date: null, time: null, epochMs: null };
  const [, MM, DD, HH, mm, SS] = m;
  const iso = `${year}-${String(MM).padStart(2, '0')}-${String(DD).padStart(
    2,
    '0'
  )}T${String(HH).padStart(2, '0')}:${String(mm).padStart(2, '0')}:${String(
    SS
  ).padStart(2, '0')}Z`;
  const d = new Date(iso);
  return {
    date: `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(
      2,
      '0'
    )}-${String(d.getUTCDate()).padStart(2, '0')}`,
    time: `${String(d.getUTCHours()).padStart(2, '0')}:${String(
      d.getUTCMinutes()
    ).padStart(2, '0')}:${String(d.getUTCSeconds()).padStart(2, '0')}`,
    epochMs: d.getTime(),
  };
}

function toDateTimeStringFromEpoch(epochMs) {
  const d = new Date(epochMs);
  const MM = String(d.getUTCMonth() + 1).padStart(2, '0');
  const DD = String(d.getUTCDate()).padStart(2, '0');
  const HH = String(d.getUTCHours()).padStart(2, '0');
  const mm = String(d.getUTCMinutes()).padStart(2, '0');
  const SS = String(d.getUTCSeconds()).padStart(2, '0');
  return `${MM}-${DD} ${HH}:${mm}:${SS}`;
}

function aggregateAnalytics(raw, usersById, startDate = null, endDate = null) {
  const out = {};
  let totalEvents = 0;
  let earliestEvent = null;
  let latestEvent = null;

  const collectEvents = node => {
    const collected = [];
    const visit = n => {
      if (!n || typeof n !== 'object') return;
      if (typeof n.dateTime === 'string') {
        const parsed = parseDateTimeString(n.dateTime);
        if (startDate && endDate && parsed.date) {
          if (!isDateInRange(parsed.date, startDate, endDate)) {
            return;
          }
        }
        collected.push({
          screenName: n.screenName,
          dateTime: n.dateTime,
          epochMs: parsed.epochMs,
        });
        return;
      }
      if (typeof n.timestamp === 'number') {
        const dateTimeStr = toDateTimeStringFromEpoch(n.timestamp);
        const parsed = parseDateTimeString(dateTimeStr);
        if (startDate && endDate && parsed.date) {
          if (!isDateInRange(parsed.date, startDate, endDate)) {
            return;
          }
        }
        collected.push({
          ...n,
          dateTime: dateTimeStr,
          epochMs: n.timestamp,
        });
        return;
      }
      for (const v of Object.values(n)) visit(v);
    };
    visit(node);
    collected.sort((a, b) => {
      if (a.epochMs != null && b.epochMs != null) return a.epochMs - b.epochMs;
      if (a.dateTime && b.dateTime) return a.dateTime.localeCompare(b.dateTime);
      return 0;
    });
    return collected.map(e => {
       
      const {
        epochMs: _epochMs,
        timestamp: _timestamp,
        date: _date,
        time: _time,
        ...rest
      } = e;
      return rest;
    });
  };

  if (raw && typeof raw === 'object') {
    for (const [userId, subtree] of Object.entries(raw)) {
      if (!subtree || typeof subtree !== 'object') continue;
      const events = collectEvents(subtree);
      if (events.length === 0) continue; // Skip users with no events in range

      const info = (usersById && usersById[userId]) || {};
      const enrichedInfo = { ...info };

      delete enrichedInfo.lastSeen;

      if (typeof enrichedInfo.createdAt === 'number') {
        enrichedInfo.createdAt = toDateTimeStringFromEpoch(
          enrichedInfo.createdAt
        );
      }
      if (typeof enrichedInfo.createAt === 'number') {
        enrichedInfo.createAt = toDateTimeStringFromEpoch(
          enrichedInfo.createAt
        );
      }

      const userName = idToNameMap.has(userId)
        ? idToNameMap.get(userId)
        : userId;

      out[userName] = {
        info: enrichedInfo,
        events,
      };

      totalEvents += events.length;

      if (events.length > 0) {
        const firstEvent = events[0];
        const lastEvent = events[events.length - 1];

        if (!earliestEvent || firstEvent.dateTime < earliestEvent) {
          earliestEvent = firstEvent.dateTime;
        }
        if (!latestEvent || lastEvent.dateTime > latestEvent) {
          latestEvent = lastEvent.dateTime;
        }
      }
    }
  }

  const userCount = Object.keys(out).length;
  const summary = {
    totalUsers: userCount,
    totalEvents: totalEvents,
    firstEventTime: earliestEvent,
    lastEventTime: latestEvent,
    dateRange:
      startDate && endDate ? `${startDate} to ${endDate}` : 'All dates',
    users: Object.keys(out).map(userName => ({
      name: userName,
      eventCount: out[userName].events.length,
      createdAt:
        out[userName].info.createdAt ||
        out[userName].info.createAt ||
        'Unknown',
      lastEventTime:
        out[userName].events.length > 0
          ? out[userName].events[out[userName].events.length - 1].dateTime
          : 'No events',
    })),
  };

  return {
    summary,
    ...out,
  };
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

async function loadAnalyticsFromFirebase() {
  const analyticsRef = ref(database, 'analytics');
  const timeout = new Promise((_, reject) =>
    setTimeout(
      () => reject(new Error('Firebase request timeout after 30 seconds')),
      30000
    )
  );
  const snap = await Promise.race([get(analyticsRef), timeout]);
  if (!snap.exists()) throw new Error('No analytics data found');
  return snap.val();
}

async function loadUsersFromFirebase() {
  const usersRef = ref(database, 'users');
  const timeout = new Promise((_, reject) =>
    setTimeout(
      () => reject(new Error('Firebase request timeout after 30 seconds')),
      30000
    )
  );
  const snap = await Promise.race([get(usersRef), timeout]);
  if (!snap.exists()) return {};
  return snap.val();
}

async function generateReport(startDate, endDate, reportName) {
  console.log(`\n=== GENERATING REPORT: ${reportName} ===`);
  console.log(`Date range: ${startDate} to ${endDate}`);

  const gameDataFile = `/Users/firashmedi/f1-widgi/analytics/game-data-${reportName}.json`;
  const usageReportFile = `/Users/firashmedi/f1-widgi/analytics/usage-report-${reportName}.json`;

  try {
    // Process games data
    console.log('Processing games data...');
    const gameData = await loadGamesFromFirebase();
    const convertedData = {};
    const playerNames = new Set();
    const userLatestDateMap = new Map();
    const userInitialDateMap = new Map();
    const userPlayCountsMap = new Map();

    for (const [gameType, gameTypeData] of Object.entries(gameData)) {
      if (gameType !== 'globalUserSummary') {
        const processed = processGameData(
          gameTypeData,
          gameType,
          startDate,
          endDate
        );
        if (processed && Object.keys(processed).length > 0) {
          convertedData[gameType] = processed;

          // Track play counts and dates for summary
          if (convertedData[gameType].users) {
            for (const [userName, userPlays] of Object.entries(
              convertedData[gameType].users
            )) {
              if (Array.isArray(userPlays) && userPlays.length > 0) {
                playerNames.add(userName);

                if (!userPlayCountsMap.has(userName)) {
                  userPlayCountsMap.set(userName, {});
                }
                const userCounts = userPlayCountsMap.get(userName);
                userCounts[gameType] = userPlays.length;

                for (const entry of userPlays) {
                  if (entry.date) {
                    const currentLatest = userLatestDateMap.get(userName);
                    const currentInitial = userInitialDateMap.get(userName);

                    if (!currentLatest || entry.date > currentLatest) {
                      userLatestDateMap.set(userName, entry.date);
                    }

                    if (!currentInitial || entry.date < currentInitial) {
                      userInitialDateMap.set(userName, entry.date);
                    }
                  }
                }
              }
            }
          }
        }
      }
    }

    // Create summary object
    const allUserNames = Array.from(playerNames);
    const sortedUsersByDate = allUserNames
      .map(userName => ({
        name: userName,
        latestDate: userLatestDateMap.get(userName) || 'No data',
        initialDate: userInitialDateMap.get(userName) || 'No data',
        playCounts: userPlayCountsMap.get(userName) || {},
        totalPlays: Object.values(userPlayCountsMap.get(userName) || {}).reduce(
          (sum, count) => sum + count,
          0
        ),
      }))
      .sort((a, b) => {
        if (a.latestDate === 'No data') return 1;
        if (b.latestDate === 'No data') return -1;
        return b.latestDate.localeCompare(a.latestDate);
      });

    const userLatestDates = {};
    for (const user of sortedUsersByDate) {
      userLatestDates[user.name] = {
        latestDate: user.latestDate,
        initialDate: user.initialDate,
        playCounts: user.playCounts,
        totalPlays: user.totalPlays,
      };
    }

    // Calculate total plays for each game
    const gameTotals = {};
    for (const [gameType, gameTypeData] of Object.entries(convertedData)) {
      if (gameTypeData.users) {
        const totalPlays = Object.values(gameTypeData.users).reduce(
          (sum, userPlays) => {
            if (Array.isArray(userPlays)) {
              return sum + userPlays.length;
            }
            return sum;
          },
          0
        );
        gameTotals[gameType] = totalPlays;
      }
    }

    // Create final game data with summary
    const finalGameData = {
      summary: {
        totalUniqueUsers: allUserNames.length,
        allUsers: allUserNames.sort(),
        userLatestDates: userLatestDates,
        gameTotals: gameTotals,
        dateRange: `${startDate} to ${endDate}`,
      },
      ...convertedData,
    };

    fs.writeFileSync(
      gameDataFile,
      JSON.stringify(finalGameData, null, 2),
      'utf8'
    );
    console.log(`Game data saved to ${gameDataFile}`);

    // Process usage analytics
    console.log('Processing usage analytics...');
    const rawAnalytics = await loadAnalyticsFromFirebase();
    const usersById = await loadUsersFromFirebase();
    const usageReport = aggregateAnalytics(
      rawAnalytics,
      usersById,
      startDate,
      endDate
    );

    fs.writeFileSync(
      usageReportFile,
      JSON.stringify(usageReport, null, 2),
      'utf8'
    );
    console.log(`Usage analytics written to ${usageReportFile}`);

    return { gameDataFile, usageReportFile };
  } catch (error) {
    console.error(`Error generating report ${reportName}:`, error.message);
    throw error;
  }
}

async function main() {
  try {
    // Load known mappings
    for (const [id, name] of Object.entries(knownMappings)) {
      idToNameMap.set(id, name);
    }
    console.log('Loaded known ID to name mappings');

    // Generate report for Nov 9-13
    const report1 = await generateReport('11-09', '11-13', 'nov-9-13-2024');

    // Generate report for Nov 12-13
    const report2 = await generateReport('11-12', '11-13', 'nov-12-13-2024');

    console.log('\n=== ALL REPORTS COMPLETED SUCCESSFULLY ===');
    console.log(`\nReport 1 (Nov 9-13):`);
    console.log(`- Game data: ${report1.gameDataFile}`);
    console.log(`- Usage report: ${report1.usageReportFile}`);
    console.log(`\nReport 2 (Nov 12-13):`);
    console.log(`- Game data: ${report2.gameDataFile}`);
    console.log(`- Usage report: ${report2.usageReportFile}`);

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

  process.on('SIGTERM', async () => {
    console.log('\nScript terminated');
    try {
      await deleteApp(app);
    } catch (_) {}
    process.exit(0);
  });

  process.on('uncaughtException', async error => {
    console.error('Uncaught Exception:', error.message);
    try {
      await deleteApp(app);
    } catch (_) {}
    process.exit(1);
  });

  process.on('unhandledRejection', async (reason, promise) => {
    console.error('Unhandled Rejection at:', promise, 'reason:', reason);
    try {
      await deleteApp(app);
    } catch (_) {}
    process.exit(1);
  });

  main().catch(async error => {
    console.error('Script failed:', error.message);
    try {
      await deleteApp(app);
    } catch (_) {}
    process.exit(1);
  });
}
