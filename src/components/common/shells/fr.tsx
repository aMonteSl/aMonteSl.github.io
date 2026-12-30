'use client'

import { frBundle } from '@/i18n/bundles/fr'
import { LocalizedShell, type LocalizedShellProps } from '../LocalizedShell'

export function FrShell(props: Omit<LocalizedShellProps, 'bundle'>) {
  return <LocalizedShell bundle={frBundle} {...props} />
}
