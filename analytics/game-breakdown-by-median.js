#!/usr/bin/env node
/**
 * Game Breakdown by Median Plays Per User
 *
 * Analyzes game data and ranks games by median plays per user,
 * which gives a more accurate picture of typical user engagement
 * (not skewed by power users who play many times).
 *
 * Usage: node analytics/game-breakdown-by-median.js [startDate] [endDate]
 *
 * Date format: MM-DD (e.g., "11-10" for November 10)
 * Default: Nov 10-17 (11-10 to 11-17)
 */

const fs = require('fs');
const path = require('path');

// Get command line arguments for date range
const args = process.argv.slice(2);
const startDate = args[0] || '11-10';
const endDate = args[1] || '11-17';

// Find the most recent game data file
function findLatestGameDataFile() {
  const analyticsDir = path.join(__dirname);
  const files = fs.readdirSync(analyticsDir);

  const gameDataFiles = files
    .filter(file => file.startsWith('game-data-') && file.endsWith('.json'))
    .map(file => ({
      name: file,
      path: path.join(analyticsDir, file),
      mtime: fs.statSync(path.join(analyticsDir, file)).mtime,
    }))
    .sort((a, b) => b.mtime - a.mtime);

  if (gameDataFiles.length === 0) {
    throw new Error('No game data files found in analytics directory');
  }

  return gameDataFiles[0].path;
}

function isDateInRange(dateStr, startDate, endDate) {
  if (!dateStr) return false;

  // Extract date part (MM-DD)
  const dateMatch = dateStr.match(/^(\d{2})-(\d{2})/);
  if (!dateMatch) return false;

  const month = parseInt(dateMatch[1], 10);
  const day = parseInt(dateMatch[2], 10);

  // Parse start and end dates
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

  // Create date objects for comparison using UTC and the current UTC year
  const now = new Date();
  const year = now.getUTCFullYear();
  const date = new Date(Date.UTC(year, month - 1, day));
  const start = new Date(Date.UTC(year, startMonth - 1, startDay));
  const end = new Date(Date.UTC(year, endMonth - 1, endDay, 23, 59, 59, 999));

  return date >= start && date <= end;
}

function calculateStats(userPlayCounts) {
  if (userPlayCounts.length === 0) return null;

  userPlayCounts.sort((a, b) => a - b);
  const totalPlays = userPlayCounts.reduce((sum, count) => sum + count, 0);
  const mean = totalPlays / userPlayCounts.length;

  // Calculate median
  const median =
    userPlayCounts.length % 2 === 0
      ? (userPlayCounts[userPlayCounts.length / 2 - 1] +
          userPlayCounts[userPlayCounts.length / 2]) /
        2
      : userPlayCounts[Math.floor(userPlayCounts.length / 2)];

  // Calculate trimmed mean (remove top 10% and bottom 10% outliers)
  const trimPercent = 0.1;
  const trimCount = Math.floor(userPlayCounts.length * trimPercent);
  const trimmed = userPlayCounts.slice(
    trimCount,
    userPlayCounts.length - trimCount
  );
  const trimmedMean =
    trimmed.length > 0
      ? trimmed.reduce((sum, count) => sum + count, 0) / trimmed.length
      : mean;

  return {
    userCount: userPlayCounts.length,
    totalPlays: totalPlays,
    mean: mean,
    median: median,
    trimmedMean: trimmedMean,
    min: userPlayCounts[0],
    max: userPlayCounts[userPlayCounts.length - 1],
  };
}

function analyzeGameData(data, startDate, endDate) {
  const gameStats = {};

  // Check all game types
  for (const [gameType, gameData] of Object.entries(data)) {
    if (gameType === 'summary') continue;

    if (gameData && gameData.users) {
      const userPlayCounts = [];

      for (const [userName, userPlays] of Object.entries(gameData.users)) {
        if (Array.isArray(userPlays)) {
          const playsInRange = userPlays.filter(play => {
            if (!play.date) return false;

            // Exclude "started" events from median calculations so that
            // totals line up with the main breakdown script.
            const isStarted =
              play.started !== undefined &&
              play.started !== null &&
              play.started !== false &&
              play.started !== 0 &&
              play.started !== '' &&
              Boolean(play.started);
            if (isStarted) return false;

            return isDateInRange(play.date, startDate, endDate);
          });

          if (playsInRange.length > 0) {
            userPlayCounts.push(playsInRange.length);
          }
        }
      }

      if (userPlayCounts.length > 0) {
        const stats = calculateStats(userPlayCounts);
        if (stats) {
          gameStats[gameType] = stats;
        }
      }
    }
  }

  return gameStats;
}

function printBreakdown(gameStats, startDate, endDate) {
  console.log(
    `=== GAME BREAKDOWN FOR ${startDate.toUpperCase()} TO ${endDate.toUpperCase()} ===\n`
  );
  console.log(
    'Games sorted by median plays per user (highest engagement first)\n'
  );
  console.log('Median = more accurate, not skewed by power users\n');

  // Sort games by median (descending), then by total plays as tiebreaker
  const sortedGames = Object.entries(gameStats).sort((a, b) => {
    if (b[1].median !== a[1].median) {
      return b[1].median - a[1].median;
    }
    return b[1].totalPlays - a[1].totalPlays;
  });

  let rank = 1;
  for (const [gameType, stats] of sortedGames) {
    console.log(`${rank}. ${gameType.toUpperCase()}:`);
    console.log(
      `   Median plays per user: ${stats.median.toFixed(2)} (most accurate)`
    );
    console.log(`   Total plays: ${stats.totalPlays}`);
    console.log(`   Users who played: ${stats.userCount}`);
    console.log(`   Mean (can be skewed): ${stats.mean.toFixed(2)}`);
    console.log(
      `   Trimmed mean (removes outliers): ${stats.trimmedMean.toFixed(2)}`
    );
    console.log(`   Range: ${stats.min} - ${stats.max} plays per user`);
    console.log('');
    rank++;
  }

  console.log('=== SUMMARY ===');
  console.log(`Total unique games played: ${sortedGames.length}`);
  const allUsers = new Set();
  sortedGames.forEach(([_, stats]) => {
    // We can't get exact user list from stats, but we can show totals
  });
  console.log(`\n=== TOP 10 GAMES BY MEDIAN PLAYS PER USER ===`);
  sortedGames.slice(0, 10).forEach(([gameType, stats], index) => {
    console.log(
      `${index + 1}. ${gameType.toUpperCase()} - Median: ${stats.median.toFixed(
        2
      )} plays (${stats.userCount} users, ${stats.totalPlays} total plays)`
    );
  });
}

function main() {
  try {
    console.log('Loading game data...\n');
    const gameDataFile = findLatestGameDataFile();
    console.log(`Using file: ${path.basename(gameDataFile)}\n`);

    const data = JSON.parse(fs.readFileSync(gameDataFile, 'utf8'));
    const gameStats = analyzeGameData(data, startDate, endDate);

    printBreakdown(gameStats, startDate, endDate);

    // Optionally save to file
    const outputFile = path.join(
      __dirname,
      `game-breakdown-${startDate.replace(/-/g, '')}-${endDate.replace(
        /-/g,
        ''
      )}.json`
    );

    const output = {
      dateRange: `${startDate} to ${endDate}`,
      games: Object.fromEntries(
        Object.entries(gameStats)
          .sort((a, b) => {
            if (b[1].median !== a[1].median) {
              return b[1].median - a[1].median;
            }
            return b[1].totalPlays - a[1].totalPlays;
          })
          .map(([gameType, stats]) => [
            gameType,
            {
              median: stats.median,
              totalPlays: stats.totalPlays,
              userCount: stats.userCount,
              mean: stats.mean,
              trimmedMean: stats.trimmedMean,
              min: stats.min,
              max: stats.max,
            },
          ])
      ),
    };

    fs.writeFileSync(outputFile, JSON.stringify(output, null, 2), 'utf8');
    console.log(`\nDetailed breakdown saved to: ${path.basename(outputFile)}`);
  } catch (error) {
    console.error('Error:', error.message);
    process.exit(1);
  }
}

if (require.main === module) {
  main();
}

module.exports = { analyzeGameData, calculateStats, isDateInRange };
