import type { Page } from '@playwright/test'
import { expect, test } from '../utils/base'
import { ETIQUETAS } from '../utils/rutas'

const irA = (page: Page, y: number) => page.evaluate((top) => window.scrollTo({ top, behavior: 'instant' }), y)

/** Dónde se ve cada parte viajera de la cabecera y dónde está su sitio en la barra lateral */
const posiciones = (page: Page) =>
  page.evaluate(() =>
    [...document.querySelectorAll<HTMLElement>('[data-nav-from]')].map((origen) => {
      const viajera = origen.firstElementChild!
      const destino = document.querySelector(`[data-nav-to="${origen.dataset.navFrom}"]`)!
      const centro = (el: Element) => {
        const { x, y, width, height } = el.getBoundingClientRect()
        return [x + width / 2, y + height / 2]
      }
      const [a, b, c] = [centro(viajera), centro(destino), centro(origen)]
      return {
        alDestino: Math.hypot(a[0] - b[0], a[1] - b[1]),
        alOrigen: Math.hypot(a[0] - c[0], a[1] - c[1]),
        opacidad: getComputedStyle(viajera).opacity,
      }
    }),
  )

test.describe('con animaciones', () => {
  test.use({ contextOptions: { reducedMotion: 'no-preference' } })

  test('la cabecera se pliega en la barra lateral y vuelve', async ({ page }, { project }) => {
    test.skip(project.name !== 'escritorio', 'La barra lateral solo existe en escritorio')
    await page.goto('/es/', { waitUntil: 'networkidle' })

    // Ir y volver a mitad de vuelo no puede dejar nada por el camino
    for (const y of [1500, 0, 1500]) {
      await irA(page, y)
      await page.waitForTimeout(250)
    }
    await expect.poll(async () => (await posiciones(page)).every(({ alDestino, opacidad }) => alDestino < 1 && opacidad === '0')).toBe(true)
    await expect(page.locator('header')).toHaveAttribute('inert')

    await irA(page, 0)
    await expect.poll(async () => (await posiciones(page)).every(({ alOrigen, opacidad }) => alOrigen < 0.5 && opacidad === '1')).toBe(true)
    await expect(page.locator('header')).not.toHaveAttribute('inert')
  })

  test('el botón flotante releva al menú de la cabecera', async ({ page }, { project }) => {
    test.skip(project.name === 'escritorio', 'En escritorio la navegación es la barra lateral')
    await page.goto('/es/', { waitUntil: 'networkidle' })
    const flotante = page.locator('button.fixed').and(page.getByRole('button', { name: ETIQUETAS.es.abrirMenu }))
    await irA(page, 1500)
    await expect(flotante).toHaveCSS('opacity', '1')
    await expect.poll(async () => (await flotante.boundingBox())?.x).toBeCloseTo(16, 0)

    // El resaltado del menú tiene que caer sobre la sección que se está leyendo
    await flotante.click()
    const menu = page.getByRole('dialog', { name: ETIQUETAS.es.menu })
    const alturaDe = async (selector: string) => (await menu.locator(selector).boundingBox())?.y ?? -1
    await expect.poll(async () => Math.abs(await alturaDe('[data-nav-highlight]') - await alturaDe('[aria-current=page]'))).toBeLessThan(1)
    await page.keyboard.press('Escape')
    await expect(menu).toBeHidden()

    await irA(page, 0)
    await expect(flotante).toHaveCount(0)
    await expect(page.locator('header')).toHaveCSS('opacity', '1')
  })
})

test('ir a «Sobre mí» desde la cabecera deja ya puesta la barra lateral', async ({ page }, { project }) => {
  test.skip(project.name !== 'escritorio', 'La barra lateral solo existe en escritorio')
  await page.goto('/es/', { waitUntil: 'networkidle' })
  await page.locator('header').getByRole('button').nth(1).click()
  await expect(page.locator('header')).toHaveAttribute('inert')
  await expect(page.locator('aside').getByRole('button').nth(2)).toHaveAttribute('aria-current', 'page')
})
