'use client'

import Image from 'next/image'
import { useTranslations } from 'next-intl'
import { motion } from 'framer-motion'
import { ExternalLinkIcon, LinkButton, MetaLine, SectionHeader, SectionShell } from '@/components/ui'
import { localizePath, useLocale } from '@/i18n'
import { revealOnScroll } from '@/lib/motion'
import { cn } from '@/lib/utils'
import { CERTIFICATIONS, type Certification } from '@/content/certifications'

const statusOrder = ['completed', 'in-progress', 'planned'] as const

const STATUS_LABELS = {
  completed: 'completed',
  'in-progress': 'inProgress',
  planned: 'planned',
} as const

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

const TRANSLATED_NAMES = [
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

/** Name and issuer, translated when the content holds a key instead of the text */
function useCertificationNames({ name, issuer }: Certification) {
  const t = useTranslations('certificates')
  const translate = (text: string) => (TRANSLATED_NAMES.includes(text) ? t(text) : text)
  return { name: translate(name), issuer: translate(issuer) }
}

/** The award that gets a screen of its own, and the picture behind it */
const HEADLINE_ID = 'code-xr-award'
const HEADLINE_IMAGE = '/projects/code-xr/xr-room-v1-2-0.webp'

export function CertificationsSection() {
  const t = useTranslations('certificates')

  const headline = CERTIFICATIONS.find((cert) => cert.id === HEADLINE_ID)
  const groupedByStatus = {
    completed: CERTIFICATIONS.filter((cert) => cert.status === 'completed' && cert !== headline),
    'in-progress': CERTIFICATIONS.filter((cert) => cert.status === 'in-progress'),
    planned: CERTIFICATIONS.filter((cert) => cert.status === 'planned'),
  }

  return (
    <SectionShell id="certifications" size="full" innerClassName="max-sm:px-0">
        {/* The title stays put while the award slides over it (`.pinned-title`) */}
        <div>
          <SectionHeader
            kicker={t('kicker')}
            title={t('title')}
            subtitle={t('subtitle')}
            align="left"
            size="display"
            className="pinned-title mb-[14svh] max-sm:px-gutter sm:mb-[18svh]"
          />
          {headline && <HeadlineAward cert={headline} />}
        </div>

        <div className="mt-12 grid grid-cols-1 gap-12 max-sm:px-gutter lg:mt-16 lg:grid-cols-[minmax(0,1.35fr)_minmax(18rem,0.75fr)]">
          <CertificationStatusPanel status="completed" items={groupedByStatus.completed} />

          <div className="grid min-w-0 content-start gap-12">
            {statusOrder
              .filter((status) => status !== 'completed' && groupedByStatus[status].length > 0)
              .map((status) => (
                <CertificationStatusPanel key={status} status={status} items={groupedByStatus[status]} compact />
              ))}
          </div>
        </div>
    </SectionShell>
  )
}

/** Opaque on purpose: it covers the title of the section on its way up */
function HeadlineAward({ cert }: { cert: Certification }) {
  const t = useTranslations('certificates')
  const { locale } = useLocale()
  const { name, issuer } = useCertificationNames(cert)

  return (
    <article
      {...revealOnScroll()}
      className="@container relative isolate flex min-h-[80svh] flex-col justify-between gap-12 overflow-hidden rounded-2xl border border-[var(--accent)]/25 bg-[var(--bg)] p-5 max-sm:rounded-none max-sm:border-x-0 max-sm:py-10 sm:p-8 lg:min-h-[calc(100svh-3rem)] lg:p-10"
    >
      <div className="absolute inset-0 -z-10" aria-hidden>
        <Image src={HEADLINE_IMAGE} alt="" fill sizes="100vw" unoptimized className="object-cover opacity-75" />
        <div className="absolute inset-0 bg-[linear-gradient(to_top,var(--bg)_12%,color-mix(in_srgb,var(--bg)_55%,transparent)_60%,color-mix(in_srgb,var(--bg)_50%,transparent))]" />
      </div>

      <p className="text-base font-medium text-[var(--fg)] sm:text-xl">{formatCertificationDate(cert.date, locale)}</p>

      <div>
        <h3 className="text-balance font-semibold leading-none tracking-[-0.04em] text-[var(--fg)] text-[clamp(2.4rem,min(8.2cqw,15svh),8rem)]">
          {name}
        </h3>
        <p className="mt-5 text-base text-[var(--fg-muted)] sm:text-xl">{issuer}</p>

        <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-4">
          {cert.link && (
            <LinkButton href={cert.link} target="_blank" rel="noopener noreferrer">
              {t('verify')}
              <ExternalLinkIcon className="h-4 w-4" />
            </LinkButton>
          )}
          <CertificationTags tags={cert.tags} />
        </div>
      </div>
    </article>
  )
}

function CertificationTags({ tags = [], className }: { tags?: string[]; className?: string }) {
  if (tags.length === 0) return null

  return (
    <MetaLine className={className}>
      {tags.map((tag) => (
        <span key={tag}>{tag}</span>
      ))}
    </MetaLine>
  )
}

function CertificationStatusPanel({
  status,
  items,
  compact = false,
}: {
  status: (typeof statusOrder)[number]
  items: typeof CERTIFICATIONS
  compact?: boolean
}) {
  const t = useTranslations('certificates')

  return (
    <section
      // `@container` lets the grid below follow the panel width instead of the viewport.
      className="@container min-w-0"
      {...revealOnScroll()}
    >
      <div className="mb-6">
        <h3 className="flex items-baseline gap-3 text-2xl font-semibold tracking-tight text-[var(--fg)] lg:text-3xl">
          {t(STATUS_LABELS[status])}
          <span className="text-base font-medium tracking-normal text-[var(--fg-soft)]">{items.length}</span>
        </h3>
        <p className="mt-1.5 text-sm text-[var(--fg-muted)]">{t(`statusDescriptions.${status}`)}</p>
      </div>

      {/* 30rem, not `@lg` (32rem): at 1280px with the xl sidebar the completed panel is ~512px of content, so
          the 32rem step sat on the edge and a wider scrollbar or a zoom step would collapse it to one column. */}
      <div className={cn('grid gap-x-8 gap-y-8', !compact && '@[30rem]:grid-cols-2')}>
        {items.map((cert, index) => (
          // In twos, like the columns of the panel; it waits for the panel to be there first
          <CertificationCard key={cert.id} cert={cert} delay={0.15 + (index % 2) * 0.1} />
        ))}
      </div>
    </section>
  )
}

function CertificationCard({
  cert,
  delay = 0,
}: {
  cert: (typeof CERTIFICATIONS)[0]
  /** Entrance delay (s), staggers the cards of a row */
  delay?: number
}) {
  const t = useTranslations('certificates')
  const { locale } = useLocale()
  const { name, issuer } = useCertificationNames(cert)
  const href = cert.linkType === 'internal' && cert.link ? localizePath(cert.link, locale) : cert.link

  return (
    <article
      {...revealOnScroll(delay)}
      className="flex min-h-full flex-col border-t border-[var(--copper)]/40 pt-4"
    >
      <h4 className="text-lg font-semibold leading-snug text-[var(--fg)] lg:text-xl">{name}</h4>
      <p className="mt-1 text-sm leading-relaxed text-[var(--fg-muted)]">{issuer}</p>
      <p className="mt-1 text-sm text-[var(--fg-soft)]">{formatCertificationDate(cert.date, locale)}</p>

      <CertificationTags tags={cert.tags} className="mt-3" />

      {href && (
        <div className="mt-auto flex items-end pt-4">
          {/* 40px hit area; the negative block margins keep the row at its previous visual height. */}
          <motion.a
            href={href}
            target={cert.linkType === 'internal' ? undefined : '_blank'}
            rel={cert.linkType === 'internal' ? undefined : 'noopener noreferrer'}
            className="-my-2.5 inline-flex min-h-10 w-fit items-center gap-1.5 py-2.5 text-sm font-semibold text-[var(--accent)] transition-colors hover:text-[var(--fg)]"
            whileHover={{ x: 2 }}
          >
            {t('verify')}
            <ExternalLinkIcon className="h-3.5 w-3.5" />
          </motion.a>
        </div>
      )}
    </article>
  )
}
