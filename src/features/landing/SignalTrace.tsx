/**
 * The hero's signature: a flat carrier line that turns into a square wave
 * spelling "AML" in ASCII (0x41 0x4D 0x4C), drawn the way a scope shows bits.
 */
const BITS = ['01000001', '01001101', '01001100']
const START = 340
const BIT_WIDTH = 22
const HIGH = 8
const LOW = 40

function buildPath(): string {
  const bits = BITS.join('')
  let x = START
  let level = LOW
  let d = `M0 ${LOW} H${START}`

  for (const bit of bits) {
    const target = bit === '1' ? HIGH : LOW
    if (target !== level) {
      d += ` V${target}`
      level = target
    }
    x += BIT_WIDTH
    d += ` H${x}`
  }

  if (level !== LOW) d += ` V${LOW}`
  return `${d} H1200`
}

const PATH = buildPath()

export function SignalTrace({ label }: { label: string }) {
  const byteWidth = BIT_WIDTH * 8

  return (
    <div className="mx-auto mt-10 w-full max-w-[90rem] px-gutter pb-6 sm:mt-14" aria-hidden="true">
      <svg viewBox="0 0 1200 56" preserveAspectRatio="none" className="h-10 w-full overflow-visible sm:h-12">
        <path d={PATH} fill="none" stroke="var(--rule-strong)" strokeWidth="1" vectorEffect="non-scaling-stroke" />
        <path d={PATH} fill="none" stroke="var(--accent)" strokeWidth="1.25" vectorEffect="non-scaling-stroke" className="signal-trace" />
        {BITS.map((byte, index) => (
          <line
            key={byte + index}
            x1={START + byteWidth * index}
            x2={START + byteWidth * index}
            y1="0"
            y2="56"
            stroke="var(--rule)"
            vectorEffect="non-scaling-stroke"
          />
        ))}
      </svg>
      <div className="label mt-2 flex justify-between gap-4">
        <span>{label}</span>
        <span className="hidden sm:inline">0x41 0x4D 0x4C</span>
        <span>CH1 · 2.4 s</span>
      </div>
    </div>
  )
}
