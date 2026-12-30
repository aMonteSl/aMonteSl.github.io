'use client'

import { createContext, useContext, useEffect, type ReactNode } from 'react'
import { NextIntlClientProvider } from 'next-intl'
import type { ProjectTexts } from '@/features/projects/types'
import type { LocaleBundle } from './bundle'
import { localeInfo, type Locale } from './config'

interface LocaleContextType {
  locale: Locale
  /** 1 when the language reads left to right, -1 when it reads right to left: multiplies horizontal movements */
  inlineSign: 1 | -1
  /** For the functions of features/projects that ask for them */
  projectTexts: ProjectTexts
}

const LocaleContext = createContext<LocaleContextType | null>(null)

interface I18nProviderProps {
  children: ReactNode
  bundle: LocaleBundle
}

export function I18nProvider({ children, bundle }: I18nProviderProps) {
  const { locale, messages, projects } = bundle
  const { direction } = localeInfo[locale]

  useEffect(() => {
    const root = document.documentElement
    // Even with the same value, writing it recalculates the style of the whole page
    if (root.lang !== locale) root.lang = locale
    if (root.dir !== direction) root.dir = direction
  }, [locale, direction])

  return (
    <LocaleContext.Provider value={{ locale, inlineSign: direction === 'rtl' ? -1 : 1, projectTexts: projects }}>
      <NextIntlClientProvider locale={locale} messages={messages} timeZone="Europe/Madrid">
        {children}
      </NextIntlClientProvider>
    </LocaleContext.Provider>
  )
}

export function useLocale(): LocaleContextType {
  const context = useContext(LocaleContext)
  if (!context) {
    throw new Error('useLocale must be used within an I18nProvider')
  }
  return context
}

// Re-export useTranslations from next-intl for convenience
export { useTranslations } from 'next-intl'
