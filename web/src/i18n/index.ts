import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import en from './en.json'

// Keep <html lang dir> in step with the UI language, so RTL works later
i18n.on('languageChanged', (language) => {
  document.documentElement.lang = language
  document.documentElement.dir = i18n.dir(language)
})

i18n.use(initReactI18next).init({
  resources: { en: { translation: en } },
  lng: 'en',
  fallbackLng: 'en',
  interpolation: { escapeValue: false }, // React already escapes
})

export default i18n
