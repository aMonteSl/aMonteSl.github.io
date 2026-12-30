'use client'

import Image from 'next/image'
import {
  useState,
  useRef,
  useEffect,
  useCallback,
  type FocusEvent,
  type MouseEvent,
  type PointerEvent as ReactPointerEvent,
} from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useTranslations } from '@/i18n'
import { cn } from '@/lib/utils'
import { PLACEHOLDER_IMAGE } from '@/lib/constants'
import { CAROUSEL_ROTATION_INTERVAL_MS } from '@/lib/timing'
import { ChevronLeftIcon, ChevronRightIcon } from '@/components/ui/icons'
import { CarouselDots } from './CarouselDots'
import { CarouselProgress } from './CarouselProgress'
import { Lightbox } from './Lightbox'
import { useImageRotation } from './useImageRotation'
import { useInteractionPause } from './useInteractionPause'
import { useIsLightImage } from './useIsLightImage'
import { useSwipeNavigation } from './useSwipeNavigation'

/** Aspect ratio presets */
export type AspectRatioPreset = 'video' | 'portrait' | 'square'

/** Map preset names to Tailwind aspect ratio classes */
const aspectRatioClasses: Record<AspectRatioPreset, string> = {
  video: 'aspect-video',      // 16:9
  portrait: 'aspect-[4/5]',   // 4:5
  square: 'aspect-square',    // 1:1
}

/** Touch-friendly sizes first; the compact size only applies to fine pointers. */
const arrowSizeClasses = {
  sm: 'size-8 pointer-coarse:size-10',
  md: 'size-10 pointer-coarse:size-11',
} as const

const arrowIconClasses = {
  sm: 'w-4 h-4',
  md: 'w-5 h-5',
} as const

/**
 * Tailwind v4 wraps every hover: rule in @media (hover: hover), so the arrows
 * would never appear on touch devices without the any-pointer-coarse fallback.
 */
const ARROW_VISIBILITY_CLASSES =
  'opacity-0 transition-opacity duration-200 group-hover/carousel:opacity-100 group-focus-within/carousel:opacity-100 focus-visible:opacity-100 any-pointer-coarse:opacity-100'

/**
 * Pointer-initiated focus (a tap or click on the root or on a button inside it)
 * does not match :focus-visible; keyboard focus does. Only the latter should
 * pause autoplay, otherwise a touch tap parks the carousel until the next blur.
 */
function isKeyboardFocus(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) return false
  try {
    return target.matches(':focus-visible')
  } catch {
    // Selector unsupported: keep the previous behaviour and treat it as keyboard focus.
    return true
  }
}

export interface ImageCarouselProps {
  /** Image paths */
  images: string[]
  /** Alt text for the images */
  alt: string
  /** Rotation interval in ms. Default: shared carousel duration */
  interval?: number
  /** Additional CSS classes for container */
  className?: string

  // Feature toggles
  /** Whether to show navigation dots. Default: true */
  showDots?: boolean
  /** Whether to show navigation arrows. Default: true */
  showArrows?: boolean
  /** Whether to show progress bar. Default: true */
  showProgress?: boolean
  /** Whether to show image counter badge (e.g., "2/5"). Default: true */
  showCounter?: boolean

  // Visual customization
  /** Aspect ratio preset or custom Tailwind class. Default: 'video' */
  aspectRatio?: AspectRatioPreset | string
  /** Arrow button size. Default: 'md' */
  arrowSize?: 'sm' | 'md'
  /** Whether to show rounded corners. Default: true */
  rounded?: boolean
  /** CSS object-fit for images. Default: 'cover' */
  objectFit?: 'cover' | 'contain'
  /** Fills what a `contain` image leaves empty with a blurred copy of it. Default: false */
  ambient?: boolean
  /** Whether clicking the image opens a full-screen gallery. Default: false */
  enableLightbox?: boolean
}

/**
 * Unified ImageCarousel component with crossfade transitions.
 *
 * Features:
 * - Smooth crossfade transitions between images
 * - Progress bar showing time until next image
 * - Hover pause functionality
 * - Image counter badge (X/Y)
 * - Navigation dots
 * - Arrow navigation
 * - Keyboard navigation (arrow keys)
 * - Swipe navigation on touch devices
 * - Placeholder fallback on error or empty images
 * - Visibility detection (pauses when off-screen)
 * - Respects prefers-reduced-motion
 */
export function ImageCarousel({
  images,
  alt,
  interval = CAROUSEL_ROTATION_INTERVAL_MS,
  className,
  showDots = true,
  showArrows = true,
  showProgress = true,
  showCounter = true,
  aspectRatio = 'video',
  arrowSize = 'md',
  rounded = true,
  objectFit = 'cover',
  ambient = false,
  enableLightbox = false,
}: ImageCarouselProps) {
  const t = useTranslations('carousel')
  const [isHovered, setIsHovered] = useState(false)
  const [isVisible, setIsVisible] = useState(false)
  const [isLightboxOpen, setIsLightboxOpen] = useState(false)
  const [isMounted, setIsMounted] = useState(false)
  const [interactionPaused, markInteraction] = useInteractionPause(interval)
  const containerRef = useRef<HTMLDivElement>(null)
  const suppressClickRef = useRef(false)

  // Intersection Observer for visibility detection
  useEffect(() => {
    const element = containerRef.current
    if (!element) return

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsVisible(entry.isIntersecting)
      },
      {
        threshold: 0.1,
        rootMargin: '50px',
      }
    )

    observer.observe(element)

    return () => {
      observer.disconnect()
    }
  }, [])

  const totalImages = images.length
  const { currentIndex, goTo, next, prev, clock, prefersReducedMotion } = useImageRotation({
    total: totalImages,
    interval,
    paused: isHovered || isLightboxOpen || interactionPaused,
    isVisible,
  })
  const currentImage = images[currentIndex] ?? PLACEHOLDER_IMAGE
  const controlsOnLight = useIsLightImage(currentImage, isVisible)

  const hasMultipleImages = totalImages > 1

  // Manual navigation pauses autoplay for one interval
  const manualNext = useCallback(() => {
    next()
    markInteraction()
  }, [next, markInteraction])

  const manualPrev = useCallback(() => {
    prev()
    markInteraction()
  }, [prev, markInteraction])

  const manualGoTo = useCallback((index: number) => {
    goTo(index)
    markInteraction()
  }, [goTo, markInteraction])

  const closeLightbox = useCallback(() => {
    setIsLightboxOpen(false)
  }, [])

  // Inline carousel: horizontal swipes only, vertical drags keep scrolling the page.
  const swipeHandlers = useSwipeNavigation({
    enabled: hasMultipleImages,
    onSwipeLeft: manualNext,
    onSwipeRight: manualPrev,
    suppressClickRef,
  })

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the server has no document for the portal
    setIsMounted(true)
  }, [])

  const handleRootClick = useCallback((event: MouseEvent<HTMLDivElement>) => {
    // A swipe must neither open the lightbox nor bubble to the parent card.
    if (suppressClickRef.current) {
      event.preventDefault()
      event.stopPropagation()
      return
    }
    if (!enableLightbox) return
    event.preventDefault()
    event.stopPropagation()
    setIsLightboxOpen(true)
  }, [enableLightbox])

  // Only real mouse hover pauses; touch taps emit synthetic mouse events that would stick.
  const handleHoverStart = useCallback((event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.pointerType === 'mouse') {
      setIsHovered(true)
    }
  }, [])

  const handleHoverEnd = useCallback((event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.pointerType === 'mouse') {
      setIsHovered(false)
    }
  }, [])

  // Keyboard navigation handler. While the lightbox is open the document listener
  // owns the arrow keys; handling them here too would advance two images per press.
  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (!hasMultipleImages || isLightboxOpen) return

    if (e.key === 'ArrowLeft') {
      e.preventDefault()
      manualPrev()
    } else if (e.key === 'ArrowRight') {
      e.preventDefault()
      manualNext()
    }
  }, [hasMultipleImages, isLightboxOpen, manualPrev, manualNext])

  // Only keyboard focus pauses autoplay; a tap on the root or on an inner button also
  // focuses it (Chrome Android, iOS) and must not mask the one-interval resume.
  const handleRootFocus = useCallback((event: FocusEvent<HTMLDivElement>) => {
    if (isKeyboardFocus(event.target)) {
      setIsHovered(true)
    }
  }, [])

  // Determine aspect ratio class
  const aspectClass = aspectRatio in aspectRatioClasses
    ? aspectRatioClasses[aspectRatio as AspectRatioPreset]
    : aspectRatio // Allow custom Tailwind class like 'aspect-[3/2]'

  const imageAlt = hasMultipleImages
    ? t('imageOf', { title: alt, current: currentIndex + 1, total: totalImages })
    : alt

  // Empty state
  if (totalImages === 0) {
    return (
      <div
        className={cn(
          'relative overflow-hidden bg-gradient-to-br from-[var(--accent)]/20 to-[var(--card)] flex items-center justify-center',
          aspectClass,
          rounded && 'rounded-2xl',
          className
        )}
      >
        <Image
          src={PLACEHOLDER_IMAGE}
          alt={t('placeholderAlt')}
          fill
          sizes="100vw"
          unoptimized
          className="w-full h-full object-contain p-8 opacity-60"
        />
      </div>
    )
  }

  return (
    <>
    <div
      ref={containerRef}
      // Previous is always on the left, as the arrow keys and the swipe expect
      dir="ltr"
      className={cn(
        'group/carousel relative overflow-hidden bg-black/70 touch-pan-y touch-pinch-zoom select-none [-webkit-tap-highlight-color:transparent]',
        aspectClass,
        rounded && 'rounded-2xl',
        'focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2',
        enableLightbox && 'cursor-zoom-in',
        className
      )}
      onClick={handleRootClick}
      onPointerEnter={handleHoverStart}
      onPointerLeave={handleHoverEnd}
      {...swipeHandlers}
      onFocus={handleRootFocus}
      onBlur={() => setIsHovered(false)}
      onKeyDown={handleKeyDown}
      tabIndex={0}
      role="region"
      aria-roledescription="carousel"
      aria-label={t('gallery', { title: alt })}
    >
      {/* Image crossfade container */}
      <AnimatePresence initial={false}>
        <motion.div
          key={currentImage}
          className="absolute inset-0"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: prefersReducedMotion ? 0 : 0.5, ease: 'easeInOut' }}
        >
          {/* Blurred small and then enlarged: a fraction of the work of blurring it at full size */}
          {ambient && (
            <div
              aria-hidden="true"
              className="absolute inset-0 m-auto size-1/4 scale-[4.6] bg-cover bg-center opacity-35 blur-[10px]"
              style={{ backgroundImage: `url("${currentImage}")` }}
            />
          )}
          <Image
            src={currentImage}
            alt={imageAlt}
            fill
            sizes="(min-width: 1024px) 50vw, 100vw"
            unoptimized
            loading="eager"
            draggable={false}
            className={cn('photo-render', objectFit === 'contain' ? 'object-contain' : 'object-cover')}
            onError={(e) => {
              const target = e.target as HTMLImageElement
              if (!target.src.endsWith(PLACEHOLDER_IMAGE)) {
                target.src = PLACEHOLDER_IMAGE
              }
            }}
          />
        </motion.div>
      </AnimatePresence>

      {/* Image counter badge - top right */}
      {hasMultipleImages && showCounter && (
        <div
          className={cn(
            'absolute top-3 right-3 z-10 rounded-md px-2 py-1 text-xs font-medium backdrop-blur-sm',
            controlsOnLight
              ? 'bg-black/68 text-white shadow-sm shadow-black/25'
              : 'bg-black/50 text-white'
          )}
        >
          {currentIndex + 1} / {totalImages}
        </div>
      )}

      {/* Navigation arrows */}
      {hasMultipleImages && showArrows && (
        <>
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault()
              e.stopPropagation()
              manualPrev()
            }}
            className={cn(
              'absolute left-3 top-1/2 -translate-y-1/2 z-10',
              arrowSizeClasses[arrowSize],
              'rounded-md bg-black/50',
              'flex items-center justify-center',
              'text-white/80 hover:text-white hover:bg-black/70',
              ARROW_VISIBILITY_CLASSES,
              'focus:outline-none focus-visible:ring-2 focus-visible:ring-white/50'
            )}
            aria-label={t('previous')}
          >
            <ChevronLeftIcon className={arrowIconClasses[arrowSize]} />
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault()
              e.stopPropagation()
              manualNext()
            }}
            className={cn(
              'absolute right-3 top-1/2 -translate-y-1/2 z-10',
              arrowSizeClasses[arrowSize],
              'rounded-md bg-black/50',
              'flex items-center justify-center',
              'text-white/80 hover:text-white hover:bg-black/70',
              ARROW_VISIBILITY_CLASSES,
              'focus:outline-none focus-visible:ring-2 focus-visible:ring-white/50'
            )}
            aria-label={t('next')}
          >
            <ChevronRightIcon className={arrowIconClasses[arrowSize]} />
          </button>
        </>
      )}

      {/* Navigation dots - bottom center */}
      {hasMultipleImages && showDots && (
        <CarouselDots
          total={totalImages}
          current={currentIndex}
          onSelect={manualGoTo}
          onLight={controlsOnLight}
          className={cn(
            'absolute bottom-3 left-1/2 z-10 -translate-x-1/2 rounded-md px-1 py-0.5 transition-colors duration-300',
            controlsOnLight && 'bg-white/18 backdrop-blur-[2px]'
          )}
        />
      )}

      {/* Progress bar - bottom edge */}
      {hasMultipleImages && showProgress && (
        <div
          className={cn(
            'absolute bottom-0 left-0 right-0 z-10 h-1',
            controlsOnLight ? 'bg-black/12' : 'bg-black/20'
          )}
        >
          <CarouselProgress clock={clock} className={controlsOnLight ? 'bg-neutral-950' : 'bg-[var(--accent)]'} />
        </div>
      )}
    </div>
    {isMounted && enableLightbox && (
      <Lightbox
        isOpen={isLightboxOpen}
        onClose={closeLightbox}
        title={alt}
        src={currentImage}
        imageAlt={imageAlt}
        total={totalImages}
        currentIndex={currentIndex}
        onNext={manualNext}
        onPrev={manualPrev}
        onSelect={manualGoTo}
        showProgress={showProgress}
        clock={clock}
        prefersReducedMotion={prefersReducedMotion}
        suppressClickRef={suppressClickRef}
        returnFocusRef={containerRef}
      />
    )}
    </>
  )
}
