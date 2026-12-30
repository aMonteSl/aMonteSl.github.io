import type { LocaleBundle } from '../bundle'
import type { Locale } from '../config'

/** Fetches a language on demand, for the one page (404) that does not know its language until it opens */
export const loadBundle: Record<Locale, () => Promise<LocaleBundle>> = {
  en: () => import('./en').then((module) => module.enBundle),
  es: () => import('./es').then((module) => module.esBundle),
  zh: () => import('./zh').then((module) => module.zhBundle),
  hi: () => import('./hi').then((module) => module.hiBundle),
  ar: () => import('./ar').then((module) => module.arBundle),
  fr: () => import('./fr').then((module) => module.frBundle),
  de: () => import('./de').then((module) => module.deBundle),
}
