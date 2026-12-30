'use client'

import { useTranslations } from 'next-intl'
import { motion } from 'framer-motion'
import { ArrowRightIcon, EmailIcon, GitHubIcon, GoogleScholarIcon, LinkedInIcon, OrcidIcon, SectionHeader, SectionShell } from '@/components/ui'
import { EASING, DURATION, revealOnScroll } from '@/lib/motion'
import { LINKS } from '@/lib/constants'
import { useEmailCopyFeedback } from '@/lib/hooks/useEmailCopyFeedback'

export function ContactCTASection() {
  const t = useTranslations('contact')
  const tNav = useTranslations('nav')
  const { copiedEmail, copyEmail } = useEmailCopyFeedback()

  return (
    <SectionShell
      id="contact"
      size="full"
      className="flex min-h-[calc(100svh-4rem)] flex-col"
      innerClassName="flex flex-1 flex-col justify-between"
    >
      <SectionHeader
        kicker={t('kicker')}
        title={t('title')}
        subtitle={t('subtitle')}
        align="left"
        size="display"
      />

      <div>
        <div className="border-t border-[var(--copper)]/40">
          <div
            className="grid gap-8 pt-6 sm:pt-8 lg:grid-cols-[1.4fr_0.6fr] lg:items-end"
            {...revealOnScroll()}
          >
            <div className="min-w-0">
              <p className="text-base font-medium text-[var(--success)]">{t('availabilityLabel')}</p>

              <p className="mt-5 max-w-3xl text-balance text-xl font-medium leading-snug tracking-tight text-[var(--fg)] sm:text-2xl lg:text-4xl lg:leading-tight">
                {t('available')}
              </p>

              <div className="mt-7">
                <motion.a
                  href={LINKS.email}
                  onClick={copyEmail}
                  className="group inline-flex min-h-12 w-full items-center justify-center gap-3 rounded-xl border border-[var(--accent)]/35 bg-[var(--accent)] px-5 py-3 text-sm font-semibold text-[#120d0b] transition-colors hover:bg-[var(--fg)] sm:w-auto"
                  whileHover={{ y: -2, scale: 1.01 }}
                  transition={{ duration: DURATION.fast, ease: EASING }}
                >
                  <EmailIcon className="h-4 w-4" />
                  <span>{t('cta')}</span>
                  <ArrowRightIcon className="h-4 w-4 transition-transform group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5" />
                </motion.a>
                <p
                  aria-live="polite"
                  className={`mt-3 min-h-4 text-xs font-medium text-[var(--accent)] transition-opacity ${copiedEmail ? 'opacity-100' : 'opacity-0'}`}
                >
                  {tNav('emailCopied')}
                </p>
              </div>
            </div>

            {/* The margin is the room of the "copied" note, so the icons line up with the button */}
            <div className="min-w-0 lg:mb-7 lg:justify-self-end">
              <p className="text-sm text-[var(--fg-soft)] first-letter:uppercase">
                {t('or')}
              </p>
              <div className="-ms-3 mt-2 flex">
                <motion.a
                  href={LINKS.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex size-12 items-center justify-center text-[var(--fg-muted)] transition-colors hover:text-[var(--fg)]"
                  whileHover={{ y: -2 }}
                  transition={{ duration: DURATION.fast, ease: EASING }}
                  aria-label="GitHub"
                >
                  <GitHubIcon className="h-5 w-5" />
                </motion.a>
                <motion.a
                  href={LINKS.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex size-12 items-center justify-center text-[var(--fg-muted)] transition-colors hover:text-[var(--fg)]"
                  whileHover={{ y: -2 }}
                  transition={{ duration: DURATION.fast, ease: EASING }}
                  aria-label="LinkedIn"
                >
                  <LinkedInIcon className="h-5 w-5" />
                </motion.a>
                <motion.a
                  href={LINKS.orcid}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex size-12 items-center justify-center text-[var(--fg-muted)] transition-colors hover:text-[var(--fg)]"
                  whileHover={{ y: -2 }}
                  transition={{ duration: DURATION.fast, ease: EASING }}
                  aria-label="ORCID"
                >
                  <OrcidIcon className="h-5 w-5" />
                </motion.a>
                <motion.a
                  href={LINKS.googleScholar}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex size-12 items-center justify-center text-[var(--fg-muted)] transition-colors hover:text-[var(--fg)]"
                  whileHover={{ y: -2 }}
                  transition={{ duration: DURATION.fast, ease: EASING }}
                  aria-label="Google Scholar"
                >
                  <GoogleScholarIcon className="h-5 w-5" />
                </motion.a>
                <motion.a
                  href={LINKS.email}
                  onClick={copyEmail}
                  className="inline-flex size-12 items-center justify-center text-[var(--fg-muted)] transition-colors hover:text-[var(--fg)]"
                  whileHover={{ y: -2 }}
                  transition={{ duration: DURATION.fast, ease: EASING }}
                  aria-label={t('email')}
                >
                  <EmailIcon className="h-5 w-5" />
                </motion.a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </SectionShell>
  )
}
