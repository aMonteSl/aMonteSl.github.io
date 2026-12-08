'use client'

import { useTranslations } from 'next-intl'
import { ActionLink, SheetSection } from '@/components/ui/sheet'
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

/** Credentials as a ledger: newest first, in-progress rows marked in amber */
export function CertificationsSection() {
  const t = useTranslations('certificates')
  const { locale } = useLocale()
  const rows = [...CERTIFICATIONS].sort((a, b) => b.date.localeCompare(a.date))

  return (
    <SheetSection id="certifications" index="06" kicker={t('kicker')} title={t('title')} intro={t('subtitle')}>
      <div data-reveal role="table" aria-label={t('title')} className="border-t border-[var(--rule-strong)]">
        <div role="row" className="label hidden grid-cols-12 gap-x-6 border-b border-[var(--rule)] py-3 md:grid">
          <span role="columnheader" className="col-span-2">{t('table.date')}</span>
          <span role="columnheader" className="col-span-5">{t('table.credential')}</span>
          <span role="columnheader" className="col-span-3">{t('table.issuer')}</span>
          <span role="columnheader" className="col-span-2 text-right">{t('table.status')}</span>
        </div>

        {rows.map((cert) => {
          const href = cert.linkType === 'internal' && cert.link ? localizePath(cert.link, locale) : cert.link
          const inProgress = cert.status !== 'completed'

          return (
            <div key={cert.id} role="row" className="grid grid-cols-12 gap-x-4 gap-y-2 border-b border-[var(--rule)] py-5 sm:gap-x-6">
              <span role="cell" className="col-span-6 font-mono text-xs text-[var(--fg-soft)] md:col-span-2 md:pt-1.5">
                {formatCertificationDate(cert.date, locale)}
              </span>
              <span role="cell" className={cn('col-span-6 text-right md:order-last md:col-span-2 md:pt-1')}>
                <span className={cn('label', inProgress ? 'text-[var(--warning)]' : 'text-[var(--success)]')}>
                  {inProgress ? '◐' : '●'} {t(STATUS_KEYS[cert.status])}
                </span>
              </span>
              <span role="cell" className="col-span-12 md:col-span-5">
                <span className="block text-lg leading-snug text-[var(--fg)] sm:text-xl">{t(cert.name)}</span>
                {cert.tags && (
                  <span className="mt-1.5 block font-mono text-[0.68rem] uppercase tracking-[0.05em] text-[var(--fg-faint)]">
                    {cert.tags.join(' / ')}
                  </span>
                )}
              </span>
              <span role="cell" className="col-span-12 flex flex-wrap items-start justify-between gap-x-4 text-sm text-[var(--fg-muted)] md:col-span-3 md:block">
                <span className="block md:pt-1">{t(cert.issuer)}</span>
                {href && (
                  <ActionLink
                    variant="text"
                    href={href}
                    target={cert.linkType === 'internal' ? undefined : '_blank'}
                    rel={cert.linkType === 'internal' ? undefined : 'noopener noreferrer'}
                    arrow={cert.linkType === 'internal' ? 'right' : 'up-right'}
                    className="min-h-9 text-[var(--accent)]"
                  >
                    {t('verify')}
                  </ActionLink>
                )}
              </span>
            </div>
          )
        })}
      </div>
    </SheetSection>
  )
}
