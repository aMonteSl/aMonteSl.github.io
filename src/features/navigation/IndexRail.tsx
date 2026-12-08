'use client'

import { localizeHash, useLocale, useTranslations } from '@/i18n'
import { LINKS, NAV_ITEMS, getCvUrl } from '@/lib/constants'
import { ActionLink } from '@/components/ui/sheet'
import { cn } from '@/lib/utils'
import { useActiveSection } from './useActiveSection'

/** Every section after the opening screen, in reading order */
const CHAPTERS = NAV_ITEMS.filter((item) => item.key !== 'home')
const CHAPTER_IDS = CHAPTERS.map((item) => item.href.slice(1))

/** Shorter names for the rail, where the full section titles would wrap */
const RAIL_KEYS: Partial<Record<(typeof NAV_ITEMS)[number]['key'], string>> = {
  profile: 'about',
  journey: 'experience',
}

/**
 * Sticky index beside the reading column (desktop only): the current chapter's
 * rule grows longer, with the CV and profiles kept one click away.
 */
export function IndexRail() {
  const t = useTranslations('nav')
  const tHero = useTranslations('hero')
  const { locale } = useLocale()
  const { active } = useActiveSection(CHAPTER_IDS)

  const profiles = [
    { label: 'GitHub', href: LINKS.github },
    { label: 'LinkedIn', href: LINKS.linkedin },
    { label: 'ORCID', href: LINKS.orcid },
    { label: 'Scholar', href: LINKS.googleScholar },
  ]

  return (
    <div className="sticky top-28 flex max-h-[calc(100vh-8rem)] flex-col justify-between gap-10 py-24">
      <nav aria-label={t('sidebarNavigation')}>
        <ol className="space-y-1">
          {CHAPTERS.map((item) => {
            const isActive = item.href.slice(1) === active
            return (
              <li key={item.key}>
                <a
                  href={localizeHash(item.href, locale)}
                  aria-current={isActive ? 'location' : undefined}
                  className="group flex min-h-10 items-center gap-4"
                >
                  <span
                    className={cn(
                      'h-px transition-all duration-300',
                      isActive ? 'w-16 bg-[var(--accent)]' : 'w-8 bg-[var(--fg-faint)] group-hover:w-16 group-hover:bg-[var(--fg)]'
                    )}
                    aria-hidden="true"
                  />
                  <span
                    className={cn(
                      'label whitespace-nowrap transition-colors',
                      isActive ? 'text-[var(--fg)]' : 'text-[var(--fg-faint)] group-hover:text-[var(--fg)]'
                    )}
                  >
                    {t(RAIL_KEYS[item.key] ?? item.key)}
                  </span>
                </a>
              </li>
            )
          })}
        </ol>
      </nav>

      <div className="space-y-5">
        <ActionLink variant="line" href={getCvUrl(locale)} download rel="noopener" arrow="down">
          {tHero('ctaResume')}
        </ActionLink>
        <ul className="flex flex-wrap gap-x-5 gap-y-1">
          {profiles.map((profile) => (
            <li key={profile.href}>
              <a
                href={profile.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-10 items-center text-sm text-[var(--fg-soft)] transition-colors hover:text-[var(--accent)]"
              >
                {profile.label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
