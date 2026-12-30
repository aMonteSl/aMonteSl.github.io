import type { CSSProperties } from 'react'
import { lightOnScroll } from '@/lib/motion'
import { cn } from '@/lib/utils'
import { Unbroken } from './Unbroken'

/** Each word with the space after it. Chinese has no spaces: there, every character and its punctuation is one. */
const splitWords = (text: string) =>
  text.match(/[\u4e00-\u9fff][\u3000-\u303f\uff00-\uffef]*\s*|[^\s\u4e00-\u9fff]+\s*/g) ?? [text]

/** A sentence at the scale of the screen, lit word by word on scroll */
export function LitStatement({ children, className }: { children: string; className?: string }) {
  const words = splitWords(children)

  return (
    <p
      {...lightOnScroll}
      style={{ '--words': words.length } as CSSProperties}
      className={cn('text-pretty sm:text-balance font-medium leading-[1.18] tracking-[-0.025em] text-[var(--fg)]', className)}
    >
      {words.map((word, index) => (
        <span key={index} className="lit-word" style={{ '--word': index } as CSSProperties}>
          <Unbroken>{word}</Unbroken>
        </span>
      ))}
    </p>
  )
}
