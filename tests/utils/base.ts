import { test as base, expect, type Page } from '@playwright/test'

export { expect }

export const HOY = new Date('2026-12-27T12:00:00+01:00')

/** Como `test`, pero falla si la página da errores de JavaScript o no encuentra algún archivo propio. */
export const test = base.extend<{ sinErrores: void; preferencia: 'es' | 'en' | null }>({
  /** Idioma ya elegido por el visitante; `null` simula una primera visita */
  preferencia: ['es', { option: true }],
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
          if (!localStorage.getItem('preferred-locale')) localStorage.setItem('preferred-locale', idioma)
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

export async function recorrer(page: Page) {
  await page.evaluate(async () => {
    const pausa = () => new Promise((listo) => setTimeout(listo, 60))
    const salto = window.innerHeight * 0.6
    for (let y = 0; y < document.documentElement.scrollHeight; y += salto) {
      window.scrollTo({ top: y, behavior: 'instant' })
      await pausa()
    }
    window.scrollTo({ top: 0, behavior: 'instant' })
    await document.fonts.ready
  })
  // Lo que tarda en terminar la última entrada (0,55 s más retrasos)
  await page.waitForTimeout(900)
}
