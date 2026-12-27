import {
  compareDates,
  getEntryEndDate,
  getEntryStartDate,
  getHighlightDate,
  isPointEntry,
  isUpcomingEntry,
  type JourneyDate,
} from './timelineMath'
import type { JourneyEntry, JourneyLane } from './types'

export type JourneyStatus = 'completed' | 'ongoing' | 'upcoming'

export interface JourneyMilestone {
  id: string
  date: JourneyDate
}

/** A journey entry placed in time: everything a view needs to draw it, without its texts */
export interface JourneyItem {
  id: string
  lane: JourneyLane
  start: JourneyDate
  /** Today while it is ongoing; its own start while it is upcoming */
  end: JourneyDate
  status: JourneyStatus
  /** Drawn as a single marker: a one-day event, or an entry that has not started yet */
  isPoint: boolean
  /** Sorted by date */
  milestones: JourneyMilestone[]
  /** Source entry: tags, link and the original date precision */
  entry: JourneyEntry
}

/** Places every entry for a given "today", sorted by start date */
export function buildJourneyItems(entries: JourneyEntry[], today: JourneyDate): JourneyItem[] {
  return entries
    .map((entry): JourneyItem => {
      const isUpcoming = isUpcomingEntry(entry, today)

      return {
        id: entry.id,
        lane: entry.lane,
        start: getEntryStartDate(entry),
        end: getEntryEndDate(entry, today),
        status: isUpcoming ? 'upcoming' : entry.endYear === null ? 'ongoing' : 'completed',
        isPoint: isUpcoming || isPointEntry(entry),
        milestones: (entry.highlights ?? [])
          .map((highlight) => ({ id: highlight.id, date: getHighlightDate(highlight) }))
          .sort((a, b) => compareDates(a.date, b.date)),
        entry,
      }
    })
    .sort((a, b) => compareDates(a.start, b.start))
}

/** The part of an item that falls inside a year, or `null` when it does not touch it */
export function clampItemToYear(
  { start, end }: Pick<JourneyItem, 'start' | 'end'>,
  year: number,
): { start: JourneyDate; end: JourneyDate } | null {
  if (start.year > year || end.year < year) return null

  return {
    start: start.year < year ? { year, month: 1, day: 1 } : start,
    end: end.year > year ? { year, month: 12, day: 31 } : end,
  }
}
