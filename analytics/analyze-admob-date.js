const fs = require('fs');
const path = require('path');

// Read the CSV file - UTF-16 encoding
const csvPath = path.join(__dirname, 'admob-report-dec.csv');
let csvContent;
try {
  csvContent = fs.readFileSync(csvPath, 'utf16le');
} catch (e) {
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
const dateIdx = headers.indexOf('Date');
const adUnitIdx = headers.indexOf('Ad unit');
const earningsIdx = headers.indexOf('Estimated earnings (USD)');
const eCPMIdx = headers.indexOf('Observed eCPM (USD)');
const impressionsIdx = headers.indexOf('Impressions');

// Target date
const targetDate = '2025-12-04';

// Filter and analyze data for December 4th
const flsData = [];
const bannerData = [];

for (let i = 1; i < lines.length; i++) {
  const row = lines[i].split('\t');
  const date = row[dateIdx]?.trim();
  const adUnit = row[adUnitIdx]?.trim();

  if (date !== targetDate) continue;

  const earningsStr = row[earningsIdx]?.trim() || '0';
  const eCPMStr = row[eCPMIdx]?.trim() || '0';
  const impressionsStr = row[impressionsIdx]?.trim() || '0';

  const earnings = parseFloat(earningsStr) || 0;
  const eCPM = parseFloat(eCPMStr) || 0;
  const impressions = parseInt(impressionsStr) || 0;

  // Only include rows with actual impressions and eCPM data
  if (impressions > 0 && eCPM > 0 && !isNaN(eCPM)) {
    if (adUnit === 'fls-post-game') {
      flsData.push({
        earnings,
        eCPM,
        impressions,
        country: row[headers.indexOf('Country')]?.trim() || 'Unknown',
      });
    } else if (adUnit === 'banner-post-game') {
      bannerData.push({
        earnings,
        eCPM,
        impressions,
        country: row[headers.indexOf('Country')]?.trim() || 'Unknown',
      });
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
      weightedAvgECPM: 0,
      simpleAvgECPM: 0,
    };
  }

  const totalEarnings = data.reduce((sum, d) => sum + d.earnings, 0);
  const totalImpressions = data.reduce((sum, d) => sum + d.impressions, 0);

  // Calculate weighted average eCPM
  const weightedECPM =
    data.reduce((sum, d) => {
      return sum + d.eCPM * d.impressions;
    }, 0) / totalImpressions;

  // Simple average eCPM
  const avgECPM = data.reduce((sum, d) => sum + d.eCPM, 0) / data.length;

  return {
    adType,
    totalRows: data.length,
    totalEarnings: totalEarnings.toFixed(4),
    totalImpressions,
    weightedAvgECPM: weightedECPM.toFixed(4),
    simpleAvgECPM: avgECPM.toFixed(4),
    data: data,
  };
}

const flsStats = calculateStats(flsData, 'FLS (Full-Screen)');
const bannerStats = calculateStats(bannerData, 'Banner');

// Display results
console.log('='.repeat(60));
console.log(`ADMOB REPORT ANALYSIS - ${targetDate}`);
console.log('='.repeat(60));
console.log('\n');

console.log('FLS (Full-Screen) Ads:');
console.log('-'.repeat(60));
console.log(`Total data points: ${flsStats.totalRows}`);
console.log(`Total earnings: $${flsStats.totalEarnings}`);
console.log(`Total impressions: ${flsStats.totalImpressions.toLocaleString()}`);
console.log(`Weighted average eCPM: $${flsStats.weightedAvgECPM}`);
console.log(`Simple average eCPM: $${flsStats.simpleAvgECPM}`);
if (flsStats.data.length > 0) {
  console.log('\nBreakdown by country:');
  flsStats.data.forEach(d => {
    console.log(
      `  ${d.country}: $${d.eCPM.toFixed(2)} eCPM, ${
        d.impressions
      } impressions, $${d.earnings.toFixed(4)} earnings`
    );
  });
}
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
if (bannerStats.data.length > 0) {
  console.log('\nBreakdown by country:');
  bannerStats.data.forEach(d => {
    console.log(
      `  ${d.country}: $${d.eCPM.toFixed(2)} eCPM, ${
        d.impressions
      } impressions, $${d.earnings.toFixed(4)} earnings`
    );
  });
}
console.log('\n');

console.log('='.repeat(60));
console.log('SUMMARY');
console.log('='.repeat(60));
console.log(`FLS weighted eCPM: $${flsStats.weightedAvgECPM}`);
console.log(`Banner weighted eCPM: $${bannerStats.weightedAvgECPM}`);
console.log('='.repeat(60));
