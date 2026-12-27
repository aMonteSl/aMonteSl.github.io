'use client'

import Image from 'next/image'
import { useTranslations } from 'next-intl'
import { motion } from 'framer-motion'
import type { IconType } from 'react-icons'
import { FaAward, FaCode, FaLanguage, FaUniversity } from 'react-icons/fa'
import { CheckIcon, ClockIcon, ExternalLinkIcon, LinkButton, PinIcon, SectionHeader, SectionShell } from '@/components/ui'
import { localizePath, useLocale } from '@/i18n'
import { revealOnScroll, revealPart } from '@/lib/motion'
import { cn } from '@/lib/utils'
import { CERTIFICATIONS, type Certification } from '@/content/certifications'
import { getTechIcon } from '@/features/projects/components/TechTag'

const statusOrder = ['completed', 'in-progress', 'planned'] as const

const statusConfig = {
  completed: {
    colors: 'border-emerald-400/25 bg-emerald-400/10 text-emerald-300',
    dot: 'bg-emerald-400',
    Icon: CheckIcon,
    labelKey: 'completed',
  },
  'in-progress': {
    colors: 'border-amber-300/25 bg-amber-300/10 text-amber-200',
    dot: 'bg-amber-300',
    Icon: ClockIcon,
    labelKey: 'inProgress',
  },
  planned: {
    colors: 'border-sky-300/25 bg-sky-300/10 text-sky-200',
    dot: 'bg-sky-300',
    Icon: PinIcon,
    labelKey: 'planned',
  },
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
        <div className="absolute inset-0 -z-10 pointer-events-none">
          <div className="absolute left-0 top-1/3 h-80 w-80 rounded-full bg-[var(--accent)]/5 blur-3xl" />
        </div>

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

        <div className="mt-5 grid grid-cols-1 gap-5 max-sm:px-gutter sm:mt-6 xl:mt-8 lg:grid-cols-[minmax(0,1.35fr)_minmax(18rem,0.75fr)]">
          <CertificationStatusPanel status="completed" items={groupedByStatus.completed} />

          <div className="grid min-w-0 gap-5">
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
        <div className="absolute inset-0 bg-[linear-gradient(to_top,var(--bg)_12%,color-mix(in_srgb,var(--bg)_55%,transparent)_60%,color-mix(in_srgb,var(--bg)_20%,transparent))]" />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className={cn('flex h-12 w-12 items-center justify-center rounded-xl border backdrop-blur-sm', statusConfig[cert.status].colors)}>
          <FaAward className="h-5 w-5" aria-hidden />
        </span>
        <span className="rounded-full border border-[var(--border)] bg-black/50 px-3 py-1.5 text-xs font-medium text-[var(--fg)] backdrop-blur-sm">
          {formatCertificationDate(cert.date, locale)}
        </span>
      </div>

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
          <div className="flex flex-wrap gap-1.5">
            {cert.tags?.map((tag) => (
              <CertificationTag key={tag} tag={tag} />
            ))}
          </div>
        </div>
      </div>
    </article>
  )
}

function CertificationTag({ tag }: { tag: string }) {
  const TagIcon = getTagIcon(tag)

  return (
    <span className="inline-flex min-h-6 max-w-full items-center gap-1.5 rounded-full border border-[var(--accent)]/16 bg-[var(--accent)]/8 px-2 py-0.5 text-[11px] font-medium text-[var(--accent)]">
      <TagIcon className="h-3 w-3 shrink-0 opacity-85" aria-hidden />
      <span className="min-w-0 break-words">{tag}</span>
    </span>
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
  const config = statusConfig[status]
  const Icon = config.Icon

  return (
    <section
      className={cn(
        // `@container` lets the card grid below follow the panel width instead of the viewport.
        '@container min-w-0 overflow-hidden rounded-2xl border border-[var(--border)]/70 bg-[var(--surface)]/40 shadow-[0_24px_80px_rgba(0,0,0,0.18)] backdrop-blur-sm',
        compact ? 'p-4 sm:p-5' : 'p-4 sm:p-5 lg:p-6'
      )}
      {...revealOnScroll()}
    >
      <div className="mb-5 flex min-w-0 items-center gap-3 border-b border-[var(--border)]/45 pb-4">
        <span className={cn('flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border', config.colors)}>
          <Icon className="h-4 w-4" />
        </span>
        <div className="min-w-0 flex-1">
          {/* The count sits on the title row so the description keeps the full text width on narrow panels. */}
          <div className="flex min-w-0 items-center justify-between gap-3">
            <h3 className="min-w-0 text-base font-semibold text-[var(--fg)]">
              {t(config.labelKey)}
            </h3>
            <span className="shrink-0 rounded-full border border-[var(--border)]/70 bg-black/22 px-2.5 py-1 text-xs font-medium text-[var(--fg-muted)]">
              {items.length}
            </span>
          </div>
          <p className="mt-0.5 text-xs text-[var(--fg-muted)]">
            {t(`statusDescriptions.${status}`)}
          </p>
        </div>
      </div>

      {/* 30rem, not `@lg` (32rem): at 1280px with the xl sidebar the completed panel is ~512px of content, so
          the 32rem step sat on the edge and a wider scrollbar or a zoom step would collapse it to one column. */}
      <div className={cn('grid gap-3', !compact && '@[30rem]:grid-cols-2')}>
        {items.map((cert, index) => (
          // In twos, like the columns of the panel; it waits for the panel to be there first
          <CertificationCard key={cert.id} cert={cert} compact={compact} delay={0.15 + (index % 2) * 0.1} />
        ))}
      </div>
    </section>
  )
}

function CertificationCard({
  cert,
  compact = false,
  delay = 0,
}: {
  cert: (typeof CERTIFICATIONS)[0]
  compact?: boolean
  /** Entrance delay (s), staggers the cards of a row */
  delay?: number
}) {
  const t = useTranslations('certificates')
  const { locale } = useLocale()
  const config = statusConfig[cert.status]

  const { name, issuer } = useCertificationNames(cert)
  const href = cert.linkType === 'internal' && cert.link ? localizePath(cert.link, locale) : cert.link

  return (
    <article
      {...revealOnScroll(delay)}
      className={cn(
        'group flex min-h-full flex-col rounded-xl border border-[var(--border)]/75 bg-black/16 p-4 transition-[border-color,background-color,box-shadow] duration-200',
        'hover:border-[var(--accent)]/32 hover:bg-[var(--card)]/68 hover:shadow-[0_18px_55px_rgba(0,0,0,0.22)]',
        // Fixed heights only align cards once they sit side by side; on phones they would leave empty bands.
        compact ? 'md:min-h-[11rem]' : 'md:min-h-[13rem]'
      )}
    >
      <div className="mb-3 flex min-w-0 items-start justify-between gap-3 md:min-h-[4.25rem]">
        <div className="min-w-0">
          <h4 className="text-base font-semibold leading-snug lg:text-lg text-[var(--fg)]">
            {name}
          </h4>
          <p className="mt-1 text-xs leading-relaxed text-[var(--fg-muted)] lg:text-sm">
            {issuer}
          </p>
        </div>
        <span {...revealPart('light', 4)} className={cn('mt-1 h-2.5 w-2.5 shrink-0 rounded-full shadow-[0_0_16px_currentColor]', config.dot)} />
      </div>

      <div className="mb-3 flex flex-wrap items-center gap-2 text-xs text-[var(--fg)]/55 md:min-h-5">
        <span>{formatCertificationDate(cert.date, locale)}</span>
      </div>

      {cert.tags && cert.tags.length > 0 && (
        <div className="flex flex-wrap content-start gap-1.5 md:min-h-[4.25rem]">
          {cert.tags.map((tag) => (
            <CertificationTag key={tag} tag={tag} />
          ))}
        </div>
      )}

      {href && (
        <div className="mt-auto flex items-end pt-4 md:min-h-9">
          {/* 40px hit area; the negative block margins keep the row at its previous visual height. */}
          <motion.a
            href={href}
            target={cert.linkType === 'internal' ? undefined : '_blank'}
            rel={cert.linkType === 'internal' ? undefined : 'noopener noreferrer'}
            className="-my-2.5 inline-flex min-h-10 w-fit items-center gap-1.5 py-2.5 text-xs font-semibold text-[var(--accent)] transition-colors hover:text-[var(--fg)]"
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
