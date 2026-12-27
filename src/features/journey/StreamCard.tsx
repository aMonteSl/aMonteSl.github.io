'use client'

import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'
import { Badge, CloseIcon } from '@/components/ui'
import { LANE_STYLES } from './timelineConfig'
import type { JourneyLane } from './types'

interface StreamCardProps {
  /** Lane type for accent color */
  lane: JourneyLane
  /** Main title (role/achievement) */
  title: string
  /** Organization/context */
  organization: string
  /** Time period display string */
  period: string
  /** Description text */
  description: string
  /** Nested highlights */
  highlights?: Array<{ id: string; label: string; date: string }>
  /** Highlight currently selected from the timeline */
  activeHighlightId?: string
  /** Label for the selected highlight block */
  activeHighlightLabel?: string
  /** Tech/skill tags */
  tags?: string[]
  /** Optional external link */
  link?: string
  /** Is this entry ongoing? */
  isOngoing?: boolean
  /** Localized ongoing status label */
  ongoingLabel?: string
  /** Has this entry not started yet? */
  isUpcoming?: boolean
  /** Localized upcoming status label */
  upcomingLabel?: string
  /** Localized external link label */
  moreLabel?: string
  /** Additional className for the card surface */
  className?: string
  /**
   * Additional className for the (possibly linked) body wrapper. When the card
   * is a bottom sheet, the scroll box lives here so the close button stays pinned.
   */
  bodyClassName?: string
  /** Renders a close button (below lg) that clears the selection */
  onClose?: () => void
  /** Localized label for the close button */
  closeLabel?: string
}

/**
 * StreamCard - Fixed height detail card for journey entries
 * Clean design with accent border and subtle gradients
 */
export function StreamCard({
  lane,
  title,
  organization,
  period,
  description,
  highlights = [],
  activeHighlightId,
  activeHighlightLabel = 'Selected milestone',
  tags = [],
  link,
  isOngoing = false,
  ongoingLabel = 'Active',
  isUpcoming = false,
  upcomingLabel = 'Upcoming',
  moreLabel = 'View more',
  className,
  bodyClassName,
  onClose,
  closeLabel,
}: StreamCardProps) {
  const styles = LANE_STYLES[lane]
  const activeHighlight = highlights.find((highlight) => highlight.id === activeHighlightId)
  const Wrapper = link ? 'a' : 'div'
  const wrapperProps = link
    ? { href: link, target: '_blank', rel: 'noopener noreferrer' }
    : {}

  const content = (
    <div
      className={cn(
        'relative h-full overflow-hidden rounded-xl',
        'bg-gradient-to-r to-transparent',
        styles.cardTint,
        'ring-1 ring-[var(--border)]/30',
        'backdrop-blur-sm',
        'transition-shadow duration-300',
        link && ['cursor-pointer hover:ring-[var(--border)]/50 hover:shadow-xl', styles.cardShadow],
        className
      )}
    >
      {/* Left accent border */}
      <div className={cn('absolute left-0 top-0 bottom-0 w-1 rounded-l-xl', styles.bg)} />

      <div className="flex h-full flex-col p-4 pl-5 lg:p-5 lg:pl-6">
        {/* Header row (leaves room for the close button on touch layouts) */}
        <div className={cn(
          'mb-2 flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between sm:gap-4',
          onClose && 'max-lg:pr-10'
        )}>
          <div className="flex-1 min-w-0">
            {/* Title */}
            <h4 className="mb-0.5 line-clamp-2 break-words text-base font-semibold leading-tight text-[var(--fg)] sm:text-lg">
              {title}
            </h4>
            {/* Organization */}
            <p className="line-clamp-2 break-words text-sm text-[var(--fg-muted)]">
              {organization}
            </p>
          </div>

          {/* Period badge */}
          <div className="flex flex-shrink-0 flex-wrap items-center gap-2">
            <span className={cn(
              'px-3 py-1 rounded-full text-xs font-medium',
              'bg-[var(--bg)]/50 text-[var(--fg-muted)] ring-1 ring-[var(--border)]/30'
            )}>
              {period}
            </span>
            {isOngoing && (
              <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded-full bg-emerald-500/15 text-emerald-400 text-xs font-medium">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 motion-safe:animate-[journey-blink_1.5s_ease-in-out_infinite]" />
                {ongoingLabel}
              </span>
            )}
            {isUpcoming && (
              <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded-full border border-dashed border-emerald-400/40 text-emerald-300 text-xs font-medium">
                <span className="w-1.5 h-1.5 rounded-full border border-emerald-300" aria-hidden="true" />
                {upcomingLabel}
              </span>
            )}
          </div>
        </div>

        {/* Description - 3 lines on compact layouts, 2 on desktop */}
        <p className="mb-3 line-clamp-3 flex-shrink-0 text-sm leading-relaxed text-[var(--fg-muted)] lg:line-clamp-2">
          {description}
        </p>

        {activeHighlight && (
          <div
            className={cn(
              'mb-3 rounded-lg border px-3 py-2',
              styles.selectedMilestone
            )}
          >
            <p className="text-[0.62rem] font-semibold uppercase tracking-[0.18em] opacity-70">
              {activeHighlightLabel}
            </p>
            <div className="mt-1 flex flex-wrap items-center gap-2">
              <span className="text-sm font-semibold leading-snug">
                {activeHighlight.label}
              </span>
              <span className="rounded-full bg-[var(--bg)]/55 px-2 py-0.5 text-[0.68rem] font-medium text-[var(--fg-muted)] ring-1 ring-[var(--border)]/35">
                {activeHighlight.date}
              </span>
            </div>
          </div>
        )}

        {/* Bottom row: highlights, tags, link */}
        <div className="mt-auto flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex min-w-0 flex-1 flex-wrap items-center gap-1.5">
            {/* Highlights (matrículas) */}
            {highlights.length > 0 && (
              <>
                {highlights.slice(0, 4).map((h) => (
                  <span
                    key={h.id}
                    className={cn(
                      'inline-flex max-w-full items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-medium leading-snug ring-1',
                      activeHighlight?.id === h.id
                        ? 'bg-amber-500/18 text-amber-100 ring-amber-200/55 shadow-[0_0_14px_rgba(251,191,36,0.18)]'
                        : 'bg-amber-500/10 text-amber-300 ring-amber-300/20'
                    )}
                    title={`${h.label} - ${h.date}`}
                  >
                    <span className="min-w-0 truncate">{h.label}</span>
                    {activeHighlight?.id === h.id && (
                      <span className="shrink-0 text-[0.62rem] opacity-75">{h.date}</span>
                    )}
                  </span>
                ))}
              </>
            )}

            {/* Tags */}
            {tags.length > 0 && (
              <>
                {tags.slice(0, 5).map((tag) => (
                  <Badge key={tag} variant="default" className="text-xs px-2 py-0.5 whitespace-nowrap">
                    {tag}
                  </Badge>
                ))}
                {tags.length > 5 && (
                  <span className="text-xs text-[var(--fg-muted)]/50 self-center">
                    +{tags.length - 5}
                  </span>
                )}
              </>
            )}
          </div>

          {link && (
            <motion.span 
              className="flex flex-shrink-0 items-center gap-1 self-end whitespace-nowrap text-xs font-medium text-[var(--accent)]"
              whileHover={{ x: 2 }}
              transition={{ duration: 0.15 }}
            >
              <span>{moreLabel}</span>
              <span aria-hidden="true">&rarr;</span>
            </motion.span>
          )}
        </div>
      </div>
    </div>
  )

  return (
    <div className="relative h-full">
      {/* The wrapper is the scroll box (see bodyClassName), so the root never scrolls the close button away */}
      <Wrapper {...wrapperProps} className={cn('block h-full', bodyClassName)}>
        {content}
      </Wrapper>

      {/* Close control lives outside the (possibly linked, possibly scrolling) wrapper: a tap never follows the link and the button stays pinned */}
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          aria-label={closeLabel}
          className={cn(
            'absolute right-2 top-2 z-10 inline-flex size-10 items-center justify-center rounded-full lg:hidden',
            'bg-[var(--bg)]/70 text-[var(--fg-muted)] ring-1 ring-[var(--border)]/40 backdrop-blur-sm',
            'transition-colors hover:text-[var(--fg)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]'
          )}
        >
          <CloseIcon className="h-4 w-4" />
        </button>
      )}
    </div>
  )
}
