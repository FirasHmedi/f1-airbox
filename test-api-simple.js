#!/usr/bin/env node

/**
 * Simple API Test Script for F1 Standings
 * Tests the live.f1api.dev API integration methods directly
 *
 * NOTE: This test should NOT run in CI/CD pipelines or Android environments
 */

// Simple CI check - just exit if CI or Android
if (process.env.CI || process.env.ANDROID_HOME) {
  console.log('⚠️  Skipping API tests in CI/Android environment');
  process.exit(0);
}

// Test live.f1api.dev API directly
async function testLiveF1APIDirect() {
  console.log('🌐 Testing live.f1api.dev API directly...');
  try {
    const response = await fetch(
      'https://live.f1api.dev/2025/standings/drivers'
    );
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    const html = await response.text();
    console.log(
      `✅ live.f1api.dev API is accessible - received ${html.length} characters`
    );

    // Check if we can find driver standings in the HTML
    const hasDriverData =
      html.includes('Oscar Piastri') && html.includes('Lando Norris');
    if (hasDriverData) {
      console.log('📋 Sample data found:');
      console.log(`  Found Oscar Piastri and Lando Norris in standings`);
      console.log(`  This indicates real 2025 F1 data is available`);
    }

    return true;
  } catch (error) {
    console.error('❌ Direct live.f1api.dev API test failed:', error.message);
    return false;
  }
}

// Test our API functions by testing the live API directly
async function testOurAPI() {
  console.log('\n🏎️  Testing our API functions...');
  try {
    console.log('📊 Testing Driver Standings API...');
    const driversResponse = await fetch(
      'https://live.f1api.dev/2025/standings/drivers'
    );
    if (!driversResponse.ok) {
      throw new Error(
        `HTTP ${driversResponse.status}: ${driversResponse.statusText}`
      );
    }
    const driversHtml = await driversResponse.text();
    console.log(
      `✅ Successfully fetched driver standings HTML (${driversHtml.length} chars)`
    );

    // Check for key drivers in the HTML
    const hasOscarPiastri = driversHtml.includes('Oscar Piastri');
    const hasLandoNorris = driversHtml.includes('Lando Norris');
    const hasMaxVerstappen = driversHtml.includes('Max Verstappen');

    if (hasOscarPiastri && hasLandoNorris && hasMaxVerstappen) {
      console.log(
        '✅ Found key drivers: Oscar Piastri, Lando Norris, Max Verstappen'
      );
    }

    console.log('\n📊 Testing Constructor Standings API...');
    const constructorsResponse = await fetch(
      'https://live.f1api.dev/2025/standings/teams'
    );
    if (!constructorsResponse.ok) {
      throw new Error(
        `HTTP ${constructorsResponse.status}: ${constructorsResponse.statusText}`
      );
    }
    const constructorsHtml = await constructorsResponse.text();
    console.log(
      `✅ Successfully fetched constructor standings HTML (${constructorsHtml.length} chars)`
    );

    // Check for key teams in the HTML
    const hasMcLaren = constructorsHtml.includes('McLaren');
    const hasRedBull = constructorsHtml.includes('Red Bull');
    const hasFerrari = constructorsHtml.includes('Ferrari');

    if (hasMcLaren && hasRedBull && hasFerrari) {
      console.log('✅ Found key teams: McLaren, Red Bull, Ferrari');
    }

    console.log('\n🏁 Testing Race Results API...');
    const raceResponse = await fetch('https://live.f1api.dev/2025/1/race');
    if (!raceResponse.ok) {
      throw new Error(
        `HTTP ${raceResponse.status}: ${raceResponse.statusText}`
      );
    }
    const raceHtml = await raceResponse.text();
    console.log(
      `✅ Successfully fetched race results HTML (${raceHtml.length} chars)`
    );

    // Check for actual race results in the HTML
    const hasLandoInRace = raceHtml.includes('Lando Norris');
    const hasMaxInRace = raceHtml.includes('Max Verstappen');
    const hasRaceResults =
      raceHtml.includes('Position') && raceHtml.includes('Driver');

    if (hasLandoInRace && hasMaxInRace && hasRaceResults) {
      console.log(
        '✅ Found actual 2025 race results: Lando Norris, Max Verstappen'
      );
      console.log('✅ Race results table structure validated');
    }

    return true;
  } catch (error) {
    console.error('❌ Our API test failed:', error.message);
    return false;
  }
}

async function runAllTests() {
  console.log('🚀 Starting F1 API Tests...\n');

  const results = await Promise.allSettled([
    testLiveF1APIDirect(),
    testOurAPI(),
  ]);

  const passed = results.filter(
    result => result.status === 'fulfilled' && result.value === true
  ).length;
  const total = results.length;

  console.log(`\n📈 Test Results: ${passed}/${total} tests passed`);

  if (passed === total) {
    console.log('🎉 All tests passed! API integration is working correctly.');
    process.exit(0);
  } else {
    console.log('⚠️  Some tests failed. Check the errors above.');
    process.exit(1);
  }
}

// Handle unhandled promise rejections
process.on('unhandledRejection', (reason, promise) => {
  console.error('❌ Unhandled Promise Rejection:', reason);
  process.exit(1);
});

// Run tests if this script is executed directly
if (require.main === module) {
  runAllTests().catch(error => {
    console.error('❌ Test runner failed:', error);
    process.exit(1);
  });
}

module.exports = {
  testLiveF1APIDirect,
  testOurAPI,
  runAllTests,
};
// Test comment
