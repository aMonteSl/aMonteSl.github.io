'use client'

import { useId, useState } from 'react'
import {
  ArrowRightIcon,
  Avatar,
  EmailIcon,
  GitHubIcon,
  GoogleScholarIcon,
  OrcidIcon,
  Kicker,
  LinkButton,
  LinkedInIcon,
  SectionShell,
  StatusPill,
} from '@/components/ui'
import { useTranslations, useLocale } from '@/i18n'
import { cn } from '@/lib/utils'
import { SOCIAL_LINKS, getCvUrl } from '@/lib/constants'
import { useEmailCopyFeedback } from '@/lib/hooks/useEmailCopyFeedback'
import { FEATURED_PROJECTS } from '@/content/featuredProjects'
import { SIDEBAR_BLEED_CLASS } from '@/features/morphNav/layout'
import { CURRENT_ROLE_ID } from '@/content/journey'
import { useEntryPhase } from '@/features/journey'
import { useFeaturedRotation } from './useFeaturedRotation'
import { FeaturedProjectCard } from './FeaturedProjectCard'

type SocialKey = (typeof SOCIAL_LINKS)[number]['key']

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
  orcid: OrcidIcon,
  scholar: GoogleScholarIcon,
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
    orcid: 'ORCID',
    scholar: 'Google Scholar',
    email: t('social.email'),
  }

  return (
    <SectionShell
      id="home"
      // From lg the hero owns the first screen: content is centred between the 64px header and the fold
      className={`flex min-h-[calc(100svh-4rem)] items-center pt-24 lg:min-h-svh lg:pt-28 lg:pb-16 lg:short:pt-20 lg:short:pb-8 ${SIDEBAR_BLEED_CLASS}`}
      tone="xr"
      divider={false}
    >
      <div className="grid grid-cols-1 items-center gap-8 sm:gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-10 xl:gap-14">
        {/* CSS entrance (.hero-enter): the first screen is visible before hydration */}
        <div className="hero-enter order-2 flex flex-col items-center [animation-delay:160ms] lg:order-1">
          <div className="w-full max-w-md">
            <div
              className="relative mx-auto w-fit transition-transform duration-500 ease-[var(--ease)] hover:-translate-y-0.5 motion-reduce:transition-none"
              role="img"
              aria-label={tProfile('imageAlt')}
            >
              {/* One hairline orbit and a short copper arc: a quiet frame instead of a boxed card */}
              <div aria-hidden="true" className="absolute -inset-5 rounded-full border border-[var(--fg)]/[0.07]" />
              <div aria-hidden="true" className="hero-orbit absolute -inset-5 rounded-full border border-transparent border-t-[var(--accent)]/55" />
              <div className="relative overflow-hidden rounded-full p-1.5 shadow-2xl shadow-black/40 ring-1 ring-[var(--accent)]/25">
                {/* From lg the portrait scales with the viewport height (138px at 657px tall, capped at 224px) */}
                <Avatar
                  size="hero"
                  loading="eager"
                  fetchPriority="high"
                  className="lg:!h-[clamp(8rem,21svh,14rem)] lg:!w-[clamp(8rem,21svh,14rem)]"
                />
              </div>
            </div>

            <div className="mt-10 lg:short:mt-7">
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
              />
            </div>
          </div>
        </div>

        <div className="order-1 flex flex-col items-center text-center lg:order-2 lg:items-start lg:text-left">
          <div className="hero-enter">
            <Kicker className="justify-center lg:justify-start">{t('kicker')}</Kicker>
          </div>

          <h1
            className="hero-enter mt-4 [animation-delay:40ms] max-w-4xl text-balance text-4xl font-semibold leading-[1.02] tracking-[-0.03em] text-[var(--fg)] sm:text-5xl md:text-6xl lg:mt-3 lg:text-[clamp(2.75rem,7svh,4.5rem)]"
            translate="no"
          >
            {t('name')}
          </h1>

          <h2
            className="hero-enter mt-4 [animation-delay:80ms] lg:short:mt-3 max-w-2xl text-balance text-base font-medium leading-relaxed text-[var(--fg-muted)] sm:text-lg"
          >
            {t('headline')}
          </h2>

          <div className="hero-enter mt-6 flex [animation-delay:120ms] lg:short:mt-4 flex-wrap items-center justify-center gap-x-5 gap-y-2 lg:justify-start">
            <StatusPill tone="success">
              <BriefcaseIcon className="h-3.5 w-3.5" />
              {t(isRoleUpcoming ? 'availabilityLabelUpcoming' : 'availabilityLabel')}
            </StatusPill>
            <StatusPill tone="muted">{t(isRoleUpcoming ? 'availabilityTextUpcoming' : 'availabilityText')}</StatusPill>
            <StatusPill tone="xr">{t('location')}</StatusPill>
          </div>

          <div className="hero-enter relative mt-7 flex [animation-delay:160ms] lg:short:mt-5 flex-wrap items-center justify-center gap-3 lg:justify-start">
            <LinkButton href={cvUrl} download rel="noopener">
              {t('ctaResume')}
              <ArrowRightIcon className="h-4 w-4" />
            </LinkButton>
            <LinkButton href="#projects" className="border-[var(--border)]/80 bg-[var(--surface)]/60 text-[var(--fg)] hover:bg-[var(--surface-strong)]">
              {t('ctaProjects')}
            </LinkButton>

            <div className="flex items-center gap-0.5 sm:ml-1 sm:border-l sm:border-[var(--border)]/70 sm:pl-3">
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
                    title={socialLabels[link.key]}
                    className="inline-flex h-11 w-11 items-center justify-center rounded-full text-[var(--fg-muted)] transition-[color,background-color,transform] duration-300 ease-[var(--ease)] hover:-translate-y-px hover:bg-[var(--fg)]/[0.05] hover:text-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]/60 motion-reduce:transform-none"
                  >
                    {Icon && <Icon className="h-5 w-5" />}
                  </a>
                )
              })}
            </div>
            {/* Out of flow so the CTA row keeps its height; the text mounts only while copied so aria-live announces it. */}
            <span
              aria-live="polite"
              className="pointer-events-none absolute inset-x-0 -bottom-5 min-h-4 text-center text-xs font-medium text-[var(--accent)] lg:text-left"
            >
              {copiedEmail ? tNav('emailCopied') : null}
            </span>
          </div>

          <div className="hero-enter mt-8 w-full max-w-2xl text-left [animation-delay:200ms] lg:short:mt-5">
            <p
              id={bioId}
              className={cn(
                'text-pretty text-sm leading-relaxed text-[var(--fg-muted)] sm:text-base',
                !isBioExpanded && 'short:line-clamp-4 lg:short:line-clamp-3'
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

          <dl className="hero-enter mt-9 grid w-full max-w-2xl grid-cols-1 border-t border-[var(--border)]/70 text-left [animation-delay:240ms] sm:grid-cols-3 lg:short:mt-5">
            {[
              { key: roleMetric },
              { key: 'metrics.research' },
              { key: 'metrics.next' },
            ].map(({ key }, index) => (
              <div
                key={key}
                className={cn(
                  'group py-4 sm:py-5 lg:short:py-3',
                  index > 0 && 'border-t border-[var(--border)]/50 sm:border-l sm:border-t-0 sm:pl-5',
                  index < 2 && 'sm:pr-5'
                )}
              >
                <dt className="flex items-center gap-2 text-[10.5px] font-semibold uppercase tracking-[0.18em] text-[var(--fg-muted)]/60">
                  <span aria-hidden="true" className="h-1 w-1 rotate-45 bg-[var(--accent)]/70 transition-transform duration-300 group-hover:scale-150" />
                  {t(`${key}.label`)}
                </dt>
                <dd className="mt-1.5 text-base font-semibold tracking-[-0.01em] text-[var(--fg)]">{t(`${key}.value`)}</dd>
                <dd className={cn('mt-1 text-[13px] leading-snug text-[var(--fg-muted)]/75', METRIC_DETAIL_CLASS)}>{t(`${key}.detail`)}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </SectionShell>
  )
}
