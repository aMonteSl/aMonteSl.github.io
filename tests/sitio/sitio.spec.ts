import { execFileSync } from 'node:child_process'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import type { Page } from '@playwright/test'
import sharp from 'sharp'
import { expect, test } from '../utils/base'
import { extraer } from '../utils/extraer'
import { comprobarContenido, referencia } from '../utils/referencia'
import { ETIQUETAS, IDIOMAS, OTROS_IDIOMAS, RUTAS, RUTAS_OTROS_IDIOMAS, type Idioma } from '../utils/rutas'

// Iconos de la plantilla de Next.js y notas internas: no son contenido de la web
const AJENOS = ['file.svg', 'globe.svg', 'next.svg', 'vercel.svg', 'window.svg', 'cv/README.md', 'images/README.md']

test('siguen todos los archivos: imágenes, CV y documentos', async () => {
  const actuales: Record<string, string> = {}
  for (const entrada of readdirSync('public', { recursive: true, withFileTypes: true })) {
    if (!entrada.isFile()) continue
    const ruta = join(entrada.parentPath, entrada.name).replaceAll('\\', '/').replace(/^public\//, '')
    if (AJENOS.includes(ruta)) continue
    actuales[ruta] = 'archivo'
    if (/\.(avif|jpe?g|png|webp)$/.test(ruta)) {
      const { width, height } = await sharp(`public/${ruta}`).metadata()
      actuales[ruta] = `${width}×${height}`
    }
  }

  const esperados = referencia('sitio/archivos', actuales)
  for (const [ruta, medidas] of Object.entries(esperados)) {
    expect.soft(actuales[ruta], `public/${ruta}`).toBe(medidas)
    expect.soft(existsSync(`out/${ruta}`), `${ruta} debe publicarse`).toBe(true)
  }
})

/** Todos los textos de un JSON, estén en la clave que estén */
const textosDe = (valor: unknown): string[] =>
  typeof valor === 'string' ? [valor] : valor && typeof valor === 'object' ? Object.values(valor).flatMap(textosDe) : []

for (const archivo of ['i18n/messages/es.json', 'i18n/messages/en.json', 'content/projects.json']) {
  test(`no se borra ningún texto de ${archivo}`, () => {
    const actuales = textosDe(JSON.parse(readFileSync(`src/${archivo}`, 'utf8'))).sort()
    const nombre = archivo.split('/').at(-1)?.replace('.json', '')
    const esperados = referencia(`textos/${nombre}`, actuales)
    const contar = (lista: string[], texto: string) => lista.filter((otro) => otro === texto).length
    expect([...new Set(esperados)].filter((t) => contar(actuales, t) < contar(esperados, t))).toEqual([])
  })
}

test('sitemap y robots', async ({ request }) => {
  const sitemap = await (await request.get('/sitemap.xml')).text()
  const urls = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(([, url]) => url).sort()
  const robots = await (await request.get('/robots.txt')).text()
  const esperado = referencia('sitio/rastreo', { urls, robots })
  expect(urls).toEqual(esperado.urls)
  expect(robots).toBe(esperado.robots)
})

test.describe('sin JavaScript', () => {
  test.use({ javaScriptEnabled: false })

  for (const { id, ruta, idioma } of RUTAS) {
    test(`lo que lee un buscador en ${ruta}`, async ({ request, browser, baseURL }) => {
      const respuesta = await request.get(ruta)
      expect(respuesta.status()).toBe(200)
      const html = await respuesta.text()

      // El HTML se analiza sin ejecutar sus scripts
      const contexto = await browser.newContext({ javaScriptEnabled: false, baseURL })
      const page = await contexto.newPage()
      await page.setContent(html.replace(/<link[^>]+rel="(?:preload|stylesheet)"[^>]*>/g, ''))
      const contenido = await extraer(page, { soloVisible: false })
      const cabecera = await page.evaluate(() => ({
        idioma: document.documentElement.lang,
        titulo: document.title,
        metas: [...document.querySelectorAll('meta[name], meta[property]')]
          .filter((meta) => meta.getAttribute('name') !== 'next-size-adjust')
          .map((meta) => `${meta.getAttribute('name') ?? meta.getAttribute('property')}: ${meta.getAttribute('content')}`)
          .sort(),
        enlaces: [...document.querySelectorAll('link[rel=canonical], link[rel=alternate], link[rel=icon], link[rel=manifest]')]
          .map((link) => `${link.getAttribute('rel')} ${link.getAttribute('hreflang') ?? ''} ${link.getAttribute('href')}`)
          .sort(),
        datosEstructurados: [...document.querySelectorAll('script[type="application/ld+json"]')].map((script) =>
          JSON.parse(script.textContent ?? ''),
        ),
        titulares: [...document.querySelectorAll('h1')].map((h1) => h1.textContent),
      }))
      await contexto.close()

      expect(cabecera.idioma).toBe(idioma)
      expect.soft(cabecera).toEqual(referencia(`buscador/${id}-cabecera`, cabecera))
      comprobarContenido(referencia(`buscador/${id}-contenido`, contenido), contenido)
    })
  }
})

test('Google y las vistas previas: descripción corta y propia, e imagen con las medidas que se anuncian', async ({ request }) => {
  const descripciones = new Map<string, string>()
  for (const { ruta } of [...RUTAS, ...RUTAS_OTROS_IDIOMAS]) {
    const html = await (await request.get(ruta)).text()
    const leer = (nombre: string) => html.match(new RegExp(`<meta (?:name|property)="${nombre}" content="([^"]*)"`))?.[1] ?? ''

    const descripcion = leer('description').replace(/&#x27;/g, "'").replace(/&amp;/g, '&')
    expect.soft(descripcion.length, `${ruta}: Google corta hacia los 160 caracteres`).toBeLessThanOrEqual(160)
    expect.soft(descripciones.get(descripcion), `${ruta} repite la descripción de otra página`).toBeUndefined()
    descripciones.set(descripcion, ruta)

    const imagen = await request.get(new URL(leer('og:image')).pathname)
    expect.soft(imagen.ok(), `${ruta}: existe la imagen para compartir`).toBe(true)
    const { width, height } = await sharp(await imagen.body()).metadata()
    expect.soft([width, height], ruta).toEqual([1200, 630])
    expect.soft([leer('og:image:width'), leer('og:image:height')], ruta).toEqual(['1200', '630'])
  }
})

test('ningún enlace interno está roto', async ({ page, request, baseURL }) => {
  const rotos: string[] = []
  const anclas = new Map<string, Set<string>>()
  const internos = new Map<string, string>()

  for (const { ruta } of [...RUTAS, ...RUTAS_OTROS_IDIOMAS]) {
    await page.goto(ruta)
    const { ids, enlaces } = await page.evaluate(() => ({
      ids: [...document.querySelectorAll('[id]')].map((el) => el.id),
      enlaces: [...document.querySelectorAll<HTMLAnchorElement>('a[href]')].map((a) => a.href),
    }))
    anclas.set(ruta, new Set(ids))
    for (const enlace of enlaces) if (enlace.startsWith(`${baseURL}/`)) internos.set(enlace, ruta)
  }

  for (const [enlace, origen] of internos) {
    const { pathname, hash } = new URL(enlace)
    if (!(await request.get(pathname)).ok()) rotos.push(`${pathname} (en ${origen})`)
    if (hash && anclas.has(pathname) && !anclas.get(pathname)?.has(decodeURIComponent(hash.slice(1)))) {
      rotos.push(`${pathname}${hash} (en ${origen})`)
    }
  }
  expect(rotos).toEqual([])
})

// Se importan sin extensión: en Windows y macOS, dos nombres que solo cambian en una mayúscula rompen el build
test('ningún módulo se distingue de otro solo por las mayúsculas', () => {
  const modulos = readdirSync('src', { recursive: true, encoding: 'utf8' })
    .filter((archivo) => /\.tsx?$/.test(archivo))
    .map((archivo) => archivo.replace(/\.tsx?$/, '').toLowerCase())
  expect(modulos.filter((modulo, i) => modulos.indexOf(modulo) !== i)).toEqual([])
})

test('el dominio propio sigue configurado', () => {
  expect(readFileSync('out/CNAME', 'utf8').trim()).toBe('adrianmonteslinares.com')
})

async function cambiarIdioma(page: Page, idioma: Idioma, otro: Idioma) {
  await page.getByRole('button', { name: ETIQUETAS[idioma].elegirIdioma }).first().click()
  await page.getByRole('link', { name: ETIQUETAS[idioma].cambiarA[otro] }).first().click()
}

test.describe('idioma', () => {
  for (const { ruta, idioma } of RUTAS) {
    test(`cambiar de idioma en ${ruta} lleva a la misma página`, async ({ page }) => {
      const otro = idioma === 'es' ? 'en' : 'es'
      const destino = otro === 'es' ? `/es${ruta}` : ruta.replace(/^\/es/, '')
      await page.goto(ruta)
      const alternativa = await page.locator(`link[rel=alternate][hreflang=${otro}]`).getAttribute('href')
      expect(new URL(alternativa ?? '').pathname).toBe(destino)

      await cambiarIdioma(page, idioma, otro)
      await expect.poll(() => new URL(page.url()).pathname.replace(/\/?$/, '/')).toBe(destino)
      expect(await page.evaluate(() => localStorage.getItem('preferred-locale'))).toBe(otro)
    })
  }

  test.describe('primera visita', () => {
    test.use({ preferencia: null })

    test('un navegador en español va a la versión en español', async ({ page }) => {
      await page.goto('/')
      await expect(page).toHaveURL('/es/')
    })

    test('la portada en inglés no llega a verse antes de pasar a español', async ({ page }) => {
      const vistas: string[] = []
      await page.exposeFunction('apuntar', (vista: string) => vistas.push(vista))
      await page.addInitScript(() => {
        const mirar = () => {
          const titulo = document.querySelector('h1')
          if (titulo && getComputedStyle(titulo).visibility === 'visible') {
            ;(window as unknown as { apuntar: (vista: string) => void }).apuntar(location.pathname)
          } else requestAnimationFrame(mirar)
        }
        requestAnimationFrame(mirar)
      })
      // Una red lenta deja tiempo de sobra para que se viera la primera página
      await page.route('**/es/', async (ruta) => {
        await new Promise((listo) => setTimeout(listo, 1500))
        await ruta.continue()
      })
      await page.goto('/')
      await expect(page).toHaveURL('/es/')
      await expect.poll(() => vistas).toEqual(['/es/'])
    })

    test('manda el primer idioma del navegador que tenga la web', async ({ page }) => {
      await page.goto('/?browserLanguages=it-IT,es-MX,en')
      await expect(page).toHaveURL('/es/?browserLanguages=it-IT,es-MX,en')
    })

    test('al pasar a español se conserva el resto del enlace', async ({ page }) => {
      await page.goto('/?utm_source=prueba#projects')
      await expect(page).toHaveURL('/es/?utm_source=prueba#projects')
      await expect(page.locator('#projects')).toBeInViewport()
    })

    for (const { idioma, navegador } of OTROS_IDIOMAS) {
      test(`un navegador en ${navegador} va a /${idioma}/`, async ({ page }) => {
        await page.goto(`/?browserLanguages=${navegador},en`)
        await expect(page).toHaveURL(`/${idioma}/?browserLanguages=${navegador},en`)
      })
    }

    for (const idioma of IDIOMAS) {
      test(`a quien habla otro idioma se le avisa de los que tiene la web (${idioma})`, async ({ page }) => {
        const ruta = RUTAS.find((r) => r.idioma === idioma && r.nombre === 'uses')?.ruta
        await page.goto(`${ruta}?browserLanguages=it-IT`)
        await expect(page.getByRole('note')).toContainText(ETIQUETAS[idioma].aviso)
      })
    }
  })
})

test.describe('otros idiomas', () => {
  for (const { ruta, idioma, direccion } of RUTAS_OTROS_IDIOMAS) {
    test(`${ruta} está en su idioma, con su dirección y sin salirse de la pantalla`, async ({ page, request }) => {
      // Lo que llega antes de ejecutar nada, que es lo que lee un buscador
      const html = await (await request.get(ruta)).text()
      expect(html).toContain(`<html lang="${idioma}" dir="${direccion}"`)
      expect(html).toContain(`hrefLang="${idioma}"`)

      await page.goto(ruta)
      await expect(page.locator('html')).toHaveAttribute('lang', idioma)
      await expect(page.locator('html')).toHaveAttribute('dir', direccion)
      await expect(page.locator('main')).toBeVisible()
      for (const width of [360, 820, 1280]) {
        await page.setViewportSize({ width, height: 900 })
        const sobra = () => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
        await expect.poll(sobra, `Ancho sobrante a ${width} px`).toBeLessThanOrEqual(0)
      }
    })
  }

  test('de español a árabe y de vuelta: la página se da la vuelta y recuerda la elección', async ({ page }) => {
    await page.goto('/es/uses/')
    await page.getByRole('button', { name: ETIQUETAS.es.elegirIdioma }).click()
    await page.locator('a[hreflang=ar]').click()
    await expect(page).toHaveURL('/ar/uses/')
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl')
    expect(await page.evaluate(() => localStorage.getItem('preferred-locale'))).toBe('ar')

    await page.locator('button[aria-expanded]').click()
    await page.locator('a[hreflang=es]').click()
    await expect(page).toHaveURL('/es/uses/')
    await expect(page.locator('html')).toHaveAttribute('dir', 'ltr')
  })

  // El traductor del navegador solo mira el idioma de la página al cargarla
  for (const { idioma } of OTROS_IDIOMAS) {
    test(`pasar de español a ${idioma} carga la página de nuevo`, async ({ page }) => {
      await page.goto('/es/uses/')
      await page.evaluate(() => Object.assign(window, { mismaPagina: true }))
      await page.getByRole('button', { name: ETIQUETAS.es.elegirIdioma }).click()
      await page.locator(`a[hreflang=${idioma}]`).click()
      await expect(page).toHaveURL(`/${idioma}/uses/`)
      await expect(page.locator('html')).toHaveAttribute('lang', idioma)
      expect(await page.evaluate(() => 'mismaPagina' in window)).toBe(false)
    })
  }

  test('todos los idiomas tienen los mismos textos', () => {
    execFileSync(process.execPath, ['scripts/check-translations.mjs'])
  })
})

// Si el HTML y el navegador no coinciden en algo, React tira la página, la monta otra vez y la entrada se repite
test.describe('la página servida no se vuelve a montar al arrancar', () => {
  // La web de los tests se compila con fecha del 27 de diciembre de 2026 en Madrid
  const VISITAS = [
    { cuando: 'al día siguiente', fecha: '2026-12-28T00:30:00+01:00', huso: 'Europe/Madrid' },
    { cuando: 'al mes siguiente', fecha: '2027-01-31T23:30:00+01:00', huso: 'Europe/Madrid' },
    { cuando: 'un año después', fecha: '2028-01-01T00:30:00+01:00', huso: 'Europe/Madrid' },
    { cuando: 'donde ya es el día siguiente', fecha: '2026-12-27T12:00:00+01:00', huso: 'Pacific/Kiritimati' },
    { cuando: 'donde aún es el día anterior', fecha: '2026-12-27T00:30:00+01:00', huso: 'America/Los_Angeles' },
  ]

  for (const { cuando, fecha, huso } of VISITAS) {
    test.describe(cuando, () => {
      test.use({ timezoneId: huso })

      for (const { ruta } of [...RUTAS, ...RUTAS_OTROS_IDIOMAS]) {
        test(`${ruta}, abierta ${cuando}`, async ({ page }) => {
          await page.clock.setFixedTime(new Date(fecha))
          await page.addInitScript(() => {
            document.addEventListener('DOMContentLoaded', () => {
              Object.assign(window, { tituloServido: document.querySelector('h1') })
            })
          })
          await page.goto(ruta, { waitUntil: 'networkidle' })
          // El pie pasa al año del visitante cuando React ya ha arrancado
          const anyo = await page.evaluate(() => new Date().getFullYear())
          await expect(page.getByText(new RegExp(`©\\s*${anyo}`)).first()).toBeAttached()
          expect(
            await page.evaluate(() => (window as unknown as { tituloServido: Element }).tituloServido === document.querySelector('h1')),
          ).toBe(true)
        })
      }
    })
  }
})

test.describe('visitante que ya eligió español', () => {
  test.use({ preferencia: 'es', locale: 'en-GB' })

  test('vuelve a la versión en español al entrar por la raíz', async ({ page }) => {
    await page.goto('/')
    await expect(page).toHaveURL('/es/')
  })
})

test.describe('visitante que ya eligió inglés', () => {
  test.use({ preferencia: 'en' })

  test('se queda en inglés aunque su navegador esté en español', async ({ page }) => {
    await page.goto('/', { waitUntil: 'networkidle' })
    await expect(page).toHaveURL('/')
    await expect(page.locator('h1')).toBeVisible()
  })
})

test.describe('almacenamiento bloqueado', () => {
  test.use({ preferencia: null })

  test('la web se ve y se puede cambiar de idioma', async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(window, 'localStorage', {
        get() {
          throw new DOMException('Bloqueado', 'SecurityError')
        },
      })
    })
    for (const { ruta } of RUTAS.filter(({ idioma }) => idioma === 'es')) {
      await page.goto(ruta)
      await expect(page.locator('main')).toBeVisible()
    }
    await page.goto('/es/')
    await cambiarIdioma(page, 'es', 'en')
    await expect(page).toHaveURL('/')
    await page.waitForTimeout(500)
    await expect(page).toHaveURL('/')
  })
})

test('la página 404 sale en el idioma de la dirección y lleva al inicio', async ({ page }) => {
  // El servidor de los tests no la sirve en las direcciones que no existen, como sí hace GitHub Pages
  const html = readFileSync('out/404.html', 'utf8')
  await page.route('**/no-existe/', (ruta) => ruta.fulfill({ contentType: 'text/html', body: html }))
  for (const idioma of IDIOMAS) {
    await page.goto(idioma === 'es' ? '/es/no-existe/' : '/no-existe/')
    if (idioma === 'en') await page.evaluate(() => localStorage.setItem('preferred-locale', 'en'))
    if (idioma === 'en') await page.reload()
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(ETIQUETAS[idioma].noExiste)
    await expect(page.locator('html')).toHaveAttribute('lang', idioma)
  }
  await page.getByRole('main').getByRole('link', { name: 'Go to home' }).click()
  await expect(page).toHaveURL('/')
})

test('copiar el correo avisa de que se ha copiado', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await page.goto('/es/', { waitUntil: 'networkidle' })
  const correo = page.locator('#contact').getByRole('link', { name: ETIQUETAS.es.correoCopiado }).or(
    page.locator('#contact a[href^="mailto:"]'),
  )
  const direccion = ((await correo.first().getAttribute('href')) ?? '').replace('mailto:', '')
  await correo.first().dispatchEvent('click')
  await expect(page.locator('#contact')).toContainText(ETIQUETAS.es.correoCopiado)
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(direccion)
})

for (const { ruta } of RUTAS) {
  test(`títulos en orden y ningún control dentro de otro en ${ruta}`, async ({ page }) => {
    await page.goto(ruta, { waitUntil: 'networkidle' })
    const { niveles, anidados } = await page.evaluate(() => ({
      niveles: [...document.querySelectorAll('h1, h2, h3, h4, h5, h6')].map((titulo) => Number(titulo.tagName[1])),
      anidados: [...document.querySelectorAll(':is(a, button, [role=button]) :is(a, button, [tabindex])')].map((control) => control.outerHTML.slice(0, 120)),
    }))
    expect(niveles.filter((nivel) => nivel === 1), 'Un solo título principal').toHaveLength(1)
    expect(niveles.filter((nivel, i) => i > 0 && nivel > niveles[i - 1] + 1), 'Niveles de título que se saltan').toEqual([])
    expect(anidados).toEqual([])
  })
}
