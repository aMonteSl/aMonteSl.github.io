'use client'

import { MetaLine } from '@/components/ui'

interface ProjectCardMetaProps {
  period?: string
  status?: string
  badges?: string[]
  typeLabel?: string
}

export function ProjectCardMeta({ period, status, badges = [], typeLabel }: ProjectCardMetaProps) {
  return (
    <MetaLine>
      {typeLabel && <span>{typeLabel}</span>}
      {status && <span className="text-[var(--success)]">{status}</span>}
      {badges.map((badge) => (
        <span key={badge}>{badge}</span>
      ))}
      {period && <span>{period}</span>}
    </MetaLine>
  )
}
