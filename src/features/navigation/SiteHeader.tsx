'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { localizeHash, useLocale, useTranslations } from '@/i18n'
import { NAV_ITEMS, SITE, getCvUrl } from '@/lib/constants'
import { cn } from '@/lib/utils'
import { ActionLink } from '@/components/ui/sheet'
import { LocaleToggle } from './LocaleToggle'
import { useActiveSection } from './useActiveSection'

const SECTION_IDS = NAV_ITEMS.map((item) => item.href.slice(1))
const INDEX_DIALOG_ID = 'site-index'
const FOCUSABLE = 'a[href], button:not([disabled])'

/**
 * Fixed top bar: monogram, language, CV and the menu. The menu opens as a
 * full-screen sheet listing every section; on desktop the index rail beside
 * the reading column does the same job, so the button only shows below lg.
 */
export function SiteHeader() {
  const t = useTranslations('nav')
  const { locale } = useLocale()
  const { active, progress } = useActiveSection(SECTION_IDS)
  const [isOpen, setIsOpen] = useState(false)
  const [isScrolled, setIsScrolled] = useState(false)
  const dialogRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)

  const activePosition = Math.max(0, SECTION_IDS.indexOf(active))
  const activeItem = NAV_ITEMS[activePosition]

  useEffect(() => {
    setIsScrolled(progress > 0.005)
  }, [progress])

  const close = useCallback(() => {
    setIsOpen(false)
    triggerRef.current?.focus()
  }, [])

  // Modal behaviour: scroll lock, Escape, focus on open and a Tab trap
  useEffect(() => {
    if (!isOpen) return

    const dialog = dialogRef.current
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const frame = window.requestAnimationFrame(() => dialog?.querySelector<HTMLElement>(FOCUSABLE)?.focus())

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        close()
        return
      }
      if (event.key !== 'Tab' || !dialog) return

      const focusable = Array.from(dialog.querySelectorAll<HTMLElement>(FOCUSABLE))
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last?.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first?.focus()
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => {
      window.cancelAnimationFrame(frame)
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [isOpen, close])

  return (
    <>
      <header
        className={cn(
          'fixed inset-x-0 top-0 z-40 pt-[env(safe-area-inset-top)] transition-colors duration-300',
          isScrolled ? 'bg-[var(--bg)]/70 backdrop-blur-md' : 'bg-transparent'
        )}
      >
        <div className="mx-auto flex h-14 w-full max-w-[90rem] items-center gap-4 px-gutter sm:h-16">
          <a
            href={localizeHash('#home', locale)}
            aria-label={t('goHome')}
            className="group flex min-h-11 items-center gap-3"
            translate="no"
          >
            <span className="grid h-8 w-8 place-items-center border border-[var(--accent)] caps text-[0.625rem] text-[var(--accent)] transition-colors group-hover:bg-[var(--accent)] group-hover:text-[var(--bg)]">
              AML
            </span>
            <span className="hidden text-sm font-medium text-[var(--fg)] sm:inline">{SITE.author}</span>
          </a>

          <div className="ml-auto flex items-center gap-5">
            <LocaleToggle />
            <ActionLink variant="line" href={getCvUrl(locale)} download rel="noopener" arrow="down" className="hidden min-h-9 px-4 sm:inline-flex">
              {t('cv')}
            </ActionLink>
            <button
              ref={triggerRef}
              type="button"
              onClick={() => setIsOpen(true)}
              aria-expanded={isOpen}
              aria-controls={INDEX_DIALOG_ID}
              aria-haspopup="dialog"
              className="group inline-flex min-h-11 items-center gap-3 text-sm font-medium text-[var(--fg)] lg:hidden"
            >
              <span>{t('menu')}</span>
              <span className="flex w-5 flex-col gap-[5px]" aria-hidden="true">
                <span className="h-px w-full bg-current transition-transform group-hover:-translate-x-0.5" />
                <span className="h-px w-3/5 self-end bg-[var(--accent)] transition-all group-hover:w-full" />
              </span>
            </button>
          </div>
        </div>
        {/* Reading progress as a hairline under the bar */}
        <div className="h-px w-full bg-[var(--rule)]" aria-hidden="true">
          <div className="h-px origin-left bg-[var(--accent)]" style={{ transform: `scaleX(${progress})` }} />
        </div>
      </header>

      <div
        ref={dialogRef}
        id={INDEX_DIALOG_ID}
        role="dialog"
        aria-modal="true"
        aria-label={t('menuLabel')}
        hidden={!isOpen}
        className="fixed inset-0 z-50 overflow-y-auto bg-[var(--bg)]"
      >
        <div className="mx-auto flex min-h-full w-full max-w-[90rem] flex-col px-gutter pb-10 pt-[env(safe-area-inset-top)]">
          <div className="flex h-14 items-center justify-between border-b border-[var(--rule)] sm:h-16">
            <span className="label">{t('menu')}</span>
            <button
              type="button"
              onClick={close}
              className="inline-flex min-h-11 items-center gap-3 text-sm font-medium text-[var(--fg)] hover:text-[var(--accent)]"
            >
              {t('closeMenu')}
              <span aria-hidden="true" className="relative h-4 w-4">
                <span className="absolute left-0 top-1/2 h-px w-4 rotate-45 bg-current" />
                <span className="absolute left-0 top-1/2 h-px w-4 -rotate-45 bg-current" />
              </span>
            </button>
          </div>

          <nav aria-label={t('mainNavigation')} className="flex-1 py-8 sm:py-12">
            <ol>
              {NAV_ITEMS.map((item) => {
                const isActive = item.key === activeItem.key
                return (
                  <li key={item.key} className="border-b border-[var(--rule)]">
                    <a
                      href={localizeHash(item.href, locale)}
                      onClick={() => setIsOpen(false)}
                      aria-current={isActive ? 'location' : undefined}
                      className="group grid grid-cols-[2.5rem_minmax(0,1fr)] items-center gap-4 py-3 sm:py-4"
                    >
                      <span className={cn('h-px w-6 transition-all', isActive ? 'w-10 bg-[var(--accent)]' : 'bg-[var(--fg-faint)]')} aria-hidden="true" />
                      <span
                        className={cn(
                          'display text-[clamp(2rem,6vw,3.5rem)] transition-[color,transform] duration-300 group-hover:translate-x-1',
                          isActive ? 'text-[var(--accent)]' : 'text-[var(--fg)] group-hover:text-[var(--accent)]'
                        )}
                      >
                        {t(item.key)}
                      </span>
                    </a>
                  </li>
                )
              })}
            </ol>
          </nav>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[var(--rule)] pt-5">
            <ActionLink variant="solid" href={getCvUrl(locale)} download rel="noopener" arrow="down">{t('cv')}</ActionLink>
            <LocaleToggle />
          </div>
        </div>
      </div>
    </>
  )
}
