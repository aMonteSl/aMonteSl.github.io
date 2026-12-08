'use client'

import { Label } from '@/components/ui/sheet'
import { PageBar } from '@/features/navigation'
import { localizePath, useLocale, useTranslations } from '@/i18n'
import { USES_CATEGORIES, USES_ITEMS } from '@/content/uses'
import { useScrollReveal } from '@/lib/hooks/useScrollReveal'

/** The toolbox as an inventory: one ruled list per category */
export function UsesPageClient() {
  const t = useTranslations('uses')
  const { locale } = useLocale()
  useScrollReveal()

  return (
    <>
      <PageBar backHref={localizePath('/', locale)} backLabel={t('backHome')} title={t('title')} />

      <div className="mx-auto w-full max-w-[90rem] px-gutter pb-24 pt-10 sm:pt-14">
        <header className="grid grid-cols-12 gap-x-4 gap-y-6 sm:gap-x-6">
          <div className="rise col-span-12 lg:col-span-8">
            <Label as="p">
              <span className="text-[var(--accent)]">§ Uses</span>
              <span className="mx-2 text-[var(--fg-faint)]">/</span>
              {t('count', { count: USES_ITEMS.length })}
            </Label>
            <h1 className="display mt-5 text-[clamp(4rem,12vw,10rem)] text-[var(--fg)]">{t('title')}</h1>
          </div>
          <p className="rise col-span-12 self-end text-pretty text-base leading-relaxed text-[var(--fg-muted)] [animation-delay:120ms] sm:text-lg lg:col-span-4">
            {t('subtitle')}
          </p>
        </header>

        <div className="mt-16 space-y-14 sm:mt-24 sm:space-y-20">
          {USES_CATEGORIES.map((category, categoryIndex) => {
            const items = USES_ITEMS.filter((item) => item.category === category)

            return (
              <section
                key={category}
                data-reveal
                aria-labelledby={`uses-${category}`}
                className="grid grid-cols-12 gap-x-4 gap-y-4 border-t border-[var(--rule-strong)] pt-5 sm:gap-x-6"
              >
                <h2 id={`uses-${category}`} className="col-span-12 flex items-baseline gap-4 lg:col-span-4">
                  <span className="font-mono text-xs text-[var(--fg-faint)]">{String(categoryIndex + 1).padStart(2, '0')}</span>
                  <span className="display text-[clamp(2rem,3.4vw,3rem)] text-[var(--fg)]">{t(`categories.${category}`)}</span>
                </h2>
                <ul className="col-span-12 lg:col-span-8">
                  {items.map((item) => {
                    const body = (
                      <>
                        <span className="text-lg text-[var(--fg)] transition-colors group-hover:text-[var(--accent)]">{t(`items.${item.id}.name`)}</span>
                        <span className="text-sm leading-relaxed text-[var(--fg-muted)]">{t(`items.${item.id}.desc`)}</span>
                        <span className="hidden text-[var(--fg-faint)] group-hover:text-[var(--accent)] sm:block" aria-hidden="true">
                          {item.url ? '↗' : ''}
                        </span>
                      </>
                    )
                    const rowClass = 'group grid gap-1 py-4 sm:grid-cols-[14rem_minmax(0,1fr)_1.5rem] sm:items-baseline sm:gap-6'

                    return (
                      <li key={item.id} className="border-b border-[var(--rule)]">
                        {item.url ? (
                          <a href={item.url} target="_blank" rel="noopener noreferrer" className={rowClass}>
                            {body}
                          </a>
                        ) : (
                          <div className={rowClass}>{body}</div>
                        )}
                      </li>
                    )
                  })}
                </ul>
              </section>
            )
          })}
        </div>
      </div>
    </>
  )
}
