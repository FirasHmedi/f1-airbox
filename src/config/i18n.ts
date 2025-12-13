import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import ar from '../locales/ar.json';
import en from '../locales/en.json';
import es from '../locales/es.json';
import fr from '../locales/fr.json';
import id from '../locales/id.json';
import pt from '../locales/pt.json';
import tr from '../locales/tr.json';
import { getAppLanguage } from '../utils/storage';

// Supported languages
const supportedLanguages = ['en', 'es', 'pt', 'fr', 'tr', 'id', 'ar'];

// Get device language code (e.g., 'en', 'es', 'pt')
const getDeviceLanguage = (): string => {
  try {
    // Use Intl API to get device locale (works on both iOS and Android)
    const locale = Intl.DateTimeFormat().resolvedOptions().locale;

    if (!locale) return 'en';

    // Extract language code (first 2 characters, e.g., 'en' from 'en-US')
    const languageCode = locale.split('-')[0].toLowerCase();

    // Check if we support this language
    if (supportedLanguages.includes(languageCode)) {
      return languageCode;
    }

    // Fallback to English if language not supported
    return 'en';
  } catch (error) {
    console.warn('Failed to get device language, using English:', error);
    return 'en';
  }
};

// Initialize i18n synchronously with device language
const deviceLanguage = getDeviceLanguage();
i18n.use(initReactI18next).init({
  compatibilityJSON: 'v4',
  resources: {
    en: {
      translation: en,
    },
    es: {
      translation: es,
    },
    pt: {
      translation: pt,
    },
    fr: {
      translation: fr,
    },
    tr: {
      translation: tr,
    },
    id: {
      translation: id,
    },
    ar: {
      translation: ar,
    },
  },
  lng: deviceLanguage, // Start with device language
  fallbackLng: 'en',
  interpolation: {
    escapeValue: false, // React already escapes values
  },
  react: {
    useSuspense: false,
  },
});

// Load saved language preference and update if different from device language
getAppLanguage()
  .then(savedLanguage => {
    if (savedLanguage && supportedLanguages.includes(savedLanguage)) {
      // User has explicitly chosen a language, use it
      i18n.changeLanguage(savedLanguage);
    }
    // If no saved preference, device language is already set
  })
  .catch(() => {
    // Silently fail if we can't load saved language, device language is already set
  });

export default i18n;
