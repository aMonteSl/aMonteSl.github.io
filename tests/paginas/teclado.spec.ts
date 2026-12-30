import type { Page } from '@playwright/test'
import { expect, test } from '../utils/base'

const enfocado = (page: Page) =>
  page.evaluate(() => {
    const elemento = document.activeElement
    let opacidad = 1
    for (let nodo = elemento; nodo; nodo = nodo.parentElement) opacidad *= Number(getComputedStyle(nodo).opacity)
    return { nombre: elemento?.getAttribute('aria-label') ?? elemento?.textContent?.trim() ?? '', opacidad }
  })

test.describe('con animaciones', () => {
  test.use({ contextOptions: { reducedMotion: 'no-preference' } })

  test('el tabulador nunca cae en algo que no se ve', async ({ page }) => {
    await page.goto('/es/', { waitUntil: 'networkidle' })
    const invisibles: string[] = []
    for (let i = 0; i < 90; i++) {
      await page.keyboard.press('Tab')
      if ((await enfocado(page)).opacidad >= 0.05) continue
      // Puede estar entrando: solo cuenta si sigue sin verse
      await page.waitForTimeout(400)
      const { nombre, opacidad } = await enfocado(page)
      if (opacidad < 0.05) invisibles.push(nombre)
    }
    expect(invisibles).toEqual([])
  })

  test('el nombre de la portada sube aunque la página esté ocupada arrancando', async ({ page }) => {
    // Solo `transform` y `opacity` siguen moviéndose cuando el hilo principal está ocupado
    await page.goto('/es/', { waitUntil: 'networkidle' })
    const propiedades = await page.evaluate(() => {
      const subida = [...document.styleSheets]
        .flatMap((hoja) => [...hoja.cssRules])
        .find((regla) => regla instanceof CSSKeyframesRule && regla.name === 'hero-letter') as CSSKeyframesRule
      return [...subida.cssRules].flatMap((fotograma) => [...(fotograma as CSSKeyframeRule).style])
    })
    expect([...new Set(propiedades)]).toEqual(['transform'])
  })
})

test('la ficha de una competencia se queda con el teclado y lo devuelve al cerrarse', async ({ page }) => {
  await page.goto('/es/', { waitUntil: 'networkidle' })
  const competencia = page.locator('#skills .skill-chip').first()
  await competencia.press('Enter')

  const dialogo = page.getByRole('dialog')
  await expect(dialogo).toBeVisible()
  await expect(dialogo.getByRole('heading').first()).toHaveText('Pascal')
  for (let i = 0; i < 4; i++) {
    await expect(dialogo.locator(':focus')).toHaveCount(1)
    await page.keyboard.press('Tab')
  }
  await page.keyboard.press('Escape')
  await expect(dialogo).toBeHidden()
  await expect(competencia).toBeFocused()
})
