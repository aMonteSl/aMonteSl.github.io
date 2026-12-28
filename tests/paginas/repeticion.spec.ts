import type { Page } from '@playwright/test'
import { asentar, expect, recorrer, test } from '../utils/base'

// Al subir, las animaciones se rearman cuando ya han salido por debajo de la pantalla, y al bajar se repiten

const saltar = async (page: Page, y: number | 'final') => {
  await page.evaluate((y) => window.scrollTo({ top: y === 'final' ? document.documentElement.scrollHeight : y, behavior: 'instant' }), y)
  await asentar(page)
}

/** Lleva el borde de arriba de la sección a esa altura de la pantalla, poco a poco */
const llevar = (page: Page, seccion: string, altura: number) =>
  page.locator(seccion).evaluate(async (el, altura) => {
    const destino = Math.round(el.getBoundingClientRect().top + window.scrollY - innerHeight * altura)
    while (window.scrollY !== destino) {
      const antes = window.scrollY
      window.scrollTo({ top: antes + Math.max(-160, Math.min(160, destino - antes)), behavior: 'instant' })
      await new Promise((listo) => requestAnimationFrame(listo))
      if (window.scrollY === antes) break
    }
  }, altura)

const ocultos = (page: Page, seccion: string) => page.locator(`${seccion} [data-reveal="hidden"]`)

test.describe('con animaciones', () => {
  test.use({ contextOptions: { reducedMotion: 'no-preference' } })

  test('una sección se rearma al salir entera por abajo y se repite al bajar', async ({ page }) => {
    await page.goto('/es/', { waitUntil: 'networkidle' })
    await recorrer(page)
    await saltar(page, 'final')
    await expect(page.locator('[data-reveal]')).toHaveCount(0)

    for (const seccion of ['#contact', '#certifications', '#testimonials', '#skills', '#projects']) {
      // Mientras asoma algo de ella, sigue entera
      await llevar(page, seccion, 0.9)
      await page.waitForTimeout(100)
      expect.soft(await ocultos(page, seccion).count(), seccion).toBe(0)
      await llevar(page, seccion, 1.1)
      await expect.poll(() => ocultos(page, seccion).count(), seccion).toBeGreaterThan(0)
    }

    await llevar(page, '#skills', 0.2)
    await expect(page.locator('#skills h2').locator('..')).not.toHaveAttribute('data-reveal', 'hidden')
  })

  test('llegando desde abajo todo está ya en su sitio', async ({ page }) => {
    await page.goto('/es/', { waitUntil: 'networkidle' })
    await saltar(page, 'final')
    await expect(page.locator('[data-reveal]')).toHaveCount(0)
    await expect(page.locator('[data-scatter]')).toHaveCount(0)
    await expect(page.locator('.journey-row:not([data-row=""])')).toHaveCount(0)
  })

  test('la línea de la trayectoria se recoge al subir sin tocar lo que se lee', async ({ page }) => {
    await page.goto('/es/', { waitUntil: 'networkidle' })
    await saltar(page, 'final')
    await llevar(page, '.journey-log', 0.3)
    const filas = page.locator('.journey-row')
    const estado = () =>
      filas.evaluateAll((lista) => {
        const alto = (fila: Element) => fila.getBoundingClientRect().top / innerHeight
        const ocultas = lista.filter((fila) => (fila as HTMLElement).dataset.row === 'pending')
        return { ocultas: ocultas.length, masAlta: Math.min(...ocultas.map(alto)) }
      })
    await expect.poll(async () => (await estado()).ocultas).toBeGreaterThan(0)
    expect((await estado()).masAlta).toBeGreaterThan(0.85)

    await llevar(page, '.journey-log', 1.2)
    await expect.poll(async () => (await estado()).ocultas).toBe(await filas.count())
    await saltar(page, 'final')
    expect((await estado()).ocultas).toBe(0)
  })

  test('la portada no repite su entrada', async ({ page }) => {
    await page.goto('/es/', { waitUntil: 'networkidle' })
    await recorrer(page)
    await saltar(page, 'final')
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
    await page.waitForTimeout(150)
    await expect(page.locator('#home [data-reveal]')).toHaveCount(0)
    const entradas = await page.evaluate(() =>
      document.getAnimations().filter((a) => a instanceof CSSAnimation && a.animationName.startsWith('hero-') && a.playState === 'running').length,
    )
    expect(entradas).toBe(0)
  })
})

test('con movimiento reducido no se esconde nada al subir', async ({ page }) => {
  await page.goto('/es/', { waitUntil: 'networkidle' })
  await saltar(page, 'final')
  await saltar(page, 0)
  await expect(page.locator('[data-reveal], [data-scatter], [data-lit], .journey-row:not([data-row=""])')).toHaveCount(0)
})
