import { locales, type Locale } from '@/i18n'
import { getBrowserLanguages, negotiateLocale } from './negotiate'

export const STORAGE_KEY = 'preferred-locale'

/** Browsers that block storage throw on any access to it: the choice then lasts as long as the page */
let remembered: Locale | null = null

function readStored(): string | null {
  try {
    return window.localStorage.getItem(STORAGE_KEY)
  } catch {
    return null
  }
}

/** Tells whether it will be remembered after leaving the page */
export function savePreferredLocale(locale: Locale): boolean {
  remembered = locale
  try {
    window.localStorage.setItem(STORAGE_KEY, locale)
    return true
  } catch {
    // Storage unavailable: `remembered` still covers this visit.
    return false
  }
}

/** The language the visitor chose, or the best match for their browser until they choose one */
export function getPreferredLocale(): Locale {
  const stored = remembered ?? readStored()
  return locales.find((locale) => locale === stored) ?? negotiateLocale(getBrowserLanguages())
}
