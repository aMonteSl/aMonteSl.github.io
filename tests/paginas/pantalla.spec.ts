import type { Page } from '@playwright/test'
import { expect, test } from '../utils/base'

// La portada y los proyectos ocupan toda la pantalla: los títulos van de borde a borde sin salirse

/** Parte del ancho disponible que ocupa el texto, y si algo se sale de la pantalla */
const ocupa = (page: Page, titulo: string) =>
  page.locator(titulo).evaluate((elemento) => {
    const texto = document.createRange()
    texto.selectNodeContents(elemento)
    return texto.getBoundingClientRect().width / elemento.getBoundingClientRect().width
  })

const desborda = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth)

for (const ruta of ['/', '/es/']) {
  test(`los títulos de ${ruta} llenan el ancho sin desbordar`, async ({ page }) => {
    await page.goto(ruta, { waitUntil: 'networkidle' })
    expect(await ocupa(page, '#home h1')).toBeGreaterThan(0.95)
    expect(await ocupa(page, '#home h1')).toBeLessThanOrEqual(1)
    expect(await ocupa(page, '#projects h2')).toBeLessThanOrEqual(1)
    expect(await desborda(page)).toBe(false)
  })
}

test.describe('con animaciones', () => {
  test.use({ contextOptions: { reducedMotion: 'no-preference' } })

  test('el título de proyectos se queda fijo y Code-XR lo tapa entero al subir', async ({ page }) => {
    await page.goto('/es/', { waitUntil: 'networkidle' })
    const titulo = page.locator('#projects .pinned-title')
    const tarjeta = page.locator('#projects article').first()
    const cajas = async () => ({ titulo: (await titulo.boundingBox())!, tarjeta: (await tarjeta.boundingBox())! })

    await tarjeta.evaluate((el) => window.scrollBy({ top: el.getBoundingClientRect().top - innerHeight * 0.3, behavior: 'instant' }))
    await expect.poll(async () => Math.round((await cajas()).titulo.y / page.viewportSize()!.height * 100)).toBe(12)

    await tarjeta.evaluate((el) => window.scrollBy({ top: el.getBoundingClientRect().top - 10, behavior: 'instant' }))
    await expect(tarjeta).not.toHaveAttribute('data-reveal')
    const { titulo: t, tarjeta: c } = await cajas()
    expect(c.y).toBeLessThanOrEqual(t.y)
    expect(c.y + c.height).toBeGreaterThanOrEqual(t.y + t.height)
  })
})
