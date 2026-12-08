'use client'

import { localizeHash, localizePath, useLocale, useTranslations } from '@/i18n'
import { LINKS, NAV_ITEMS, SITE, getCvUrl } from '@/lib/constants'
import { cn } from '@/lib/utils'
import { sectionNumber } from '@/features/navigation'

export interface FooterProps {
  className?: string
}

/** Colophon: index, resources and the typefaces, closed by the name cropped at the page edge */
export function Footer({ className }: FooterProps = {}) {
  const t = useTranslations('footer')
  const tNav = useTranslations('nav')
  const { locale } = useLocale()
  const currentYear = new Date().getFullYear()

  const resources = [
    { label: t('links.cv'), href: getCvUrl(locale), external: true },
    { label: t('links.uses'), href: localizePath('/uses', locale), external: false },
    { label: t('links.source'), href: `${LINKS.github}/aMonteSl.github.io`, external: true },
    { label: 'ORCID', href: LINKS.orcid, external: true },
    { label: 'Google Scholar', href: LINKS.googleScholar, external: true },
  ]

  return (
    <footer className={cn('relative overflow-hidden border-t border-[var(--rule-strong)]', className)}>
      <div className="mx-auto w-full max-w-[90rem] px-gutter pt-14 sm:pt-16">
        <div className="grid grid-cols-12 gap-x-4 gap-y-12 sm:gap-x-6">
          <div className="col-span-12 lg:col-span-4">
            <p className="text-lg font-medium text-[var(--fg)]" translate="no">{SITE.author}</p>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-[var(--fg-muted)]">{t('brand')}</p>
            <p className="label mt-8 max-w-sm normal-case tracking-normal">{t('colophon')}</p>
          </div>

          <nav aria-label={tNav('sidebarNavigation')} className="col-span-12 sm:col-span-7 lg:col-span-4 lg:col-start-6">
            <p className="label mb-4">{t('sections.navigation')}</p>
            <ol className="grid grid-cols-1 gap-x-6 xs:grid-cols-2">
              {NAV_ITEMS.map((item, position) => (
                <li key={item.key}>
                  <a
                    href={localizeHash(item.href, locale)}
                    className="group flex min-h-10 items-baseline gap-3 text-sm text-[var(--fg-muted)] transition-colors hover:text-[var(--fg)]"
                  >
                    <span className="caps text-[0.65rem] text-[var(--fg-faint)] group-hover:text-[var(--accent)]">
                      {sectionNumber(position)}
                    </span>
                    {tNav(item.key)}
                  </a>
                </li>
              ))}
            </ol>
          </nav>

          <div className="col-span-12 sm:col-span-5 lg:col-span-3 lg:col-start-10">
            <p className="label mb-4">{t('sections.resources')}</p>
            <ul>
              {resources.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    target={link.external ? '_blank' : undefined}
                    rel={link.external ? 'noopener noreferrer' : undefined}
                    className="group flex min-h-10 items-center justify-between gap-3 border-b border-[var(--rule)] text-sm text-[var(--fg-muted)] transition-colors hover:text-[var(--fg)]"
                  >
                    {link.label}
                    <span className="text-[var(--fg-faint)] group-hover:text-[var(--accent)]" aria-hidden="true">
                      {link.external ? '↗' : '→'}
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-14 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--rule)] py-5">
          <p className="label normal-case tracking-normal">
            &copy; {currentYear} <span translate="no">{SITE.author}</span>. {t('copyright')}
          </p>
          <a href="#main-content" className="label inline-flex min-h-11 items-center gap-2 hover:text-[var(--accent)]">
            {t('backToTop')} <span aria-hidden="true">↑</span>
          </a>
        </div>
      </div>

      {/* Name cropped by the bottom edge: drawn as an outline so it stays a texture, not a headline */}
      <p
        aria-hidden="true"
        translate="no"
        className="display pointer-events-none -mb-[0.28em] select-none whitespace-nowrap px-gutter text-center text-[19vw] leading-[0.8] text-transparent [-webkit-text-stroke:1px_var(--copper)] opacity-50"
      >
        Montes Linares
      </p>
    </footer>
  )
}
