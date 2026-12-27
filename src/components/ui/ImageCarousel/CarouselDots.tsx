'use client'

import { useTranslations } from '@/i18n'
import { cn } from '@/lib/utils'

/** Maximum number of pagination dots rendered at once. */
const MAX_VISIBLE_DOTS = 7

interface DotWindow {
  /** First index rendered (inclusive) */
  start: number
  /** Last index rendered (exclusive) */
  end: number
}

/**
 * Sliding window of pagination dots centred on the current index.
 * Pure helper: with 14 images and a 7-dot window the strip stays ~180px wide.
 */
function getDotWindow(total: number, current: number, max = MAX_VISIBLE_DOTS): DotWindow {
  if (total <= max) {
    return { start: 0, end: total }
  }

  const half = Math.floor(max / 2)
  const start = Math.min(Math.max(current - half, 0), total - max)

  return { start, end: start + max }
}

interface CarouselDotsProps {
  total: number
  current: number
  onSelect: (index: number) => void
  /** Whether the controls sit on a light image region */
  onLight?: boolean
  className?: string
}

/**
 * Pagination dots shared by the inline strip and the lightbox.
 * Each dot keeps its 8px visual but is wrapped in a 24px-wide button whose
 * hit area is stretched to 40px tall with a pseudo-element.
 */
export function CarouselDots({ total, current, onSelect, onLight = false, className }: CarouselDotsProps) {
  const t = useTranslations('carousel')
  const { start, end } = getDotWindow(total, current)
  const hasMoreBefore = start > 0
  const hasMoreAfter = end < total
  const indices = Array.from({ length: end - start }, (_, offset) => start + offset)

  return (
    <div className={cn('flex items-center', className)}>
      {indices.map((index) => {
        const isActive = index === current
        const isEdge =
          !isActive && ((hasMoreBefore && index === start) || (hasMoreAfter && index === end - 1))

        return (
          <button
            key={index}
            type="button"
            onClick={(event) => {
              event.preventDefault()
              event.stopPropagation()
              onSelect(index)
            }}
            className={cn(
              'group/dot relative flex h-6 min-w-6 items-center justify-center rounded-full px-1',
              "before:absolute before:inset-x-0 before:-inset-y-2 before:content-['']",
              'focus:outline-none focus-visible:ring-2',
              onLight ? 'focus-visible:ring-black/45' : 'focus-visible:ring-white/50'
            )}
            aria-label={t('goTo', { index: index + 1 })}
            aria-current={isActive ? 'true' : undefined}
          >
            <span
              aria-hidden="true"
              className={cn(
                'h-2 rounded-full transition-all duration-300',
                isActive ? 'w-6' : 'w-2',
                isEdge && 'scale-75 opacity-60',
                isActive
                  ? onLight
                    ? 'bg-neutral-950'
                    : 'bg-white'
                  : onLight
                    ? 'bg-neutral-950/45 group-hover/dot:bg-neutral-950/70'
                    : 'bg-white/50 group-hover/dot:bg-white/75'
              )}
            />
          </button>
        )
      })}
    </div>
  )
}
