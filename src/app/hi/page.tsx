import type { Metadata } from 'next'
import { HomePage } from '@/app/_pages/home'
import { HiShell } from '@/components/common/shells/hi'
import { buildHomeMetadata } from '@/lib/seo'

export const metadata: Metadata = buildHomeMetadata('hi')

export default function Page() {
  return <HomePage locale="hi" Shell={HiShell} />
}
