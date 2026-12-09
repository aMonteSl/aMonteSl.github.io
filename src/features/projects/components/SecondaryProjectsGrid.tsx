'use client'

import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

interface SecondaryProjectsGridProps {
  children: ReactNode
  className?: string
}

export function SecondaryProjectsGrid({ children, className }: SecondaryProjectsGridProps) {
  return (
    <div className={cn('grid grid-cols-1 gap-5 sm:grid-cols-2 lg:gap-6 xl:gap-8', className)}>
      {children}
    </div>
  )
}
