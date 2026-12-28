import type { Page } from '@playwright/test'
import { expect, test } from '../utils/base'

// La imagen de la tarjeta viaja hasta la cabecera del proyecto y vuelve a su sitio

const INICIO = '/es/'
const PROYECTO = 'dependentium'
const DETALLE = `/es/projects/${PROYECTO}/`

/** Cuenta las imágenes que han volado, aunque ya hayan aterrizado */
async function vigilarVuelos(page: Page) {
  await page.addInitScript(() => {
    const ventana = window as Window & { vuelos?: number }
    ventana.vuelos = 0
    new MutationObserver((cambios) => {
      for (const { addedNodes } of cambios) {
        for (const nodo of addedNodes) if (nodo instanceof HTMLElement && 'imageFlight' in nodo.dataset) ventana.vuelos! += nodo.querySelectorAll('img').length
      }
    }).observe(document, { childList: true, subtree: true })
  })
}

const vuelos = (page: Page) => page.evaluate(() => (window as Window & { vuelos?: number }).vuelos)
const tarjeta = (page: Page) => page.locator(`article:has([data-image-frame="${PROYECTO}"])`)
const altura = (page: Page) => page.evaluate(() => window.scrollY)

/** Deja la tarjeta arriba en la pantalla y devuelve la posición de la página */
async function llegarATarjeta(page: Page) {
  await page.goto(INICIO, { waitUntil: 'networkidle' })
  await tarjeta(page).evaluate((elemento) =>
    window.scrollTo({ top: elemento.getBoundingClientRect().top + window.scrollY - 90, behavior: 'instant' }),
  )
  await page.waitForTimeout(1000)
  return altura(page)
}

/** Ni imágenes sueltas ni imágenes escondidas: la página queda como si no hubiera habido animación */
async function sinRestos(page: Page) {
  await expect(page.locator('[data-image-flight]')).toHaveCount(0)
  await expect(page.locator(`[data-image-frame="${PROYECTO}"] img`).last()).toBeVisible()
}

test.describe('con animaciones', () => {
  test.use({ contextOptions: { reducedMotion: 'no-preference' } })
  test.beforeEach(({ page }) => vigilarVuelos(page))

  test('abrir un proyecto lleva la imagen a su cabecera y volver la devuelve a la tarjeta', async ({ page }) => {
    const inicial = await llegarATarjeta(page)

    await tarjeta(page).getByRole('heading').click()
    await expect(page).toHaveURL(DETALLE)
    expect(await vuelos(page)).toBe(1)
    await sinRestos(page)
    expect(await altura(page)).toBe(0)

    // «Saltar al contenido» no aparece solo, pero sigue siendo lo primero al usar el teclado
    const saltar = page.getByRole('link', { name: 'Saltar al contenido' })
    await expect(saltar).not.toBeFocused()
    await page.keyboard.press('Tab')
    await expect(saltar).toBeFocused()
    await expect(saltar).toBeInViewport({ ratio: 0.9 })

    await page.goBack()
    await expect(page).toHaveURL(INICIO)
    await expect.poll(() => vuelos(page)).toBe(2)
    await sinRestos(page)
    expect(Math.abs((await altura(page)) - inicial)).toBeLessThan(5)
    await expect(tarjeta(page)).toBeInViewport()
  })

  test('el enlace de la tarjeta y el de volver también llevan la imagen', async ({ page }) => {
    await llegarATarjeta(page)

    await tarjeta(page).getByRole('link', { name: 'Ver detalles' }).click()
    await expect(page).toHaveURL(DETALLE)
    await sinRestos(page)
    expect(await vuelos(page)).toBe(1)

    await page.locator('nav a[href="/es/#projects"]').click()
    await expect(page).toHaveURL('/es/#projects')
    await sinRestos(page)
    expect(await vuelos(page)).toBe(2)
  })

  test('volver a mitad de la apertura no deja nada a medias', async ({ page }) => {
    await llegarATarjeta(page)
    await tarjeta(page).getByRole('heading').click()
    await page.waitForURL(DETALLE)
    await page.goBack()
    await expect(page).toHaveURL(INICIO)
    await sinRestos(page)
  })

  test('pasar de un proyecto a otro cruza las dos imágenes, también con el botón atrás', async ({ page }) => {
    await page.goto('/es/projects/code-xr/', { waitUntil: 'networkidle' })
    await page.locator('nav').getByRole('link', { name: 'Siguiente proyecto' }).click()
    await expect(page).toHaveURL(DETALLE)
    expect(await vuelos(page)).toBe(2)
    await sinRestos(page)
    expect(await altura(page)).toBe(0)

    await page.goBack()
    await expect(page).toHaveURL('/es/projects/code-xr/')
    await expect.poll(() => vuelos(page)).toBe(4)
    await expect(page.locator('[data-image-flight]')).toHaveCount(0)
    await expect(page.locator('[data-image-frame="code-xr"] img').last()).toBeVisible()
  })

  test('el panel del final abre el siguiente proyecto con su imagen y atrás la devuelve', async ({ page }) => {
    await page.goto('/es/projects/code-xr/', { waitUntil: 'networkidle' })
    const panel = page.locator(`a:has([data-image-frame="${PROYECTO}"])`)
    await panel.evaluate((el) => window.scrollBy({ top: el.getBoundingClientRect().top - 100, behavior: 'instant' }))
    await page.waitForTimeout(1000)
    const inicial = await altura(page)

    await panel.click()
    await expect(page).toHaveURL(DETALLE)
    expect(await vuelos(page)).toBe(1)
    await sinRestos(page)
    expect(await altura(page)).toBe(0)

    await page.goBack()
    await expect(page).toHaveURL('/es/projects/code-xr/')
    await expect.poll(() => vuelos(page)).toBe(2)
    await sinRestos(page)
    expect(Math.abs((await altura(page)) - inicial)).toBeLessThan(5)
    await expect(panel).toBeInViewport()
  })

  test('las imágenes que cruzan no ensanchan la página', async ({ page }) => {
    // En un móvil, lo que se sale por un lado aleja toda la página de golpe
    await page.goto('/es/projects/code-xr/', { waitUntil: 'networkidle' })
    await page.evaluate(() => {
      const ventana = window as Window & { sobra?: number }
      const medir = () => {
        const { scrollWidth, clientWidth } = document.documentElement
        ventana.sobra = Math.max(ventana.sobra ?? 0, scrollWidth - clientWidth)
        requestAnimationFrame(medir)
      }
      medir()
    })
    await page.locator('nav').getByRole('link', { name: 'Siguiente proyecto' }).click()
    await expect(page).toHaveURL(DETALLE)
    await sinRestos(page)
    expect(await page.evaluate(() => (window as Window & { sobra?: number }).sobra)).toBe(0)
  })

  test('sin soporte del navegador, el proyecto se abre igual', async ({ page }) => {
    await llegarATarjeta(page)
    await page.evaluate(() => {
      Reflect.deleteProperty(Element.prototype, 'animate')
    })
    await tarjeta(page).getByRole('heading').click()
    await expect(page).toHaveURL(DETALLE)
    await sinRestos(page)
    expect(await vuelos(page)).toBe(0)
  })
})

test('con movimiento reducido no vuela ninguna imagen', async ({ page }) => {
  await vigilarVuelos(page)
  await llegarATarjeta(page)
  await tarjeta(page).getByRole('heading').click()
  await expect(page).toHaveURL(DETALLE)
  await page.goBack()
  await expect(page).toHaveURL(INICIO)
  await expect(tarjeta(page)).toBeInViewport()
  expect(await vuelos(page)).toBe(0)
})

test('con movimiento reducido se pasa de proyecto sin que cruce nada', async ({ page }) => {
  await vigilarVuelos(page)
  await page.goto('/es/projects/code-xr/', { waitUntil: 'networkidle' })
  await page.locator('nav').getByRole('link', { name: 'Siguiente proyecto' }).click()
  await expect(page).toHaveURL(DETALLE)
  await sinRestos(page)
  expect(await vuelos(page)).toBe(0)
})
