'use client'

import { deBundle } from '@/i18n/bundles/de'
import { LocalizedShell, type LocalizedShellProps } from '../LocalizedShell'

export function DeShell(props: Omit<LocalizedShellProps, 'bundle'>) {
  return <LocalizedShell bundle={deBundle} {...props} />
}
