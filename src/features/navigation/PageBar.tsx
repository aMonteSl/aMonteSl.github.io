'use client'

import type { ReactNode } from 'react'
import { localizePath, useLocale, useTranslations } from '@/i18n'
import { ArrowGlyph } from '@/components/ui/sheet'
import { LocaleToggle } from './LocaleToggle'

export interface PageBarProps {
  backHref: string
  backLabel: string
  /** Running head shown in the middle on wider screens */
  title?: ReactNode
  /** Extra controls before the language toggle (e.g. previous / next) */
  children?: ReactNode
}

/** Top bar for inner pages: monogram, a way back, the running head and the language */
export function PageBar({ backHref, backLabel, title, children }: PageBarProps) {
  const t = useTranslations('nav')
  const { locale } = useLocale()

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--rule)] bg-[var(--bg)]/90 pt-[env(safe-area-inset-top)] backdrop-blur-md">
      <div className="mx-auto flex h-14 w-full max-w-[90rem] items-center gap-4 px-gutter sm:h-16">
        <a
          href={localizePath('/', locale)}
          aria-label={t('goHome')}
          className="grid h-8 w-8 shrink-0 place-items-center border border-[var(--accent)] font-mono text-[0.625rem] text-[var(--accent)] transition-colors hover:bg-[var(--accent)] hover:text-[var(--bg)]"
          translate="no"
        >
          AML
        </a>
        <a
          href={backHref}
          className="group inline-flex min-h-11 items-center gap-2 font-mono text-[0.75rem] uppercase tracking-[0.08em] text-[var(--fg-muted)] hover:text-[var(--accent)]"
        >
          <ArrowGlyph direction="left" className="group-hover:-translate-x-0.5" />
          <span className="hidden sm:inline">{backLabel}</span>
          <span className="sr-only sm:hidden">{backLabel}</span>
        </a>
        {title && <p className="label mx-auto hidden truncate md:block">{title}</p>}
        <div className="ml-auto flex items-center gap-4 md:ml-0">
          {children}
          <LocaleToggle />
        </div>
      </div>
    </header>
  )
}
