'use client'

import type { CSSProperties, ReactElement } from 'react'
import { motion, useTransform } from 'framer-motion'
import { useMorphNav } from '@/features/morphNav/MorphNavProvider'
import { useSlidingBox } from '@/features/morphNav/useSlidingBox'
import { LanguageSwitcher } from '@/features/language'
import { Avatar, Button, EmailIcon, GitHubIcon, LinkedInIcon } from '@/components/ui'
import { cn } from '@/lib/utils'
import { NAV_ITEMS, SOCIAL_LINKS, getCvUrl } from '@/lib/constants'
import { useEmailCopyFeedback } from '@/lib/hooks/useEmailCopyFeedback'
import { useTranslations, useLocale } from '@/i18n'

const iconMap: Record<string, () => ReactElement> = {
  github: () => <GitHubIcon className="w-5 h-5" />,
  linkedin: () => <LinkedInIcon className="w-5 h-5" />,
  email: () => <EmailIcon className="w-5 h-5" />,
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
  const { flight, scrollToSection, activeSection, closeDrawer } = useMorphNav()
  const t = useTranslations('nav')
  const tHero = useTranslations('hero')
  const { locale } = useLocale()
  const cvUrl = getCvUrl(locale)
  const { copiedEmail, copyEmail } = useEmailCopyFeedback()

  const [listRef, highlight] = useSlidingBox<HTMLUListElement>(activeSection)
  const activeIndex = NAV_ITEMS.findIndex(({ href }) => href === `#${activeSection}`)

  // In the sidebar, what travels from the header shows up when it lands (the portrait blends in just
  // before, as it arrives enlarged) and the rest fades in around it. The drawer shows everything.
  const landed = useTransform(flight, (value) => (value >= 1 ? 1 : 0))
  const portrait = useTransform(flight, [0.85, 0.98], [0, 1])
  const around = useTransform(flight, [0.5, 1], [0, 1])
  const landedStyle = inDrawer ? undefined : { opacity: landed }
  const portraitStyle = inDrawer ? undefined : { opacity: portrait }
  const aroundStyle = inDrawer ? undefined : { opacity: around }

  const navigateTo = (sectionId: string) => {
    closeDrawer()
    scrollToSection(sectionId)
  }

  return (
    <div
      className={cn(
        'relative flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain [scrollbar-width:thin]',
        inDrawer
          ? 'px-5 pt-16 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:px-6'
          : 'px-4 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))]'
      )}
    >
      <div className={cn('relative border border-transparent text-center', inDrawer ? 'mb-5 p-4' : 'mb-3 p-3')}>
        <motion.div
          aria-hidden="true"
          style={aroundStyle}
          className="absolute -inset-px rounded-2xl border border-[var(--border)]/70 bg-[var(--surface)]/45 shadow-[0_18px_60px_rgba(0,0,0,0.22)]"
        />
        <motion.button
          type="button"
          onClick={() => navigateTo('home')}
          className={cn(
            'relative rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg)] cursor-pointer group',
            inDrawer ? 'mb-3' : 'mb-2'
          )}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          aria-label={t('goHome')}
          style={portraitStyle}
        >
          <div data-nav-to={inDrawer ? undefined : 'avatar'} className="relative rounded-full ring-2 ring-[var(--accent)]/20 group-hover:ring-[var(--accent)]/50 transition-colors duration-300">
            {/* Short laptop screens (≤800px tall, e.g. 1366×768) get a smaller portrait so the whole rail fits */}
            <Avatar size="lg" className={inDrawer ? '!h-24 !w-24' : '!h-20 !w-20 [@media(max-height:50rem)]:!h-16 [@media(max-height:50rem)]:!w-16'} />
          </div>
        </motion.button>
        <h2 className={cn('relative font-semibold leading-tight text-[var(--fg)]', inDrawer ? 'text-base' : 'text-sm')}>
          <motion.span className="inline-block" data-nav-to={inDrawer ? undefined : 'name'} style={landedStyle}>
            Adrián Montes
          </motion.span>
        </h2>
        <motion.p className="relative mt-1 text-xs leading-relaxed text-[var(--fg-muted)]" style={aroundStyle}>
          {tHero('headline')}
        </motion.p>
      </div>

      <motion.div className={cn('grid grid-cols-3 gap-2', inDrawer ? 'mb-4' : 'mb-3')} style={aroundStyle}>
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
                'flex items-center justify-center rounded-xl border border-[var(--border)]/70 bg-[var(--surface)]/35 text-[var(--fg-muted)] transition-colors hover:border-[var(--accent)]/35 hover:bg-[var(--accent)]/8 hover:text-[var(--fg)]',
                inDrawer ? 'h-11' : 'h-9 pointer-coarse:h-11'
              )}
              aria-label={key}
            >
              {IconComponent && <IconComponent />}
            </a>
          )
        })}
      </motion.div>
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

      <motion.div className={cn(inDrawer ? 'mb-5' : 'mb-3')} style={aroundStyle}>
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
      </motion.div>

      <nav
        className={cn(inDrawer ? 'flex-none overflow-visible pr-1' : 'flex-none overflow-visible')}
        role="navigation"
        aria-label={t('sidebarNavigation')}
      >
        <ul ref={listRef} className={cn('relative', inDrawer ? 'space-y-1.5' : 'space-y-1')}>
          {/* One highlight for all the rows: it slides to the section on screen */}
          {highlight && (
            <motion.li
              data-nav-highlight
              aria-hidden="true"
              role="presentation"
              className="absolute inset-x-0 top-0 !m-0 rounded-xl border border-[var(--accent)]/25 bg-[var(--accent)]/10 transition-[translate] duration-[var(--dur-slow)] ease-[var(--ease)] motion-reduce:transition-none"
              style={{ height: highlight.height, translate: `0 ${highlight.top}px`, ...aroundStyle }}
            />
          )}
          {NAV_ITEMS.map(({ key, href }, index) => {
            const sectionId = href.replace('#', '')
            const isActive = activeSection === sectionId

            return (
              <li
                key={key}
                data-nav-item={sectionId}
                className={inDrawer ? 'drawer-item' : undefined}
                style={inDrawer ? ({ '--i': index } as CSSProperties) : undefined}
              >
                <button
                  type="button"
                  onClick={() => navigateTo(sectionId)}
                  className={cn(
                    'group relative flex w-full items-center gap-3 rounded-xl border border-transparent text-left font-medium transition-colors duration-200',
                    inDrawer
                      ? 'min-h-11 px-3 py-2.5 text-sm'
                      : 'min-h-9 px-3 py-1.5 text-xs pointer-coarse:min-h-11 [@media(max-height:50rem)]:min-h-8 [@media(max-height:50rem)]:py-1',
                    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]/50 focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg)]',
                    isActive
                      ? 'text-[var(--fg)]'
                      : 'text-[var(--fg-muted)] hover:border-[var(--border)]/70 hover:bg-[var(--surface)]/45 hover:text-[var(--fg)]'
                  )}
                  aria-current={isActive ? 'page' : undefined}
                >
                  <motion.span
                    style={aroundStyle}
                    className={cn(
                      'h-2 w-2 shrink-0 rounded-full transition-colors',
                      isActive
                        ? 'bg-[var(--accent)] shadow-[0_0_12px_rgba(220,162,147,0.65)]'
                        : index < activeIndex
                          ? 'bg-[var(--accent)]/45'
                          : 'bg-[var(--fg-muted)]/25 group-hover:bg-[var(--accent)]/50'
                    )}
                  />
                  <span className="min-w-0 flex-1 truncate">
                    <motion.span
                      className="inline-block"
                      data-nav-to={inDrawer ? undefined : sectionId}
                      style={landedStyle}
                    >
                      {t(key)}
                    </motion.span>
                  </span>
                </button>
              </li>
            )
          })}
        </ul>
      </nav>

      <motion.div
        className={cn('border-t border-[var(--border)]/60', inDrawer ? 'mt-5 pt-4' : 'mt-auto pt-3')}
        style={aroundStyle}
      >
        <div className="flex items-center justify-center">
          <LanguageSwitcher />
        </div>
      </motion.div>
    </div>
  )
}
