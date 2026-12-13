import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import Backend from 'i18next-http-backend'
import LanguageDetector from 'i18next-browser-languagedetector'

// Translations are loaded at runtime from /public/locales/{lang}/translation.json.
// Language order: ?lang= in the URL, then the user's last choice, then the browser.
i18n
  .use(Backend)
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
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
i18n.on('languageChanged', (lng) => {
  document.documentElement.lang = lng
})

export default i18n
