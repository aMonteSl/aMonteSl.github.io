import type { CSSProperties } from 'react'
import { lightOnScroll } from '@/lib/motion'
import { cn } from '@/lib/utils'

/** A sentence at the scale of the screen, lit word by word on scroll */
export function LitStatement({ children, className }: { children: string; className?: string }) {
  const words = children.split(' ')

  return (
    <p
      {...lightOnScroll}
      style={{ '--words': words.length } as CSSProperties}
      className={cn('text-pretty font-medium leading-[1.18] tracking-[-0.025em] text-[var(--fg)]', className)}
    >
      {words.map((word, index) => (
        <span key={index} className="lit-word" style={{ '--word': index } as CSSProperties}>
          {word}
          {index < words.length - 1 && ' '}
        </span>
      ))}
    </p>
  )
}
