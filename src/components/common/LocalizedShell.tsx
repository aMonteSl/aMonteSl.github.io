'use client'

import type { ReactNode } from 'react'
import { MotionConfig } from 'framer-motion'
import { Footer } from '@/components/common/Footer'
import { I18nProvider, useTranslations, type LocaleBundle } from '@/i18n'
import { BrowserTranslateHint, LocalePreferenceGate } from '@/features/language'

export interface LocalizedShellProps {
  children: ReactNode
  bundle: LocaleBundle
  showFooter?: boolean
  /** Extra classes for the footer, e.g. the sidebar offset on the home page. */
  footerClassName?: string
}

function SkipToContentLink() {
  const t = useTranslations('language')

  return (
    <a href="#main-content" className="skip-to-content">
      {t('skipToContent')}
    </a>
  )
}

export function LocalizedShell({
  children,
  bundle,
  showFooter = true,
  footerClassName,
}: LocalizedShellProps) {
  return (
    <I18nProvider bundle={bundle}>
      {/* Visitors who ask for reduced motion get every framer transform/layout animation disabled at once */}
      <MotionConfig reducedMotion="user">
        <LocalePreferenceGate />
        {/* The router focuses the first element of each new page: with the div it is not the link, which would pop up */}
        <div>
          <SkipToContentLink />
        </div>
        <main id="main-content">
          {children}
        </main>
        {showFooter && <Footer className={footerClassName} />}
        <BrowserTranslateHint />
      </MotionConfig>
    </I18nProvider>
  )
}
