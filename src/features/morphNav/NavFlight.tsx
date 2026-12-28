'use client'

import type { ReactNode } from 'react'
import { cubicBezier, motion, useTransform } from 'framer-motion'
import { useMorphNav } from '@/features/morphNav/MorphNavProvider'
import { EASING_OUT } from '@/lib/motion'

/** Share of the hand-off each part waits for the previous one, and share its own trip takes */
const STAGGER = 0.035
const TRIP = 0.7

// Each part drops to its row first and then slides to the left: in its own row it never crosses another
const drop = cubicBezier(...EASING_OUT)
const slide = cubicBezier(0.65, 0, 0.2, 1)

interface NavFlightProps {
  /** Same name as the `data-nav-to` it lands on */
  name: string
  /** Place in the queue: the first one leaves first */
  order: number
  children: ReactNode
}

/** A piece of the header that travels to its place in the sidebar, where the real one takes over. */
export function NavFlight({ name, order, children }: NavFlightProps) {
  const { flight, paths } = useMorphNav()

  const trip = (value: number) => Math.max(0, Math.min(1, (value - order * STAGGER) / TRIP))
  const x = useTransform(flight, (value) => (paths.current.get(name)?.dx ?? 0) * slide(trip(value)))
  const y = useTransform(flight, (value) => (paths.current.get(name)?.dy ?? 0) * drop(trip(value)))
  const scale = useTransform(flight, (value) => 1 + ((paths.current.get(name)?.scale ?? 1) - 1) * slide(trip(value)))
  const opacity = useTransform(flight, (value) => (value >= 1 ? 0 : 1))

  return (
    // The outer span stays put, so it can be measured at any moment of the flight
    <span data-nav-from={name} className="inline-block">
      <motion.span className="inline-block align-top" style={{ x, y, scale, opacity }}>
        {children}
      </motion.span>
    </span>
  )
}
