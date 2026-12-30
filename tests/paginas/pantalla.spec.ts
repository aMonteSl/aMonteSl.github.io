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
    for (const seccion of ['profile', 'projects', 'skills', 'testimonials', 'certifications', 'contact']) {
      expect.soft(await ocupa(page, `#${seccion} h2`), `Título de ${seccion}`).toBeLessThanOrEqual(1)
    }
    expect(await desborda(page)).toBe(false)
  })
}

for (const ancho of [1100, 1440, 2233]) {
  test(`los textos en columnas quedan a la misma altura a ${ancho} px`, async ({ page }, info) => {
    test.skip(info.project.name !== 'escritorio', 'Solo hay columnas en pantallas anchas')
    await page.setViewportSize({ width: ancho, height: 1000 })
    await page.goto('/es/', { waitUntil: 'networkidle' })

    // «En resumen»: la lista de la izquierda acaba donde acaba el último párrafo
    const finLista = await page.locator('#profile ul').evaluate((el) => el.getBoundingClientRect().bottom)
    const finTexto = await page.getByText('Antes, en mis prácticas curriculares').evaluate((el) => el.getBoundingClientRect().bottom)
    expect(Math.abs(finLista - finTexto)).toBeLessThan(2)

    // Proyectos: los títulos de cada fila empiezan a la vez
    const alturas = await page.locator('#projects article h3').evaluateAll((els) => els.map((el) => el.getBoundingClientRect().top))
    expect(Math.abs(alturas[1] - alturas[2])).toBeLessThan(2)
    expect(Math.abs(alturas[3] - alturas[4])).toBeLessThan(2)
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

  test('la frase de «Sobre mí» se ilumina al bajar y solo se apaga al salir por abajo', async ({ page }) => {
    await page.goto('/es/', { waitUntil: 'networkidle' })
    const frase = page.locator('#profile p:has(.lit-word)')
    const luz = () => frase.evaluate((el) => (el.hasAttribute('data-lit') ? Number(el.style.getPropertyValue('--lit')) : 1))
    const llevarA = (altura: number) =>
      frase.evaluate((el, altura) => window.scrollBy({ top: el.getBoundingClientRect().top - innerHeight * altura, behavior: 'instant' }), altura)

    // La página puede estar aún arrancando
    await expect.poll(luz).toBe(0)
    await llevarA(0.6)
    await expect.poll(luz).toBeGreaterThan(0.1)
    expect(await luz()).toBeLessThan(1)
    await llevarA(0)
    await expect.poll(luz).toBe(1)
    await llevarA(0.6)
    await page.waitForTimeout(100)
    expect(await luz()).toBe(1)
    await llevarA(0.9)
    await expect.poll(luz).toBeLessThan(0.5)
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
    await expect.poll(luz).toBe(0)
  })

  test('las referencias que se apilan caben enteras en la pantalla', async ({ page }) => {
    await page.goto('/es/', { waitUntil: 'networkidle' })
    const cortadas = await page.locator('.stacked-panel').evaluateAll((paneles) =>
      paneles.filter((panel) => {
        const { position, top } = getComputedStyle(panel)
        return position === 'sticky' && panel.getBoundingClientRect().height + parseFloat(top) > innerHeight
      }).length,
    )
    expect(cortadas).toBe(0)
  })

  test('el título de la trayectoria acompaña al registro en pantallas anchas', async ({ page }) => {
    await page.goto('/es/', { waitUntil: 'networkidle' })
    test.skip(page.viewportSize()!.width < 1024, 'En móvil y tableta el título va encima')
    await page.locator('#journey').evaluate((el) => window.scrollBy({ top: el.getBoundingClientRect().top + 800, behavior: 'instant' }))
    await expect(page.locator('#journey h2')).toBeInViewport({ ratio: 0.95 })
  })
})
