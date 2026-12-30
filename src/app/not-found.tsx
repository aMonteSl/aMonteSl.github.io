import type { Metadata } from 'next'
import { NotFoundPageClient } from '@/features/notFound'
import { SITE } from '@/lib/constants'

export const metadata: Metadata = {
  title: { absolute: `404 | ${SITE.author}` },
  // Next adds its own noindex, but the one of the layout would contradict it
  robots: { index: false },
}

export default function NotFound() {
  return <NotFoundPageClient />
}
