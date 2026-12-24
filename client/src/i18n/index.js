import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import en from './locales/en.json';
import hi from './locales/hi.json';
import ar from './locales/ar.json';
import ur from './locales/ur.json';

// Arabic and Urdu are right-to-left — kept in sync with <html dir> by useLanguageDirection().
export const RTL_LANGUAGES = ['ar', 'ur'];

export const LANGUAGES = [
  { code: 'en', label: 'English' },
  { code: 'hi', label: 'हिन्दी' },
  { code: 'ar', label: 'العربية' },
  { code: 'ur', label: 'اردو' },
];

i18n.use(initReactI18next).init({
  resources: { en: { translation: en }, hi: { translation: hi }, ar: { translation: ar }, ur: { translation: ur } },
  lng: localStorage.getItem('language') || 'en',
  fallbackLng: 'en',
  interpolation: { escapeValue: false },
});

export default i18n;
