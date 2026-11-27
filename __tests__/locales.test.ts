import ar from '../src/locales/ar.json';
import en from '../src/locales/en.json';
import es from '../src/locales/es.json';
import fr from '../src/locales/fr.json';
import id from '../src/locales/id.json';
import pt from '../src/locales/pt.json';
import tr from '../src/locales/tr.json';

// Same list as src/config/i18n.ts.
const LOCALES: Record<string, unknown> = {
  'ar.json': ar,
  'en.json': en,
  'es.json': es,
  'fr.json': fr,
  'id.json': id,
  'pt.json': pt,
  'tr.json': tr,
};

// `*.bank.*` keys translate question content whose English text lives in the
// services (cards pass it as defaultValue), so en.json has none of them.
const isBankKey = (key: string) => /\.bank\./.test(key);

// Known gap: these locales lack some UI keys and fall back to English
// (fallbackLng: 'en'). Remove a locale from this list once it is complete.
// A locale listed here may only miss keys under these sections.
const INCOMPLETE_LOCALES = ['es.json', 'id.json', 'pt.json', 'tr.json'];
const KNOWN_MISSING_SECTIONS = [
  'games.f1Bingo.',
  'games.f1Driverle.',
  'games.f1HotCold.',
  'games.f1HigherLower.',
];

const flattenKeys = (obj: unknown, prefix = ''): string[] => {
  if (obj === null || typeof obj !== 'object' || Array.isArray(obj)) {
    return [prefix];
  }
  return Object.entries(obj as Record<string, unknown>).flatMap(([k, v]) =>
    flattenKeys(v, prefix ? `${prefix}.${k}` : k)
  );
};

describe('locales', () => {
  const files = Object.keys(LOCALES);
  const keysByFile: Record<string, string[]> = Object.fromEntries(
    files.map(f => [f, flattenKeys(LOCALES[f]).filter(k => !isBankKey(k))])
  );
  const reference = keysByFile['en.json'];

  it('includes the English reference file', () => {
    expect(reference).toBeDefined();
    expect(reference.length).toBeGreaterThan(0);
  });

  it.each(files.filter(f => f !== 'en.json'))(
    '%s has no keys missing from en.json',
    file => {
      const keys = new Set(reference);
      expect(keysByFile[file].filter(k => !keys.has(k))).toEqual([]);
    }
  );

  it.each(files.filter(f => f !== 'en.json'))(
    '%s has every key of en.json (except known gaps)',
    file => {
      const keys = new Set(keysByFile[file]);
      let missing = reference.filter(k => !keys.has(k));
      if (INCOMPLETE_LOCALES.includes(file)) {
        missing = missing.filter(
          k => !KNOWN_MISSING_SECTIONS.some(s => k.startsWith(s))
        );
      }
      expect(missing).toEqual([]);
    }
  );
});
