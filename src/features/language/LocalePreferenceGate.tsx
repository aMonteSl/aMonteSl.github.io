'use client'

import { useEffect } from 'react'
import { useLocale, localizePath } from '@/i18n'
import { CHANGING_LOCALE_ATTRIBUTE } from './LocaleRedirectScript'
import { getPreferredLocale, savePreferredLocale } from './preference'

function isRootPath(pathname: string): boolean {
  return pathname === '/' || pathname === '/index.html'
}

/**
 * The bare domain opens in the visitor's language, on every visit and keeping the rest of the link.
 * LocaleRedirectScript does it when the page loads; this covers arriving from another page of the site.
 */
export function LocalePreferenceGate() {
  const { locale } = useLocale()

  useEffect(() => {
    const { pathname, search, hash } = window.location
    if (!isRootPath(pathname)) return
    // Already on its way: asking again would start the load over
    if (document.documentElement.hasAttribute(CHANGING_LOCALE_ATTRIBUTE)) return

    const preferredLocale = getPreferredLocale()
    if (preferredLocale === locale) return

    savePreferredLocale(preferredLocale)
    window.location.replace(`${localizePath('/', preferredLocale)}${search}${hash}`)
  }, [locale])

  return null
}
