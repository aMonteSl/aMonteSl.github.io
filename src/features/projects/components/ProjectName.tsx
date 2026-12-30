import type { CSSProperties } from 'react'
import { estimateWidth } from '@/lib/textWidth'

/** What comes before the dash is the name; the rest tells what it is ("GreenHouse — High Distinction in AST") */
export function splitProjectTitle(title: string): [name: string, rest?: string] {
  const [name, ...rest] = title.split(' — ')
  return rest.length > 0 ? [name, rest.join(' — ')] : [name]
}

/** Width of the name for `.project-name`; goes on the element that has the class */
export const projectNameSize = (name: string) => ({ '--line-em': estimateWidth(name).toFixed(2) }) as CSSProperties

/** Title of a project page: the name at the scale of the screen, rising letter by letter like the home's */
export function ProjectName({ title }: { title: string }) {
  const [name, rest] = splitProjectTitle(title)

  return (
    // The label keeps screen readers from spelling the name out letter by letter
    <h1 aria-label={title} className="flex flex-wrap items-baseline gap-x-[2.2cqw] font-semibold text-[var(--fg)]">
      <span aria-hidden="true" dir="ltr" translate="no" className="project-name hero-word" style={projectNameSize(name)}>
        {Array.from(name, (letter, index) => (
          <span key={index} className="hero-letter" style={{ '--i': index } as CSSProperties}>
            {letter}
          </span>
        ))}
      </span>
      {/* Not seen in a flex row, but search engines read it between both parts */}
      {rest && ' '}
      {rest && (
        <span
          aria-hidden="true"
          className="hero-enter text-lg font-medium tracking-[-0.02em] text-[var(--accent)] [animation-delay:320ms] sm:text-2xl lg:text-[clamp(1.125rem,1.6cqw,2.25rem)]"
        >
          — {rest}
        </span>
      )}
    </h1>
  )
}
