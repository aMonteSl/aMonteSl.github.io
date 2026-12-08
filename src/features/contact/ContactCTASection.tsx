'use client'

import { useTranslations } from 'next-intl'
import { ActionLink, Label } from '@/components/ui/sheet'
import { LINKS } from '@/lib/constants'
import { useEmailCopyFeedback } from '@/lib/hooks/useEmailCopyFeedback'

/** Closing spread: the address set as the largest type on the page */
export function ContactCTASection() {
  const t = useTranslations('contact')
  const tNav = useTranslations('nav')
  const { copiedEmail, copyEmail, emailAddress } = useEmailCopyFeedback()
  const [user, domain] = emailAddress.split('@')

  const elsewhere = [
    { label: 'GitHub', handle: '@aMonteSl', href: LINKS.github },
    { label: 'LinkedIn', handle: 'adrianmonteslinares', href: LINKS.linkedin },
    { label: 'ORCID', handle: '0009-0003-7538-0490', href: LINKS.orcid },
    { label: 'Google Scholar', handle: 'Adrián Montes Linares', href: LINKS.googleScholar },
  ]

  return (
    <section id="contact" aria-labelledby="contact-title" className="relative py-16 sm:py-20 lg:py-24">
      <div className="mx-auto w-full max-w-[90rem] px-gutter">
        <div data-reveal className="grid grid-cols-12 gap-x-4 gap-y-6 border-t border-[var(--rule-strong)] pt-5 sm:gap-x-6">
          <div className="col-span-12 lg:col-span-3">
            <Label>
              <span className="display text-base normal-case italic tracking-normal text-[var(--accent)]">VII</span>
              <span className="mx-2 text-[var(--fg-faint)]">·</span>
              {t('kicker')}
            </Label>
          </div>
          <div className="col-span-12 lg:col-span-9">
            <h2 id="contact-title" className="display text-[clamp(2.75rem,7.5vw,6.5rem)] text-[var(--fg)]">
              {t('title')}
            </h2>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-[var(--fg-muted)] sm:text-lg">
              {t('subtitle')} {t('available')}
            </p>
          </div>
        </div>

        <div data-reveal className="mt-16 sm:mt-20">
          <Label as="p">{t('writeTo')}</Label>
          <a
            href={`${LINKS.email}?subject=Contact%20-%20Adrian%20Montes%20Linares`}
            className="group mt-3 block break-words"
          >
            <span className="display block text-[clamp(2.4rem,8.4vw,8.5rem)] leading-[0.95] text-[var(--fg)] transition-colors group-hover:text-[var(--accent)]">
              {user}
              <span className="italic text-[var(--accent)] group-hover:text-[var(--fg)]">@</span>
              <wbr />
              {domain}
            </span>
          </a>
          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3 border-b border-[var(--rule-strong)] pb-8">
            <ActionLink variant="solid" href={`${LINKS.email}?subject=Contact%20-%20Adrian%20Montes%20Linares`}>
              {t('cta')}
            </ActionLink>
            <button
              type="button"
              onClick={copyEmail}
              className="inline-flex min-h-11 items-center gap-2 caps text-[0.75rem] text-[var(--fg-muted)] transition-colors hover:text-[var(--accent)]"
            >
              <span aria-hidden="true">⧉</span>
              {t('copy')}
            </button>
            <span aria-live="polite" className="label text-[var(--success)]">
              {copiedEmail ? tNav('emailCopied') : null}
            </span>
            <span className="label ml-auto flex items-center gap-2">
              <span className="signal-pulse inline-block h-1.5 w-1.5 bg-[var(--success)]" aria-hidden="true" />
              {t('availabilityLabel')}
            </span>
          </div>
        </div>

        <div data-reveal className="mt-10 grid grid-cols-12 gap-x-4 sm:gap-x-6">
          <Label as="h3" className="col-span-12 mb-4 lg:col-span-3">{t('elsewhere')}</Label>
          <ul className="col-span-12 lg:col-span-9">
            {elsewhere.map((link) => (
              <li key={link.href} className="border-b border-[var(--rule)]">
                <a
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group grid min-h-14 grid-cols-[minmax(0,1fr)_auto] items-center gap-4 py-3 sm:grid-cols-[12rem_minmax(0,1fr)_auto]"
                >
                  <span className="text-lg text-[var(--fg)] transition-colors group-hover:text-[var(--accent)]">{link.label}</span>
                  <span className="hidden truncate caps text-xs text-[var(--fg-soft)] sm:block" translate="no">{link.handle}</span>
                  <span className="text-[var(--fg-faint)] transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[var(--accent)]" aria-hidden="true">↗</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
