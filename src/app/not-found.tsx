import type { Metadata } from 'next'
import { NotFoundPageClient } from '@/features/notFound'
import { SITE } from '@/lib/constants'

export const metadata: Metadata = {
  title: { absolute: `404 | ${SITE.author}` },
}

export default function NotFound() {
  return <NotFoundPageClient />
}
