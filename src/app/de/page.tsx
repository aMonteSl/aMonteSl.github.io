import type { Metadata } from 'next'
import { HomePage } from '@/app/_pages/home'
import { DeShell } from '@/components/common/shells/de'
import { buildHomeMetadata } from '@/lib/seo'

export const metadata: Metadata = buildHomeMetadata('de')

export default function Page() {
  return <HomePage locale="de" Shell={DeShell} />
}
