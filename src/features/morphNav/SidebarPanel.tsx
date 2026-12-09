'use client'

import type { ReactElement } from 'react'
import { motion } from 'framer-motion'
import { useMorphNav } from '@/features/morphNav/MorphNavProvider'
import { sidebarItemVariants } from '@/features/morphNav/morphVariants'
import { LanguageSwitcher } from '@/features/language'
import { Avatar, Button, EmailIcon, GitHubIcon, GoogleScholarIcon, LinkedInIcon, OrcidIcon } from '@/components/ui'
import { cn } from '@/lib/utils'
import { NAV_ITEMS, SOCIAL_LINKS, getCvUrl } from '@/lib/constants'
import { useEmailCopyFeedback } from '@/lib/hooks/useEmailCopyFeedback'
import { useTranslations, useLocale } from '@/i18n'

const iconMap: Record<string, () => ReactElement> = {
  github: () => <GitHubIcon className="w-5 h-5" />,
  linkedin: () => <LinkedInIcon className="w-5 h-5" />,
  orcid: () => <OrcidIcon className="w-[1.1rem] h-[1.1rem]" />,
  scholar: () => <GoogleScholarIcon className="w-[1.1rem] h-[1.1rem]" />,
  email: () => <EmailIcon className="w-5 h-5" />,
}

const SOCIAL_LABELS: Record<string, string> = {
  github: 'GitHub',
  linkedin: 'LinkedIn',
  orcid: 'ORCID',
  scholar: 'Google Scholar',
  email: 'Email',
}

export interface SidebarPanelProps {
  /**
   * Rendered inside the mobile/tablet drawer instead of the fixed desktop sidebar:
   * larger touch targets and nav items always visible (the drawer can open at scroll 0).
   */
  inDrawer?: boolean
}

/**
 * Shared content of the desktop sidebar and the mobile drawer: avatar, socials,
 * CV download, section navigation and language switcher.
 *
 * The root is the scroll region, so short viewports (1280x720) and small phones
 * scroll the panel instead of clipping the last items.
 */
export function SidebarPanel({ inDrawer = false }: SidebarPanelProps) {
  const { isMorphed, scrollToSection, activeSection, closeDrawer } = useMorphNav()
  const t = useTranslations('nav')
  const tHero = useTranslations('hero')
  const { locale } = useLocale()
  const cvUrl = getCvUrl(locale)
  const { copiedEmail, copyEmail } = useEmailCopyFeedback()

  // The desktop sidebar reveals its items with the morph; the drawer must show them regardless.
  const itemsVisible = inDrawer || isMorphed

  const navigateTo = (sectionId: string) => {
    closeDrawer()
    scrollToSection(sectionId)
  }

  return (
    <div
      className={cn(
        'flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain [scrollbar-width:thin]',
        inDrawer
          ? 'px-5 pt-16 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:px-6'
          : 'px-4 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))]'
      )}
    >
      <div
        className={cn(
          // No card around the portrait: a centred signature closed by a hairline
          'border-b border-[var(--border)]/70 text-center',
          inDrawer ? 'mb-5 px-2 pb-5 pt-2' : 'mb-4 px-1 pb-4 pt-2'
        )}
      >
        <motion.button
          type="button"
          onClick={() => navigateTo('home')}
          className={cn(
            'rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg)] cursor-pointer group',
            inDrawer ? 'mb-3' : 'mb-2'
          )}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          aria-label={t('goHome')}
        >
          <div className="relative rounded-full ring-2 ring-[var(--accent)]/20 group-hover:ring-[var(--accent)]/50 transition-colors duration-300">
            {/* Short laptop screens (≤800px tall, e.g. 1366×768) get a smaller portrait so the whole rail fits */}
            <Avatar size="lg" className={inDrawer ? '!h-24 !w-24' : '!h-20 !w-20 [@media(max-height:50rem)]:!h-16 [@media(max-height:50rem)]:!w-16'} />
          </div>
        </motion.button>
        <h2 className={cn('font-semibold leading-tight text-[var(--fg)]', inDrawer ? 'text-base' : 'text-sm')}>
          Adrián Montes
        </h2>
        <p className="mt-1 text-xs leading-relaxed text-[var(--fg-muted)]">
          {tHero('headline')}
        </p>
      </div>

      <div className={cn('grid grid-cols-5 gap-1.5 border-y border-[var(--border)]/50 py-1', inDrawer ? 'mb-4' : 'mb-3')}>
        {SOCIAL_LINKS.map(({ key, href, icon }) => {
          const IconComponent = iconMap[icon]
          return (
            <a
              key={key}
              href={href}
              target={href.startsWith('mailto:') ? undefined : '_blank'}
              rel={href.startsWith('mailto:') ? undefined : 'noopener noreferrer'}
              onClick={href.startsWith('mailto:') ? copyEmail : undefined}
              className={cn(
                'flex items-center justify-center rounded-full text-[var(--fg-muted)] transition-[color,background-color,transform] duration-300 hover:-translate-y-px hover:bg-[var(--fg)]/[0.05] hover:text-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]/60 motion-reduce:hover:translate-y-0',
                inDrawer ? 'h-11' : 'h-9 pointer-coarse:h-11'
              )}
              aria-label={SOCIAL_LABELS[key] ?? key}
              title={SOCIAL_LABELS[key] ?? key}
            >
              {IconComponent && <IconComponent />}
            </a>
          )
        })}
      </div>
      <div
        aria-live="polite"
        className={cn(
          'min-h-4 text-center text-[11px] font-medium text-[var(--accent)] transition-opacity',
          copiedEmail ? 'opacity-100' : 'opacity-0',
          inDrawer ? 'mb-3' : 'mb-2'
        )}
      >
        {t('emailCopied')}
      </div>

      <div className={cn(inDrawer ? 'mb-5' : 'mb-3')}>
        <Button
          asChild
          variant="outline"
          className={cn(
            'w-full justify-center border-[var(--accent)]/25 bg-transparent shadow-none hover:bg-[var(--accent)]/8',
            inDrawer ? 'h-11 text-sm' : 'h-9 text-xs pointer-coarse:h-11'
          )}
        >
          <a href={cvUrl} download rel="noopener">
            {tHero('ctaResume')}
          </a>
        </Button>
      </div>

      <nav
        className={cn(inDrawer ? 'flex-none overflow-visible pr-1' : 'flex-none overflow-visible')}
        role="navigation"
        aria-label={t('sidebarNavigation')}
      >
        <ul className={cn('relative border-l border-[var(--border)]/70', inDrawer ? 'space-y-0.5' : 'space-y-0')}>
          {NAV_ITEMS.map(({ key, href }, index) => {
            const sectionId = href.replace('#', '')
            const isActive = activeSection === sectionId

            return (
              <motion.li
                key={key}
                custom={index}
                initial={false}
                animate={itemsVisible ? 'visible' : 'hidden'}
                variants={sidebarItemVariants}
              >
                <button
                  type="button"
                  onClick={() => navigateTo(sectionId)}
                  className={cn(
                    'group relative -ml-px flex w-full items-center gap-3 border-l-2 text-left font-medium transition-colors duration-300',
                    inDrawer
                      ? 'min-h-11 px-3 py-2.5 text-sm'
                      : 'min-h-9 px-3 py-1.5 text-xs pointer-coarse:min-h-11 [@media(max-height:50rem)]:min-h-8 [@media(max-height:50rem)]:py-1',
                    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]/50 focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg)]',
                    isActive
                      ? 'border-[var(--accent)] text-[var(--fg)]'
                      : 'border-transparent text-[var(--fg-muted)] hover:border-[var(--fg-muted)]/40 hover:text-[var(--fg)]'
                  )}
                  aria-current={isActive ? 'page' : undefined}
                >
                  <span
                    aria-hidden="true"
                    className={cn(
                      'w-4 shrink-0 text-[10px] font-semibold tabular-nums transition-colors duration-300',
                      isActive ? 'text-[var(--accent)]' : 'text-[var(--fg-muted)]/40 group-hover:text-[var(--fg-muted)]/70'
                    )}
                  >
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <span className="min-w-0 flex-1 truncate">{t(key)}</span>
                </button>
              </motion.li>
            )
          })}
        </ul>
      </nav>

      <div className={cn('border-t border-[var(--border)]/60', inDrawer ? 'mt-5 pt-4' : 'mt-auto pt-3')}>
        <div className="flex items-center justify-center">
          <LanguageSwitcher />
        </div>
      </div>
    </div>
  )
}
