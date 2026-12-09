'use client'

import type { ComponentType } from 'react'
import { useTranslations } from 'next-intl'
import { motion } from 'framer-motion'
import { ArrowRightIcon, EmailIcon, GitHubIcon, GoogleScholarIcon, LinkedInIcon, OrcidIcon, SectionHeader, SectionShell } from '@/components/ui'
import { fadeInUp } from '@/lib/motion'
import { LINKS } from '@/lib/constants'
import { useEmailCopyFeedback } from '@/lib/hooks/useEmailCopyFeedback'

const EMAIL_ADDRESS = LINKS.email.replace('mailto:', '')

const PROFILES: Array<{ name: string; handle: string; href: string; Icon: ComponentType<{ className?: string }> }> = [
  { name: 'GitHub', handle: 'aMonteSl', href: LINKS.github, Icon: GitHubIcon },
  { name: 'LinkedIn', handle: 'adrianmonteslinares', href: LINKS.linkedin, Icon: LinkedInIcon },
  { name: 'ORCID', handle: '0009-0003-7538-0490', href: LINKS.orcid, Icon: OrcidIcon },
  { name: 'Google Scholar', handle: 'Adrián Montes Linares', href: LINKS.googleScholar, Icon: GoogleScholarIcon },
]

/**
 * Contact as a colophon: the address itself is the call to action, and every
 * profile is a named row (no icon grids), so recruiters see where each link goes.
 */
export function ContactCTASection() {
  const t = useTranslations('contact')
  const tNav = useTranslations('nav')
  const { copiedEmail, copyEmail } = useEmailCopyFeedback()

  return (
    <SectionShell id="contact">
      <SectionHeader kicker={t('kicker')} title={t('title')} subtitle={t('subtitle')} align="left" />

      <div className="mx-auto grid max-w-6xl gap-14 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-16">
        <motion.div {...fadeInUp()} className="min-w-0">
          <p className="inline-flex items-center gap-2.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--fg-muted)]">
            <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[var(--success)] shadow-[0_0_10px_rgba(111,198,160,0.7)]" />
            {t('availabilityLabel')}
          </p>

          <p className="mt-5 max-w-[46ch] text-[0.9375rem] leading-relaxed text-[var(--fg-muted)] sm:text-base">
            {t('available')}
          </p>

          {/* The address is the call to action; clicking also copies it */}
          <a
            href={`${LINKS.email}?subject=Contact%20-%20Adrian%20Montes%20Linares`}
            onClick={copyEmail}
            aria-label={t('cta')}
            className="group mt-8 inline-flex max-w-full flex-col gap-2"
          >
            <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--accent)]">{t('cta')}</span>
            <span className="relative break-all text-[1.375rem] font-semibold tracking-[-0.02em] text-[var(--fg)] transition-colors duration-300 group-hover:text-[var(--accent)] xs:break-normal sm:text-[1.75rem] lg:text-[2rem]">
              {EMAIL_ADDRESS}
              <span aria-hidden="true" className="absolute -bottom-1.5 left-0 h-px w-full origin-left scale-x-[0.18] bg-[var(--accent)] transition-transform duration-500 ease-[var(--ease)] group-hover:scale-x-100" />
            </span>
          </a>
          <p aria-live="polite" className={`mt-4 min-h-4 text-xs font-medium text-[var(--accent)] transition-opacity ${copiedEmail ? 'opacity-100' : 'opacity-0'}`}>
            {tNav('emailCopied')}
          </p>
        </motion.div>

        <motion.div {...fadeInUp(0.08)} className="min-w-0">
          <p className="border-b border-[var(--accent)]/40 pb-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--fg-muted)]/75">
            {t('or')}
          </p>
          <ul>
            {PROFILES.map(({ name, handle, href, Icon }) => (
              <li key={name}>
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex min-h-14 items-center gap-4 border-b border-[var(--border)]/60 py-3 transition-colors duration-300 hover:border-[var(--accent)]/40"
                >
                  <Icon className="h-[1.125rem] w-[1.125rem] shrink-0 text-[var(--fg-muted)] transition-colors duration-300 group-hover:text-[var(--accent)]" />
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-semibold text-[var(--fg)]">{name}</span>
                    <span className="block truncate text-xs text-[var(--fg-muted)]/70" translate="no">{handle}</span>
                  </span>
                  <ArrowRightIcon className="h-4 w-4 shrink-0 -rotate-45 text-[var(--fg-muted)]/50 transition-[transform,color] duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--accent)]" />
                </a>
              </li>
            ))}
            <li>
              <a
                href={LINKS.email}
                onClick={copyEmail}
                className="group flex min-h-14 items-center gap-4 border-b border-[var(--border)]/60 py-3 transition-colors duration-300 hover:border-[var(--accent)]/40"
              >
                <EmailIcon className="h-[1.125rem] w-[1.125rem] shrink-0 text-[var(--fg-muted)] transition-colors duration-300 group-hover:text-[var(--accent)]" />
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold text-[var(--fg)]">{t('email')}</span>
                  <span className="block truncate text-xs text-[var(--fg-muted)]/70">{EMAIL_ADDRESS}</span>
                </span>
                <ArrowRightIcon className="h-4 w-4 shrink-0 text-[var(--fg-muted)]/50 transition-[transform,color] duration-300 group-hover:translate-x-0.5 group-hover:text-[var(--accent)]" />
              </a>
            </li>
          </ul>
        </motion.div>
      </div>
    </SectionShell>
  )
}
