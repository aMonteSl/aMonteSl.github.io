'use client'

import { useState } from 'react'
import { useReducedMotion } from '@/lib/motion'
import { Silk } from './Silk'

/**
 * Static fallback: two faint tints over the body's own gradient (see globals.css `body`).
 * It must stay transparent, otherwise it hides that gradient and the page visibly changes once Silk mounts.
 */
const StaticBackground = () => (
  <div
    className="pointer-events-none fixed inset-0 -z-10"
    aria-hidden="true"
    style={{
      background: `
        radial-gradient(circle at 20% 30%, rgba(220, 162, 147, 0.03) 0%, transparent 50%),
        radial-gradient(circle at 80% 70%, rgba(210, 182, 161, 0.02) 0%, transparent 50%)
      `,
    }}
  />
)

/**
 * Animated silk, or two still tints with reduced motion or without WebGL (also on the server
 * and until the silk has painted its first frame).
 */
export function AnimatedBackground() {
  // Starts as `true` so the server and first client render agree on the static fallback; follows OS changes live.
  const prefersReducedMotion = useReducedMotion(true)
  const [isSilkReady, setIsSilkReady] = useState(false)

  return (
    <>
      {(prefersReducedMotion || !isSilkReady) && <StaticBackground />}
      {!prefersReducedMotion && (
        <Silk
          speed={4}
          scale={1}
          color="#DCA293"
          noiseIntensity={1.25}
          rotation={0}
          onReady={() => setIsSilkReady(true)}
        />
      )}
    </>
  )
}
