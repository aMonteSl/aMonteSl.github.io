import { JsonLd } from '@/components/common'
import { HomePageClient } from '@/features/landing'
import { FLOATING_MENU_CLEARANCE_CLASS, SIDEBAR_CONTENT_OFFSET_CLASS } from '@/features/morphNav/layout'
import type { Locale } from '@/i18n'
import { buildHomeJsonLd } from '@/lib/seo'
import type { LocaleShell } from './shell'

export function HomePage({ locale, Shell }: { locale: Locale; Shell: LocaleShell }) {
  return (
    <Shell footerClassName={`${SIDEBAR_CONTENT_OFFSET_CLASS} ${FLOATING_MENU_CLEARANCE_CLASS}`}>
      <JsonLd data={buildHomeJsonLd(locale)} />
      <HomePageClient />
    </Shell>
  )
}
