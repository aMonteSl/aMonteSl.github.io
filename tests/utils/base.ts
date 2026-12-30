import { test as base, expect, type Page } from '@playwright/test'

export { expect }

export const HOY = new Date('2026-12-27T12:00:00+01:00')

/** Como `test`, pero falla si la página da errores de JavaScript o no encuentra algún archivo propio. */
export const test = base.extend<{ sinErrores: void; preferencia: 'pagina' | 'es' | 'en' | null }>({
  /** Idioma ya elegido por el visitante; `pagina` es el de la página que se abre y `null`, una primera visita */
  preferencia: ['pagina', { option: true }],
  sinErrores: [
    async ({ page, baseURL, preferencia }, use) => {
      const errores: string[] = []
      page.on('pageerror', (error) => errores.push(`Error de JavaScript: ${error.message}`))
      page.on('console', (mensaje) => {
        if (mensaje.type() === 'error') errores.push(`Error en consola: ${mensaje.text()}`)
      })
      page.on('response', (respuesta) => {
        if (respuesta.status() >= 400) errores.push(`${respuesta.status()} en ${respuesta.url()}`)
      })

      // Los tests no dependen de servicios externos (los vídeos de YouTube se sustituyen por una página vacía)
      await page.route(
        (url) => url.origin !== baseURL,
        (ruta) => ruta.fulfill({ contentType: 'text/html', body: '' }),
      )
      await page.clock.setFixedTime(HOY)
      if (preferencia) {
        await page.addInitScript((idioma) => {
          if (localStorage.getItem('preferred-locale')) return
          const deLaPagina = location.pathname.match(/^\/([a-z]{2})\//)?.[1] ?? 'en'
          localStorage.setItem('preferred-locale', idioma === 'pagina' ? deLaPagina : idioma)
        }, preferencia)
      }

      await use()
      expect(errores, 'La página no debe dar errores').toEqual([])
    },
    { auto: true },
  ],
})

/** Abre la página y la recorre entera, para que aparezca lo que solo se muestra al llegar a ello. */
export async function abrir(page: Page, ruta: string) {
  await page.goto(ruta, { waitUntil: 'networkidle' })
  await recorrer(page)
}

/** Baja por toda la página y, si no se dice otra cosa, vuelve arriba */
export async function recorrer(page: Page, { volver = true } = {}) {
  await page.evaluate(async (volver) => {
    // Dos fotogramas dibujados garantizan que la página se entera de cada parada, aunque el equipo vaya cargado
    const fotograma = () => new Promise((listo) => requestAnimationFrame(listo))
    const pausa = async () => {
      await fotograma()
      await fotograma()
      await new Promise((listo) => setTimeout(listo, 80))
    }
    const salto = window.innerHeight * 0.5
    for (let y = 0; y < document.documentElement.scrollHeight; y += salto) {
      window.scrollTo({ top: y, behavior: 'instant' })
      await pausa()
    }
    if (volver) window.scrollTo({ top: 0, behavior: 'instant' })
    await document.fonts.ready
  }, volver)
  await asentar(page)
}

/** Espera a que terminen las animaciones en curso; las que se repiten sin fin no cuentan. */
export async function asentar(page: Page) {
  // Margen para las que empiezan con retraso
  await page.waitForTimeout(900)
  await page.waitForFunction(() =>
    document
      .getAnimations()
      .every((animacion) => animacion.playState !== 'running' || animacion.effect?.getTiming().iterations === Infinity),
  )
}
