import type { Metadata } from 'next'
import { JsonLd, LocalizedShell } from '@/components/common'
import { LocaleRedirectScript } from '@/features/language'
import { HomePageClient } from '@/features/landing'
import { FLOATING_MENU_CLEARANCE_CLASS, SIDEBAR_CONTENT_OFFSET_CLASS } from '@/features/morphNav/layout'
import { buildHomeJsonLd, buildHomeMetadata } from '@/lib/seo'

export const metadata: Metadata = buildHomeMetadata('en')

export default function Home() {
  return (
    <>
      <LocaleRedirectScript />
      <LocalizedShell locale="en" footerClassName={`${SIDEBAR_CONTENT_OFFSET_CLASS} ${FLOATING_MENU_CLEARANCE_CLASS}`}>
        <JsonLd data={buildHomeJsonLd('en')} />
        <HomePageClient />
      </LocalizedShell>
    </>
  )
}
