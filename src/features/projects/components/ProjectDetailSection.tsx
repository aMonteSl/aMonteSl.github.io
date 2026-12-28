import type { ReactNode } from 'react'
import { revealByParts, revealPart } from '@/lib/motion'
import { cn } from '@/lib/utils'

interface ProjectDetailSectionProps {
  title: ReactNode
  /** Goes under the title */
  aside?: ReactNode
  children: ReactNode
  /** `beside`: the title stays in view next to its text. `above`: the content takes the whole width */
  layout?: 'beside' | 'above'
}

/** A block of the project page: a rule that draws itself, the title and its content, without boxes */
export function ProjectDetailSection({ title, aside, children, layout = 'beside' }: ProjectDetailSectionProps) {
  const isBeside = layout === 'beside'

  return (
    <section className="relative py-10 sm:py-14 lg:py-20">
      <div {...revealByParts()} className="absolute inset-x-0 top-0">
        <div {...revealPart('draw')} className="h-px bg-[linear-gradient(90deg,var(--copper),var(--border)_45%)]" />
      </div>
      <div className={cn(isBeside && 'lg:grid lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-x-12')}>
        <div {...revealByParts()} className={cn('mb-6 sm:mb-8', isBeside && 'lg:sticky lg:top-28 lg:mb-0 lg:self-start')}>
          <h2 className="text-balance text-[1.75rem] font-semibold leading-[1.08] tracking-[-0.035em] text-[var(--fg)] sm:text-4xl xl:text-5xl">
            <span {...revealPart('rise')} className="inline-block">
              {title}
            </span>
          </h2>
          {aside && <div {...revealPart('fade', 2)}>{aside}</div>}
        </div>
        <div className="min-w-0">{children}</div>
      </div>
    </section>
  )
}
