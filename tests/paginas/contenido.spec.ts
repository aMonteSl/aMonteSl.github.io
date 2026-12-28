import { abrir, expect, test, recorrer } from '../utils/base'
import { extraer } from '../utils/extraer'
import { comprobarContenido, referencia } from '../utils/referencia'
import { RUTAS } from '../utils/rutas'

for (const { id, ruta } of RUTAS) {
  test(`contenido de ${ruta}`, async ({ page }, { project }) => {
    await abrir(page, ruta)

    const ahora = await extraer(page)
    comprobarContenido(referencia(`contenido/${project.name}/${id}`, ahora), ahora)

    const rotas = await page.evaluate(async () => {
      const imagenes = [...document.querySelectorAll('img')]
      imagenes.forEach((img) => (img.loading = 'eager'))
      await Promise.all(imagenes.map((img) => img.decode().catch(() => {})))
      return imagenes.filter((img) => img.naturalWidth === 0).map((img) => img.src)
    })
    expect.soft(rotas, 'Imágenes que no cargan').toEqual([])

    const sobra = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
    expect.soft(sobra, 'Píxeles que se salen por la derecha').toBeLessThanOrEqual(0)
  })
}

test.describe('con animaciones', () => {
  test.use({ contextOptions: { reducedMotion: 'no-preference' } })

  for (const { id, ruta, nombre } of RUTAS.filter(({ idioma }) => idioma === 'es')) {
    test(`nada se queda oculto en ${ruta}`, async ({ page }, { project }) => {
      await page.goto(ruta, { waitUntil: 'networkidle' })
      const { cabecera } = (await extraer(page)).textos
      // Desde el final: arriba, lo que ha salido por debajo de la pantalla espera su próxima entrada
      await recorrer(page, { volver: false })
      const { textos } = await extraer(page)
      // La cabecera se pliega al bajar
      textos.cabecera = cabecera
      // El destacado de la portada va rotando, así que su texto depende del momento
      if (nombre === 'inicio') delete textos.home
      const esperado = referencia<{ textos: typeof textos }>(`animado/${project.name}/${id}`, { textos })
      comprobarContenido({ ...esperado, enlaces: [], imagenes: [] }, { textos, enlaces: [], imagenes: [] })
    })
  }

  test('el tabulador descubre los hitos a los que la línea no ha llegado', async ({ page }) => {
    await page.goto('/es/', { waitUntil: 'networkidle' })
    const ultimo = page.locator('#journey').getByRole('button', { expanded: false }).last()
    await expect(ultimo).toHaveCSS('visibility', 'visible')
    await ultimo.focus()
    await expect.poll(() => ultimo.evaluate((el) => el.checkVisibility({ opacityProperty: true }))).toBe(true)
  })
})
