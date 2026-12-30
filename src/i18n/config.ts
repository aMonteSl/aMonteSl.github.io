export const locales = ['en', 'es', 'zh', 'hi', 'ar', 'fr', 'de'] as const
export type Locale = (typeof locales)[number]

export const defaultLocale: Locale = 'en'

interface LocaleInfo {
  /** Name of the language, written in the language itself */
  name: string
  /** The same in two or three letters, under its flag in the navigation panel */
  shortName: string
  direction: 'ltr' | 'rtl'
  /** For dates. Every language keeps the 0-9 digits, as the rest of the texts do. */
  intl: string
  openGraph: string
}

export const localeInfo: Record<Locale, LocaleInfo> = {
  en: { name: 'English', shortName: 'EN', direction: 'ltr', intl: 'en-US', openGraph: 'en_US' },
  es: { name: 'Español', shortName: 'ES', direction: 'ltr', intl: 'es-ES', openGraph: 'es_ES' },
  zh: { name: '中文', shortName: '中', direction: 'ltr', intl: 'zh-CN', openGraph: 'zh_CN' },
  hi: { name: 'हिन्दी', shortName: 'हि', direction: 'ltr', intl: 'hi-IN-u-nu-latn', openGraph: 'hi_IN' },
  ar: { name: 'العربية', shortName: 'ع', direction: 'rtl', intl: 'ar-u-nu-latn', openGraph: 'ar_AR' },
  fr: { name: 'Français', shortName: 'FR', direction: 'ltr', intl: 'fr-FR', openGraph: 'fr_FR' },
  de: { name: 'Deutsch', shortName: 'DE', direction: 'ltr', intl: 'de-DE', openGraph: 'de_DE' },
}
