import { ReactNode } from 'react'
import { cn } from '@/lib/utils'

export interface BadgeProps {
  children: ReactNode
  variant?: 'default' | 'accent' | 'outline'
  size?: 'sm' | 'md'
  className?: string
}

export function Badge({ children, variant = 'default', size = 'sm', className }: BadgeProps) {
  const baseStyles = 'inline-flex items-center font-medium transition-all duration-200'

  // Text labels, not boxes: the variant only sets the colour
  const variants = {
    default: 'text-[var(--fg-muted)]',
    accent: 'text-[var(--accent)]',
    outline: 'text-[var(--fg-muted)]'
  }

  const sizes = {
    sm: 'text-[11px] uppercase tracking-[0.14em] font-semibold',
    md: 'text-xs uppercase tracking-[0.14em] font-semibold'
  }

  return (
    <span className={cn(
      baseStyles,
      variants[variant],
      sizes[size],
      className
    )}>
      {children}
    </span>
  )
}
