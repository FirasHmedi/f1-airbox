const fs = require('fs');
const path = require('path');

// Read the CSV file - try different encodings
const csvPath = path.join(__dirname, 'admob-report-dec.csv');
let csvContent;
try {
  // Try UTF-16 first (common for Excel exports)
  csvContent = fs.readFileSync(csvPath, 'utf16le');
} catch (e) {
  // Fallback to UTF-8
  csvContent = fs.readFileSync(csvPath, 'utf-8');
}

// Remove BOM if present
if (csvContent.charCodeAt(0) === 0xfeff) {
  csvContent = csvContent.slice(1);
}

// Parse CSV
const lines = csvContent.trim().split('\n');
const headers = lines[0].split('\t');

// Find column indices
const adUnitIdx = headers.indexOf('Ad unit');
const earningsIdx = headers.indexOf('Estimated earnings (USD)');
const eCPMIdx = headers.indexOf('Observed eCPM (USD)');
const impressionsIdx = headers.indexOf('Impressions');

// Filter and analyze data
const flsData = [];
const bannerData = [];

for (let i = 1; i < lines.length; i++) {
  const row = lines[i].split('\t');
  const adUnit = row[adUnitIdx];
  const earningsStr = row[earningsIdx]?.trim() || '0';
  const eCPMStr = row[eCPMIdx]?.trim() || '0';
  const impressionsStr = row[impressionsIdx]?.trim() || '0';

  const earnings = parseFloat(earningsStr) || 0;
  const eCPM = parseFloat(eCPMStr) || 0;
  const impressions = parseInt(impressionsStr) || 0;

  // Only include rows with actual impressions and eCPM data
  if (impressions > 0 && eCPM > 0 && !isNaN(eCPM)) {
    if (adUnit === 'fls-post-game') {
      flsData.push({ earnings, eCPM, impressions });
    } else if (adUnit === 'banner-post-game') {
      bannerData.push({ earnings, eCPM, impressions });
    }
  }
}

// Calculate statistics
function calculateStats(data, adType) {
  if (data.length === 0) {
    return {
      adType,
      totalRows: 0,
      totalEarnings: 0,
      totalImpressions: 0,
      avgECPM: 0,
      impressionsPerDollar: 0,
      impressionsPerDayFor1Dollar: 0,
    };
  }

  const totalEarnings = data.reduce((sum, d) => sum + d.earnings, 0);
  const totalImpressions = data.reduce((sum, d) => sum + d.impressions, 0);

  // Calculate weighted average eCPM
  const weightedECPM =
    data.reduce((sum, d) => {
      return sum + d.eCPM * d.impressions;
    }, 0) / totalImpressions;

  // Simple average eCPM (alternative calculation)
  const avgECPM = data.reduce((sum, d) => sum + d.eCPM, 0) / data.length;

  // Impressions needed for $1
  // eCPM = earnings per 1000 impressions
  // So: impressions for $1 = 1000 / eCPM
  const impressionsPerDollar = 1000 / weightedECPM;

  return {
    adType,
    totalRows: data.length,
    totalEarnings: totalEarnings.toFixed(4),
    totalImpressions,
    weightedAvgECPM: weightedECPM.toFixed(4),
    simpleAvgECPM: avgECPM.toFixed(4),
    impressionsPerDollar: impressionsPerDollar.toFixed(0),
    impressionsPerDayFor1Dollar: impressionsPerDollar.toFixed(0),
  };
}

const flsStats = calculateStats(flsData, 'FLS (Full-Screen)');
const bannerStats = calculateStats(bannerData, 'Banner');

// Display results
console.log('='.repeat(60));
console.log('ADMOB REPORT ANALYSIS - DECEMBER 2025');
console.log('='.repeat(60));
console.log('\n');

console.log('FLS (Full-Screen) Ads:');
console.log('-'.repeat(60));
console.log(`Total data points: ${flsStats.totalRows}`);
console.log(`Total earnings: $${flsStats.totalEarnings}`);
console.log(`Total impressions: ${flsStats.totalImpressions.toLocaleString()}`);
console.log(`Weighted average eCPM: $${flsStats.weightedAvgECPM}`);
console.log(`Simple average eCPM: $${flsStats.simpleAvgECPM}`);
console.log(
  `\n📊 Impressions needed for $1: ${flsStats.impressionsPerDollar.toLocaleString()}`
);
console.log(
  `📊 Impressions per day to earn $1: ${flsStats.impressionsPerDayFor1Dollar.toLocaleString()}`
);
console.log('\n');

console.log('Banner Ads:');
console.log('-'.repeat(60));
console.log(`Total data points: ${bannerStats.totalRows}`);
console.log(`Total earnings: $${bannerStats.totalEarnings}`);
console.log(
  `Total impressions: ${bannerStats.totalImpressions.toLocaleString()}`
);
console.log(`Weighted average eCPM: $${bannerStats.weightedAvgECPM}`);
console.log(`Simple average eCPM: $${bannerStats.simpleAvgECPM}`);
console.log(
  `\n📊 Impressions needed for $1: ${bannerStats.impressionsPerDollar.toLocaleString()}`
);
console.log(
  `📊 Impressions per day to earn $1: ${bannerStats.impressionsPerDayFor1Dollar.toLocaleString()}`
);
console.log('\n');

console.log('='.repeat(60));
console.log('SUMMARY');
console.log('='.repeat(60));
console.log(
  `FLS: ${flsStats.impressionsPerDayFor1Dollar.toLocaleString()} impressions/day for $1`
);
console.log(
  `Banner: ${bannerStats.impressionsPerDayFor1Dollar.toLocaleString()} impressions/day for $1`
);
console.log('='.repeat(60));
