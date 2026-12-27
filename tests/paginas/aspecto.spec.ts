import { comprobarAspecto } from '../utils/aspecto'
import { abrir, test } from '../utils/base'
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
    for (const seccion of await page.locator('section[id]').all()) {
      await comprobarAspecto(seccion, `${id}-${await seccion.getAttribute('id')}`, testInfo)
    }
  })
}
