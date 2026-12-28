import { compareDates, type JourneyDate } from './timelineMath'
import type { JourneyItem, JourneyMilestone } from './journeyItems'

interface LogRowBase {
  id: string
  /** Branches that cross the whole row without stopping in it */
  through: JourneyItem[]
  /** Above today: the trunk has not got there yet */
  isPlanned: boolean
}

/** One line of the log. Each row draws its own slice of the graph, so rows can grow freely. */
export type LogRow = LogRowBase &
  (
    | { kind: 'today'; ongoing: JourneyItem[] }
    | { kind: 'year'; year: number }
    /** Where an entry begins: its branch leaves the trunk here */
    | { kind: 'entry'; item: JourneyItem }
    | { kind: 'milestone'; item: JourneyItem; milestone: JourneyMilestone }
    /** Where an entry finishes: its branch goes back to the trunk here */
    | { kind: 'end'; item: JourneyItem }
    | { kind: 'root' }
  )

type LogEvent = { date: JourneyDate } & (
  | { kind: 'today' }
  | { kind: 'entry' | 'end'; item: JourneyItem }
  | { kind: 'milestone'; item: JourneyItem; milestone: JourneyMilestone }
)

/** Order of what happens on the same day, from first to last */
const SAME_DAY_ORDER = { entry: 0, milestone: 1, end: 2, today: 3 } as const

/** The journey as a git log: every event in its own row, newest first */
export function buildJourneyLog(items: JourneyItem[], today: JourneyDate): LogRow[] {
  const events = items.flatMap((item): LogEvent[] => [
    { kind: 'entry', item, date: item.start },
    ...item.milestones.map((milestone): LogEvent => ({ kind: 'milestone', item, milestone, date: milestone.date })),
    ...(item.status === 'completed' && !item.isPoint ? [{ kind: 'end', item, date: item.end } as const] : []),
  ])
  events.push({ kind: 'today', date: today })
  events.sort((a, b) => compareDates(b.date, a.date) || SAME_DAY_ORDER[b.kind] - SAME_DAY_ORDER[a.kind])

  const rows: LogRow[] = []
  let open: JourneyItem[] = []
  let isPlanned = true
  let year: number | null = null

  for (const event of events) {
    if (event.kind === 'today') {
      const ongoing = items.filter((item) => item.status === 'ongoing')
      rows.push({ kind: 'today', id: 'today', ongoing, through: [], isPlanned: false })
      open = ongoing
      isPlanned = false
      continue
    }

    // Years without events keep their row, so a gap in time also shows as a gap in the log
    for (let next: number = year === null ? event.date.year : year - 1; next >= event.date.year; next -= 1) {
      rows.push({ kind: 'year', id: `year-${next}`, year: next, through: open, isPlanned })
      year = next
    }

    const { item } = event
    const through = open.filter((other) => other !== item)
    if (event.kind === 'milestone') {
      rows.push({ kind: 'milestone', id: `${item.id}-${event.milestone.id}`, item, milestone: event.milestone, through, isPlanned })
    } else {
      rows.push({ kind: event.kind, id: event.kind === 'end' ? `${item.id}-end` : item.id, item, through, isPlanned })
      open = event.kind === 'end' ? [...through, item] : through
    }
  }

  rows.push({ kind: 'root', id: 'root', through: [], isPlanned: false })
  return rows
}
