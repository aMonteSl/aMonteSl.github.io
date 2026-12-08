'use client'

import { useTranslations } from 'next-intl'
import { ActionLink, ArrowGlyph } from '@/components/ui/sheet'
import { LINKS } from '@/lib/constants'
import { useEmailCopyFeedback } from '@/lib/hooks/useEmailCopyFeedback'

/** Closing card: the address in serif, with the other profiles underneath */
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
    <section id="contact" aria-labelledby="contact-title" className="scroll-mt-24 py-16 sm:py-20 lg:py-24">
      <div data-reveal className="glass relative isolate overflow-hidden rounded-3xl p-6 sm:p-10">
        <div
          className="pointer-events-none absolute -right-24 -top-24 -z-10 h-80 w-80 rounded-full bg-[radial-gradient(closest-side,rgba(220,162,147,0.22),transparent)] blur-2xl"
          aria-hidden="true"
        />
        <p className="label text-[var(--accent)]">{t('kicker')}</p>
        <h2 id="contact-title" className="display mt-3 text-[clamp(2.4rem,4.4vw,3.6rem)] text-[var(--fg)]">
          {t('title')}
        </h2>
        <p className="mt-4 max-w-xl text-base leading-relaxed text-[var(--fg-muted)]">
          {t('subtitle')} {t('available')}
        </p>

        <a href={`${LINKS.email}?subject=Contact%20-%20Adrian%20Montes%20Linares`} className="group mt-10 block break-words">
          <span className="label block">{t('writeTo')}</span>
          <span className="display mt-2 block text-[clamp(1.9rem,4.6vw,3.4rem)] leading-tight text-[var(--fg)] transition-colors group-hover:text-[var(--accent)]">
            {user}
            <span className="italic text-[var(--accent)] group-hover:text-[var(--fg)]">@</span>
            <wbr />
            {domain}
          </span>
        </a>

        <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
          <ActionLink variant="solid" href={`${LINKS.email}?subject=Contact%20-%20Adrian%20Montes%20Linares`}>
            {t('cta')}
          </ActionLink>
          <button
            type="button"
            onClick={copyEmail}
            className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[var(--rule-strong)] px-5 text-sm font-medium text-[var(--fg)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
          >
            {t('copy')}
          </button>
          <span aria-live="polite" className="text-sm text-[var(--success)]">
            {copiedEmail ? tNav('emailCopied') : null}
          </span>
        </div>

        <p className="mt-8 flex items-center gap-2 text-sm text-[var(--fg-soft)]">
          <span className="h-1.5 w-1.5 rounded-full bg-[var(--success)]" aria-hidden="true" />
          {t('availabilityLabel')}
        </p>
      </div>

      <div data-reveal className="mt-10">
        <h3 className="label">{t('elsewhere')}</h3>
        <ul className="mt-3 grid gap-x-6 sm:grid-cols-2">
          {elsewhere.map((link) => (
            <li key={link.href} className="border-b border-[var(--rule)]">
              <a
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex min-h-14 items-center justify-between gap-4 py-3"
              >
                <span>
                  <span className="block text-[0.95rem] text-[var(--fg)] transition-colors group-hover:text-[var(--accent)]">{link.label}</span>
                  <span className="block truncate text-xs text-[var(--fg-soft)]" translate="no">{link.handle}</span>
                </span>
                <ArrowGlyph direction="up-right" className="text-[var(--fg-faint)] group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[var(--accent)]" />
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
