import type { ProjectTexts } from '@/features/projects/types'
import type enMessages from './messages/en.json'
import type { Locale } from './config'

export type Messages = typeof enMessages

/** Every text of the site in one language. Each page only downloads the one it is written in (see components/common/shells). */
export interface LocaleBundle {
  locale: Locale
  messages: Messages
  /** Texts of the projects; English and Spanish keep theirs in projects.json */
  projects: ProjectTexts
}
