'use client'

import { useEffect, useState } from 'react'
import { LocalizedShell } from '@/components/common'
import { ArrowRightIcon, Container, Kicker, LinkButton } from '@/components/ui'
import { getPreferredLocale, LanguageSwitcher } from '@/features/language'
import { enBundle } from '@/i18n/bundles/en'
import { loadBundle } from '@/i18n/bundles/load'
import { defaultLocale, getLocaleFromPathname, localizeHash, localizePath, useLocale, useTranslations, type Locale } from '@/i18n'

/** GitHub Pages serves this same file for every address that does not exist, so its language is only known here */
export function NotFoundPageClient() {
  const [bundle, setBundle] = useState(enBundle)
  const showIn = (locale: Locale) => loadBundle[locale]().then(setBundle)

  useEffect(() => {
    const fromPath = getLocaleFromPathname(window.location.pathname)
    showIn(fromPath === defaultLocale ? getPreferredLocale() : fromPath)
  }, [])

  return (
    <LocalizedShell bundle={bundle}>
      <NotFoundContent onLocaleChange={showIn} />
    </LocalizedShell>
  )
}

function NotFoundContent({ onLocaleChange }: { onLocaleChange: (locale: Locale) => void }) {
  const t = useTranslations('notFound')
  const { locale } = useLocale()

  return (
    <Container>
      <div className="flex min-h-[80svh] flex-col py-8 sm:py-12">
        <div className="flex justify-end">
          <LanguageSwitcher onSelect={onLocaleChange} />
        </div>
        <div className="hero-enter my-auto py-12">
          <Kicker>{t('kicker')}</Kicker>
          <h1 className="mt-4 text-balance text-4xl font-semibold leading-tight tracking-tight text-[var(--fg)] sm:text-6xl">{t('title')}</h1>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-[var(--fg-muted)] sm:text-lg">{t('description')}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <LinkButton href={localizePath('/', locale)}>
              {t('home')}
              <ArrowRightIcon className="h-4 w-4" />
            </LinkButton>
            <LinkButton
              href={localizeHash('#projects', locale)}
              className="border-[var(--border)]/70 bg-transparent text-[var(--fg)] hover:border-[var(--accent)]/35 hover:bg-[var(--surface-strong)]"
            >
              {t('projects')}
            </LinkButton>
          </div>
        </div>
      </div>
    </Container>
  )
}
