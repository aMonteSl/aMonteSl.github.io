'use client'

import { useId, useState } from 'react'
import {
  ArrowRightIcon,
  Avatar,
  EmailIcon,
  GitHubIcon,
  Kicker,
  LinkButton,
  LinkedInIcon,
  MetricTile,
  SectionShell,
  StatusPill,
  Surface,
} from '@/components/ui'
import { useTranslations, useLocale } from '@/i18n'
import { revealOnScroll } from '@/lib/motion'
import { cn } from '@/lib/utils'
import { SOCIAL_LINKS, getCvUrl } from '@/lib/constants'
import { useEmailCopyFeedback } from '@/lib/hooks/useEmailCopyFeedback'
import { FEATURED_PROJECTS } from '@/content/featuredProjects'
import { SIDEBAR_BLEED_CLASS } from '@/features/morphNav/layout'
import { CURRENT_ROLE_ID } from '@/content/journey'
import { useEntryPhase } from '@/features/journey'
import { useFeaturedRotation } from './useFeaturedRotation'
import { FeaturedProjectCard } from './FeaturedProjectCard'
import { HeroName } from './HeroName'

type SocialKey = (typeof SOCIAL_LINKS)[number]['key']

const METRIC_TILE_CLASS = 'lg:short:p-3'
const METRIC_DETAIL_CLASS = 'lg:short:max-xl:hidden'

function BriefcaseIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
      <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
    </svg>
  )
}

const iconMap: Record<string, React.FC<{ className?: string }>> = {
  github: GitHubIcon,
  linkedin: LinkedInIcon,
  email: EmailIcon,
}

export function Hero() {
  const t = useTranslations('hero')
  const tNav = useTranslations('nav')
  const tProfile = useTranslations('profile')
  const { locale } = useLocale()
  const {
    activeIndex,
    goToIndex,
    pause,
    resume,
    progress,
    isPaused,
    isUserPaused,
    togglePause,
  } = useFeaturedRotation(FEATURED_PROJECTS)
  const cvUrl = getCvUrl(locale)
  const { copiedEmail, copyEmail } = useEmailCopyFeedback()
  // On short screens (`short`: ≤900px tall) the long bio is clamped so the whole hero fits the first screen;
  // the full text stays in the DOM for screen readers and search engines.
  const [isBioExpanded, setIsBioExpanded] = useState(false)
  const bioId = useId()
  // Copy about the current role switches on its start date (see useEntryPhase)
  const isRoleUpcoming = useEntryPhase(CURRENT_ROLE_ID) === 'upcoming'
  const roleMetric = isRoleUpcoming ? 'metrics.upcoming' : 'metrics.current'
  const socialLabels: Record<SocialKey, string> = {
    github: t('social.github'),
    linkedin: t('social.linkedin'),
    email: t('social.email'),
  }

  return (
    <SectionShell
      id="home"
      size="full"
      // The hero owns the first screen on every device: the name spans it from edge to edge and the rest fills what is left
      className={`flex min-h-svh flex-col pt-20 pb-14 sm:pt-24 md:pt-24 md:pb-14 lg:pt-20 lg:pb-14 lg:short:pb-11 ${SIDEBAR_BLEED_CLASS}`}
      innerClassName="flex flex-1 flex-col"
      tone="xr"
    >
      {/* CSS entrance (.hero-enter): the first screen is visible before hydration */}
      <div className="hero-enter">
        <Kicker>{t('kicker')}</Kicker>
      </div>

      <div className="@container mt-3 lg:mt-1">
        <HeroName name={t('name')} className="hero-name font-semibold text-[var(--fg)]" />
      </div>

      <div className="mt-7 grid flex-1 grid-cols-1 gap-8 sm:mt-9 lg:mt-7 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-10 lg:short:mt-5 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)_minmax(0,1fr)] xl:gap-10 2xl:gap-14">
        {/* From xl the portrait and the featured project are two columns, one at each side of the text */}
        <div className="grid grid-cols-1 gap-8 sm:max-lg:grid-cols-2 max-lg:order-2 lg:content-between lg:gap-6 xl:contents">
          <Surface
            variant="xr"
            className="hero-enter technical-frame flex flex-col p-5 [animation-delay:160ms] sm:p-6 lg:short:p-5 xl:order-1"
          >
            <div className="flex items-center justify-between gap-4 text-[10px] font-semibold uppercase tracking-[0.18em] text-[var(--fg-muted)]/55">
              <span>XR FIELD</span>
              <span>MD-ES / 2026</span>
            </div>

            <div className="flex flex-1 items-center justify-center py-10 lg:max-xl:py-8 xl:py-6">
              <div
                {...revealOnScroll()}
                className="hero-portrait relative w-[min(78%,20rem)] transition-transform duration-300 ease-[var(--ease)] hover:-translate-y-0.5 motion-reduce:transition-none lg:w-[min(78%,18svh)] xl:w-[min(80%,36svh,24rem)]"
                role="img"
                aria-label={tProfile('imageAlt')}
              >
                <div className="hero-portrait-ring absolute -inset-6 rounded-full border border-[var(--accent)]/20" />
                <div className="hero-portrait-photo relative overflow-hidden rounded-full border border-[var(--accent)]/28 bg-black/30 p-2 shadow-2xl shadow-black/35">
                  <Avatar size="hero" loading="eager" fetchPriority="high" className="aspect-square !h-auto !w-full" />
                </div>
              </div>
            </div>
          </Surface>

          <div className="hero-enter flex flex-col [animation-delay:240ms] xl:order-3">
            <FeaturedProjectCard
              projects={FEATURED_PROJECTS}
              activeIndex={activeIndex}
              progress={progress}
              isPaused={isPaused}
              isUserPaused={isUserPaused}
              onDotClick={goToIndex}
              onTogglePause={togglePause}
              onPause={pause}
              onResume={resume}
              className="flex-1"
            />
          </div>
        </div>

        <div className="flex flex-col items-start max-lg:order-1 lg:justify-center xl:order-2">
          <h2 className="hero-enter max-w-3xl text-balance text-xl font-medium leading-snug text-[var(--fg)] [animation-delay:80ms] sm:text-3xl sm:leading-snug lg:text-[clamp(1.5rem,2.3vw,2.75rem)] lg:leading-tight lg:low:text-2xl">
            {t('headline')}
          </h2>

          <div className="hero-enter mt-6 flex flex-wrap items-center gap-3 [animation-delay:120ms] lg:short:mt-4">
            <StatusPill tone="success">
              <BriefcaseIcon className="h-3.5 w-3.5" />
              {t(isRoleUpcoming ? 'availabilityLabelUpcoming' : 'availabilityLabel')}
            </StatusPill>
            <StatusPill tone="muted">{t(isRoleUpcoming ? 'availabilityTextUpcoming' : 'availabilityText')}</StatusPill>
            <StatusPill tone="xr">{t('location')}</StatusPill>
          </div>

          <div className="hero-enter relative mt-7 flex flex-wrap items-center gap-3 [animation-delay:160ms] lg:short:mt-5">
            <LinkButton href={cvUrl} download rel="noopener">
              {t('ctaResume')}
              <ArrowRightIcon className="h-4 w-4" />
            </LinkButton>
            <LinkButton href="#projects" className="border-[var(--border)]/80 bg-[var(--surface)]/60 text-[var(--fg)] hover:bg-[var(--surface-strong)]">
              {t('ctaProjects')}
            </LinkButton>

            <div className="flex items-center gap-2">
              {SOCIAL_LINKS.map((link) => {
                const Icon = iconMap[link.icon]
                return (
                  <a
                    key={link.key}
                    href={link.key === 'email' ? `${link.href}?subject=Contact%20-%20Adrian%20Montes%20Linares` : link.href}
                    target={link.key === 'email' ? undefined : '_blank'}
                    rel={link.key === 'email' ? undefined : 'noopener noreferrer'}
                    onClick={link.key === 'email' ? copyEmail : undefined}
                    aria-label={socialLabels[link.key]}
                    className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--border)]/75 bg-[var(--surface)]/55 text-[var(--fg-muted)] transition-colors hover:border-[var(--accent)]/35 hover:text-[var(--fg)]"
                  >
                    {Icon && <Icon className="h-5 w-5" />}
                  </a>
                )
              })}
            </div>
            {/* Out of flow so the CTA row keeps its height; the text mounts only while copied so aria-live announces it. */}
            <span
              aria-live="polite"
              className="pointer-events-none absolute inset-x-0 -bottom-5 min-h-4 text-xs font-medium text-[var(--accent)]"
            >
              {copiedEmail ? tNav('emailCopied') : null}
            </span>
          </div>

          <div className="hero-enter mt-8 w-full max-w-3xl 2xl:max-w-4xl [animation-delay:200ms] lg:short:mt-6">
            <p
              id={bioId}
              className={cn(
                'text-pretty text-sm leading-relaxed text-[var(--fg-muted)] sm:text-base',
                !isBioExpanded && 'short:line-clamp-4 lg:short:line-clamp-3 lg:low:line-clamp-2'
              )}
            >
              {t(isRoleUpcoming ? 'aboutMeUpcoming' : 'aboutMe')}
            </p>
            {/* Only short screens clamp the bio, so only they need the toggle */}
            <button
              type="button"
              onClick={() => setIsBioExpanded((expanded) => !expanded)}
              aria-expanded={isBioExpanded}
              aria-controls={bioId}
              className="mt-1 hidden min-h-9 items-center gap-1 rounded-lg text-sm font-semibold text-[var(--accent)] transition-colors hover:text-[var(--fg)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] short:inline-flex pointer-coarse:min-h-11"
            >
              {t(isBioExpanded ? 'readLess' : 'readMore')}
              <ArrowRightIcon className={cn('h-3.5 w-3.5 transition-transform duration-200', isBioExpanded ? '-rotate-90' : 'rotate-90')} />
            </button>
          </div>
        </div>
      </div>

      <div className="hero-enter mt-8 grid w-full grid-cols-1 gap-3 [animation-delay:280ms] sm:grid-cols-3 lg:mt-7 lg:gap-6 lg:short:mt-5">
        <MetricTile label={t(`${roleMetric}.label`)} value={t(`${roleMetric}.value`)} detail={t(`${roleMetric}.detail`)} className={METRIC_TILE_CLASS} detailClassName={METRIC_DETAIL_CLASS} />
        <MetricTile label={t('metrics.research.label')} value={t('metrics.research.value')} detail={t('metrics.research.detail')} className={METRIC_TILE_CLASS} detailClassName={METRIC_DETAIL_CLASS} />
        <MetricTile label={t('metrics.next.label')} value={t('metrics.next.value')} detail={t('metrics.next.detail')} className={METRIC_TILE_CLASS} detailClassName={METRIC_DETAIL_CLASS} />
      </div>
    </SectionShell>
  )
}
