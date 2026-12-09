'use client'

import { cn } from '@/lib/utils'

interface ProjectCardMetaProps {
  period?: string
  status?: string
  badges?: string[]
  typeLabel?: string
  index: number
  featured?: boolean
}

export function ProjectCardMeta({ period, status, badges = [], typeLabel, index, featured = false }: ProjectCardMetaProps) {
  const items = [
    ...(typeLabel ? [{ label: typeLabel, accent: featured }] : []),
    ...(status ? [{ label: status, live: true }] : []),
    ...badges.map((label) => ({ label })),
    ...(period ? [{ label: period }] : []),
  ] as Array<{ label: string; accent?: boolean; live?: boolean }>

  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      {/* Plain small caps separated by hairlines, no boxed labels */}
      <ul className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--fg-muted)]/80">
        {items.map((item, i) => (
          <li key={item.label} className="flex items-center gap-3">
            {i > 0 && <span aria-hidden="true" className="h-3 w-px bg-[var(--border)]" />}
            <span className={cn(item.accent && 'text-[var(--accent)]', item.live && 'inline-flex items-center gap-1.5')}>
              {item.live && <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[var(--success)] shadow-[0_0_8px_rgba(111,198,160,0.6)]" />}
              {item.label}
            </span>
          </li>
        ))}
      </ul>
      <span className="shrink-0 text-[10px] font-semibold uppercase tracking-[0.18em] text-[var(--fg-muted)]/48">
        {String(index + 1).padStart(2, '0')}
      </span>
    </div>
  )
}
