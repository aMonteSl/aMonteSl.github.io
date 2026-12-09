'use client'

interface ProjectDetailSummaryProps {
  title: string
  body: string
  roleTitle: string
  role: string
}

export function ProjectDetailSummary({ title, body, roleTitle, role }: ProjectDetailSummaryProps) {
  return (
    <section className="border-t border-[var(--border)]/60 pt-5">
      <p className="text-[10.5px] font-semibold uppercase tracking-[0.18em] text-[var(--accent)]">{title}</p>
      <div className="mt-4 max-w-[70ch] space-y-4 text-[15px] leading-[1.75] text-[var(--fg-muted)]">
        {body.split('\n').filter(Boolean).map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </div>

      <div className="mt-8 grid gap-3 border-t border-[var(--border)]/50 pt-5 sm:grid-cols-[10rem_minmax(0,1fr)] sm:gap-6">
        <p className="text-[10.5px] font-semibold uppercase tracking-[0.18em] text-[var(--fg-muted)]/65">{roleTitle}</p>
        <p className="text-sm leading-relaxed text-[var(--fg-muted)]">{role}</p>
      </div>
    </section>
  )
}
