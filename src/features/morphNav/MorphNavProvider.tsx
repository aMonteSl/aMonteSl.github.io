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
import { useActiveSection } from '@/features/morphNav/useActiveSection'
import { useHandOff, type HandOff } from '@/features/morphNav/useHandOff'
import { SIDEBAR_MEDIA_QUERY } from '@/features/morphNav/layout'
import { NAV_ITEMS } from '@/lib/constants'
import { useReducedMotion } from '@/lib/motion'

interface MorphNavContextValue extends HandOff {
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
  /** Scroll position where the header gives way to the floating menu button, below `xl` */
  compactThreshold?: number
}

const SECOND_SECTION = NAV_ITEMS[1].href.slice(1)
/** Where anchors and buttons leave a section's top. Matches `scroll-padding-top: 5rem` in globals.css. */
const SECTION_OFFSET_PX = 80
const HEADER_HEIGHT_PX = 64

export function MorphNavProvider({ children, compactThreshold = 450 }: MorphNavProviderProps) {
  // From xl the hero spans the viewport, so the header only hands over to the sidebar once the hero is
  // gone; otherwise the sidebar would cover its left column.
  const [desktopThreshold, setDesktopThreshold] = useState<number | null>(null)

  useEffect(() => {
    const mediaQuery = window.matchMedia(SIDEBAR_MEDIA_QUERY)
    const hero = document.getElementById('home')

    const measure = () => {
      if (!mediaQuery.matches || !hero) {
        setDesktopThreshold(null)
        return
      }

      // Never later than the stop of the next section, or going to it would leave the header in place
      const heroBottom = hero.offsetTop + hero.offsetHeight
      const nextStop = document.getElementById(SECOND_SECTION)?.offsetTop ?? heroBottom
      setDesktopThreshold(Math.round(Math.min(heroBottom - HEADER_HEIGHT_PX, nextStop - SECTION_OFFSET_PX - 1)))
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
  }, [])

  const prefersReducedMotion = useReducedMotion()
  const { flight, isMorphed, paths, menuPath } = useHandOff(
    desktopThreshold ?? compactThreshold,
    prefersReducedMotion
  )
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
      const targetTop = element.getBoundingClientRect().top + window.scrollY - SECTION_OFFSET_PX

      window.scrollTo({
        top: Math.max(targetTop, 0),
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
      })
    }
  }, [prefersReducedMotion])

  const contextValue = useMemo<MorphNavContextValue>(() => ({
    flight,
    isMorphed,
    paths,
    menuPath,
    activeSection,
    prefersReducedMotion,
    scrollToSection,
    isDrawerOpen,
    openDrawer,
    closeDrawer,
    toggleDrawer,
  }), [
    flight,
    isMorphed,
    paths,
    menuPath,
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
