import { JourneyEntry, LaneConfig } from '@/features/journey/types'
import { parseJourneyDate, type JourneyDate } from '@/features/journey/timelineMath'
import { LINKS } from '@/lib/constants'

/**
 * Lane configuration - defines colors for each track
 * Using CSS variables for theming consistency
 */
export const LANE_CONFIG: LaneConfig[] = [
  {
    lane: 'education',
    colorVar: '--stream-education',
    labelKey: 'journey.legend.education',
  },
  {
    lane: 'work',
    colorVar: '--stream-work',
    labelKey: 'journey.legend.work',
  },
  {
    lane: 'project',
    colorVar: '--stream-project',
    labelKey: 'journey.legend.project',
  },
  {
    lane: 'achievement',
    colorVar: '--stream-achievement',
    labelKey: 'journey.legend.achievement',
  },
  {
    lane: 'learning',
    colorVar: '--stream-learning',
    labelKey: 'journey.legend.learning',
  },
]

/**
 * Journey entries - based on CV
 * Ordered by start year for rendering
 */
export const JOURNEY_ENTRIES: JourneyEntry[] = [
  // === EDUCATION (Lane 1) ===
  {
    id: 'urjc',
    type: 'education',
    lane: 'education',
    roleKey: 'journey.entries.urjc.role',
    orgKey: 'journey.entries.urjc.org',
    descKey: 'journey.entries.urjc.desc',
    startYear: 2020,
    startMonth: 9,
    startDay: 1,
    endYear: 2026,
    endMonth: 1,
    endDay: 15,
    highlights: [
      { id: 'ast', labelKey: 'journey.entries.urjc.highlights.ast', year: 2024, month: 5, day: 10 },
      { id: 'lsmu', labelKey: 'journey.entries.urjc.highlights.lsmu', year: 2025, month: 5, day: 10 },
    ],
    tags: ['Software Engineering', 'Networks', 'XR'],
  },
  {
    id: 'masterTelecomUPM',
    type: 'education',
    lane: 'education',
    roleKey: 'journey.entries.masterTelecomUPM.role',
    orgKey: 'journey.entries.masterTelecomUPM.org',
    descKey: 'journey.entries.masterTelecomUPM.desc',
    startYear: 2026,
    startMonth: 9,
    startDay: 7,
    endYear: null,
    tags: ['Telecommunications', 'Machine Learning', 'Big Data', 'UPM'],
    link: LINKS.upm,
  },

  // === WORK (Lane 2) ===
  {
    id: 'adyra',
    type: 'work',
    lane: 'work',
    roleKey: 'journey.entries.adyra.role',
    orgKey: 'journey.entries.adyra.org',
    descKey: 'journey.entries.adyra.desc',
    startYear: 2020,
    startMonth: 9,
    startDay: 1,
    endYear: 2025,
    endMonth: 11,
    endDay: 2,
    tags: ['Automation', 'Scripts', 'IT Support'],
  },
  {
    id: 'vbgroup',
    type: 'work',
    lane: 'work',
    roleKey: 'journey.entries.vbgroup.role',
    orgKey: 'journey.entries.vbgroup.org',
    descKey: 'journey.entries.vbgroup.desc',
    startYear: 2025,
    startMonth: 11,
    startDay: 3,
    endYear: 2026,
    endMonth: 1,
    endDay: 15,
    highlights: [
      { id: 'fullstack', labelKey: 'journey.entries.vbgroup.highlights.fullstack', year: 2025, month: 12, day: 1 },
    ],
    tags: ['TypeScript', 'React', 'Azure', 'Express'],
    link: 'https://vbgroup.es',
  },
  {
    id: 'satecCloud',
    type: 'work',
    lane: 'work',
    roleKey: 'journey.entries.satecCloud.role',
    orgKey: 'journey.entries.satecCloud.org',
    descKey: 'journey.entries.satecCloud.desc',
    startYear: 2026,
    startMonth: 3,
    startDay: 14,
    endYear: 2026,
    endMonth: 9,
    endDay: 28,
    tags: ['Cloud', 'Systems', 'N2 Support', 'Infrastructure'],
    link: 'https://www.satec.es',
  },
  {
    id: 'urjcResearch',
    type: 'work',
    lane: 'work',
    roleKey: 'journey.entries.urjcResearch.role',
    orgKey: 'journey.entries.urjcResearch.org',
    descKey: 'journey.entries.urjcResearch.desc',
    startYear: 2026,
    startMonth: 10,
    startDay: 8,
    endYear: null,
    tags: ['Research', 'Software Ecosystems', 'Dependencies', 'Open Source'],
    link: 'https://www.urjc.es',
  },

  // === PROJECT (Lane 3) ===
  {
    id: 'codexr',
    type: 'project',
    lane: 'project',
    roleKey: 'journey.entries.codexr.role',
    orgKey: 'journey.entries.codexr.org',
    descKey: 'journey.entries.codexr.desc',
    startYear: 2025,
    startMonth: 1,
    startDay: 14,
    endYear: null,
    highlights: [
      { id: 'v008Poster', labelKey: 'journey.entries.codexr.highlights.v008Poster', year: 2025, month: 9, day: 7 },
      { id: 'v100Defense', labelKey: 'journey.entries.codexr.highlights.v100Defense', year: 2025, month: 10, day: 20 },
      { id: 'v110Release', labelKey: 'journey.entries.codexr.highlights.v110Release', year: 2026, month: 3, day: 22 },
      { id: 'v120Release', labelKey: 'journey.entries.codexr.highlights.v120Release', year: 2026, month: 7, day: 30 },
    ],
    tags: ['VS Code API', 'A-Frame', 'XR', 'TypeScript'],
    link: 'https://github.com/Code-XR-Project/Code-XR',
  },

  // === ACHIEVEMENTS (Lane 4 - Discrete events) ===
  {
    id: 'hackathonUrjc',
    type: 'achievement',
    lane: 'achievement',
    roleKey: 'journey.entries.hackathonUrjc.role',
    orgKey: 'journey.entries.hackathonUrjc.org',
    descKey: 'journey.entries.hackathonUrjc.desc',
    startYear: 2024,
    startMonth: 3,
    startDay: 1,
    endYear: 2024,
    endMonth: 3,
    endDay: 1,
    tags: ['Hackathon', 'Circular economy', 'Pitch'],
    link: LINKS.hackathonUrjc,
  },
  {
    id: 'vissoft',
    type: 'achievement',
    lane: 'achievement',
    roleKey: 'journey.entries.vissoft.role',
    orgKey: 'journey.entries.vissoft.org',
    descKey: 'journey.entries.vissoft.desc',
    startYear: 2025,
    startMonth: 9,
    startDay: 7,
    endYear: 2025,
    endMonth: 9,
    endDay: 7,
    link: 'https://vissoft.info',
  },

  // === LEARNING (Lane 5 - Certifications and learning goals) ===
  {
    id: 'oxfordC1',
    type: 'learning',
    lane: 'learning',
    roleKey: 'journey.entries.oxfordC1.role',
    orgKey: 'journey.entries.oxfordC1.org',
    descKey: 'journey.entries.oxfordC1.desc',
    startYear: 2026,
    startMonth: 3,
    startDay: 1,
    endYear: 2026,
    endMonth: 9,
    endDay: 4,
    tags: ['English', 'CEFR C1', 'Oxford Test of English'],
    link: LINKS.oxfordC1Verify,
  },
]

/** Timeline boundaries */
export const TIMELINE_START = 2020
export const TIMELINE_END = 2026

/**
 * "Today" the static HTML is prerendered with: the build date (Madrid time) injected by
 * next.config.ts, identical in the server and client bundles so hydration never mismatches.
 * The visitor's real date replaces it after hydration (see useJourneyToday).
 */
export const BUILD_DATE: JourneyDate = parseJourneyDate(process.env.NEXT_PUBLIC_BUILD_DATE) ?? {
  year: 2026,
  month: 10,
  day: 5,
}

/** Work entry the hero and profile describe as the current (or upcoming) role */
export const CURRENT_ROLE_ID = 'urjcResearch'

/** Convert a date to a decimal year (for precise positioning) */
export function dateToDecimalYear(year: number, month?: number, day?: number): number {
  const m = month ?? 1
  const d = day ?? 1
  // Approximate: each month is ~1/12 of a year, each day ~1/365
  const monthFraction = (m - 1) / 12
  const dayFraction = (d - 1) / 365
  return year + monthFraction + dayFraction
}

/** Convert a decimal year to percentage position on timeline */
export function decimalYearToPercent(decimalYear: number): number {
  const range = TIMELINE_END - TIMELINE_START
  return ((decimalYear - TIMELINE_START) / range) * 100
}

/** Get all years for the timeline axis */
export function getTimelineYears(): number[] {
  const years: number[] = []
  for (let y = TIMELINE_START; y <= TIMELINE_END; y++) {
    years.push(y)
  }
  return years
}

/** Get entries for a specific lane */
export function getEntriesByLane(lane: JourneyEntry['lane']): JourneyEntry[] {
  return JOURNEY_ENTRIES.filter((e) => e.lane === lane)
}
