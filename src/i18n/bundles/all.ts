import type { LocaleBundle } from '../bundle'
import type { Locale } from '../config'
import { arBundle } from './ar'
import { deBundle } from './de'
import { enBundle } from './en'
import { esBundle } from './es'
import { frBundle } from './fr'
import { hiBundle } from './hi'
import { zhBundle } from './zh'

/** All the languages at once. Only for code that runs at build time: imported from a component, every visitor would download them. */
export const allBundles: Record<Locale, LocaleBundle> = {
  en: enBundle,
  es: esBundle,
  zh: zhBundle,
  hi: hiBundle,
  ar: arBundle,
  fr: frBundle,
  de: deBundle,
}
