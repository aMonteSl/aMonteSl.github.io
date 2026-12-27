// Easing and timing shared by every animation.
// The CSS side of the same values lives in globals.css (--ease*, --dur-*): change both together.

/** `--ease`: hovers and small state changes */
export const EASING = [0.22, 1, 0.36, 1] as const
/** `--ease-out`: entrances */
export const EASING_OUT = [0.16, 1, 0.3, 1] as const
/** Long, even glides (timeline bars growing) */
export const EASING_SOFT = [0.25, 0.46, 0.45, 0.94] as const
/** Overshoots a little before settling (markers popping in) */
export const EASING_SPRING = [0.34, 1.56, 0.64, 1] as const

/** Durations in seconds */
export const DURATION = {
  fast: 0.18,
  base: 0.24,
  slow: 0.32,
  /** Scroll-in entrances: long enough to read as a glide, short enough to never block reading */
  enter: 0.55,
} as const
