// Tests des règles Realtime Database (émulateur).
// Lancer : npm run test:rules (télécharge l'émulateur au premier lancement).
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { test, before, after, beforeEach } from 'node:test';
import {
  initializeTestEnvironment,
  assertSucceeds,
  assertFails,
} from '@firebase/rules-unit-testing';
import { ref, get, set, child, query, limitToFirst } from 'firebase/database';

let env;
let db;

before(async () => {
  env = await initializeTestEnvironment({
    projectId: 'widgis-rules-test',
    database: {
      rules: readFileSync(
        new URL('../firebase-rules.json', import.meta.url),
        'utf8'
      ),
      host: '127.0.0.1',
      port: 9000,
    },
  });
});
after(async () => env && env.cleanup());

beforeEach(async () => {
  await env.clearDatabase();
  await env.withSecurityRulesDisabled(async ctx => {
    const admin = ctx.database();
    await set(ref(admin), {
      standings: { drivers: { a: 1 } },
      standingsVersion: 3,
      news: { n1: { title: 't' } },
      quotes: { q: 'x' },
      quotesVersion: 1,
      widgets: { drivers: {}, teams: {}, raceSchedule: {} },
      widgetsVersion: 2,
      price: { pro: 4.99 },
      app: { rateLink: 'https://play.google.com' },
      messages: {
        m1: {
          userId: 'u',
          userName: 'n',
          messageText: 'hi',
          timestamp: 1,
          createdAt: 'x',
        },
      },
      discussions: { d1: { t: 'x' } },
      users: {
        dev1: { id: 'dev1', name: 'Speed', createdAt: 'x', totalGamePlays: 2 },
        legacy: { id: 'legacy', userName: 'old', createdAt: 'x', lastSeen: 1 },
      },
      games: { pitStop: { bestPitStop: 2100, users: { dev1: [1, 2] } } },
      'games-analytics': { topRacer: { users: { dev1: [5] } } },
      analytics: { dev1: { e1: { type: 'screen' } } },
      purchases: {
        tok1: {
          purchaseToken: 'tok.1',
          deviceId: 'dev1',
          isActive: true,
          productId: 'pro_version',
          platform: 'android',
          appVersion: '1.0.0',
          purchaseDate: 1,
          timestamp: 1,
        },
      },
    });
  });
  db = env.unauthenticatedContext().database();
});

test('contenu public : lecture oui, écriture non', async () => {
  for (const p of [
    'standings',
    'standingsVersion',
    'news',
    'quotes',
    'quotesVersion',
    'widgets',
    'widgets/drivers',
    'widgetsVersion',
    'price',
    'app/rateLink',
  ]) {
    await assertSucceeds(get(ref(db, p)));
    await assertFails(set(ref(db, p), 'pirate'));
  }
  // lecture comme l'app : get(child(ref(db), path))
  await assertSucceeds(get(child(ref(db), 'price')));
});

test('racine et anciennes données de chat fermées', async () => {
  await assertFails(get(ref(db)));
  await assertFails(set(ref(db), null));
  for (const p of [
    'messages',
    'messages/m1',
    'discussions',
    'reactions',
    'test',
    'inconnu',
  ]) {
    await assertFails(get(ref(db, p)));
    await assertFails(set(ref(db, p), { x: 1 }));
  }
});

test('users : classement lisible, profils écrits, pas de suppression', async () => {
  const snap = await assertSucceeds(get(ref(db, 'users')));
  assert.equal(Object.keys(snap.val()).length, 2);
  await assertSucceeds(
    set(ref(db, 'users/dev2'), {
      id: 'dev2',
      name: 'Turbo',
      createdAt: 'x',
      hasSetUsername: false,
      totalGamePlays: 0,
    })
  );
  await assertSucceeds(
    set(ref(db, 'users/dev1'), {
      id: 'dev1',
      name: 'Rocket',
      createdAt: 'x',
      hasSetUsername: true,
      totalGamePlays: 3,
    })
  );
  await assertSucceeds(set(child(ref(db), 'users/dev1/totalGamePlays'), 4));
  await assertSucceeds(set(ref(db, 'users/legacy/totalGamePlays'), 1));
  await assertFails(set(ref(db, 'users/dev1'), null));
  await assertFails(set(ref(db, 'users'), null));
  await assertFails(set(ref(db, 'users/dev3'), { id: 'autre', name: 'x' }));
  await assertFails(set(ref(db, 'users/dev1/name'), 'x'.repeat(31)));
  await assertFails(set(ref(db, 'users/dev1/totalGamePlays'), -5));
  await assertFails(set(ref(db, 'users/dev1'), 'texte'));
});

test('games : scores et records', async () => {
  await assertSucceeds(get(ref(db, 'games/pitStop/users/dev1')));
  await assertSucceeds(get(ref(db, 'games/pitStop/bestPitStop')));
  await assertSucceeds(set(ref(db, 'games/pitStop/users/dev1'), [1, 2, 3]));
  await assertSucceeds(
    set(ref(db, 'games/simonMemory/users/dev9'), [{ score: 4 }])
  );
  await assertSucceeds(set(ref(db, 'games/pitStop/bestPitStop'), 1900));
  await assertSucceeds(set(ref(db, 'games/reactionGrid/globalBest'), 450));
  await assertFails(set(ref(db, 'games/pitStop/bestPitStop'), 'pirate'));
  await assertFails(set(ref(db, 'games/pitStop/bestPitStop'), null));
  await assertFails(set(ref(db, 'games/pitStop/users'), null));
  await assertFails(set(ref(db, 'games'), null));
});

test('games-analytics : par joueur seulement', async () => {
  await assertSucceeds(get(ref(db, 'games-analytics/topRacer/users/dev1')));
  await assertSucceeds(
    set(ref(db, 'games-analytics/topRacer/users/dev1'), [5, 6])
  );
  await assertFails(get(ref(db, 'games-analytics')));
  await assertFails(get(ref(db, 'games-analytics/topRacer/users')));
});

test('analytics : écriture seule', async () => {
  await assertSucceeds(
    set(ref(db, 'analytics/dev1/e2'), { type: 'game', ts: 1 })
  );
  await assertFails(get(ref(db, 'analytics')));
  await assertFails(get(ref(db, 'analytics/dev1')));
  await assertFails(set(ref(db, 'analytics/dev1/e1'), null));
});

test('purchases : accès par jeton, pas de liste', async () => {
  await assertSucceeds(get(ref(db, 'purchases/tok1')));
  await assertSucceeds(
    set(ref(db, 'purchases/tok2'), {
      purchaseToken: 'tok.2',
      deviceId: 'dev2',
      platform: 'android',
      appVersion: '1.0.0',
      purchaseDate: 1,
      timestamp: 1,
      isActive: true,
      productId: 'pro_version',
    })
  );
  await assertSucceeds(set(ref(db, 'purchases/tok1/isActive'), false));
  await assertFails(get(ref(db, 'purchases')));
  await assertFails(get(query(ref(db, 'purchases'), limitToFirst(1))));
  await assertFails(set(ref(db, 'purchases/tok1'), null));
  await assertFails(set(ref(db, 'purchases/tok3'), { deviceId: 'x' }));
});
