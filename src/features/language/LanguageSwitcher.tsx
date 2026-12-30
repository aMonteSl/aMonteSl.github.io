'use client'

import { useEffect, useId, useRef, useState } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { useLocale, useTranslations, locales, localeInfo, localizePath, type Locale } from '@/i18n'
import { cn } from '@/lib/utils'
import { savePreferredLocale } from './preference'

interface LanguageSwitcherProps {
  /** `menu`: a button that opens the list. `row`: every language in sight, in one row. */
  variant?: 'menu' | 'row'
  /** Changes the language in place, for a page that has no address of its own in each one */
  onSelect?: (locale: Locale) => void
}

const FOCUS_RING = 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]'

export function LanguageSwitcher({ variant = 'menu', onSelect }: LanguageSwitcherProps) {
  return variant === 'row' ? <LanguageRow onSelect={onSelect} /> : <LanguageMenu onSelect={onSelect} />
}

/** Files and not emoji: Chrome on Windows does not draw flag emoji. Arabic has the Arab League's, as no one country stands for it. */
function Flag({ locale }: { locale: Locale }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={`/images/flags/${locale}.svg`}
      alt=""
      width={20}
      height={15}
      className="h-[15px] w-5 shrink-0 rounded-[2px] ring-1 ring-white/20"
    />
  )
}

function LanguageRow({ onSelect }: Pick<LanguageSwitcherProps, 'onSelect'>) {
  const t = useTranslations('language')

  return (
    <div className="grid w-full grid-cols-7" role="group" aria-label={t('selection')}>
      {locales.map((option) => (
        <LanguageLink
          key={option}
          option={option}
          onSelect={onSelect}
          className="flex min-h-12 flex-col items-center justify-center gap-1 rounded-lg text-xs font-medium"
        >
          {localeInfo[option].shortName}
        </LanguageLink>
      ))}
    </div>
  )
}

function LanguageMenu({ onSelect }: Pick<LanguageSwitcherProps, 'onSelect'>) {
  const { locale } = useLocale()
  const t = useTranslations('language')
  const [isOpen, setIsOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const listId = useId()

  useEffect(() => {
    if (!isOpen) return

    const closeOutside = (event: Event) => {
      if (event.target instanceof Node && !rootRef.current?.contains(event.target)) setIsOpen(false)
    }
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      setIsOpen(false)
      buttonRef.current?.focus()
    }
    // Leaving with the keyboard closes it too
    document.addEventListener('pointerdown', closeOutside)
    document.addEventListener('focusin', closeOutside)
    document.addEventListener('keydown', closeOnEscape)
    return () => {
      document.removeEventListener('pointerdown', closeOutside)
      document.removeEventListener('focusin', closeOutside)
      document.removeEventListener('keydown', closeOnEscape)
    }
  }, [isOpen])

  return (
    <div ref={rootRef} className="relative">
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setIsOpen((open) => !open)}
        aria-expanded={isOpen}
        aria-controls={listId}
        aria-label={`${t('selection')}: ${localeInfo[locale].name}, ${localeInfo[locale].shortName}`}
        className={cn(
          'inline-flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-lg px-2.5 text-sm font-medium text-[var(--fg-muted)] transition-colors hover:text-[var(--fg)]',
          FOCUS_RING,
        )}
      >
        <Flag locale={locale} />
        <svg className={cn('size-3 transition-transform', isOpen && 'rotate-180')} viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
          <path d="M2.5 4.5 6 8l3.5-3.5" />
        </svg>
      </button>
      {/* Always in the page, so search engines find the other languages */}
      <ul
        id={listId}
        hidden={!isOpen}
        className="absolute end-0 top-full z-50 min-w-36 rounded-lg border border-[var(--border)] bg-[var(--surface)] p-1 shadow-lg shadow-black/50"
      >
        {locales.map((option) => (
          <li key={option}>
            <LanguageLink
              option={option}
              onSelect={(selected) => {
                setIsOpen(false)
                onSelect?.(selected)
              }}
              inPlace={Boolean(onSelect)}
              className="flex min-h-11 items-center gap-2.5 rounded-md px-3 text-sm"
            >
              {localeInfo[option].name}
            </LanguageLink>
          </li>
        ))}
      </ul>
    </div>
  )
}

interface LanguageLinkProps {
  option: Locale
  onSelect?: (locale: Locale) => void
  /** `onSelect` replaces the visit to the other page */
  inPlace?: boolean
  className: string
  children: string
}

function LanguageLink({ option, onSelect, inPlace = Boolean(onSelect), className, children }: LanguageLinkProps) {
  const { locale } = useLocale()
  const pathname = usePathname()
  const router = useRouter()
  const t = useTranslations('language')
  const { name } = localeInfo[option]
  // The spoken name also has what is on screen, so voice control finds the link by it
  const visible = children === name ? '' : `, ${children}`
  const isActive = option === locale

  const href = localizePath(pathname, option)

  const props = {
    href,
    hrefLang: option,
    'aria-label': (isActive ? `${name} ${t('current')}` : t('switchTo', { language: name })) + visible,
    'aria-current': isActive || undefined,
    title: name,
    className: cn(
      'transition-colors duration-200',
      FOCUS_RING,
      isActive ? 'bg-[var(--accent)]/15 text-[var(--fg)]' : 'text-[var(--fg-muted)] hover:bg-[var(--card)] hover:text-[var(--fg)]',
      className,
    ),
    onClick: (event: { preventDefault: () => void }) => {
      const isRemembered = savePreferredLocale(option)
      onSelect?.(option)
      if (inPlace) event.preventDefault()
      else if (!isRemembered) {
        // With storage blocked, a new page would not know the choice and could go back to the browser's language
        event.preventDefault()
        router.push(href)
      }
    },
    children: (
      <>
        <Flag locale={option} />
        <span lang={option}>{children}</span>
      </>
    ),
  }

  // The page is loaded whole: the browser reads its language only then, and its translator needs it.
  // Arabic also turns the page around, which has to be laid out from the start.
  return <a {...props} />
}
