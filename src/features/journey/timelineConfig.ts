import type { JourneyLane } from './types'

export const LANE_ORDER: JourneyLane[] = ['education', 'work', 'project', 'achievement', 'learning']

export interface LaneStyle {
  /** Solid colour of the lane; use it for canvas, SVG and glows */
  hex: string
  /** Same colour as a background */
  bg: string
  /** Lighter tone for text on the dark background */
  text: string
  /** Dashed marker for entries that have not started yet */
  planned: string
  /** Soft halo around the achievement markers */
  halo: string
  /** Tint of the detail card */
  cardTint: string
  /** Shadow of a linked detail card on hover */
  cardShadow: string
  /** Milestone picked on the timeline, inside the detail card */
  selectedMilestone: string
}

/** Every colour of a lane. Classes are written out in full so Tailwind can see them. */
export const LANE_STYLES: Record<JourneyLane, LaneStyle> = {
  education: {
    hex: '#3b82f6',
    bg: 'bg-blue-500',
    text: 'text-blue-400',
    planned: 'border border-dashed border-blue-200/45 bg-blue-400/25 ring-4 ring-blue-400/10',
    halo: 'rgba(59, 130, 246, 0.3)',
    cardTint: 'from-blue-500/20 via-blue-500/5',
    cardShadow: 'hover:shadow-blue-500/20',
    selectedMilestone: 'border-blue-300/45 bg-blue-500/10 text-blue-100',
  },
  work: {
    hex: '#10b981',
    bg: 'bg-emerald-500',
    text: 'text-emerald-400',
    planned: 'border border-dashed border-emerald-200/45 bg-emerald-400/25 ring-4 ring-emerald-400/10',
    halo: 'rgba(16, 185, 129, 0.3)',
    cardTint: 'from-emerald-500/20 via-emerald-500/5',
    cardShadow: 'hover:shadow-emerald-500/20',
    selectedMilestone: 'border-emerald-300/45 bg-emerald-500/10 text-emerald-100',
  },
  project: {
    hex: '#8b5cf6',
    bg: 'bg-violet-500',
    text: 'text-violet-400',
    planned: 'border border-dashed border-violet-200/45 bg-violet-400/25 ring-4 ring-violet-400/10',
    halo: 'rgba(139, 92, 246, 0.3)',
    cardTint: 'from-violet-500/20 via-violet-500/5',
    cardShadow: 'hover:shadow-violet-500/20',
    selectedMilestone: 'border-violet-300/50 bg-violet-500/12 text-violet-100',
  },
  achievement: {
    hex: '#f59e0b',
    bg: 'bg-amber-500',
    text: 'text-amber-400',
    planned: 'border border-dashed border-amber-200/45 bg-amber-400/25 ring-4 ring-amber-400/10',
    halo: 'rgba(245, 158, 11, 0.3)',
    cardTint: 'from-amber-500/20 via-amber-500/5',
    cardShadow: 'hover:shadow-amber-500/20',
    selectedMilestone: 'border-amber-300/55 bg-amber-500/12 text-amber-100',
  },
  learning: {
    hex: '#ec4899',
    bg: 'bg-pink-500',
    text: 'text-pink-400',
    planned: 'border border-dashed border-pink-200/45 bg-pink-400/25 ring-4 ring-pink-400/10',
    halo: 'rgba(236, 72, 153, 0.3)',
    cardTint: 'from-pink-500/20 via-pink-500/5',
    cardShadow: 'hover:shadow-pink-500/20',
    selectedMilestone: 'border-pink-300/50 bg-pink-500/12 text-pink-100',
  },
}
