// Se carga con `node --require` durante el build de los tests: la web se genera siempre como si
// fuera el mismo día, así que la trayectoria y el año del pie no cambian de una ejecución a otra.
const RealDate = Date
const desfase = new RealDate('2026-12-27T12:00:00+01:00').getTime() - RealDate.now()

globalThis.Date = class extends RealDate {
  constructor(...args) {
    if (args.length === 0) super(RealDate.now() + desfase)
    else super(...args)
  }

  static now() {
    return RealDate.now() + desfase
  }
}
