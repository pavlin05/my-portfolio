import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import LanguageDetector from 'i18next-browser-languagedetector'
import it from './locales/it.json'
import en from './locales/en.json'
import es from './locales/es.json'
import { langFromPath } from './lib/lang'

// Translations are bundled with the code (src/locales/*.json), so the page
// renders without waiting for an extra request.
// On the portfolio ("/", "/en", "/es") the URL sets the language. Elsewhere
// (Animio pages, 404) the order is: ?lang= in the URL, then the user's last
// choice, then the browser.
const pathLang =
  typeof location === 'undefined' ? undefined : langFromPath(location.pathname)

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: {
      it: { translation: it },
      en: { translation: en },
      es: { translation: es },
    },
    lng: pathLang,
    fallbackLng: 'it',
    supportedLngs: ['it', 'en', 'es'],
    nonExplicitSupportedLngs: true, // "it-IT" -> "it"
    load: 'languageOnly',
    debug: import.meta.env.DEV,
    detection: {
      order: ['querystring', 'localStorage', 'navigator'],
      lookupQuerystring: 'lang',
      caches: ['localStorage'],
    },
    interpolation: {
      escapeValue: false, // React already escapes
    },
  })

// Keep <html lang> in sync for screen readers and search engines.
// (No document at build time, when the pages are prerendered.)
if (typeof document !== 'undefined') {
  document.documentElement.lang = i18n.resolvedLanguage ?? 'it'
  i18n.on('languageChanged', (lng) => {
    document.documentElement.lang = lng
  })
}

export default i18n
