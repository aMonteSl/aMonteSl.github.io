import type { JourneyEntry, JourneyHighlight } from './types'

export type JourneyDate = { year: number; month: number; day: number }

export function toLocalDate({ year, month, day }: JourneyDate): Date {
  return new Date(year, month - 1, day)
}

/** Negative when `a` is earlier, for sorting */
export function compareDates(a: JourneyDate, b: JourneyDate): number {
  return a.year - b.year || a.month - b.month || a.day - b.day
}

export function toJourneyDate(date: Date): JourneyDate {
  return {
    year: date.getFullYear(),
    month: date.getMonth() + 1,
    day: date.getDate(),
  }
}

export function parseJourneyDate(value: string | undefined): JourneyDate | null {
  if (!value) return null

  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)
  if (!match) return null

  return {
    year: Number(match[1]),
    month: Number(match[2]),
    day: Number(match[3]),
  }
}

export function getEntryStartDate(entry: JourneyEntry): JourneyDate {
  return {
    year: entry.startYear,
    month: entry.startMonth ?? 1,
    day: entry.startDay ?? 1,
  }
}

export function getEntryEndDate(entry: JourneyEntry, today: JourneyDate): JourneyDate {
  if (entry.endYear === null) {
    // An open entry that has not started yet ends where it starts, never before it
    return isUpcomingEntry(entry, today) ? getEntryStartDate(entry) : today
  }

  return {
    year: entry.endYear,
    month: entry.endMonth ?? 12,
    day: entry.endDay ?? 31,
  }
}

export function getHighlightDate(highlight: JourneyHighlight): JourneyDate {
  return {
    year: highlight.year,
    month: highlight.month ?? 1,
    day: highlight.day ?? 1,
  }
}

/** An entry whose start and end fall on the same day renders as a single marker */
export function isPointEntry(entry: JourneyEntry): boolean {
  return (
    entry.startYear === entry.endYear &&
    entry.startMonth === entry.endMonth &&
    entry.startDay === entry.endDay
  )
}

/** Entries that start after today render as planned (dashed) markers on their start date */
export function isUpcomingEntry(entry: JourneyEntry, today: JourneyDate): boolean {
  return toLocalDate(getEntryStartDate(entry)).getTime() > toLocalDate(today).getTime()
}
