'use client'

import { useEffect, useRef, type KeyboardEvent as ReactKeyboardEvent } from 'react'
import { motion, AnimatePresence, useScroll } from 'framer-motion'
import { useMorphNav } from '@/features/morphNav/MorphNavProvider'
import {
  floatingButtonVariants,
  drawerVariants,
  backdropVariants,
} from '@/features/morphNav/morphVariants'
import { SidebarPanel } from '@/features/morphNav/SidebarPanel'
import { CloseIcon, MenuIcon } from '@/components/ui'
import { NAV_ITEMS } from '@/lib/constants'
import { cn } from '@/lib/utils'
import { useLocale, useTranslations } from '@/i18n'

/** DOM id of the drawer dialog, referenced by the `aria-controls` of its triggers. */
export const MORPH_NAV_DRAWER_ID = 'morph-nav-drawer'

const FLOATING_PLACE_CLASS =
  'fixed start-[max(1rem,env(safe-area-inset-left))] z-40 bottom-[max(1rem,env(safe-area-inset-bottom))] h-14 w-14 xl:hidden'

const FOCUSABLE_SELECTOR =
  'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'

/**
 * Below the `xl` sidebar breakpoint the navigation lives in a drawer, opened from the
 * header hamburger (always) or from the floating button (once the header has morphed away).
 * Owns the modal behaviour: body scroll lock, focus handling, Tab trap and Escape.
 */
export function MorphDrawer() {
  const { isMorphed, menuPath, activeSection, isDrawerOpen, openDrawer, closeDrawer } = useMorphNav()
  const t = useTranslations('nav')
  const { inlineSign } = useLocale()
  const { scrollYProgress } = useScroll()
  const activeItem = NAV_ITEMS.find(({ href }) => href === `#${activeSection}`)
  const drawerRef = useRef<HTMLDivElement>(null)
  const closeButtonRef = useRef<HTMLButtonElement>(null)

  // Scroll lock + Escape while open. Restore whatever overflow the body had before.
  useEffect(() => {
    if (!isDrawerOpen) return

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeDrawer()
    }

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', handleKeyDown)

    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [isDrawerOpen, closeDrawer])

  // Move focus to the close button on open; hand it back to the trigger on close.
  useEffect(() => {
    if (!isDrawerOpen) return

    const previouslyFocused =
      document.activeElement instanceof HTMLElement ? document.activeElement : null
    const frame = window.requestAnimationFrame(() => closeButtonRef.current?.focus())

    return () => {
      window.cancelAnimationFrame(frame)
      // Only hand focus back to a trigger that can still take it. The header hamburger is
      // inert once the page has morphed past the hero, and the floating button unmounts
      // when scrolling back up; in those cases focus is left on the body rather than on
      // an invisible control.
      const canRestoreFocus =
        previouslyFocused !== null &&
        previouslyFocused !== document.body &&
        previouslyFocused.isConnected &&
        previouslyFocused.closest('[inert]') === null

      if (canRestoreFocus) previouslyFocused.focus({ preventScroll: true })
    }
  }, [isDrawerOpen])

  const handleDrawerKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.key !== 'Tab' || !drawerRef.current) return

    const focusable = Array.from(
      drawerRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)
    )
    if (focusable.length === 0) return

    const first = focusable[0]
    const last = focusable[focusable.length - 1]
    const active = document.activeElement
    const focusIsInside = drawerRef.current.contains(active)

    if (event.shiftKey) {
      if (active === first || !focusIsInside) {
        event.preventDefault()
        last.focus()
      }
    } else if (active === last || !focusIsInside) {
      event.preventDefault()
      first.focus()
    }
  }

  return (
    <>
      {/* Marks the floating button's place, so the path to it is known before it exists */}
      <span data-nav-menu-slot aria-hidden="true" className={cn(FLOATING_PLACE_CLASS, 'pointer-events-none invisible')} />

      {/* Floating button: the header's hamburger, once the header has gone */}
      <AnimatePresence custom={menuPath}>
        {isMorphed && (
          <motion.button
            type="button"
            custom={menuPath}
            initial="hidden"
            animate="visible"
            exit="hidden"
            variants={floatingButtonVariants}
            onClick={openDrawer}
            className={cn(
              FLOATING_PLACE_CLASS,
              'flex items-center justify-center rounded-full shadow-lg shadow-black/40',
              'border border-[var(--accent)]/30 bg-[var(--accent)] text-[#120d0b]',
              'transition-[scale] hover:scale-105 active:scale-95'
            )}
            aria-label={t('openMenu')}
            aria-expanded={isDrawerOpen}
            aria-controls={isDrawerOpen ? MORPH_NAV_DRAWER_ID : undefined}
          >
            {/* How far down the page we are, like the line on the desktop sidebar's edge */}
            <svg aria-hidden="true" viewBox="0 0 64 64" className="absolute -inset-[5px] -rotate-90 fill-none [stroke-width:2]">
              <circle cx="32" cy="32" r="31" className="stroke-[var(--bg)]/70" />
              <motion.circle cx="32" cy="32" r="31" className="stroke-[var(--fg)]" style={{ pathLength: scrollYProgress }} />
            </svg>
            <MenuIcon className="h-6 w-6" />
          </motion.button>
        )}
      </AnimatePresence>

      {/* Names each section as it begins; remounting it by key replays the CSS animation */}
      {isMorphed && !isDrawerOpen && activeItem && activeItem.key !== 'home' && (
        <span key={activeItem.key} aria-hidden="true" className="section-toast xl:hidden">
          {t(activeItem.key)}
        </span>
      )}

      <AnimatePresence>
        {isDrawerOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial="hidden"
              animate="visible"
              exit="hidden"
              variants={backdropVariants}
              onClick={closeDrawer}
              className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm xl:hidden"
              aria-hidden="true"
            />

            {/* Drawer */}
            <motion.div
              ref={drawerRef}
              id={MORPH_NAV_DRAWER_ID}
              custom={inlineSign}
              initial="closed"
              animate="open"
              exit="closed"
              variants={drawerVariants}
              onKeyDown={handleDrawerKeyDown}
              className={cn(
                'fixed inset-y-0 start-0 z-50 flex w-[min(88vw,22rem)] max-w-[22rem] flex-col overflow-hidden pt-[env(safe-area-inset-top)] ps-[env(safe-area-inset-left)] xl:hidden',
                'border-e border-[var(--border)]/80 bg-[var(--bg)]',
                'shadow-2xl shadow-black/60'
              )}
              role="dialog"
              aria-modal="true"
              aria-label={t('menuLabel')}
            >
              <button
                ref={closeButtonRef}
                type="button"
                onClick={closeDrawer}
                className="absolute end-4 top-[max(1rem,env(safe-area-inset-top))] z-10 flex h-11 w-11 items-center justify-center rounded-lg text-[var(--fg-muted)] transition-colors hover:bg-[var(--card)] hover:text-[var(--fg)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg)]"
                aria-label={t('closeMenu')}
              >
                <CloseIcon className="h-5 w-5" />
              </button>

              <SidebarPanel inDrawer />
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  )
}
