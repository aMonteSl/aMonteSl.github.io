'use client'

import { useEffect, useState } from 'react'

const formatter = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Europe/Madrid',
  hour: '2-digit',
  minute: '2-digit',
})

/** Live Madrid time; renders a neutral placeholder until hydrated so the static HTML never mismatches */
export function MadridClock({ label, className }: { label: string; className?: string }) {
  const [time, setTime] = useState<string | null>(null)

  useEffect(() => {
    const tick = () => setTime(formatter.format(new Date()))
    tick()
    const interval = window.setInterval(tick, 15_000)
    return () => window.clearInterval(interval)
  }, [])

  return (
    <span className={className}>
      <span className="sr-only">{label}: </span>
      <span aria-hidden="true">MAD </span>
      <time className="tabular-nums text-[var(--fg)]" suppressHydrationWarning>
        {time ?? '--:--'}
      </time>
    </span>
  )
}
