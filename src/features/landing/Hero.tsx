'use client'

import { ActionLink, Label, Ornament, toRoman } from '@/components/ui/sheet'
import { useLocale, useTranslations } from '@/i18n'
import { LINKS, getCvUrl } from '@/lib/constants'
import { CURRENT_ROLE_ID } from '@/content/journey'
import { useEntryPhase } from '@/features/journey'

/**
 * First screen: the name set large in serif, a portrait with crop marks and a
 * spec strip that reads like the header of a datasheet.
 */
export function Hero() {
  const t = useTranslations('hero')
  const tProfile = useTranslations('profile')
  const { locale } = useLocale()
  const isRoleUpcoming = useEntryPhase(CURRENT_ROLE_ID) === 'upcoming'
  const roleMetric = isRoleUpcoming ? 'metrics.upcoming' : 'metrics.current'

  const specs = [
    { label: t(`${roleMetric}.label`), value: t(`${roleMetric}.value`), detail: t(`${roleMetric}.detail`) },
    { label: t('metrics.research.label'), value: t('metrics.research.value'), detail: t('metrics.research.detail') },
    { label: t('metrics.next.label'), value: t('metrics.next.value'), detail: t('metrics.next.detail') },
    { label: t('spec.based'), value: t('location'), detail: '40.42° N — 3.70° W' },
  ]

  const socials = [
    { label: t('social.github'), href: LINKS.github },
    { label: t('social.linkedin'), href: LINKS.linkedin },
    { label: 'ORCID', href: LINKS.orcid },
  ]

  return (
    <section id="home" aria-labelledby="home-title" className="relative overflow-hidden pt-20 sm:pt-24">
      <div className="mx-auto w-full max-w-[90rem] px-gutter">
        {/* Running head */}
        <div className="rise grid grid-cols-2 gap-4 border-b border-[var(--rule)] pb-3 md:grid-cols-4">
          <Label>{t('kicker')} — 2026</Label>
          <Label className="hidden md:block">{t('spec.role')}: {t('headlineSub')}</Label>
          <Label className="hidden md:block">
            <span className="signal-pulse mr-2 inline-block h-1.5 w-1.5 bg-[var(--success)] align-middle" aria-hidden="true" />
            {t(isRoleUpcoming ? 'availabilityLabelUpcoming' : 'availabilityLabel')}
          </Label>
          <Label className="text-right">{t('location')}</Label>
        </div>

        <div className="grid grid-cols-12 gap-x-4 gap-y-10 pt-8 sm:gap-x-6 sm:pt-10 lg:pt-12">
          {/* The name sets the scale: the portrait is sized in em so it sits in the indent of the second line */}
          <div className="rise relative col-span-12 text-[clamp(4rem,20.5vw,12.5rem)] [animation-delay:60ms] lg:col-span-8 lg:text-[clamp(6rem,13.2vw,12.5rem)]">
            <h1 id="home-title" className="display-hero leading-[0.84] text-[var(--fg)]" translate="no">
              <span className="block">Adrián</span>
              <span className="block pl-[0.5em] italic text-[var(--accent)] lg:pl-[0.8em]">Montes</span>
              <span className="block">Linares</span>
            </h1>

            <figure className="-mt-[0.78em] ml-auto w-[44%] sm:w-60 lg:absolute lg:left-0 lg:top-[0.86em] lg:mt-0 lg:ml-0 lg:w-[0.62em]">
              <div className="crop-marks">
                <picture>
                  <source type="image/avif" srcSet="/images/profile/portrait-420.avif 1x, /images/profile/portrait-420@2x.avif 2x" />
                  <source type="image/webp" srcSet="/images/profile/portrait-420.webp 1x, /images/profile/portrait-420@2x.webp 2x" />
                  <img
                    src="/images/profile/portrait-420.jpg"
                    srcSet="/images/profile/portrait-420.jpg 1x, /images/profile/portrait-420@2x.jpg 2x"
                    alt={tProfile('imageAlt')}
                    width={420}
                    height={560}
                    loading="eager"
                    fetchPriority="high"
                    decoding="async"
                    className="aspect-[3/4] w-full object-cover grayscale-[35%] sepia-[18%] transition-[filter] duration-700 hover:grayscale-0 hover:sepia-0"
                  />
                </picture>
              </div>
              <figcaption className="label mt-3 text-right lg:hidden">{t('portraitCaption')}</figcaption>
            </figure>
          </div>

          <div className="col-span-12 flex flex-col justify-end gap-8 lg:col-span-4 lg:pb-3">
            <div className="rise [animation-delay:140ms]">
              <p className="text-balance text-xl leading-snug text-[var(--fg)] sm:text-2xl">{t('headline')}</p>
              <p className="mt-5 max-w-xl text-pretty text-[0.95rem] leading-relaxed text-[var(--fg-muted)]">
                {t(isRoleUpcoming ? 'aboutMeUpcoming' : 'aboutMe')}
              </p>
            </div>

            <div className="rise flex flex-col gap-3 [animation-delay:200ms]">
              <div className="flex flex-wrap gap-3">
                <ActionLink variant="solid" href={getCvUrl(locale)} download rel="noopener" arrow="down">
                  {t('ctaResume')}
                </ActionLink>
                <ActionLink variant="line" href="#projects">
                  {t('ctaProjects')}
                </ActionLink>
              </div>
              <ul className="flex flex-wrap gap-x-6">
                {socials.map((social) => (
                  <li key={social.href}>
                    <ActionLink variant="text" href={social.href} target="_blank" rel="noopener noreferrer" arrow="up-right">
                      {social.label}
                    </ActionLink>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Spec strip */}
        <dl className="rise mt-12 grid grid-cols-2 border-t border-[var(--rule-strong)] [animation-delay:260ms] lg:mt-16 lg:grid-cols-4">
          {specs.map((spec, index) => (
            <div
              key={spec.label}
              className="border-b border-[var(--rule)] py-4 pr-4 odd:border-r sm:py-5 lg:border-b-0 lg:border-r lg:px-5 lg:first:pl-0 lg:last:border-r-0"
            >
              <dt className="label">
                <span className="text-[var(--fg-faint)]">{toRoman(index + 1)} · </span>
                {spec.label}
              </dt>
              <dd className="mt-2 text-[0.95rem] font-medium leading-snug text-[var(--fg)] sm:text-base">{spec.value}</dd>
              <dd className="mt-1 text-xs leading-relaxed text-[var(--fg-soft)] sm:text-[0.8rem]">{spec.detail}</dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="mx-auto flex w-full max-w-[90rem] justify-center px-gutter pb-4 pt-14">
        <Ornament />
      </div>
    </section>
  )
}
