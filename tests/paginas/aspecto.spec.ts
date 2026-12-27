import { comprobarAspecto } from '../utils/aspecto'
import { abrir, asentar, test } from '../utils/base'
import { RUTAS } from '../utils/rutas'

// En español todas las páginas; en inglés, la portada, que es donde más cambia el largo de los textos
const PAGINAS = RUTAS.filter(({ idioma, nombre }) => idioma === 'es' || nombre === 'inicio')

test.skip(process.platform !== 'linux', 'Las capturas se hicieron en Linux; en otro sistema el texto se dibuja distinto')

for (const { id, ruta, nombre } of PAGINAS) {
  test(`aspecto de ${ruta}`, async ({ page }, testInfo) => {
    await abrir(page, ruta)

    if (nombre !== 'inicio') {
      await comprobarAspecto(page, id, testInfo)
      return
    }
    // La navegación, que cambia de forma al bajar, se captura aparte con toda la pantalla
    await comprobarAspecto(page, `${id}-arriba`, testInfo, { fullPage: false })
    await page.locator('#skills').evaluate((seccion) => seccion.scrollIntoView({ behavior: 'instant' }))
    await asentar(page)
    await comprobarAspecto(page, `${id}-al-bajar`, testInfo, { fullPage: false })

    for (const seccion of await page.locator('section[id]').all()) {
      await seccion.evaluate((el) => el.scrollIntoView({ behavior: 'instant' }))
      await asentar(page)
      // Se oculta lo que flota por encima, porque su sitio depende del scroll
      await page.evaluate(() => {
        for (const el of document.querySelectorAll<HTMLElement>('main *')) {
          const { position, zIndex } = getComputedStyle(el)
          if (position === 'fixed' && Number(zIndex) >= 0) el.style.setProperty('visibility', 'hidden', 'important')
        }
      })
      await comprobarAspecto(seccion, `${id}-${await seccion.getAttribute('id')}`, testInfo)
    }
  })
}
