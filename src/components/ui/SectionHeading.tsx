'use client'

import { revealOnScroll } from '@/lib/motion'
import { cn } from '@/lib/utils'

export interface SectionHeadingProps {
  title: string
  subtitle?: string
  /** `h1` where it names the whole page */
  as?: 'h1' | 'h2'
  centered?: boolean
  className?: string
  titleClassName?: string
  subtitleClassName?: string
}

export function SectionHeading({
  title,
  subtitle,
  as: Heading = 'h2',
  centered = true,
  className = '',
  titleClassName,
  subtitleClassName,
}: SectionHeadingProps) {

  return (
    <div className={cn('mb-10 sm:mb-12 lg:mb-16', centered && 'text-center', className)}>
      <Heading
        {...revealOnScroll(0)}
        className={cn(
          'mt-3 text-2xl sm:text-3xl md:text-4xl font-semibold tracking-normal text-[var(--fg)] mb-3 sm:mb-4',
          titleClassName
        )}
      >
        {title}
      </Heading>
      {subtitle && (
        <p
          {...revealOnScroll(0.05)}
          className={cn(
            'text-sm sm:text-base md:text-lg text-[var(--fg-muted)] max-w-2xl',
            centered && 'mx-auto',
            subtitleClassName
          )}
        >
          {subtitle}
        </p>
      )}
    </div>
  )
}
