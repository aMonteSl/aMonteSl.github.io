/** Rough advance of each glyph of Inter Semibold, in em */
function glyphWidth(glyph: string) {
  if (/[ .,:'’iíljIt·]/.test(glyph)) return 0.31
  if (/[frJ]/.test(glyph)) return 0.41
  if (/[mwMW]/.test(glyph)) return 0.93
  if (/[A-ZÁÉÍÓÚÑÀÂÇÈÊËÎÏÔÙÛ]/.test(glyph)) return 0.75
  return 0.62
}

/** The other scripts are set without tracking (globals.css) and in fonts of their own */
function otherScriptWidth(glyph: string) {
  if (/[\u3000-\u9fff\uff00-\uffef]/.test(glyph)) return 1.02
  if (/\p{Mn}/u.test(glyph)) return 0
  if (/\p{Script=Devanagari}/u.test(glyph)) return 0.66
  if (/\p{Script=Arabic}/u.test(glyph)) return 0.56
  return null
}

/** Tracking of the display type (`.display-title` in globals.css) */
const TRACKING = -0.045

/**
 * Estimated width of a line of display type, in em. It errs a little on the wide side, so a title
 * sized with it fills its column without overflowing, and it works in the server's HTML.
 */
export function estimateWidth(text: string) {
  return [...text].reduce((width, glyph) => width + (otherScriptWidth(glyph) ?? glyphWidth(glyph) + TRACKING), 0)
}

/**
 * Gap that Inter Semibold leaves to the left of a capital, in em. At display size it shows, so a
 * title is pulled back by it to start in line with the text around it.
 */
export function sideBearing(text: string) {
  const first = text.normalize('NFD').charAt(0)
  if (/[BDEFHIKLMNPRU]/.test(first)) return 0.0625
  if (/[CGOQZ]/.test(first)) return 0.045
  if (/[JST]/.test(first)) return 0.03
  if (/[AVWXY]/.test(first)) return 0.015
  return 0
}
