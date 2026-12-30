'use client'

import { useEffect, useRef } from 'react'
import { cn } from '@/lib/utils'
import type { CarouselClock } from './useImageRotation'

/**
 * Bar that fills up until the next image. CSS runs it (`carousel-progress` in globals.css) at the same
 * pace as the timer in useImageRotation, so it costs no JavaScript per frame.
 */
export function CarouselProgress({ clock, className }: { clock: CarouselClock; className: string }) {
  // A new turn starts from an empty bar
  return <Bar key={clock.turn} clock={clock} className={className} />
}

function Bar({ clock: { interval, isRunning, isDisabled, getElapsed }, className }: { clock: CarouselClock; className: string }) {
  const ref = useRef<HTMLDivElement>(null)

  // The lightbox opens halfway through a turn: pick it up where the inline bar left it
  useEffect(() => {
    if (ref.current) ref.current.style.animationDelay = `-${getElapsed()}ms`
  }, [getElapsed])

  return (
    <div
      ref={ref}
      className={cn('h-full origin-left scale-x-0 transition-colors duration-300', isRunning ? className : 'bg-[var(--warning)]')}
      style={isDisabled ? undefined : {
        animation: `carousel-progress ${interval}ms linear infinite`,
        animationPlayState: isRunning ? 'running' : 'paused',
      }}
    />
  )
}
