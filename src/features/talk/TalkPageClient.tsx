'use client'

import type { ReactNode } from 'react'
import Link from 'next/link'
import { ArrowLeftIcon, ExternalLinkIcon, Kicker, LitStatement } from '@/components/ui'
import { CENSUS_FIGURES, FOSDEM_TALK } from '@/content/talk'
import { LanguageSwitcher } from '@/features/language'
import { ProjectDetailSection } from '@/features/projects/components/ProjectDetailSection'
import { localeInfo, localizePath, useLocale, useTranslations } from '@/i18n'
import { revealByParts, revealOnScroll, revealPart } from '@/lib/motion'

const BODY_CLASS = 'max-w-[46rem] text-base leading-[1.75] text-[var(--fg-muted)] lg:text-[1.0625rem]'

/** Always 24 hours, as in the programme */
const formatTime = (date: string) =>
  new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: FOSDEM_TALK.timeZone }).format(new Date(date))

function TalkLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer noopener"
      className="flex min-h-12 items-center gap-2.5 border-t border-[var(--copper)]/30 py-2.5 text-sm font-medium text-[var(--fg)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)] sm:text-base"
    >
      <ExternalLinkIcon className="h-4 w-4 shrink-0 text-[var(--accent)]" />
      <span>{children}</span>
    </a>
  )
}

export function TalkPageClient() {
  const t = useTranslations('talk')
  const { locale } = useLocale()
  const { intl } = localeInfo[locale]
  const { title, subtitle, start, end, timeZone, room, track, speakers, links, slidesUrl, videoUrl } = FOSDEM_TALK
  const formatNumber = (value: number) => new Intl.NumberFormat(intl).format(value)

  const facts: { label: string; value: ReactNode; detail?: string }[] = [
    {
      label: t('facts.date'),
      value: (
        <span className="block first-letter:uppercase">
          {new Intl.DateTimeFormat(intl, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone }).format(new Date(start))}
        </span>
      ),
    },
    {
      label: t('facts.time'),
      value: <bdi dir="ltr">{`${formatTime(start)} – ${formatTime(end)}`}</bdi>,
      detail: t('facts.timeZone'),
    },
    { label: t('facts.room'), value: <bdi>{room}</bdi>, detail: t('facts.venue') },
    { label: t('facts.track'), value: <bdi>{track}</bdi> },
    {
      label: t('facts.speakers'),
      value: speakers.map((speaker) => (
        <span key={speaker} translate="no" className="block">
          <bdi>{speaker}</bdi>
        </span>
      )),
    },
    { label: t('facts.entry'), value: t('facts.entryValue') },
  ]

  return (
    <div className="mx-auto w-full max-w-[110rem] px-gutter pb-10 pt-4 lg:px-12">
      <div className="flex items-center justify-between gap-3">
        <Link
          href={localizePath('/', locale)}
          className="-ms-2 inline-flex min-h-11 items-center gap-2 rounded-xl px-2 text-sm text-[var(--fg-muted)] transition-colors hover:text-[var(--fg)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
        >
          <ArrowLeftIcon className="h-4 w-4" />
          {t('backHome')}
        </Link>
        <LanguageSwitcher />
      </div>

      <section className="@container pb-12 pt-8 sm:pb-16 lg:pb-20 lg:pt-12">
        <Kicker>{t('kicker')}</Kicker>
        <h1 lang="en" dir="ltr" translate="no" className="hero-enter mt-4 text-start font-semibold text-[var(--fg)] rtl:text-right">
          <span className="block text-balance text-[clamp(2.25rem,7cqw,7.5rem)] leading-[1.02] tracking-[-0.045em]">{title}</span>{' '}
          <span className="mt-4 block text-lg font-medium tracking-[-0.02em] text-[var(--accent)] sm:text-2xl lg:mt-6 lg:text-[clamp(1.5rem,2cqw,2.25rem)]">
            {subtitle}
          </span>
        </h1>

        <div className="hero-enter mt-10 grid gap-10 [animation-delay:180ms] lg:mt-14 lg:grid-cols-2 lg:gap-16">
          <div className="flex min-w-0 flex-col justify-between gap-8">
            <p className="max-w-[46rem] text-pretty text-lg leading-relaxed text-[var(--fg)] xl:text-xl xl:leading-relaxed">{t('summary')}</p>
            <div>
              <TalkLink href={links.programme}>{t('links.programme')}</TalkLink>
              <TalkLink href={links.calendar}>{t('links.calendar')}</TalkLink>
              <TalkLink href={links.census}>{t('links.census')}</TalkLink>
            </div>
          </div>

          <dl className="divide-y divide-[var(--copper)]/25 border-y border-[var(--copper)]/25">
            {facts.map(({ label, value, detail }) => (
              <div key={label} className="gap-x-8 py-3.5 sm:grid sm:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] sm:items-baseline">
                <dt className="text-sm text-[var(--fg-soft)]">{label}</dt>
                <dd className="mt-1 text-base font-medium text-[var(--fg)] sm:mt-0">
                  {value}
                  {detail && <span className="block text-sm font-normal text-[var(--fg-muted)]">{detail}</span>}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <ProjectDetailSection title={t('about.title')}>
        <LitStatement className="text-xl sm:text-3xl xl:text-4xl">{t('about.statement')}</LitStatement>
        <p {...revealOnScroll()} className={`mt-6 sm:mt-8 ${BODY_CLASS}`}>
          {t('about.body')}
        </p>
      </ProjectDetailSection>

      <ProjectDetailSection title={t('method.title')}>
        <div className="divide-y divide-[var(--copper)]/30">
          {(['github', 'gitlab', 'both'] as const).map((part, index) => (
            <div key={part} {...revealByParts(index * 0.12)} className="py-6 first:pt-0 last:pb-0 sm:py-7">
              <div {...revealPart('fade', 1)} className="gap-x-8 sm:grid sm:grid-cols-[8rem_minmax(0,1fr)] sm:items-baseline xl:grid-cols-[10rem_minmax(0,1fr)]">
                <h3 className="mb-1.5 text-lg font-semibold tracking-[-0.02em] text-[var(--accent)] sm:mb-0 sm:text-xl">{t(`method.${part}.label`)}</h3>
                <p className={BODY_CLASS}>{t(`method.${part}.text`)}</p>
              </div>
            </div>
          ))}
        </div>
      </ProjectDetailSection>

      <ProjectDetailSection title={t('figures.title')}>
        <div className="grid gap-x-12 gap-y-10 sm:grid-cols-2">
          {CENSUS_FIGURES.map(({ platform, repositories, files }) => (
            <div key={platform} {...revealOnScroll()}>
              <h3 className="text-lg font-semibold tracking-[-0.02em] text-[var(--accent)] sm:text-xl">{platform}</h3>
              <p className="mt-2 text-4xl font-semibold tracking-[-0.035em] text-[var(--fg)] xl:text-6xl">{formatNumber(repositories)}</p>
              <p className="mt-2 text-base text-[var(--fg-muted)]">{t('figures.repositories')}</p>
              <p className="mt-1 text-base text-[var(--fg-muted)]">{t('figures.files', { files: formatNumber(files) })}</p>
            </div>
          ))}
        </div>
        <p {...revealOnScroll()} className={`mt-8 ${BODY_CLASS}`}>
          {t('figures.note')}
        </p>
      </ProjectDetailSection>

      <ProjectDetailSection title={t('materials.title')}>
        {slidesUrl && <TalkLink href={slidesUrl}>{t('materials.slides')}</TalkLink>}
        {videoUrl && <TalkLink href={videoUrl}>{t('materials.video')}</TalkLink>}
        {!(slidesUrl && videoUrl) && (
          <p {...revealOnScroll()} className={BODY_CLASS}>
            {t('materials.pending')}
          </p>
        )}
      </ProjectDetailSection>
    </div>
  )
}
