import type { Page } from '@playwright/test'
import { expect, test } from '../utils/base'

// Las tarjetas de proyectos esperan desperdigadas y se colocan en la cuadrícula al bajar

const INICIO = '/es/'
const sueltas = (page: Page) => page.locator('#projects [data-scatter]')
const tarjeta = (page: Page, nombre: string) =>
  page.locator('#projects article').filter({ has: page.getByRole('heading', { name: nombre }) })

/** Baja o sube poco a poco, como con el dedo o la rueda, hasta dejar la tarjeta a esa altura de la pantalla */
async function moverHasta(page: Page, nombre: string, altura: number) {
  await tarjeta(page, nombre).evaluate(async (elemento, altura) => {
    const envoltorio = elemento.parentElement!
    let destino = -window.innerHeight * altura
    for (let nodo: Element | null = envoltorio; nodo instanceof HTMLElement; nodo = nodo.offsetParent) destino += nodo.offsetTop
    while (Math.abs(destino - window.scrollY) > 1) {
      const antes = window.scrollY
      window.scrollTo({ top: antes + Math.max(-60, Math.min(60, Math.round(destino) - antes)), behavior: 'instant' })
      await new Promise((listo) => requestAnimationFrame(listo))
      if (window.scrollY === antes) break
    }
  }, altura)
}

/** Giro con el que se dibuja la tarjeta, en grados */
const giro = (page: Page, nombre: string) =>
  tarjeta(page, nombre).evaluate((elemento) => Math.abs(parseFloat(getComputedStyle(elemento.parentElement!).rotate) || 0))

const desborda = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth)

test.describe('con animaciones', () => {
  test.use({ contextOptions: { reducedMotion: 'no-preference' } })

  test('las tarjetas llegan giradas y acaban en la cuadrícula', async ({ page }) => {
    await page.goto(INICIO, { waitUntil: 'networkidle' })
    await expect(sueltas(page)).toHaveCount(5)

    await moverHasta(page, 'Dependentium', 0.8)
    expect(await giro(page, 'Dependentium')).toBeGreaterThan(3)
    expect(await desborda(page)).toBe(false)

    await moverHasta(page, 'StepByStep', 0.1)
    await expect(sueltas(page)).toHaveCount(0)
    for (const nombre of ['Code-XR', 'Dependentium', 'OBT', 'GreenHouse', 'StepByStep']) expect(await giro(page, nombre)).toBe(0)

  })

  test('al subir, una tarjeta no se mueve mientras se lee, se suelta al salir por abajo y vuelve a caer', async ({ page }) => {
    await page.goto(INICIO, { waitUntil: 'networkidle' })
    await moverHasta(page, 'Dependentium', 0.1)
    await expect.poll(() => giro(page, 'Dependentium')).toBe(0)

    await moverHasta(page, 'Dependentium', 0.6)
    expect(await giro(page, 'Dependentium')).toBe(0)
    await moverHasta(page, 'Dependentium', 0.95)
    await expect.poll(() => giro(page, 'Dependentium')).toBeGreaterThan(3)
    expect(await desborda(page)).toBe(false)

    await moverHasta(page, 'Dependentium', 1.2)
    await expect(tarjeta(page, 'Dependentium').locator('..')).toHaveAttribute('data-scatter', 'waiting')
    await moverHasta(page, 'Dependentium', 0.1)
    await expect.poll(() => giro(page, 'Dependentium')).toBe(0)
  })

  test('si el scroll se para, la tarjeta que se está leyendo termina de colocarse', async ({ page }) => {
    await page.goto(INICIO, { waitUntil: 'networkidle' })
    await moverHasta(page, 'Dependentium', 0.55)
    await expect.poll(() => giro(page, 'Dependentium')).toBe(0)
  })

  test('al saltar a otra parte de la página, lo que queda en pantalla ya está colocado', async ({ page }) => {
    await page.goto(INICIO, { waitUntil: 'networkidle' })
    await tarjeta(page, 'Dependentium').evaluate((elemento) => elemento.parentElement!.scrollIntoView({ behavior: 'instant' }))
    await page.evaluate(() => new Promise((listo) => requestAnimationFrame(() => requestAnimationFrame(listo))))
    expect(await giro(page, 'Dependentium')).toBe(0)
  })

  test('una tarjeta a medio colocar se puede abrir y enfocar', async ({ page }) => {
    await page.goto(INICIO, { waitUntil: 'networkidle' })
    await moverHasta(page, 'Dependentium', 0.8)
    await tarjeta(page, 'OBT').getByRole('link').first().focus()
    await expect.poll(() => giro(page, 'OBT')).toBe(0)

    await tarjeta(page, 'Dependentium').dispatchEvent('click')
    await expect(page).toHaveURL(/\/es\/projects\/dependentium\/?$/)
  })
})

test('con movimiento reducido las tarjetas están siempre en su sitio', async ({ page }) => {
  await page.goto(INICIO, { waitUntil: 'networkidle' })
  await expect(sueltas(page)).toHaveCount(0)
  await moverHasta(page, 'Dependentium', 0.8)
  expect(await giro(page, 'Dependentium')).toBe(0)
})
