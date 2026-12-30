'use client'

import { memo, useEffect, useRef } from 'react'
import type { CSSProperties, MouseEvent, PointerEvent } from 'react'
import { DURATION, EASING_OUT, useReducedMotion } from '@/lib/motion'
import { cn } from '@/lib/utils'

/** How far the lift reaches around the pointer, in multiples of the font size */
const LIFT_REACH = 1.5
/** Time a tapped letter stays up before settling, so a quick tap can be seen */
const TOUCH_HOLD_MS = 420
/** Tap wave: height in em, and delay per font size of distance from the tap */
const WAVE_HEIGHT_EM = 0.28
const WAVE_DELAY_MS = 55

interface HeroNameProps {
  name: string
  className?: string
}

/**
 * The hero title, one span per letter. Letters rise one by one (`.hero-letter` in globals.css, so it
 * runs before hydration), lift around the pointer or finger, and ripple outwards from a tap.
 * Memoized: the hero re-renders with every slide of the featured projects.
 */
export const HeroName = memo(function HeroName({ name, className }: HeroNameProps) {
  const headingRef = useRef<HTMLHeadingElement>(null)
  const frameRef = useRef(0)
  const holdRef = useRef(0)
  const reducedMotion = useReducedMotion(true)

  useEffect(
    () => () => {
      cancelAnimationFrame(frameRef.current)
      window.clearTimeout(holdRef.current)
    },
    []
  )

  const liftAround = (event: PointerEvent) => {
    if (reducedMotion) return
    const { clientX, clientY } = event
    window.clearTimeout(holdRef.current)
    cancelAnimationFrame(frameRef.current)
    frameRef.current = requestAnimationFrame(() => {
      for (const { letter, distance } of measureLetters(headingRef.current, clientX, clientY)) {
        const closeness = Math.max(0, 1 - distance / LIFT_REACH)
        letter.style.setProperty('--lift', closeness.toFixed(3))
      }
    })
  }

  const settle = () => {
    cancelAnimationFrame(frameRef.current)
    for (const letter of getLetters(headingRef.current)) letter.style.removeProperty('--lift')
  }

  const release = (event: PointerEvent) => {
    window.clearTimeout(holdRef.current)
    if (event.pointerType === 'mouse') settle()
    else holdRef.current = window.setTimeout(settle, TOUCH_HOLD_MS)
  }

  const ripple = (event: MouseEvent) => {
    if (reducedMotion) return
    for (const { letter, distance } of measureLetters(headingRef.current, event.clientX, event.clientY)) {
      letter.animate(
        { transform: ['translateY(0)', `translateY(-${WAVE_HEIGHT_EM}em)`, 'translateY(0)'] },
        {
          duration: DURATION.enter * 1000,
          delay: distance * WAVE_DELAY_MS,
          easing: `cubic-bezier(${EASING_OUT.join(',')})`,
          // Adds to the entrance if it is still running, instead of replacing it
          composite: 'add',
        }
      )
    }
  }

  const words = name.split(' ')

  return (
    // The label keeps screen readers from spelling the name out letter by letter
    <h1
      ref={headingRef}
      aria-label={name}
      className={cn('relative', className)}
      translate="no"
      onPointerDown={liftAround}
      onPointerMove={liftAround}
      onPointerUp={(event) => event.pointerType !== 'mouse' && release(event)}
      onPointerLeave={release}
      onPointerCancel={release}
      onClick={ripple}
    >
      {/* A run of separate letters: in a right-to-left page it would read backwards */}
      <span aria-hidden="true" dir="ltr">
        {words.map((word, wordIndex) => {
          const lettersBefore = words.slice(0, wordIndex).join('').length
          return (
            <span key={wordIndex}>
              {wordIndex > 0 && ' '}
              <span className="hero-word">
                {Array.from(word, (letter, index) => (
                  <span key={index} className="hero-letter" style={{ '--i': lettersBefore + index } as CSSProperties}>
                    {letter}
                  </span>
                ))}
              </span>
            </span>
          )
        })}
      </span>
    </h1>
  )
})

function getLetters(heading: HTMLElement | null) {
  return heading ? Array.from(heading.querySelectorAll<HTMLElement>('.hero-letter')) : []
}

/** Distance from a point to the centre of each letter, in font sizes. Offsets ignore the letters' own movement. */
function measureLetters(heading: HTMLElement | null, clientX: number, clientY: number) {
  if (!heading) return []
  const box = heading.getBoundingClientRect()
  const fontSize = parseFloat(getComputedStyle(heading).fontSize)

  return getLetters(heading).map((letter) => ({
    letter,
    distance:
      Math.hypot(
        clientX - box.left - letter.offsetLeft - letter.offsetWidth / 2,
        clientY - box.top - letter.offsetTop - letter.offsetHeight / 2
      ) / fontSize,
  }))
}
