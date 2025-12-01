/**
 * Script to update the next race schedule in Firebase
 * Updates widgets.raceSchedule with Abu Dhabi Grand Prix data
 *
 * Usage:
 *   node scripts/update-race-schedule-firebase.js [--test] [--auth-token <token>]
 *
 * Options:
 *   --test              Use the test database instead of production
 *   --auth-token <token> Firebase auth token (if database requires authentication)
 *
 * Note: If your Firebase database requires authentication, you'll need to provide
 * an auth token. You can get one from Firebase Console > Project Settings > Service Accounts
 * or use Firebase Admin SDK with a service account key.
 */

const https = require('https');
const fs = require('fs');
const path = require('path');

// Firebase configuration
const FIREBASE_CONFIG = {
  production: {
    databaseURL:
      'https://widgis-default-rtdb.europe-west1.firebasedatabase.app/',
  },
  test: {
    databaseURL: 'https://widgis-test.europe-west1.firebasedatabase.app/',
  },
};

// Parse command line arguments
const args = process.argv.slice(2);
const useTest = args.includes('--test');
const authTokenIndex = args.indexOf('--auth-token');
const authToken =
  authTokenIndex !== -1 && args[authTokenIndex + 1]
    ? args[authTokenIndex + 1]
    : null;

// Get race schedule data from data.json
const dataJsonPath = path.join(__dirname, '../src/assets/data.json');
const dataJson = JSON.parse(fs.readFileSync(dataJsonPath, 'utf8'));
const raceSchedule = dataJson.widgets?.raceSchedule;

if (!raceSchedule) {
  console.error('❌ Error: raceSchedule not found in data.json');
  process.exit(1);
}

// Determine which database to use
const config = useTest ? FIREBASE_CONFIG.test : FIREBASE_CONFIG.production;
const dbType = useTest ? 'TEST' : 'PRODUCTION';

console.log(`\n🚀 Updating race schedule in Firebase (${dbType} database)`);
console.log(`📍 Database URL: ${config.databaseURL}`);
console.log(
  `🏁 Race: ${raceSchedule.track_name} (Race #${raceSchedule.race_number})`
);
console.log(`📅 Event: ${raceSchedule.event_interval}\n`);

// Firebase REST API endpoint
let urlPath = `${config.databaseURL}widgets/raceSchedule.json`;
if (authToken) {
  urlPath += `?auth=${authToken}`;
}
const url = new URL(urlPath);

// Make PUT request to update the race schedule
const options = {
  hostname: url.hostname,
  port: 443,
  path: url.pathname + url.search,
  method: 'PUT',
  headers: {
    'Content-Type': 'application/json',
  },
};

if (authToken) {
  console.log('🔐 Using authentication token');
}

const requestData = JSON.stringify(raceSchedule);

const req = https.request(options, res => {
  let responseData = '';

  res.on('data', chunk => {
    responseData += chunk;
  });

  res.on('end', () => {
    if (res.statusCode >= 200 && res.statusCode < 300) {
      console.log('✅ Successfully updated race schedule in Firebase!');
      console.log(`📊 Response: ${responseData.substring(0, 200)}...`);
      console.log('\n✨ Race schedule updated:');
      console.log(`   Track: ${raceSchedule.track_name}`);
      console.log(`   Country: ${raceSchedule.country}`);
      console.log(`   Circuit: ${raceSchedule.circuit_short_name}`);
      console.log(`   Event Interval: ${raceSchedule.event_interval}`);
      console.log(`   Race Number: ${raceSchedule.race_number}`);
      console.log(
        `   Race Time: ${raceSchedule.race_time.date_start} - ${raceSchedule.race_time.date_end}`
      );
    } else {
      console.error(`❌ Error: HTTP ${res.statusCode}`);
      console.error(`Response: ${responseData}`);
      process.exit(1);
    }
  });
});

req.on('error', error => {
  console.error('❌ Request error:', error.message);
  process.exit(1);
});

req.write(requestData);
req.end();
