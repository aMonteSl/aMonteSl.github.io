'use client'

import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from 'react'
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
  /** Hairline with a small copper mark at the top edge, separating the section from the previous one */
  divider?: boolean
}

function SectionDivider() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 mx-auto flex max-w-6xl items-center px-gutter">
      <span className="h-px flex-1 bg-[linear-gradient(90deg,transparent,rgba(220,162,147,0.16))]" />
      <span className="mx-3 h-1.5 w-1.5 rotate-45 border border-[var(--accent)]/45" />
      <span className="h-px flex-1 bg-[linear-gradient(90deg,rgba(220,162,147,0.16),transparent)]" />
    </div>
  )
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
  divider = true,
}: SectionShellProps) {
  return (
    <section
      id={id}
      className={cn(
        'relative overflow-hidden py-16 sm:py-20 md:py-24 lg:py-28',
        tone === 'band' && 'border-y border-[var(--border)]/55 bg-[var(--surface)]/18',
        tone === 'xr' && 'xr-grid',
        className
      )}
    >
      {divider && <SectionDivider />}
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
  className?: string
}

export function SectionHeader({ kicker, title, subtitle, align = 'center', className }: SectionHeaderProps) {
  return (
    // Left-aligned headers share the sections' max-w-6xl content column so they line up with the cards below
    <div className={cn('mb-10 sm:mb-12', align === 'center' ? 'mx-auto max-w-3xl text-center' : 'mx-auto w-full max-w-6xl', className)}>
      {kicker && <Kicker className={align === 'center' ? 'justify-center' : undefined}>{kicker}</Kicker>}
      <h2 className="mt-4 text-[1.75rem] font-semibold leading-[1.12] tracking-[-0.022em] text-[var(--fg)] sm:text-[2.125rem] lg:text-[2.625rem]">
        {title}
      </h2>
      {subtitle && (
        <p className={cn('mt-4 text-[0.9375rem] leading-relaxed text-[var(--fg-muted)]/90 sm:text-base', align === 'center' ? 'mx-auto max-w-2xl' : 'max-w-[62ch]')}>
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

// Every surface carries the same 1px warm top highlight, so cards read as one family of objects lit from above
const SURFACE_SHEEN = 'shadow-[inset_0_1px_0_rgba(239,210,188,0.05)]'

const surfaceVariants: Record<SurfaceVariant, string> = {
  flat: cn('border-[var(--border)]/70 bg-[var(--surface)]/48', SURFACE_SHEEN),
  raised: 'border-[var(--border)]/75 bg-[var(--surface-strong)]/62 shadow-[inset_0_1px_0_rgba(239,210,188,0.05),0_24px_70px_rgba(0,0,0,0.24)]',
  interactive: cn('border-[var(--border)]/75 bg-[var(--surface)]/55 transition-colors duration-300 ease-[var(--ease)] hover:border-[var(--accent)]/32 hover:bg-[var(--surface-strong)]/72', SURFACE_SHEEN),
  terminal: 'border-[var(--border)]/80 bg-[#070605]/82 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]',
  xr: 'border-[var(--xr)]/18 bg-[linear-gradient(135deg,rgba(220,162,147,0.08),rgba(95,123,156,0.08))] shadow-[inset_0_1px_0_rgba(239,210,188,0.06),0_30px_80px_rgba(0,0,0,0.3)]',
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
    <p className={cn('inline-flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--accent)] sm:text-xs', className)}>
      <span aria-hidden="true" className="h-px w-8 bg-[linear-gradient(90deg,transparent,rgba(220,162,147,0.7))]" />
      {children}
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
      <p className="text-[10.5px] font-semibold uppercase tracking-[0.18em] text-[var(--accent)]/70">{label}</p>
      <p className="mt-2 text-[0.9375rem] font-semibold leading-snug tracking-[-0.01em] text-[var(--fg)]">{value}</p>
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
        'inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-[var(--accent)]/30 bg-[var(--accent)] px-5 py-2 text-sm font-semibold text-[#120d0b] shadow-[inset_0_1px_0_rgba(255,255,255,0.18)] transition-[background-color,border-color,color,transform,box-shadow] duration-300 ease-[var(--ease)] hover:-translate-y-px hover:bg-[var(--fg)] hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_10px_30px_-12px_rgba(220,162,147,0.5)] active:translate-y-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg)] motion-reduce:transform-none [&_svg]:transition-transform [&_svg]:duration-300 hover:[&_svg]:translate-x-0.5',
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
        'inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border)]/75 bg-[var(--surface)]/50 text-[var(--fg-muted)] transition-colors duration-300 ease-[var(--ease)] hover:border-[var(--accent)]/35 hover:bg-[var(--surface-strong)]/70 hover:text-[var(--fg)]',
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
