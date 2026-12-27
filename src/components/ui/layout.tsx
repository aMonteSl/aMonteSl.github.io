'use client'

import { Fragment } from 'react'
import type { AnchorHTMLAttributes, ButtonHTMLAttributes, CSSProperties, ReactNode } from 'react'
import { revealByParts, revealPart } from '@/lib/motion'
import { estimateWidth } from '@/lib/textWidth'
import { cn } from '@/lib/utils'

type SectionTone = 'default' | 'band' | 'xr'
type SurfaceVariant = 'flat' | 'raised' | 'interactive' | 'terminal' | 'xr'
type StatusTone = 'accent' | 'success' | 'muted' | 'xr' | 'warning'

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
        tone === 'xr' && 'xr-grid',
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
    '--line-em': estimateWidth(title).toFixed(2),
    '--word-em': Math.max(...title.split(' ').map(estimateWidth)).toFixed(2),
  }) as CSSProperties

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
      {kicker && <Kicker className={align === 'center' ? 'justify-center' : undefined}>{kicker}</Kicker>}
      <h2
        style={isDisplay ? displaySize(title) : undefined}
        className={cn(
          'mt-3 font-semibold text-[var(--fg)]',
          isDisplay ? 'display-title' : 'text-2xl tracking-normal sm:text-3xl lg:text-4xl'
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
        <p {...revealPart('fade', words.length + 2)} className={cn('mt-4 text-sm leading-relaxed text-[var(--fg-muted)] sm:text-base', isDisplay && 'mt-6 text-base sm:text-xl', align === 'center' ? 'mx-auto max-w-2xl' : 'max-w-3xl')}>
          {subtitle}
        </p>
      )}
    </div>
  )
}

export interface SurfaceProps {
  children: ReactNode
  variant?: SurfaceVariant
  className?: string
}

const surfaceVariants: Record<SurfaceVariant, string> = {
  flat: 'border-[var(--border)]/70 bg-[var(--surface)]/48',
  raised: 'border-[var(--border)]/75 bg-[var(--surface-strong)]/62 shadow-[0_24px_70px_rgba(0,0,0,0.24)]',
  interactive: 'border-[var(--border)]/75 bg-[var(--surface)]/55 transition-colors duration-200 hover:border-[var(--accent)]/32 hover:bg-[var(--surface-strong)]/72',
  terminal: 'border-[var(--border)]/80 bg-[#070605]/82 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]',
  xr: 'border-[var(--xr)]/18 bg-[linear-gradient(135deg,rgba(220,162,147,0.08),rgba(95,123,156,0.08))]',
}

export function Surface({ children, variant = 'flat', className }: SurfaceProps) {
  return (
    <div className={cn('relative overflow-hidden rounded-2xl border backdrop-blur-md', surfaceVariants[variant], className)}>
      {children}
    </div>
  )
}

export function Kicker({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <p className={cn('inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[var(--accent)]', className)}>
      <span {...revealPart('draw')} className="h-px w-6 bg-[var(--accent)]/55" />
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

export function MetricTile({ label, value, detail, className, detailClassName }: MetricTileProps) {
  return (
    <Surface variant="flat" className={cn('p-4', className)}>
      <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--fg-muted)]/58">{label}</p>
      <p className="mt-2 text-sm font-semibold leading-snug text-[var(--fg)]">{value}</p>
      {detail && <p className={cn('mt-2 text-xs leading-relaxed text-[var(--fg-muted)]/78', detailClassName)}>{detail}</p>}
    </Surface>
  )
}

const statusTones: Record<StatusTone, string> = {
  accent: 'border-[var(--accent)]/25 bg-[var(--accent)]/10 text-[var(--fg)]',
  success: 'border-[var(--success)]/20 bg-[var(--success)]/9 text-[var(--fg)]',
  muted: 'border-[var(--border)]/80 bg-black/16 text-[var(--fg-muted)]',
  xr: 'border-[var(--xr)]/25 bg-[var(--xr)]/10 text-[var(--fg)]',
  warning: 'border-[var(--warning)]/25 bg-[var(--warning)]/10 text-[var(--fg)]',
}

export function StatusPill({
  children,
  tone = 'accent',
  className,
}: {
  children: ReactNode
  tone?: StatusTone
  className?: string
}) {
  return (
    <span className={cn('inline-flex min-h-7 items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium', statusTones[tone], className)}>
      <span className="h-1.5 w-1.5 rounded-full bg-current opacity-75" />
      {children}
    </span>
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
        'inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border)]/75 bg-[var(--surface)]/50 text-[var(--fg-muted)] transition-colors hover:border-[var(--accent)]/35 hover:text-[var(--fg)]',
        className
      )}
      {...props}
    >
      {children}
    </button>
  )
}

export function DividerLine({ className }: { className?: string }) {
  return <div className={cn('h-px w-full bg-[linear-gradient(90deg,transparent,var(--border),transparent)]', className)} />
}
