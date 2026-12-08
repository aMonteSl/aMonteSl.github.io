'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { locales, localeNames, localizePath, useLocale, useTranslations } from '@/i18n'
import { PREFERRED_LOCALE_STORAGE_KEY } from '@/features/language'
import { cn } from '@/lib/utils'

/** "EN / ES" as plain type: the active language is bright, the other one is a link */
export function LocaleToggle({ className }: { className?: string }) {
  const { locale } = useLocale()
  const pathname = usePathname()
  const t = useTranslations('language')

  return (
    <div role="group" aria-label={t('selection')} className={cn('flex items-center font-mono text-[0.75rem] uppercase tracking-[0.08em]', className)}>
      {locales.map((loc, index) => {
        const isActive = loc === locale
        return (
          <span key={loc} className="flex items-center">
            {index > 0 && <span className="px-1 text-[var(--fg-faint)]" aria-hidden="true">/</span>}
            <Link
              href={localizePath(pathname, loc)}
              hrefLang={loc}
              onClick={() => window.localStorage.setItem(PREFERRED_LOCALE_STORAGE_KEY, loc)}
              aria-label={t('switchTo', { language: localeNames[loc] })}
              aria-current={isActive ? 'true' : undefined}
              className={cn(
                'inline-flex min-h-11 min-w-8 items-center justify-center transition-colors',
                isActive ? 'text-[var(--fg)]' : 'text-[var(--fg-faint)] hover:text-[var(--accent)]'
              )}
            >
              {loc}
            </Link>
          </span>
        )
      })}
    </div>
  )
}
