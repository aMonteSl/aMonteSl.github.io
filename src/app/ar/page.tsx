import type { Metadata } from 'next'
import { HomePage } from '@/app/_pages/home'
import { ArShell } from '@/components/common/shells/ar'
import { buildHomeMetadata } from '@/lib/seo'

export const metadata: Metadata = buildHomeMetadata('ar')

export default function Page() {
  return <HomePage locale="ar" Shell={ArShell} />
}
