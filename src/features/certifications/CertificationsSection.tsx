'use client'

import { useTranslations } from 'next-intl'
import { motion } from 'framer-motion'
import type { IconType } from 'react-icons'
import { FaAward, FaCode, FaLanguage, FaUniversity } from 'react-icons/fa'
import { ExternalLinkIcon, SectionHeader, SectionShell } from '@/components/ui'
import { localizePath, useLocale } from '@/i18n'
import { fadeInUp } from '@/lib/motion'
import { cn } from '@/lib/utils'
import { CERTIFICATIONS } from '@/content/certifications'
import { getTechIcon } from '@/features/projects/components/TechTag'

const statusOrder = ['completed', 'in-progress', 'planned'] as const

const statusConfig = {
  completed: { dot: 'bg-[var(--success)]', labelKey: 'completed' },
  'in-progress': { dot: 'bg-[var(--warning)]', labelKey: 'inProgress' },
  planned: { dot: 'bg-[var(--xr)]', labelKey: 'planned' },
} as const

function getTagIcon(tag: string): IconType {
  const normalized = tag.toLowerCase()

  if (normalized.includes('urjc') || normalized.includes('upm')) return FaUniversity
  if (
    normalized.includes('english') ||
    normalized.includes('cefr') ||
    normalized.includes('oxford') ||
    normalized.includes('professional development')
  ) {
    return FaLanguage
  }
  if (normalized.includes('vissoft') || normalized.includes('icsme') || normalized.includes('code-xr')) return FaAward

  const TechIcon = getTechIcon(tag)
  return TechIcon === FaCode ? FaCode : TechIcon
}

function formatCertificationDate(date: string, locale: string) {
  if (!date) return ''

  if (/^\d{4}-Q[1-4]$/.test(date)) {
    const [year, quarter] = date.split('-')
    return `${quarter} ${year}`
  }

  if (/^\d{4}-\d{2}$/.test(date)) {
    const [year, month] = date.split('-')
    return new Intl.DateTimeFormat(locale, { month: 'short', year: 'numeric' }).format(
      new Date(Number(year), Number(month) - 1, 1),
    )
  }

  if (/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return new Intl.DateTimeFormat(locale, { month: 'short', year: 'numeric' }).format(new Date(date))
  }

  return date
}

export function CertificationsSection() {
  const t = useTranslations('certificates')

  const groups = statusOrder
    .map((status) => ({ status, items: CERTIFICATIONS.filter((cert) => cert.status === status) }))
    .filter((group) => group.items.length > 0)

  return (
    <SectionShell id="certifications">
      <motion.div className="mb-10 md:mb-14" {...fadeInUp()}>
        <SectionHeader kicker={t('kicker')} title={t('title')} subtitle={t('subtitle')} align="left" />
      </motion.div>

      {/* A register, not a grid of cards: one hairline row per credential, grouped by status */}
      <div className="mx-auto max-w-6xl space-y-14">
        {groups.map(({ status, items }) => (
          <motion.section key={status} {...fadeInUp()} aria-labelledby={`cert-${status}`}>
            <header className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 border-b border-[var(--accent)]/40 pb-3">
              <h3 id={`cert-${status}`} className="flex items-baseline gap-3 text-base font-semibold tracking-[-0.01em] text-[var(--fg)]">
                <span aria-hidden="true" className={cn('relative -top-px h-1.5 w-1.5 rounded-full', statusConfig[status].dot)} />
                {t(statusConfig[status].labelKey)}
                <span className="text-xs font-medium tabular-nums text-[var(--fg-muted)]/60">{String(items.length).padStart(2, '0')}</span>
              </h3>
              <p className="text-xs text-[var(--fg-muted)]/75">{t(`statusDescriptions.${status}`)}</p>
            </header>

            <ol>
              {items.map((cert) => (
                <CertificationRow key={cert.id} cert={cert} />
              ))}
            </ol>
          </motion.section>
        ))}
      </div>
    </SectionShell>
  )
}

function CertificationRow({ cert }: { cert: (typeof CERTIFICATIONS)[0] }) {
  const t = useTranslations('certificates')
  const { locale } = useLocale()

  const translatableCertKeys = [
    'oxfordC1',
    'oxfordC1Issuer',
    'masterTelecomUPM',
    'masterTelecomUPMIssuer',
    'telematicsDegree',
    'telematicsDegreeIssuer',
    'codeXrAward',
    'codeXrAwardIssuer',
    'greenhouseHighDistinction',
    'greenhouseHighDistinctionIssuer',
    'stepByStepHighDistinction',
    'stepByStepHighDistinctionIssuer',
  ]
  const name = translatableCertKeys.includes(cert.name) ? t(cert.name) : cert.name
  const issuer = translatableCertKeys.includes(cert.issuer) ? t(cert.issuer) : cert.issuer
  const href = cert.linkType === 'internal' && cert.link ? localizePath(cert.link, locale) : cert.link

  return (
    <li className="group grid grid-cols-1 gap-x-8 gap-y-2 border-b border-[var(--border)]/55 py-5 transition-colors duration-300 hover:bg-[var(--fg)]/[0.015] md:grid-cols-[7.5rem_minmax(0,1fr)_minmax(0,15rem)_6.5rem] md:items-baseline">
      <time className="text-xs tabular-nums text-[var(--fg-muted)]/70 first-letter:uppercase">
        {formatCertificationDate(cert.date, locale)}
      </time>

      <div className="min-w-0">
        <h4 className="text-[0.9375rem] font-semibold leading-snug tracking-[-0.01em] text-[var(--fg)] transition-colors duration-300 group-hover:text-[var(--accent)]">
          {name}
        </h4>
        <p className="mt-1 text-[13px] leading-relaxed text-[var(--fg-muted)]">{issuer}</p>
      </div>

      {cert.tags && cert.tags.length > 0 ? (
        <ul className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[var(--fg-muted)]/70" translate="no">
          {cert.tags.map((tag, i) => {
            const TagIcon = getTagIcon(tag)
            return (
              <li key={tag} className="flex items-center gap-2.5">
                {i > 0 && <span aria-hidden="true" className="h-1 w-1 rotate-45 bg-[var(--accent)]/45" />}
                <span className="inline-flex items-center gap-1.5">
                  <TagIcon className="h-3 w-3 shrink-0 text-[var(--accent)]/70" aria-hidden />
                  {tag}
                </span>
              </li>
            )
          })}
        </ul>
      ) : (
        <span className="hidden md:block" />
      )}

      <div className="md:text-right">
        {href && (
          <a
            href={href}
            target={cert.linkType === 'internal' ? undefined : '_blank'}
            rel={cert.linkType === 'internal' ? undefined : 'noopener noreferrer'}
            className="-my-2 inline-flex min-h-10 items-center gap-1.5 text-xs font-semibold text-[var(--accent)] underline decoration-[var(--accent)]/35 underline-offset-4 transition-colors hover:text-[var(--fg)] hover:decoration-[var(--accent)]"
          >
            {t('verify')}
            <ExternalLinkIcon className="h-3.5 w-3.5" />
          </a>
        )}
      </div>
    </li>
  )
}
