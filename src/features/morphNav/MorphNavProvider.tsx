'use client'

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import type { MotionValue } from 'framer-motion'
import { useActiveSection } from '@/features/morphNav/useActiveSection'
import { useMorphProgress, type MorphRange } from '@/features/morphNav/useMorphProgress'
import { SIDEBAR_MEDIA_QUERY } from '@/features/morphNav/layout'
import { useReducedMotion } from '@/lib/motion'

interface MorphNavContextValue {
  /** Scroll progress from 0 (header) to 1 (sidebar); a motion value, so it never renders the consumers */
  progress: MotionValue<number>
  /** Whether sidebar is fully visible */
  isMorphed: boolean
  /** Active section ID based on scroll position */
  activeSection: string
  /** User prefers reduced motion */
  prefersReducedMotion: boolean
  /** Scroll to a section by ID */
  scrollToSection: (sectionId: string) => void
  /** Whether the mobile/tablet navigation drawer is open (below the `xl` sidebar breakpoint) */
  isDrawerOpen: boolean
  /** Open the navigation drawer */
  openDrawer: () => void
  /** Close the navigation drawer */
  closeDrawer: () => void
  /** Toggle the navigation drawer */
  toggleDrawer: () => void
}

const MorphNavContext = createContext<MorphNavContextValue | null>(null)

interface MorphNavProviderProps {
  children: ReactNode
  /** Scroll position where morph starts */
  morphStart?: number
  /** Scroll position where morph completes */
  morphEnd?: number
}

export function MorphNavProvider({
  children,
  morphStart = 100,
  morphEnd = 400,
}: MorphNavProviderProps) {
  // From xl the hero spans the viewport (the sidebar is hidden while it is on screen), so the header only
  // hands over to the sidebar once the hero is almost gone; otherwise the sidebar would cover its left column.
  // Below xl the fixed props drive the header fade and the floating menu button.
  const [desktopRange, setDesktopRange] = useState<MorphRange | null>(null)

  useEffect(() => {
    const mediaQuery = window.matchMedia(SIDEBAR_MEDIA_QUERY)
    const hero = document.getElementById('home')

    const measure = () => {
      if (!mediaQuery.matches || !hero) {
        setDesktopRange(null)
        return
      }

      // Done when the hero's bottom edge reaches the 64px header; the crossfade covers the 30% of the
      // viewport before that, by which point the hero's left column has scrolled out of view.
      const heroBottom = hero.offsetTop + hero.offsetHeight
      const end = Math.max(morphEnd, Math.round(heroBottom - 64))
      const start = Math.max(morphStart, Math.round(end - Math.max(200, window.innerHeight * 0.3)))

      setDesktopRange((current) => (
        current?.start === start && current.end === end ? current : { start, end }
      ))
    }

    measure()
    const resizeObserver = new ResizeObserver(measure)
    if (hero) resizeObserver.observe(hero)
    window.addEventListener('resize', measure)
    mediaQuery.addEventListener('change', measure)

    return () => {
      resizeObserver.disconnect()
      window.removeEventListener('resize', measure)
      mediaQuery.removeEventListener('change', measure)
    }
  }, [morphStart, morphEnd])

  const morphRange: MorphRange = desktopRange ?? { start: morphStart, end: morphEnd }
  const prefersReducedMotion = useReducedMotion()
  const { progress, isMorphed } = useMorphProgress(morphRange, prefersReducedMotion)
  const activeSection = useActiveSection()
  const [isDrawerOpen, setIsDrawerOpen] = useState(false)

  const openDrawer = useCallback(() => setIsDrawerOpen(true), [])
  const closeDrawer = useCallback(() => setIsDrawerOpen(false), [])
  const toggleDrawer = useCallback(() => setIsDrawerOpen((open) => !open), [])

  // The drawer only exists below the sidebar breakpoint: close it as soon as the
  // fixed sidebar takes over, so a resize never leaves the body scroll-locked.
  useEffect(() => {
    const mediaQuery = window.matchMedia(SIDEBAR_MEDIA_QUERY)

    const handleChange = (event: MediaQueryListEvent) => {
      if (event.matches) setIsDrawerOpen(false)
    }

    mediaQuery.addEventListener('change', handleChange)
    return () => mediaQuery.removeEventListener('change', handleChange)
  }, [])

  const scrollToSection = useCallback((sectionId: string) => {
    const element = document.getElementById(sectionId)
    if (element) {
      // Matches `scroll-padding-top: 5rem` in globals.css so anchor and button navigation land alike.
      const headerOffset = 80
      const targetTop = element.getBoundingClientRect().top + window.scrollY - headerOffset

      window.scrollTo({
        top: Math.max(targetTop, 0),
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
      })
    }
  }, [prefersReducedMotion])

  const contextValue = useMemo<MorphNavContextValue>(() => ({
    progress,
    isMorphed,
    activeSection,
    prefersReducedMotion,
    scrollToSection,
    isDrawerOpen,
    openDrawer,
    closeDrawer,
    toggleDrawer,
  }), [
    progress,
    isMorphed,
    activeSection,
    prefersReducedMotion,
    scrollToSection,
    isDrawerOpen,
    openDrawer,
    closeDrawer,
    toggleDrawer,
  ])

  return (
    <MorphNavContext.Provider value={contextValue}>
      {children}
    </MorphNavContext.Provider>
  )
}

/**
 * Access the morph navigation context
 * @throws if used outside MorphNavProvider
 */
export function useMorphNav(): MorphNavContextValue {
  const context = useContext(MorphNavContext)
  if (!context) {
    throw new Error('useMorphNav must be used within a MorphNavProvider')
  }
  return context
}
