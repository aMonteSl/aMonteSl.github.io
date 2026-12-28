'use client'

import { useEffect } from 'react'
import { useLocale, localizePath } from '@/i18n'
import { getPreferredLocale, savePreferredLocale } from './preference'

function isRootPath(pathname: string): boolean {
  return pathname === '/' || pathname === '/index.html'
}

/** The bare domain opens in the visitor's language, on every visit and keeping the rest of the link */
export function LocalePreferenceGate() {
  const { locale } = useLocale()

  useEffect(() => {
    const { pathname, search, hash } = window.location
    if (!isRootPath(pathname)) return

    const preferredLocale = getPreferredLocale()
    if (preferredLocale === locale) return

    savePreferredLocale(preferredLocale)
    window.location.replace(`${localizePath('/', preferredLocale)}${search}${hash}`)
  }, [locale])

  return null
}
