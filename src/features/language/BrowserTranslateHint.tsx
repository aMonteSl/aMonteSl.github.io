'use client'

import { useEffect, useState } from 'react'
import { useTranslations } from '@/i18n'
import { getBrowserLanguages, hasSupportedLanguage } from './negotiate'

export const BROWSER_TRANSLATE_HINT_DISMISSED_KEY = 'browser-translate-hint-dismissed'

/**
 * One-line note for visitors whose browser languages include neither English nor Spanish:
 * the site is written in those two languages and their browser can translate it.
 * Rendered only after mount, so server and client markup never differ.
 */
export function BrowserTranslateHint() {
  const t = useTranslations('language')
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    try {
      if (window.localStorage.getItem(BROWSER_TRANSLATE_HINT_DISMISSED_KEY)) {
        return
      }
    } catch {
      // Storage unavailable: still show the hint once for this page view.
    }

    const languages = getBrowserLanguages()
    if (languages.length === 0 || hasSupportedLanguage(languages)) {
      return
    }

    // eslint-disable-next-line react-hooks/set-state-in-effect -- only the browser knows its language, after hydration
    setVisible(true)
  }, [])

  if (!visible) {
    return null
  }

  const dismiss = () => {
    setVisible(false)
    try {
      window.localStorage.setItem(BROWSER_TRANSLATE_HINT_DISMISSED_KEY, '1')
    } catch {
      // Ignore: the note simply reappears on the next visit.
    }
  }

  return (
    <div
      role="note"
      // On phones it sits above the floating menu button (56px + 16px gap + 16px margin); from sm it moves to the right corner.
      className="fixed start-4 end-4 z-40 bottom-[calc(5.5rem+env(safe-area-inset-bottom))] flex items-start gap-3 rounded-xl border border-[var(--accent)]/35 bg-[var(--surface)]/95 px-4 py-3 text-[13px] leading-snug text-[var(--fg-muted)] shadow-[0_18px_50px_rgba(0,0,0,0.35)] backdrop-blur-md sm:start-auto sm:end-6 sm:max-w-sm sm:bottom-[max(1.5rem,env(safe-area-inset-bottom))]"
    >
      <p className="min-w-0 flex-1">{t('browserHint')}</p>
      <button
        type="button"
        onClick={dismiss}
        aria-label={t('dismiss')}
        className="-me-2 -mt-2 inline-flex size-10 shrink-0 items-center justify-center rounded-md text-base leading-none text-[var(--fg-muted)] transition-colors hover:text-[var(--fg)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
      >
        <span aria-hidden="true">&times;</span>
      </button>
    </div>
  )
}
