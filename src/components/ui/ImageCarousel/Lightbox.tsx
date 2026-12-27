'use client'

import Image from 'next/image'
import { useEffect, useRef, type RefObject } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { ChevronLeftIcon, ChevronRightIcon, CloseIcon } from '@/components/ui/icons'
import { useTranslations } from '@/i18n'
import { CarouselDots } from './CarouselDots'
import { CarouselProgress } from './CarouselProgress'
import type { CarouselClock } from './useImageRotation'
import { useSwipeNavigation } from './useSwipeNavigation'

const FOCUSABLE_SELECTOR =
  'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'

/** Keeps Tab / Shift+Tab cycling inside a modal container. */
function trapTabWithin(container: HTMLElement, event: KeyboardEvent) {
  const focusable = Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR))
  if (focusable.length === 0) return

  const first = focusable[0]
  const last = focusable[focusable.length - 1]
  const active = document.activeElement
  const focusIsInside = container.contains(active)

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

interface LightboxProps {
  isOpen: boolean
  onClose: () => void
  title: string
  src: string
  imageAlt: string
  total: number
  currentIndex: number
  onNext: () => void
  onPrev: () => void
  onSelect: (index: number) => void
  showProgress: boolean
  clock: CarouselClock
  prefersReducedMotion: boolean
  suppressClickRef: RefObject<boolean>
  /** Takes the focus back on close when nothing else had it */
  returnFocusRef: RefObject<HTMLElement | null>
}

/** Full-screen gallery on top of the page */
export function Lightbox({
  isOpen,
  onClose,
  title,
  src,
  imageAlt,
  total,
  currentIndex,
  onNext,
  onPrev,
  onSelect,
  showProgress,
  clock,
  prefersReducedMotion,
  suppressClickRef,
  returnFocusRef,
}: LightboxProps) {
  const t = useTranslations('carousel')
  const panelRef = useRef<HTMLDivElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const hasMultipleImages = total > 1

  // The page cannot scroll behind it, so a swipe down closes instead.
  const swipeHandlers = useSwipeNavigation({
    enabled: hasMultipleImages,
    onSwipeLeft: onNext,
    onSwipeRight: onPrev,
    onSwipeDown: onClose,
    suppressClickRef,
  })

  useEffect(() => {
    if (!isOpen) return

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose()
      } else if (event.key === 'ArrowLeft' && hasMultipleImages) {
        onPrev()
      } else if (event.key === 'ArrowRight' && hasMultipleImages) {
        onNext()
      } else if (event.key === 'Tab' && panelRef.current) {
        trapTabWithin(panelRef.current, event)
      }
    }

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    document.addEventListener('keydown', handleKeyDown)

    return () => {
      document.body.style.overflow = previousOverflow
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [onClose, hasMultipleImages, isOpen, onNext, onPrev])

  // Move focus into the dialog on open and hand it back on close. Keyed on the open
  // flag alone so navigating inside the lightbox never yanks focus around.
  useEffect(() => {
    if (!isOpen) return

    const returnTo = returnFocusRef.current
    const previouslyFocused = document.activeElement instanceof HTMLElement ? document.activeElement : null
    const frame = window.requestAnimationFrame(() => closeRef.current?.focus())

    return () => {
      window.cancelAnimationFrame(frame)
      const restoreTarget =
        previouslyFocused && previouslyFocused !== document.body && previouslyFocused.isConnected
          ? previouslyFocused
          : returnTo
      restoreTarget?.focus({ preventScroll: true })
    }
  }, [isOpen, returnFocusRef])

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 z-[1000] flex items-center justify-center overscroll-contain bg-black/72 p-3 backdrop-blur-xl sm:p-5"
          role="dialog"
          aria-modal="true"
          aria-label={t('expandedGallery', { title })}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: prefersReducedMotion ? 0 : 0.18 }}
          onClick={(event) => {
            // The portal bubbles React events to the parent card; a backdrop tap must only close.
            event.stopPropagation()
            onClose()
          }}
        >
          <motion.div
            ref={panelRef}
            className="relative flex w-full max-w-[min(92vw,82rem)] flex-col gap-3 pt-[env(safe-area-inset-top)] pr-[env(safe-area-inset-right)] pb-[env(safe-area-inset-bottom)] pl-[env(safe-area-inset-left)]"
            initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 14, scale: prefersReducedMotion ? 1 : 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: prefersReducedMotion ? 0 : 10, scale: prefersReducedMotion ? 1 : 0.985 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.2, ease: 'easeOut' }}
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-white/90">{title}</p>
                {hasMultipleImages && (
                  <p className="mt-0.5 text-xs text-white/55">
                    {currentIndex + 1} / {total}
                  </p>
                )}
              </div>
              <button
                ref={closeRef}
                type="button"
                onClick={onClose}
                className="inline-flex size-11 shrink-0 items-center justify-center rounded-full border border-white/18 bg-black/55 text-white/82 transition-colors hover:bg-white/10 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-white/50"
                aria-label={t('close')}
              >
                <CloseIcon className="h-5 w-5" />
              </button>
            </div>

            <div
              className="relative touch-none select-none overflow-hidden rounded-2xl border border-white/14 bg-black/78 shadow-2xl shadow-black/60"
              {...swipeHandlers}
            >
              {/* max-lg (not max-md): phones in landscape are 667-932px wide, iPad landscape starts at 1024 */}
              <div className="relative h-[min(70dvh,46rem)] w-full landscape:max-lg:h-[min(62dvh,46rem)]">
                <Image
                  src={src}
                  alt={imageAlt}
                  fill
                  sizes="92vw"
                  unoptimized
                  draggable={false}
                  className="object-contain"
                />
              </div>

              {hasMultipleImages && (
                <>
                  <button
                    type="button"
                    onClick={(event) => {
                      event.stopPropagation()
                      onPrev()
                    }}
                    className="absolute left-3 top-1/2 z-20 inline-flex size-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/18 bg-black/58 text-white/82 transition-colors hover:bg-white/10 hover:text-white sm:left-4"
                    aria-label={t('previous')}
                  >
                    <ChevronLeftIcon className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    onClick={(event) => {
                      event.stopPropagation()
                      onNext()
                    }}
                    className="absolute right-3 top-1/2 z-20 inline-flex size-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/18 bg-black/58 text-white/82 transition-colors hover:bg-white/10 hover:text-white sm:right-4"
                    aria-label={t('next')}
                  >
                    <ChevronRightIcon className="h-5 w-5" />
                  </button>

                  <CarouselDots
                    total={total}
                    current={currentIndex}
                    onSelect={onSelect}
                    className="absolute bottom-4 left-1/2 z-20 -translate-x-1/2 rounded-full border border-white/12 bg-black/58 px-2 py-1 backdrop-blur-sm"
                  />

                  {showProgress && (
                    <div className="absolute bottom-0 left-0 right-0 z-20 h-1 bg-black/35">
                      <CarouselProgress clock={clock} className="bg-[var(--accent)]" />
                    </div>
                  )}
                </>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  )
}
