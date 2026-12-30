'use client'

import { enBundle } from '@/i18n/bundles/en'
import { LocalizedShell, type LocalizedShellProps } from '../LocalizedShell'

export function EnShell(props: Omit<LocalizedShellProps, 'bundle'>) {
  return <LocalizedShell bundle={enBundle} {...props} />
}
