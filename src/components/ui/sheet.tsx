import type { AnchorHTMLAttributes, ReactNode } from 'react'
import { cn } from '@/lib/utils'

/*
 * Signal Sheet primitives: the page reads like an engineering datasheet.
 * Sections are numbered, separated by hairline rules and annotated in mono.
 */

export interface SheetSectionProps {
  id: string
  index: string
  kicker: string
  title: string
  intro?: string
  children: ReactNode
  className?: string
  /** Extra content shown on the right of the section header (desktop) */
  aside?: ReactNode
}

export function SheetSection({ id, index, kicker, title, intro, children, className, aside }: SheetSectionProps) {
  const headingId = `${id}-title`

  return (
    <section id={id} aria-labelledby={headingId} className={cn('relative py-16 sm:py-20 lg:py-24', className)}>
      <div className="mx-auto w-full max-w-[90rem] px-gutter">
        <header data-reveal className="grid grid-cols-12 gap-x-4 gap-y-6 border-t border-[var(--rule-strong)] pt-5 sm:gap-x-6">
          <div className="col-span-12 flex items-baseline justify-between gap-4 lg:col-span-3 lg:flex-col lg:justify-start">
            <span className="label">
              <span className="text-[var(--accent)]">§{index}</span>
              <span className="mx-2 text-[var(--fg-faint)]">/</span>
              {kicker}
            </span>
          </div>
          <div className="col-span-12 lg:col-span-9">
            <h2 id={headingId} className="display text-[clamp(2.75rem,7.5vw,6.5rem)] text-[var(--fg)]">
              {title}
            </h2>
            <div className="mt-6 grid gap-6 md:grid-cols-[minmax(0,1fr)_auto] md:items-end">
              {intro && (
                <p className="max-w-xl text-pretty text-base leading-relaxed text-[var(--fg-muted)] sm:text-lg">{intro}</p>
              )}
              {aside}
            </div>
          </div>
        </header>
        <div className="mt-14 sm:mt-16 lg:mt-20">{children}</div>
      </div>
    </section>
  )
}

export function Label({ children, className, as: Tag = 'span' }: { children: ReactNode; className?: string; as?: 'span' | 'p' | 'dt' | 'h3' | 'div' }) {
  return <Tag className={cn('label', className)}>{children}</Tag>
}

export function Rule({ className }: { className?: string }) {
  return <hr className={cn('border-0 border-t border-[var(--rule)]', className)} />
}

export function ArrowGlyph({ className, direction = 'right' }: { className?: string; direction?: 'right' | 'down' | 'up-right' | 'left' }) {
  const rotate = { right: '', down: 'rotate-90', 'up-right': '-rotate-45', left: 'rotate-180' }[direction]

  return (
    <svg className={cn('h-[0.9em] w-[0.9em] shrink-0 transition-transform duration-300', rotate, className)} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.25" aria-hidden="true">
      <path d="M1 8h13M9 3l5 5-5 5" strokeLinecap="square" />
    </svg>
  )
}

type ActionVariant = 'solid' | 'line' | 'text'

const actionVariants: Record<ActionVariant, string> = {
  solid:
    'bg-[var(--accent)] text-[#140d0b] hover:bg-[var(--fg)] px-5',
  line:
    'border border-[var(--rule-strong)] text-[var(--fg)] hover:border-[var(--accent)] hover:text-[var(--accent)] px-5',
  text:
    'text-[var(--fg-muted)] hover:text-[var(--accent)] px-0',
}

export interface ActionLinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  variant?: ActionVariant
  arrow?: 'right' | 'down' | 'up-right' | false
}

/** Square-cornered call to action; the arrow nudges forward on hover */
export function ActionLink({ variant = 'line', arrow = 'right', className, children, ...props }: ActionLinkProps) {
  return (
    <a
      className={cn(
        'group inline-flex min-h-11 items-center gap-3 font-mono text-[0.75rem] uppercase tracking-[0.08em] transition-colors duration-200',
        actionVariants[variant],
        className
      )}
      {...props}
    >
      {children}
      {arrow && (
        <ArrowGlyph
          direction={arrow}
          className={cn(
            arrow === 'right' && 'group-hover:translate-x-1',
            arrow === 'down' && 'group-hover:translate-y-0.5',
            arrow === 'up-right' && 'group-hover:-translate-y-0.5 group-hover:translate-x-0.5'
          )}
        />
      )}
    </a>
  )
}

/** Three-step level meter (basic / intermediate / advanced) */
export function LevelMeter({ value, label, className }: { value: 1 | 2 | 3; label: string; className?: string }) {
  return (
    <span className={cn('inline-flex items-end gap-[2px]', className)} role="img" aria-label={label} title={label}>
      {[1, 2, 3].map((step) => (
        <span
          key={step}
          className={cn('w-[3px]', step <= value ? 'bg-[var(--accent)]' : 'bg-[var(--rule-strong)]')}
          style={{ height: `${4 + step * 3}px` }}
        />
      ))}
    </span>
  )
}
