'use client'

import { revealOnScroll } from '@/lib/motion'
import { cn } from '@/lib/utils'

export interface SectionHeadingProps {
  title: string
  subtitle?: string
  centered?: boolean
  className?: string
  titleClassName?: string
  subtitleClassName?: string
}

export function SectionHeading({
  title,
  subtitle,
  centered = true,
  className = '',
  titleClassName,
  subtitleClassName,
}: SectionHeadingProps) {

  return (
    <div className={cn('mb-10 sm:mb-12 lg:mb-16', centered && 'text-center', className)}>
      <h2
        {...revealOnScroll(0)}
        className={cn(
          'mt-3 text-2xl sm:text-3xl md:text-4xl font-semibold tracking-normal text-[var(--fg)] mb-3 sm:mb-4',
          titleClassName
        )}
      >
        {title}
      </h2>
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
