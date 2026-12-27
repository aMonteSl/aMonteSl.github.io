/** Rough advance of each glyph of Inter Semibold, in em */
function glyphWidth(glyph: string) {
  if (/[ .,:'’iíljIt·]/.test(glyph)) return 0.31
  if (/[frJ]/.test(glyph)) return 0.41
  if (/[mwMW]/.test(glyph)) return 0.93
  if (/[A-ZÁÉÍÓÚÑ]/.test(glyph)) return 0.75
  return 0.62
}

/** Tracking of the display type (`.display-title` in globals.css) */
const TRACKING = -0.045

/**
 * Estimated width of a line of display type, in em. It errs a little on the wide side, so a title
 * sized with it fills its column without overflowing, and it works in the server's HTML.
 */
export function estimateWidth(text: string) {
  return [...text].reduce((width, glyph) => width + glyphWidth(glyph) + TRACKING, 0)
}
