/**
 * A desk lamp hanging above the reading column: a warm source at the top edge,
 * a soft beam opening downwards and a pool of light where it lands. It is fixed,
 * so the light stays with the reader all the way down the page.
 */
export function DeskLamp() {
  return (
    <div aria-hidden="true" className="desk-lamp pointer-events-none fixed inset-0 -z-[1] overflow-hidden">
      <div className="desk-lamp__beam" />
      <div className="desk-lamp__pool" />
      <div className="desk-lamp__source" />
    </div>
  )
}
