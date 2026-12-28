const FOCUSABLE_SELECTOR =
  'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'

/** Keeps Tab / Shift+Tab cycling inside a modal container. */
/** Keeps Tab going round inside an open dialog */
export function trapTabWithin(container: HTMLElement, event: KeyboardEvent) {
  const focusable = Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR))
  if (focusable.length === 0) return

  const first = focusable[0]
  const last = focusable[focusable.length - 1]
  const active = document.activeElement
  const focusIsInside = container.contains(active)

  if (event.shiftKey) {
    if (active === first || !focusIsInside) {
      event.preventDefault()
      last.focus()
    }
  } else if (active === last || !focusIsInside) {
    event.preventDefault()
    first.focus()
  }
}
