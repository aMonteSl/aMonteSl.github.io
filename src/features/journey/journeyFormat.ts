import { localeInfo, type Locale } from '@/i18n'
import { toLocalDate, type JourneyDate } from './timelineMath'
import type { JourneyEntry } from './types'

export interface JourneyFormat {
  /** "Sep 2026" */
  monthAndYear: (date: JourneyDate) => string
  /** "Sep 7, 2026" */
  date: (date: JourneyDate) => string
  /** "Sep 2020 - Jan 2026"; only the years when the entry has no months */
  period: (entry: JourneyEntry, presentLabel: string) => string
}

/** Every date text of the journey, in the visitor's language */
export function createJourneyFormat(locale: Locale): JourneyFormat {
  const localeCode = localeInfo[locale].intl
  const monthFormat = new Intl.DateTimeFormat(localeCode, { month: 'short' })
  const dateFormat = new Intl.DateTimeFormat(localeCode, { month: 'short', day: 'numeric', year: 'numeric' })

  const month = (value: number) => {
    const label = monthFormat.format(new Date(2026, value - 1, 1)).replace('.', '')
    return `${label.charAt(0).toUpperCase()}${label.slice(1)}`
  }
  const monthAndYear = (year: number, value?: number) => {
    if (!value) return `${year}`
    // Chinese puts the year first, as one word: 2026年9月
    return locale === 'zh' ? `${year}年${value}月` : `${month(value)} ${year}`
  }

  return {
    monthAndYear: (date) => monthAndYear(date.year, date.month),
    date: (date) => dateFormat.format(toLocalDate(date)),
    period: ({ startYear, startMonth, endYear, endMonth }, presentLabel) => {
      const start = monthAndYear(startYear, startMonth)
      const end = endYear === null ? presentLabel : monthAndYear(endYear, endMonth)
      return start === end ? start : `${start} - ${end}`
    },
  }
}
