#!/usr/bin/env node
const fs = require('fs');
const { initializeApp } = require('firebase/app');
const { getDatabase, ref, get } = require('firebase/database');

// Array of random names for new user IDs (all unique)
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
  'Hani1',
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
  'Hani0',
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
  'Sara',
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

// Map to store ID to name mappings
const idToNameMap = new Map();

// Map to store user's latest play date
const userLatestDateMap = new Map();

// Map to store user's initial play date
const userInitialDateMap = new Map();

// Map to store user's total play counts per game
const userPlayCountsMap = new Map();

// Variable to track current game type during processing
let currentGameType = null;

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

// Function to load games data from Firebase
async function loadGamesFromFirebase() {
  try {
    console.log('Loading games data from Firebase Realtime Database...');
    const gamesRef = ref(database, 'games');

    // Add timeout to prevent hanging
    const timeoutPromise = new Promise((_, reject) => {
      setTimeout(
        () => reject(new Error('Firebase request timeout after 30 seconds')),
        30000
      );
    });

    const snapshotPromise = get(gamesRef);
    const snapshot = await Promise.race([snapshotPromise, timeoutPromise]);

    if (snapshot.exists()) {
      console.log('Games data loaded successfully from Firebase');
      return snapshot.val();
    } else {
      throw new Error('No games data found in Firebase');
    }
  } catch (error) {
    console.error('Error loading data from Firebase:', error.message);
    throw error;
  }
}

// Load known mappings directly
function loadExistingMappings() {
  // Known mappings from previous conversions
  const knownMappings = {
    KUwh5lvr: 'Casey',
    Tcehyf4r: 'Finley',
    XE49Rnc7: 'Tatum',
    mM27IqQW: 'Taylor',
    rfUTZKxV: 'Frankie',
    sGLOZfmc: 'Gray',
    IJVqQNbx: 'Aziz',
    '9U5urGyV': 'F-emulator',
    F4zzYg9M: 'Uma',
    iE4PSzqp: 'Ellis',
    GHXGOUMG: 'Minnie',
    U60AMgeg: 'Tonya',
    YMuRKsZi: 'Norma',
    aBA4RLYW: 'Henry',
    u8HqcTjQ: 'Gladys',
    hyWJ8Py5: 'Judith',
    tKvRqaPr: 'Lindsay',
    A6XxxaC4: 'Martha',
    lNodpOzA: 'Autumn',
    gDrDkTXP: 'Susan',
    j7pqsXp7: 'Indigo',
    x3XNgK4S: 'Lois',
    U0DmWNJn: 'Margaret',
    D2XBuf94: 'Hani0',
    iUe65lwh: 'Carmen',
    oOrnSu1w: 'Pauline',
    rVLzCg2j: 'Jordan',
    wZZ6c0TQ: 'Jeanne',
    U4t3t33Z: 'Ida',
    N6PrXnF2: 'Lenora',
    VvmCVhOE: 'Hani1',
    kThGVWBw: 'Aurora',
    nWGShkF7: 'Altagracia',
    '46yQMvnA': 'Carmen1',
  };

  // Load the known mappings
  for (const [id, name] of Object.entries(knownMappings)) {
    idToNameMap.set(id, name);
  }

  console.log('Loaded known ID to name mappings');
}

function generateRandomName(id) {
  if (!idToNameMap.has(id)) {
    // Get all existing names (both from knownMappings and already generated)
    const existingNames = new Set(Array.from(idToNameMap.values()));

    // Find a name that doesn't exist in knownMappings or already generated
    let name;
    let attempts = 0;
    do {
      const randomIndex = Math.floor(Math.random() * randomNames.length);
      const baseName = randomNames[randomIndex];

      // Add a number suffix if we've used this name before
      name = baseName;
      let counter = 1;
      while (existingNames.has(name)) {
        name = `${baseName}${counter}`;
        counter++;
      }
      attempts++;
    } while (existingNames.has(name) && attempts < 100);

    idToNameMap.set(id, name);
    console.log(`Generated new name for ID ${id}: ${name}`);
    console.log(`Add this mapping to knownMappings: ${id}: '${name}',`);
  }
  return idToNameMap.get(id);
}

function convertTimestampToDate(timestamp) {
  // The timestamps appear to be in milliseconds since epoch
  // Create date object directly from the timestamp
  const date = new Date(timestamp);

  // Add 2 hours to the time
  const adjustedDate = new Date(date.getTime() + 2 * 60 * 60 * 1000);

  // Format as DD HH:MM (removing year, month, seconds, and milliseconds)
  const day = String(adjustedDate.getUTCDate()).padStart(2, '0');
  const hours = String(adjustedDate.getUTCHours()).padStart(2, '0');
  const minutes = String(adjustedDate.getUTCMinutes()).padStart(2, '0');

  return `${day} ${hours}:${minutes}`;
}

function getCurrentGameType() {
  return currentGameType;
}

function processGameData(data, gameType = null) {
  if (typeof data === 'object' && data !== null) {
    if (Array.isArray(data)) {
      return data.map(item => processGameData(item, gameType));
    } else {
      const result = {};
      for (const [key, value] of Object.entries(data)) {
        if (key === 'timestamp' && typeof value === 'number') {
          // Convert timestamp to date and store only in date field
          // Remove the original timestamp field
          result.date = convertTimestampToDate(value);
        } else if (key === 'users' && typeof value === 'object') {
          // Convert user IDs to names in the users object
          const usersWithNames = {};
          for (const [userId, userData] of Object.entries(value)) {
            const userName = generateRandomName(userId);
            const processedUserData = processGameData(userData, gameType);
            usersWithNames[userName] = processedUserData;

            // Track latest play date and play count for this user
            if (Array.isArray(processedUserData)) {
              const playCount = processedUserData.length;

              // Update play count for this user
              if (!userPlayCountsMap.has(userName)) {
                userPlayCountsMap.set(userName, {});
              }
              const userCounts = userPlayCountsMap.get(userName);
              userCounts[gameType] = playCount;

              // Track latest and initial play dates
              for (const entry of processedUserData) {
                if (entry.date) {
                  const currentLatest = userLatestDateMap.get(userName);
                  const currentInitial = userInitialDateMap.get(userName);

                  // Update latest date
                  if (!currentLatest || entry.date > currentLatest) {
                    userLatestDateMap.set(userName, entry.date);
                  }

                  // Update initial date (earliest date)
                  if (!currentInitial || entry.date < currentInitial) {
                    userInitialDateMap.set(userName, entry.date);
                  }
                }
              }
            }
          }
          result[key] = usersWithNames;

          // Add user summary for this game
          const userNames = Object.keys(usersWithNames);
          result.userSummary = {
            userCount: userNames.length,
            users: userNames,
          };
        } else {
          result[key] = processGameData(value, gameType);
        }
      }
      return result;
    }
  }
  return data;
}

async function main() {
  // Generate date and time for filename
  const now = new Date();
  const day = String(now.getDate()).padStart(2, '0');
  const hour = String(now.getHours()).padStart(2, '0');
  const minute = String(now.getMinutes()).padStart(2, '0');
  const dateTimeString = `${day}-${hour}-${minute}`;
  const outputFile = `/Users/firashmedi/f1-widgi/analytics/game-data-${dateTimeString}.json`;

  try {
    // Load existing mappings first
    loadExistingMappings();

    // Load games data from Firebase
    const gameData = await loadGamesFromFirebase();

    // Process the data to convert timestamps and user IDs
    const convertedData = {};

    // Process each game type separately to track play counts
    for (const [gameType, gameTypeData] of Object.entries(gameData)) {
      if (gameType !== 'globalUserSummary') {
        currentGameType = gameType;
        convertedData[gameType] = processGameData(gameTypeData, gameType);

        // Add total play count for this game
        const totalPlays = Object.values(
          convertedData[gameType].users || {}
        ).reduce((sum, userPlays) => {
          if (Array.isArray(userPlays)) {
            return sum + userPlays.length;
          }
          return sum;
        }, 0);

        convertedData[gameType].totalPlays = totalPlays;
      }
    }

    // Add global user summary after processing all games
    const allUserNames = Array.from(idToNameMap.values());

    // Create userLatestDates sorted by date (most recent first) with play counts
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
        return b.latestDate.localeCompare(a.latestDate); // Most recent first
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
    for (const [gameType, gameData] of Object.entries(convertedData)) {
      if (gameData.totalPlays !== undefined) {
        gameTotals[gameType] = gameData.totalPlays;
      }
    }

    // Create new object with summary first
    const finalData = {
      summary: {
        totalUniqueUsers: allUserNames.length,
        allUsers: allUserNames.sort(),
        userLatestDates: userLatestDates,
        gameTotals: gameTotals,
      },
    };

    // Add all game data after globalUserSummary
    for (const [key, value] of Object.entries(convertedData)) {
      finalData[key] = value;
    }

    // Replace convertedData with finalData
    Object.assign(convertedData, finalData);

    console.log(
      'Timestamps removed, dates converted to readable format, and user IDs converted to names'
    );

    // Write to a new file
    fs.writeFileSync(outputFile, JSON.stringify(finalData, null, 2), 'utf8');

    console.log(`Converted data saved to ${outputFile}`);

    // Show ID to name mappings
    console.log('\nUser ID to Name Mappings:');
    for (const [id, name] of idToNameMap.entries()) {
      console.log(`${id} -> ${name}`);
    }

    // Show summary
    console.log('\nSummary:');
    console.log(`Total unique users: ${allUserNames.length}`);
    console.log(`All users: ${allUserNames.sort().join(', ')}`);
    console.log('\nGame Totals:');
    for (const [gameType, totalPlays] of Object.entries(gameTotals)) {
      console.log(`${gameType}: ${totalPlays} total plays`);
    }
    console.log('\nUser Play Dates and Play Counts:');
    for (const userName of allUserNames.sort()) {
      const latestDate = userLatestDateMap.get(userName) || 'No data';
      const initialDate = userInitialDateMap.get(userName) || 'No data';
      const playCounts = userPlayCountsMap.get(userName) || {};
      const totalPlays = Object.values(playCounts).reduce(
        (sum, count) => sum + count,
        0
      );
      console.log(
        `${userName}: Latest: ${latestDate}, Initial: ${initialDate} (Total: ${totalPlays} plays)`
      );
      for (const [gameType, count] of Object.entries(playCounts)) {
        console.log(`  ${gameType}: ${count} plays`);
      }
    }

    // Show game-level play counts
    console.log('\nGame-Level Play Counts:');
    for (const [gameType, gameData] of Object.entries(convertedData)) {
      if (
        gameType !== 'globalUserSummary' &&
        gameData.totalPlays !== undefined
      ) {
        console.log(`${gameType}: ${gameData.totalPlays} total plays`);
      }
    }

    // Show a sample of the conversion
    console.log('\nSample conversion:');
    const sampleTimestamp = 1760773202868;
    const sampleDate = convertTimestampToDate(sampleTimestamp);
    console.log(`Timestamp: ${sampleTimestamp}`);
    console.log(`Converted to date: ${sampleDate}`);

    // Show what year this actually is
    const sampleDateObj = new Date(sampleTimestamp);
    console.log(`Year: ${sampleDateObj.getFullYear()}`);
    console.log(`Month: ${sampleDateObj.getMonth() + 1}`);
    console.log(`Day: ${sampleDateObj.getDate()}`);

    console.log('\nConversion completed successfully!');
    process.exit(0);
  } catch (error) {
    if (error.code === 'ENOENT') {
      console.error(`Error: File not found - ${error.message}`);
    } else if (error instanceof SyntaxError) {
      console.error(`Error: Invalid JSON format - ${error.message}`);
    } else if (error.code === 'auth/network-request-failed') {
      console.error(
        `Error: Firebase network request failed - ${error.message}`
      );
    } else if (error.code === 'auth/permission-denied') {
      console.error(`Error: Firebase permission denied - ${error.message}`);
    } else {
      console.error(`Error: ${error.message}`);
    }
    process.exit(1);
  }
}

if (require.main === module) {
  // Handle process termination gracefully
  process.on('SIGINT', () => {
    console.log('\nScript interrupted by user');
    process.exit(0);
  });

  process.on('SIGTERM', () => {
    console.log('\nScript terminated');
    process.exit(0);
  });

  // Handle uncaught exceptions
  process.on('uncaughtException', error => {
    console.error('Uncaught Exception:', error.message);
    process.exit(1);
  });

  process.on('unhandledRejection', (reason, promise) => {
    console.error('Unhandled Rejection at:', promise, 'reason:', reason);
    process.exit(1);
  });

  main().catch(error => {
    console.error('Script failed:', error.message);
    process.exit(1);
  });
}
