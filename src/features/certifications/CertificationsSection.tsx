'use client'

import { useTranslations } from 'next-intl'
import { ArrowGlyph, Chapter, ChipList } from '@/components/ui/sheet'
import { localizePath, useLocale } from '@/i18n'
import { cn } from '@/lib/utils'
import { CERTIFICATIONS, type Certification } from '@/content/certifications'

const STATUS_KEYS = {
  completed: 'completed',
  'in-progress': 'inProgress',
  planned: 'planned',
} as const satisfies Record<Certification['status'], string>

function formatCertificationDate(date: string, locale: string) {
  const match = /^(\d{4})-(\d{2})/.exec(date)
  if (!match) return date

  return new Intl.DateTimeFormat(locale === 'es' ? 'es-ES' : 'en-GB', { month: 'short', year: 'numeric' })
    .format(new Date(Number(match[1]), Number(match[2]) - 1, 1))
    .replace('.', '')
}

/** Credentials newest first; in-progress ones are marked in amber */
export function CertificationsSection() {
  const t = useTranslations('certificates')
  const { locale } = useLocale()
  const rows = [...CERTIFICATIONS].sort((a, b) => b.date.localeCompare(a.date))

  return (
    <Chapter id="certifications" kicker={t('kicker')} title={t('title')} intro={t('subtitle')}>
      <ul className="dim-list">
        {rows.map((cert) => {
          const href = cert.linkType === 'internal' && cert.link ? localizePath(cert.link, locale) : cert.link
          const inProgress = cert.status !== 'completed'
          const external = cert.linkType !== 'internal'

          return (
            <li key={cert.id} data-reveal className="dim-item">
              <div className="group relative grid gap-2 rounded-2xl py-5 sm:grid-cols-12 sm:gap-6 lg:-mx-6 lg:px-6 lg:hover:bg-[var(--surface)]">
                <p className="label leading-6 sm:col-span-3">{formatCertificationDate(cert.date, locale)}</p>
                <div className="sm:col-span-9">
                  <h3 className="text-[1.05rem] font-medium leading-snug text-[var(--fg)]">
                    {href ? (
                      <a
                        href={href}
                        target={external ? '_blank' : undefined}
                        rel={external ? 'noopener noreferrer' : undefined}
                        className="inline-flex items-baseline gap-1.5 transition-colors after:absolute after:inset-0 after:rounded-2xl after:content-[''] group-hover:text-[var(--accent)]"
                      >
                        {t(cert.name)}
                        <ArrowGlyph direction={external ? 'up-right' : 'right'} className="text-[0.8em]" />
                        <span className="sr-only">({t('verify')})</span>
                      </a>
                    ) : (
                      t(cert.name)
                    )}
                  </h3>
                  <p className="mt-1 flex flex-wrap items-center gap-x-3 text-sm text-[var(--fg-muted)]">
                    {t(cert.issuer)}
                    <span className={cn('text-xs font-medium', inProgress ? 'text-[var(--warning)]' : 'text-[var(--success)]')}>
                      {t(STATUS_KEYS[cert.status])}
                    </span>
                  </p>
                  {cert.tags && <ChipList items={cert.tags} className="mt-3" />}
                </div>
              </div>
            </li>
          )
        })}
      </ul>
    </Chapter>
  )
}
