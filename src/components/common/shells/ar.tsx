'use client'

import { arBundle } from '@/i18n/bundles/ar'
import { LocalizedShell, type LocalizedShellProps } from '../LocalizedShell'

export function ArShell(props: Omit<LocalizedShellProps, 'bundle'>) {
  return <LocalizedShell bundle={arBundle} {...props} />
}
