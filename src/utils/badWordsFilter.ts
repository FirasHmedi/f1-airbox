/**
 * Bad Words Filter Utility
 * Replaces inappropriate words with asterisks
 */

// Common inappropriate words that should be filtered
const BAD_WORDS = [
  // Strong profanity
  'fuck',
  'fucking',
  'fucked',
  'fucker',
  'fuckers',
  'shit',
  'shitting',
  'shitted',
  'shitter',
  'shitters',
  'bitch',
  'bitches',
  'bitching',
  'bitched',
  'asshole',
  'assholes',
  'ass',
  'asses',
  'damn',
  'damned',
  'damning',
  'hell',
  'hells',

  // Racial slurs and offensive terms
  'nigger',
  'niggers',
  'nigga',
  'niggas',
  'chink',
  'chinks',
  'gook',
  'gooks',
  'kike',
  'kikes',
  'spic',
  'spics',
  'wetback',
  'wetbacks',

  // Sexual content
  'porn',
  'porno',
  'pornography',
  'sex',
  'sexual',
  'sexy',
  'nude',
  'naked',
  'nudes',
  'pussy',
  'pussies',
  'dick',
  'dicks',
  'cock',
  'cocks',
  'penis',
  'penises',
  'vagina',
  'vaginas',
  'boobs',
  'boob',
  'tits',
  'tit',
  'breast',
  'breasts',
  'ass',
  'asses',
  'butt',
  'butts',
  'buttock',
  'buttocks',

  // Violence and threats
  'kill',
  'killing',
  'killed',
  'killer',
  'killers',
  'murder',
  'murdering',
  'murdered',
  'murderer',
  'murderers',
  'suicide',
  'suicidal',
  'suicides',
  'bomb',
  'bombs',
  'bombing',
  'bombed',
  'terrorist',
  'terrorists',
  'terrorism',
  'rape',
  'raping',
  'raped',
  'rapist',
  'rapists',

  // Drugs and alcohol
  'cocaine',
  'coke',
  'heroin',
  'marijuana',
  'weed',
  'alcohol',
  'drunk',
  'drunken',
  'alcoholic',
  'drug',
  'drugs',
  'drugged',
  'drugging',

  // Hate speech
  'hate',
  'hating',
  'hated',
  'hater',
  'haters',
  'nazi',
  'nazis',
  'hitler',
  'fascist',
  'fascists',
  'racist',
  'racists',
  'racism',
  'homophobic',
  'homophobia',
  'transphobic',
  'transphobia',

  // Common variations and misspellings
  'fuk',
  'fuking',
  'fuked',
  'fuker',
  'fukers',
  'shyt',
  'shiting',
  'shited',
  'shiter',
  'shiters',
  'b1tch',
  'b1tches',
  'b1tching',
  'b1tched',
  'a55hole',
  'a55holes',
  'a55',
  'a55es',
  'd4mn',
  'd4mned',
  'd4mning',
  'h3ll',
  'h3lls',

  // Leetspeak variations
  'f*ck',
  'f*cking',
  'f*cked',
  'f*cker',
  'f*ckers',
  'sh*t',
  'sh*tting',
  'sh*tted',
  'sh*tter',
  'sh*tters',
  'b*tch',
  'b*tches',
  'b*tching',
  'b*tched',
  'a*shole',
  'a*sholes',
  'a*s',
  'a*ses',
  'd*mn',
  'd*mned',
  'd*mning',
  'h*ll',
  'h*lls',
];

/**
 * Creates a regex pattern for a word that matches various character substitutions
 * @param word The word to create a pattern for
 * @returns Regex pattern string
 */
function createWordPattern(word: string): string {
  // Replace common character substitutions
  return word
    .replace(/a/gi, '[a@4]')
    .replace(/e/gi, '[e3]')
    .replace(/i/gi, '[i1!]')
    .replace(/o/gi, '[o0]')
    .replace(/s/gi, '[s$5]')
    .replace(/t/gi, '[t7]')
    .replace(/l/gi, '[l1]')
    .replace(/g/gi, '[g9]')
    .replace(/b/gi, '[b6]')
    .replace(/z/gi, '[z2]');
}

/**
 * Filters bad words from text and replaces them with asterisks
 * @param text The text to filter
 * @returns Filtered text with bad words replaced by asterisks
 */
export function filterBadWords(text: string): string {
  if (!text || typeof text !== 'string') {
    return text;
  }

  let filteredText = text;

  // Handle asterisk substitutions FIRST (f*ck, sh*t, etc.)
  const asteriskPatterns = [
    { pattern: /\bf\*ck\b/gi, replacement: '****' },
    { pattern: /\bsh\*t\b/gi, replacement: '****' },
    { pattern: /\bd\*mn\b/gi, replacement: '****' },
    { pattern: /\bh\*ll\b/gi, replacement: '****' },
    { pattern: /\bb\*tch\b/gi, replacement: '*****' },
    { pattern: /\ba\*s\b/gi, replacement: '***' },
    { pattern: /\ba\*shole\b/gi, replacement: '*******' },
  ];

  asteriskPatterns.forEach(({ pattern, replacement }) => {
    filteredText = filteredText.replace(pattern, replacement);
  });

  // Handle common misspellings
  const misspellingPatterns = [
    { pattern: /\bfuk\b/gi, replacement: '***' },
    { pattern: /\bshyt\b/gi, replacement: '****' },
    { pattern: /\bdam\b/gi, replacement: '***' },
  ];

  misspellingPatterns.forEach(({ pattern, replacement }) => {
    filteredText = filteredText.replace(pattern, replacement);
  });

  // Create patterns for all bad words
  const patterns = BAD_WORDS.map(word => ({
    original: word,
    pattern: new RegExp(`\\b${createWordPattern(word)}\\b`, 'gi'),
  }));

  // Replace each bad word with asterisks
  patterns.forEach(({ original, pattern }) => {
    filteredText = filteredText.replace(pattern, match => {
      // Replace with asterisks, maintaining the length of the original word
      return '*'.repeat(original.length);
    });
  });

  // Handle extended words (like "fuuuuck" -> "*******")
  // Use a simpler approach for extended words
  const extendedWords = [
    {
      pattern: /\bf+u+c+k+\b/gi,
      replacement: (match: string) => '*'.repeat(match.length),
    },
    {
      pattern: /\bs+h+i+t+\b/gi,
      replacement: (match: string) => '*'.repeat(match.length),
    },
    {
      pattern: /\bd+a+m+n+\b/gi,
      replacement: (match: string) => '*'.repeat(match.length),
    },
    {
      pattern: /\bh+e+l+l+\b/gi,
      replacement: (match: string) => '*'.repeat(match.length),
    },
    {
      pattern: /\bb+i+t+c+h+\b/gi,
      replacement: (match: string) => '*'.repeat(match.length),
    },
  ];

  extendedWords.forEach(({ pattern, replacement }) => {
    filteredText = filteredText.replace(pattern, replacement);
  });

  return filteredText;
}

/**
 * Checks if text contains any bad words
 * @param text The text to check
 * @returns True if bad words are found, false otherwise
 */
export function containsBadWords(text: string): boolean {
  if (!text || typeof text !== 'string') {
    return false;
  }

  const filteredText = filterBadWords(text);
  return filteredText !== text;
}

/**
 * Gets the count of bad words in text
 * @param text The text to analyze
 * @returns Number of bad words found
 */
export function getBadWordCount(text: string): number {
  if (!text || typeof text !== 'string') {
    return 0;
  }

  const originalText = text;
  const filteredText = filterBadWords(text);

  if (originalText === filteredText) {
    return 0;
  }

  // Count asterisk sequences to estimate bad word count
  const asteriskSequences = filteredText.match(/\*+/g);
  return asteriskSequences ? asteriskSequences.length : 0;
}
