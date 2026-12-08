import type { AnchorHTMLAttributes, ReactNode } from 'react'
import { cn } from '@/lib/utils'

/*
 * Atelier primitives: one reading column of chapters, quiet serif titles,
 * soft cards and rounded calls to action.
 */

export interface ChapterProps {
  id: string
  kicker: string
  title: string
  intro?: string
  children: ReactNode
  className?: string
  /** Extra content shown under the intro */
  aside?: ReactNode
}

/** A section of the reading column: eyebrow, serif title, short intro, then the content */
export function Chapter({ id, kicker, title, intro, children, className, aside }: ChapterProps) {
  const headingId = `${id}-title`

  return (
    <section id={id} aria-labelledby={headingId} className={cn('scroll-mt-24 py-16 sm:py-20 lg:py-24', className)}>
      <header data-reveal>
        <div className="mb-8 h-px w-full bg-[linear-gradient(90deg,var(--copper),rgba(166,107,87,0.25)_35%,transparent)]" aria-hidden="true" />
        <p className="label text-[var(--accent)]">{kicker}</p>
        <h2 id={headingId} className="display mt-3 text-balance text-[clamp(2.4rem,4.4vw,3.6rem)] text-[var(--fg)]">
          {title}
        </h2>
        {intro && <p className="mt-4 max-w-2xl text-pretty text-base leading-relaxed text-[var(--fg-muted)]">{intro}</p>}
        {aside && <div className="mt-6">{aside}</div>}
      </header>
      <div className="mt-10 sm:mt-12">{children}</div>
    </section>
  )
}

export function Label({ children, className, as: Tag = 'span' }: { children: ReactNode; className?: string; as?: 'span' | 'p' | 'dt' | 'h3' | 'div' }) {
  return <Tag className={cn('label', className)}>{children}</Tag>
}

/** Technology or keyword tags */
export function ChipList({ items, className, label }: { items: string[]; className?: string; label?: string }) {
  return (
    <ul className={cn('flex flex-wrap gap-2', className)} aria-label={label}>
      {items.map((item) => (
        <li key={item} className="chip">
          {item}
        </li>
      ))}
    </ul>
  )
}

export function ArrowGlyph({ className, direction = 'right' }: { className?: string; direction?: 'right' | 'down' | 'up-right' | 'left' }) {
  const rotate = { right: '', down: 'rotate-90', 'up-right': '-rotate-45', left: 'rotate-180' }[direction]

  return (
    <svg className={cn('h-[0.95em] w-[0.95em] shrink-0 transition-transform duration-300', rotate, className)} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
      <path d="M1.5 8h12.5M9 3.5L13.5 8 9 12.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

type ActionVariant = 'solid' | 'line' | 'text'

const actionVariants: Record<ActionVariant, string> = {
  solid: 'rounded-full bg-[var(--accent)] px-5 text-[#140d0b] hover:bg-[var(--fg)]',
  line: 'rounded-full border border-[var(--rule-strong)] px-5 text-[var(--fg)] hover:border-[var(--accent)] hover:text-[var(--accent)]',
  text: 'px-0 text-[var(--fg-muted)] hover:text-[var(--accent)]',
}

export interface ActionLinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  variant?: ActionVariant
  arrow?: 'right' | 'down' | 'up-right' | false
}

/** Call to action; the arrow nudges forward on hover */
export function ActionLink({ variant = 'line', arrow = 'right', className, children, ...props }: ActionLinkProps) {
  return (
    <a
      className={cn(
        'group inline-flex min-h-11 items-center gap-2 text-sm font-medium transition-colors duration-200',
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

/** Three-step level shown as short bars (basic / intermediate / advanced) */
export function LevelMeter({ value, label, className }: { value: 1 | 2 | 3; label: string; className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-[3px]', className)} role="img" aria-label={label} title={label}>
      {[1, 2, 3].map((step) => (
        <span
          key={step}
          className={cn('block h-[3px] w-2.5 rounded-full', step <= value ? 'bg-[var(--accent)]' : 'bg-[var(--rule-strong)]')}
        />
      ))}
    </span>
  )
}
