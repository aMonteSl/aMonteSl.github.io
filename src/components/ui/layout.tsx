'use client'

import { Fragment } from 'react'
import type { AnchorHTMLAttributes, ButtonHTMLAttributes, CSSProperties, ReactNode } from 'react'
import { revealByParts, revealPart } from '@/lib/motion'
import { estimateWidth, sideBearing } from '@/lib/textWidth'
import { cn } from '@/lib/utils'

type SectionTone = 'default' | 'band'

export interface SectionShellProps {
  id?: string
  children: ReactNode
  className?: string
  innerClassName?: string
  size?: 'lg' | 'xl' | 'full'
  tone?: SectionTone
}

const sectionSizes = {
  lg: 'max-w-5xl',
  xl: 'max-w-7xl',
  full: 'max-w-none',
}

export function SectionShell({
  id,
  children,
  className,
  innerClassName,
  size = 'xl',
  tone = 'default',
}: SectionShellProps) {
  return (
    // overflow-clip, not hidden: the section never becomes a scroll container, so its content can stick
    <section
      id={id}
      className={cn(
        'relative overflow-clip py-16 sm:py-20 md:py-24 lg:py-28',
        tone === 'band' && 'border-y border-[var(--border)]/55 bg-[var(--surface)]/18',
        className
      )}
    >
      <div className={cn('mx-auto w-full px-gutter', sectionSizes[size], innerClassName)}>
        {children}
      </div>
    </section>
  )
}

export interface SectionHeaderProps {
  kicker?: string
  title: string
  subtitle?: string
  align?: 'left' | 'center'
  /** `display` spans the column from edge to edge */
  size?: 'default' | 'display'
  className?: string
}

const displaySize = (title: string) =>
  ({
    '--bearing-em': sideBearing(title),
    '--line-em': estimateWidth(title).toFixed(2),
    '--word-em': Math.max(...title.split(' ').map(estimateWidth)).toFixed(2),
  }) as CSSProperties

/** Capitals with a mark on top (Ü, É) stand taller than the line of a display title */
const startsWithMarkedCapital = (title: string) => /^\p{Lu}\p{M}/u.test(title.normalize('NFD'))

/** Title of a section. It is uncovered word by word as it scrolls into view. */
export function SectionHeader({ kicker, title, subtitle, align = 'center', size = 'default', className }: SectionHeaderProps) {
  const isDisplay = size === 'display'
  const words = title.split(' ')

  return (
    // Left-aligned headers share the sections' max-w-6xl content column so they line up with the cards below
    <div
      {...revealByParts()}
      className={cn(
        'mb-10 sm:mb-12',
        align === 'center' ? 'mx-auto max-w-3xl text-center' : 'mx-auto w-full max-w-6xl',
        isDisplay && '@container max-w-none',
        className
      )}
    >
      {kicker && <Kicker>{kicker}</Kicker>}
      <h2
        style={isDisplay ? displaySize(title) : undefined}
        className={cn(
          'mt-3 font-semibold text-[var(--fg)]',
          isDisplay ? 'display-title' : 'text-2xl tracking-normal sm:text-3xl lg:text-4xl',
          isDisplay && startsWithMarkedCapital(title) && 'pt-[0.16em]'
        )}
      >
        {words.map((word, index) => (
          <Fragment key={index}>
            {index > 0 && ' '}
            <span {...revealPart('rise', index + 1)} className="inline-block">
              {word}
            </span>
          </Fragment>
        ))}
      </h2>
      {subtitle && (
        <p {...revealPart('fade', words.length + 2)} className={cn('mt-4 text-balance text-sm leading-relaxed text-[var(--fg-muted)] sm:text-base', align === 'center' ? 'mx-auto max-w-2xl' : 'max-w-3xl', isDisplay && 'mt-6 max-w-5xl text-base sm:text-xl')}>
          {subtitle}
        </p>
      )}
    </div>
  )
}

/** Short text over a title or a block */
export function Kicker({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <p className={cn('text-sm font-medium text-[var(--accent)] sm:text-base', className)}>
      <span {...revealPart('fade', 1)}>{children}</span>
    </p>
  )
}

export interface MetricTileProps {
  label: string
  value: string
  detail?: string
  className?: string
  /** Extra classes for the detail line (e.g. hiding it where vertical space is tight) */
  detailClassName?: string
}

/** A fact under a rule: what it is about, the fact and a detail */
export function MetricTile({ label, value, detail, className, detailClassName }: MetricTileProps) {
  return (
    <div className={cn('border-t border-[var(--copper)]/40 pt-3', className)}>
      <p className="text-sm text-[var(--fg-soft)]">{label}</p>
      <p className="mt-1 text-base font-semibold leading-snug text-[var(--fg)]">{value}</p>
      {detail && <p className={cn('mt-1 text-sm leading-relaxed text-[var(--fg-muted)]', detailClassName)}>{detail}</p>}
    </div>
  )
}

/** Facts in a row as plain text, with a hairline between them (`.meta-line`). Each child is one fact. */
export function MetaLine({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn('meta-line text-sm font-medium text-[var(--fg-muted)]', className)}>
      <div>{children}</div>
    </div>
  )
}

export function LinkButton({
  className,
  children,
  ...props
}: AnchorHTMLAttributes<HTMLAnchorElement>) {
  return (
    <a
      className={cn(
        'inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-[var(--accent)]/30 bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-[#120d0b] transition-colors hover:bg-[var(--fg)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]',
        className
      )}
      {...props}
    >
      {children}
    </a>
  )
}

export function IconButton({
  className,
  children,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      className={cn(
        'inline-flex h-10 w-10 items-center justify-center rounded-xl text-[var(--fg-muted)] transition-colors hover:text-[var(--fg)]',
        className
      )}
      {...props}
    >
      {children}
    </button>
  )
}
