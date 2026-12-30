import { defaultLocale, localizePath, locales } from '@/i18n'
import { BROWSER_LANGUAGES_QUERY_PARAM } from './negotiate'
import { STORAGE_KEY } from './preference'

/** Set on <html> while the browser is on its way to the other language; globals.css hides the page meanwhile */
export const CHANGING_LOCALE_ATTRIBUTE = 'data-changing-locale'

/**
 * Same choice as `getPreferredLocale`, in plain JavaScript: it has to run while the page is still being read.
 * If it cannot decide, the page stays as it is and LocalePreferenceGate takes over once React starts.
 */
function redirectToPreferredLocale(
  current: string,
  homes: Record<string, string>,
  storageKey: string,
  languagesParam: string,
  attribute: string,
) {
  try {
    const { search, hash } = window.location
    let stored: string | null = null
    try {
      stored = window.localStorage.getItem(storageKey)
    } catch {}

    const override = new URLSearchParams(search).get(languagesParam)
    const tags = override ? override.split(',') : navigator.languages || [navigator.language]
    const preferred =
      stored && homes[stored]
        ? stored
        : tags.map((tag) => tag.trim().toLowerCase().split('-')[0]).find((base) => homes[base])
    if (!preferred || preferred === current) return

    try {
      window.localStorage.setItem(storageKey, preferred)
    } catch {}
    document.documentElement.setAttribute(attribute, '')
    window.location.replace(homes[preferred] + search + hash)
  } catch {}
}

/**
 * For the bare domain only. Sends the visitor to their language before anything is painted: waiting for
 * React let the entrance play halfway in English and start again on the other page.
 */
export function LocaleRedirectScript() {
  const homes = Object.fromEntries(locales.map((locale) => [locale, localizePath('/', locale)]))
  const args = [defaultLocale, homes, STORAGE_KEY, BROWSER_LANGUAGES_QUERY_PARAM, CHANGING_LOCALE_ATTRIBUTE]

  return (
    <script
      dangerouslySetInnerHTML={{
        __html: `(${redirectToPreferredLocale.toString()})(${args.map((arg) => JSON.stringify(arg)).join(',')})`,
      }}
    />
  )
}
