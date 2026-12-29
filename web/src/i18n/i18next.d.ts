import 'i18next'
import type en from './en.json'

// A wrong translation key becomes a type error
declare module 'i18next' {
  interface CustomTypeOptions {
    resources: { translation: typeof en }
  }
}
