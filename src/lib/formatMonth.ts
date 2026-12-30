import { localeInfo, type Locale } from '@/i18n'

/** Month and year in the visitor's language. Takes `YYYY-MM`, `YYYY-MM-DD` or `YYYY-Qn`; anything else comes back as it is. */
export function formatMonth(date: string, locale: Locale) {
  if (!date) return ''

  if (/^\d{4}-Q[1-4]$/.test(date)) {
    const [year, quarter] = date.split('-')
    return `${quarter} ${year}`
  }

  if (/^\d{4}-\d{2}(-\d{2})?$/.test(date)) {
    const [year, month] = date.split('-')
    return new Intl.DateTimeFormat(localeInfo[locale].intl, { month: 'short', year: 'numeric' }).format(
      new Date(Number(year), Number(month) - 1, 1),
    )
  }

  return date
}
