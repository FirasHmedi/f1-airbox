#!/usr/bin/env node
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

async function main() {
  try {
    // Load known mappings
    for (const [id, name] of Object.entries(knownMappings)) {
      idToNameMap.set(id, name);
    }
    console.log('Loaded known ID to name mappings');

    const startDate = '11-16';
    const endDate = '11-17';
    console.log(`\n=== ANALYZING USERS WHO PLAYED ON NOV 16-17 ===`);

    const gameData = await loadGamesFromFirebase();
    const usersWhoPlayed = new Set();
    const userGameCounts = new Map();
    const userGameDetails = new Map();

    for (const [gameType, gameTypeData] of Object.entries(gameData)) {
      if (gameType === 'globalUserSummary') continue;

      if (gameTypeData && gameTypeData.users) {
        for (const [userId, userPlays] of Object.entries(gameTypeData.users)) {
          if (Array.isArray(userPlays)) {
            const playsInRange = userPlays.filter(play => {
              if (play.date) {
                return isDateInRange(play.date, startDate, endDate);
              }
              return false;
            });

            if (playsInRange.length > 0) {
              const userName = idToNameMap.has(userId)
                ? idToNameMap.get(userId)
                : generateRandomName(userId);

              usersWhoPlayed.add(userName);

              if (!userGameCounts.has(userName)) {
                userGameCounts.set(userName, {});
                userGameDetails.set(userName, []);
              }

              const counts = userGameCounts.get(userName);
              counts[gameType] = (counts[gameType] || 0) + playsInRange.length;

              userGameDetails.get(userName).push({
                gameType,
                plays: playsInRange.length,
                dates: playsInRange.map(p => p.date).filter(Boolean),
              });
            }
          }
        }
      }
    }

    console.log(`\n=== SUMMARY ===`);
    console.log(
      `Total unique users who played on Nov 16-17: ${usersWhoPlayed.size}`
    );
    console.log(`\n=== USERS WHO PLAYED ===\n`);

    const sortedUsers = Array.from(usersWhoPlayed).sort();
    for (const userName of sortedUsers) {
      const counts = userGameCounts.get(userName);
      const totalPlays = Object.values(counts).reduce(
        (sum, count) => sum + count,
        0
      );
      console.log(`${userName}:`);
      console.log(`  Total plays: ${totalPlays}`);
      console.log(`  Games played:`);
      for (const [gameType, count] of Object.entries(counts)) {
        console.log(`    - ${gameType}: ${count} plays`);
      }
      console.log('');
    }

    const output = {
      dateRange: `${startDate} to ${endDate}`,
      totalUsers: usersWhoPlayed.size,
      users: sortedUsers.map(userName => ({
        name: userName,
        totalPlays: Object.values(userGameCounts.get(userName)).reduce(
          (sum, count) => sum + count,
          0
        ),
        gameCounts: userGameCounts.get(userName),
        gameDetails: userGameDetails.get(userName),
      })),
    };

    const outputFile = `/Users/firashmedi/f1-widgi/analytics/nov-16-17-users.json`;
    fs.writeFileSync(outputFile, JSON.stringify(output, null, 2), 'utf8');
    console.log(`\nDetailed report saved to: ${outputFile}`);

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
