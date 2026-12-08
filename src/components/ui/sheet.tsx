import type { AnchorHTMLAttributes, ReactNode } from 'react'
import { cn } from '@/lib/utils'

/*
 * Palacio primitives: classical, symmetrical sections with Roman numerals,
 * spaced small capitals, double rules and a lozenge ornament.
 */

const ROMAN: Array<[number, string]> = [
  [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I'],
]

/** 1 → I, 4 → IV, 12 → XII (enough for section numbers) */
export function toRoman(value: number): string {
  let rest = value
  let out = ''
  for (const [amount, symbol] of ROMAN) {
    while (rest >= amount) {
      out += symbol
      rest -= amount
    }
  }
  return out || '0'
}

export function Ornament({ className }: { className?: string }) {
  return (
    <span className={cn('ornament', className)} aria-hidden="true">
      <span className="block h-1.5 w-1.5 rotate-45 bg-current" />
    </span>
  )
}

export interface SheetSectionProps {
  id: string
  /** Section number, rendered as a Roman numeral */
  index: number
  kicker: string
  title: string
  intro?: string
  children: ReactNode
  className?: string
  /** Extra content shown under the intro */
  aside?: ReactNode
}

export function SheetSection({ id, index, kicker, title, intro, children, className, aside }: SheetSectionProps) {
  const headingId = `${id}-title`

  return (
    <section id={id} aria-labelledby={headingId} className={cn('relative py-20 sm:py-24 lg:py-32', className)}>
      <div className="mx-auto w-full max-w-[84rem] px-gutter">
        <header data-reveal className="flex flex-col items-center text-center">
          <p className="display text-2xl italic text-[var(--accent)]" aria-hidden="true">{toRoman(index)}</p>
          <p className="label mt-3">{kicker}</p>
          <h2 id={headingId} className="display mt-4 text-balance text-[clamp(2.6rem,6vw,5.25rem)] text-[var(--fg)]">
            {title}
          </h2>
          <Ornament className="mt-6" />
          {intro && (
            <p className="mt-6 max-w-2xl text-pretty text-base leading-relaxed text-[var(--fg-muted)] sm:text-lg">{intro}</p>
          )}
          {aside && <div className="mt-8">{aside}</div>}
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
        'group inline-flex min-h-11 items-center gap-3 caps text-[0.75rem] transition-colors duration-200',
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

/** Three-step level shown as lozenges (basic / intermediate / advanced) */
export function LevelMeter({ value, label, className }: { value: 1 | 2 | 3; label: string; className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-[3px]', className)} role="img" aria-label={label} title={label}>
      {[1, 2, 3].map((step) => (
        <span
          key={step}
          className={cn(
            'block h-[5px] w-[5px] rotate-45 border',
            step <= value ? 'border-[var(--accent)] bg-[var(--accent)]' : 'border-[var(--fg-faint)] bg-transparent'
          )}
        />
      ))}
    </span>
  )
}
