import type { Metadata } from 'next'
import { HomePage } from '@/app/_pages/home'
import { EnShell } from '@/components/common/shells/en'
import { LocaleRedirectScript } from '@/features/language'
import { buildHomeMetadata } from '@/lib/seo'

export const metadata: Metadata = buildHomeMetadata('en')

export default function Page() {
  return (
    <>
      <LocaleRedirectScript />
      <HomePage locale="en" Shell={EnShell} />
    </>
  )
}
