import { JsonLd } from '@/components/common'
import { TalkPageClient } from '@/features/talk'
import type { Locale } from '@/i18n'
import { buildTalkJsonLd } from '@/lib/seo'
import type { LocaleShell } from './shell'

export function TalkPage({ locale, Shell }: { locale: Locale; Shell: LocaleShell }) {
  return (
    <Shell>
      <JsonLd data={buildTalkJsonLd(locale)} />
      <TalkPageClient />
    </Shell>
  )
}
