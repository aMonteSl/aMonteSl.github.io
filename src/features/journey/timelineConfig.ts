import type { JourneyLane } from './types'

export const LANE_ORDER: JourneyLane[] = ['education', 'work', 'project', 'achievement', 'learning']

export interface LaneStyle {
  /** Solid colour of the lane; use it for canvas, SVG and glows */
  hex: string
  /** Same colour as a background */
  bg: string
  /** Lighter tone for text on the dark background */
  text: string
}

/** Every colour of a lane. Classes are written out in full so Tailwind can see them. */
export const LANE_STYLES: Record<JourneyLane, LaneStyle> = {
  education: {
    hex: '#3b82f6',
    bg: 'bg-blue-500',
    text: 'text-blue-400',
  },
  work: {
    hex: '#10b981',
    bg: 'bg-emerald-500',
    text: 'text-emerald-400',
  },
  project: {
    hex: '#8b5cf6',
    bg: 'bg-violet-500',
    text: 'text-violet-400',
  },
  achievement: {
    hex: '#f59e0b',
    bg: 'bg-amber-500',
    text: 'text-amber-400',
  },
  learning: {
    hex: '#ec4899',
    bg: 'bg-pink-500',
    text: 'text-pink-400',
  },
}
