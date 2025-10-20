#!/usr/bin/env node
const fs = require('fs');
const { initializeApp, deleteApp } = require('firebase/app');
const { getDatabase, ref, get } = require('firebase/database');

// Firebase configuration (reuse same app as other analytics script)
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

function parseDateTimeString(dateTimeStr) {
  // Expected: MM-DD HH:MM:SS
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

async function loadAnalyticsFromFirebase() {
  const analyticsRef = ref(database, 'analytics');
  // 30s timeout guard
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

function aggregateAnalytics(raw, usersById) {
  // Build concise output: { [userId]: { info: users[userId] || {}, events: Event[] } }
  const out = {};

  const collectEvents = node => {
    const collected = [];
    const visit = n => {
      if (!n || typeof n !== 'object') return;
      // New format: { dateTime: 'MM-DD HH:MM:SS', screenName: '...' }
      if (typeof n.dateTime === 'string') {
        const parsed = parseDateTimeString(n.dateTime);
        collected.push({
          screenName: n.screenName,
          dateTime: n.dateTime,
          epochMs: parsed.epochMs,
        });
        return;
      }
      // Legacy format with timestamp
      if (typeof n.timestamp === 'number') {
        collected.push({
          ...n,
          dateTime: toDateTimeStringFromEpoch(n.timestamp),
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
      const { epochMs, timestamp, date, time, ...rest } = e;
      return rest;
    });
  };

  if (raw && typeof raw === 'object') {
    for (const [userId, subtree] of Object.entries(raw)) {
      if (!subtree || typeof subtree !== 'object') continue;
      const events = collectEvents(subtree);
      const info = (usersById && usersById[userId]) || {};
      const enrichedInfo = { ...info };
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
      if (typeof enrichedInfo.lastSeen === 'number') {
        enrichedInfo.lastSeen = toDateTimeStringFromEpoch(
          enrichedInfo.lastSeen
        );
      }
      out[userId] = {
        info: enrichedInfo,
        events,
      };
    }
  }

  return out;
}

async function main() {
  try {
    console.log('Loading analytics data from Firebase...');
    const raw = await loadAnalyticsFromFirebase();
    console.log('Loading users data from Firebase (read-only)...');
    const usersById = await loadUsersFromFirebase();
    console.log('Analytics and users data loaded. Aggregating...');
    const report = aggregateAnalytics(raw, usersById);

    const now = new Date();
    const day = String(now.getDate()).padStart(2, '0');
    const hour = String(now.getHours()).padStart(2, '0');
    const minute = String(now.getMinutes()).padStart(2, '0');
    const filePath = `/Users/firashmedi/f1-widgi/analytics/usage-report-${day}-${hour}-${minute}.json`;
    fs.writeFileSync(filePath, JSON.stringify(report, null, 2), 'utf8');
    console.log(`Usage analytics written to ${filePath}`);
    await deleteApp(app);
    process.exit(0);
  } catch (err) {
    console.error('Usage analytics failed:', err.message);
    process.exit(1);
  }
}

if (require.main === module) {
  // Graceful termination similar to convert_games_data.js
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
