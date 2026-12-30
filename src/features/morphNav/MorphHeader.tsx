'use client'

import { useState } from 'react'
import { cubicBezier, motion, useMotionValueEvent, useScroll, useTransform } from 'framer-motion'
import Link from 'next/link'
import { useMorphNav } from '@/features/morphNav/MorphNavProvider'
import { NavFlight } from '@/features/morphNav/NavFlight'
import { SIDEBAR_WIDTH_PX } from '@/features/morphNav/layout'
import { useSlidingBox } from '@/features/morphNav/useSlidingBox'
import { MORPH_NAV_DRAWER_ID } from '@/features/morphNav/MorphDrawer'
import { LanguageSwitcher } from '@/features/language'
import { Avatar, IconButton, MenuIcon } from '@/components/ui'
import { cn } from '@/lib/utils'
import { NAV_ITEMS } from '@/lib/constants'
import { EASING_OUT } from '@/lib/motion'
import { localizePath, useLocale, useTranslations } from '@/i18n'

const fold = cubicBezier(...EASING_OUT)

/**
 * The header, which folds into the sidebar once the hero has gone by.
 * From `xl` it carries the full section nav; below that, the language switcher
 * and a hamburger that opens the navigation drawer.
 */
export function MorphHeader() {
  const { flight, paths, isMorphed, scrollToSection, activeSection, isDrawerOpen, toggleDrawer } = useMorphNav()
  const t = useTranslations('nav')
  const { locale } = useLocale()

  const [hovered, setHovered] = useState<string | null>(null)
  const [navRef, underline] = useSlidingBox<HTMLElement>(hovered ?? activeSection)

  // Over the hero the bar has no colour of its own; it takes one as soon as text can run under it
  const { scrollY } = useScroll()
  const [isSolid, setIsSolid] = useState(false)
  useMotionValueEvent(scrollY, 'change', (value) => setIsSolid(value > 24))

  // From xl its parts travel to the sidebar one by one (NavFlight) while the bar folds to the sidebar's
  // width; below that there is nowhere to travel, so the whole header rises and fades
  const isFolding = () => paths.current.size > 0
  const opacity = useTransform(flight, (value) => {
    if (value >= 1) return 0
    return isFolding() ? 1 : Math.max(0, 1 - value * 2)
  })
  const y = useTransform(flight, (value) => (isFolding() ? 0 : -20 * value))
  const barWidth = useTransform(flight, (value) => (
    isFolding() ? 1 - (1 - SIDEBAR_WIDTH_PX / window.innerWidth) * fold(value) : 1
  ))
  const extrasOpacity = useTransform(flight, [0, 0.2], [1, 0])

  return (
    <motion.header
      // It stays in the DOM once it has handed over, so it must not keep taking focus or clicks
      inert={isMorphed}
      style={{ opacity, y, pointerEvents: isMorphed ? 'none' : 'auto' }}
      // Top inset keeps the bar clear of the status bar / island when installed as an app
      className="fixed top-0 inset-x-0 z-40 w-full pt-[env(safe-area-inset-top)]"
    >
      <motion.div
        aria-hidden="true"
        style={{ scaleX: barWidth }}
        className={cn(
          'absolute inset-0 origin-left rtl:origin-right border-b backdrop-blur-md transition-colors duration-300',
          isSolid
            ? 'bg-[var(--bg)]/80 border-[var(--border)]/50 shadow-sm'
            : 'bg-transparent border-transparent'
        )}
      />

      {/* Edge to edge, like the hero below it */}
      <div className="relative flex h-16 w-full items-center justify-between gap-3 px-gutter">
        {/* Brand: Avatar + Name */}
        <Link
          href={localizePath('/', locale)}
          className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap sm:gap-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg)] rounded-lg group"
        >
          <span className="sr-only">{t('goHome')}: </span>
          <NavFlight name="avatar" order={0}>
            <Avatar size="sm" />
          </NavFlight>
          <span
            className="font-semibold text-sm sm:text-base text-[var(--fg)] group-hover:text-[var(--accent)] transition-colors duration-200"
          >
            {/* The full name lives in the hero h1; the header keeps the short form so the
                eight nav items, the divider and the language switcher fit in one 1216px row. */}
            <NavFlight name="name" order={1}>
              <span className="hidden sm:inline">Adrián Montes</span>
              <span dir="ltr" className="sm:hidden">Adrián M.</span>
            </NavFlight>
          </span>
        </Link>

        {/* Desktop navigation */}
        <div className="hidden shrink-0 items-center gap-2.5 xl:flex">
          <nav
            ref={navRef}
            className="relative flex items-center gap-0.5"
            role="navigation"
            aria-label={t('mainNavigation')}
            onPointerLeave={() => setHovered(null)}
          >
            {/* One underline for all: it slides to the item under the pointer and back to the section on screen */}
            {underline && (
              <motion.span
                aria-hidden="true"
                className="absolute bottom-0.5 left-0 h-0.5 w-4 rounded-full bg-[var(--accent)] transition-[translate] duration-[var(--dur-slow)] ease-[var(--ease)] motion-reduce:transition-none"
                style={{ translate: `${underline.left + underline.width / 2 - 8}px 0`, opacity: extrasOpacity }}
              />
            )}
            {NAV_ITEMS.map(({ key, href }, index) => {
              const sectionId = href.replace('#', '')
              const isActive = activeSection === sectionId

              return (
                <button
                  key={key}
                  type="button"
                  data-nav-item={sectionId}
                  onClick={() => scrollToSection(sectionId)}
                  onPointerEnter={() => setHovered(sectionId)}
                  className={cn(
                    // Touch screens at xl (iPad Pro landscape) get a 44px-tall target
                    'relative whitespace-nowrap px-1.5 py-2 text-xs font-medium rounded-lg transition-colors duration-200 pointer-coarse:min-h-11',
                    isActive
                      ? 'text-[var(--fg)]'
                      : 'text-[var(--fg-muted)] hover:text-[var(--fg)] hover:bg-[var(--card)]/30'
                  )}
                  aria-current={isActive ? 'page' : undefined}
                >
                  <NavFlight name={sectionId} order={index}>{t(key)}</NavFlight>
                </button>
              )
            })}
          </nav>

          <motion.div className="flex items-center gap-2.5" style={{ opacity: extrasOpacity }}>
            <div className="h-5 w-px bg-[var(--border)]/50" aria-hidden="true" />
            <LanguageSwitcher />
          </motion.div>
        </div>

        {/* Below xl: language switcher + hamburger opening the navigation drawer */}
        <div className="flex items-center gap-2 xl:hidden">
          <LanguageSwitcher />
          <IconButton
            type="button"
            data-nav-menu
            onClick={toggleDrawer}
            className="h-11 w-11"
            aria-label={t('openMenu')}
            aria-expanded={isDrawerOpen}
            aria-controls={isDrawerOpen ? MORPH_NAV_DRAWER_ID : undefined}
          >
            <MenuIcon className="h-6 w-6" />
          </IconButton>
        </div>
      </div>
    </motion.header>
  )
}
