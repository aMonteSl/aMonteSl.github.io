import { readFileSync } from 'node:fs'
import type { Locator, Page } from '@playwright/test'
import { abrir, asentar, expect, test } from '../utils/base'
import { extraer } from '../utils/extraer'
import { ACTUALIZAR, frasesPerdidas, referencia } from '../utils/referencia'
import { ETIQUETAS, IDIOMAS, PROYECTOS, conIdioma, type Idioma } from '../utils/rutas'

/** Se comprueba a menudo: hay muchas fichas y cada una tarda poco en aparecer */
const SONDEO = { intervals: [50, 100], timeout: 5_000 }

/** Ejes y botones de la trayectoria: pueden cambiar con el diseño, así que no se registran como contenido */
const EJES = /^(←|→|Volver|Back|Inicio|Start|20\d\d|Ene|Jan|Feb|Mar|Abr|Apr|May|Jun|Jul|Ago|Aug|Sept?|Oct|Nov|Dic|Dec)$/

/** Compara lo que aparece al pulsar cada control con lo registrado */
function comprobarFichas(antes: Record<string, string[]>, ahora: Record<string, string[]>) {
  for (const [nombre, frases] of Object.entries(antes)) {
    expect.soft(frasesPerdidas(frases, ahora[nombre] ?? []), `Textos perdidos al abrir «${nombre}»`).toEqual([])
  }
}

/** Lo que tiene que leerse al abrir cada etapa y cada logro de la trayectoria */
function hitosDe(idioma: Idioma): Record<string, string[]> {
  const { journey } = JSON.parse(readFileSync(`src/i18n/messages/${idioma}.json`, 'utf8'))
  const etapas = Object.values(journey.entries) as {
    role: string
    org: string
    desc: string
    highlights?: Record<string, string>
  }[]
  const hitos: Record<string, string[]> = {}
  for (const { role, org, desc, highlights = {} } of etapas) {
    hitos[role] = [role, org, desc]
    for (const logro of Object.values(highlights)) hitos[logro] = [logro]
  }
  return referencia(`fichas/${idioma}-trayectoria`, hitos)
}

/** Textos y enlaces que se ven dentro de un elemento */
async function frasesDe(page: Page, desde: string) {
  const { textos, enlaces } = await extraer(page, { desde })
  return [...Object.values(textos).flat(), ...enlaces]
}

/** Lee una ventana cuando ha terminado de aparecer */
async function leerVentana(page: Page) {
  let frases: string[] = []
  await expect.poll(async () => (frases = await frasesDe(page, '[role=dialog]')).length, SONDEO).toBeGreaterThan(1)
  return frases
}

/** Un hito puede ser una barra, un punto o un botón: solo importa que se encuentre por su nombre */
function hito(page: Page, nombre: string) {
  const trayectoria = page.locator('#journey')
  return trayectoria
    .locator(`[aria-label=${JSON.stringify(nombre)}], [title^=${JSON.stringify(nombre)}]`)
    .or(trayectoria.getByRole('button', { name: nombre }))
    .filter({ visible: true })
    .first()
}

/** Abre un hito, buscándolo año por año si la vista general no lo nombra. No hace nada si ya no hay que pulsar. */
async function abrirHito(page: Page, nombre: string) {
  const trayectoria = page.locator('#journey')
  const control = hito(page, nombre)
  const volver = trayectoria.getByRole('button', { name: /(Volver|Back)$/ })
  const anios = trayectoria.getByRole('button', { name: /^20\d\d$/, disabled: false })

  if (await volver.isVisible()) {
    await volver.click()
    await anios.first().waitFor()
  }
  const aparece = (espera: number) => control.waitFor({ timeout: espera }).then(() => true, () => false)
  if (!(await aparece(100))) {
    let encontrado = false
    // Del más reciente al más antiguo: casi todas las etapas llegan a los últimos años
    for (let i = (await anios.count()) - 1; !encontrado && i >= 0; i--) {
      await anios.nth(i).click()
      await volver.waitFor()
      encontrado = await aparece(300)
      if (!encontrado) {
        await volver.click()
        await anios.first().waitFor()
      }
    }
    if (!encontrado) return
  }
  await control.dispatchEvent('click')
}

for (const idioma of IDIOMAS) {
  const etiquetas = ETIQUETAS[idioma]
  const inicio = conIdioma('/', idioma)

  test(`fichas de competencias (${idioma})`, async ({ page }, { project }) => {
    test.skip(project.name === 'tableta', 'Son 71 ventanas iguales a las del móvil')
    test.setTimeout(120_000)
    await abrir(page, inicio)
    const controles = page.locator('#skills').getByRole('button')
    const dialogo = page.getByRole('dialog')

    const ahora: Record<string, string[]> = {}
    for (const control of await controles.all()) {
      const nombre = (await control.getAttribute('aria-label')) ?? (await control.innerText()).trim()
      await control.press('Enter')
      await expect(dialogo).toBeVisible()
      ahora[nombre] = await leerVentana(page)
      await page.keyboard.press('Escape')
      await expect(dialogo, `Escape debe cerrar «${nombre}»`).toBeHidden()
    }

    comprobarFichas(referencia(`fichas/${project.name}/${idioma}-competencias`, ahora), ahora)
  })

  test(`hitos de la trayectoria (${idioma})`, async ({ page }, { project }) => {
    test.setTimeout(180_000)
    await abrir(page, inicio)
    const sinAbrir = await frasesDe(page, '#journey')

    const ahora: Record<string, string[]> = {}
    const hitos = hitosDe(idioma)
    for (const [nombre, minimo] of Object.entries(hitos)) {
      await abrirHito(page, nombre)
      let abierto: string[] = []
      await expect
        .soft(async () => {
          abierto = await frasesDe(page, '#journey')
          expect(frasesPerdidas(minimo, abierto), `Al abrir «${nombre}» debe leerse`).toEqual([])
        })
        .toPass(SONDEO)
      ahora[nombre] = ACTUALIZAR ? frasesPerdidas(abierto, sinAbrir).filter((frase) => !EJES.test(frase)) : abierto
    }
    comprobarFichas(referencia(`fichas/${project.name}/${idioma}-trayectoria`, ahora), ahora)
  })

  test(`proyectos destacados de la portada (${idioma})`, async ({ page }, { project }) => {
    await abrir(page, inicio)
    const ahora: Record<string, string[]> = {}
    for (const punto of await page.getByRole('button', { name: etiquetas.irAlProyecto }).all()) {
      await punto.click()
      await asentar(page)
      ahora[(await punto.getAttribute('aria-label')) ?? ''] = await frasesDe(page, '#home')
    }
    comprobarFichas(referencia(`fichas/${project.name}/${idioma}-destacados`, ahora), ahora)
  })

  test(`menú de navegación (${idioma})`, async ({ page }, { project }) => {
    test.skip(project.name === 'escritorio', 'En escritorio la navegación es la barra lateral')
    await page.goto(inicio, { waitUntil: 'networkidle' })
    await page.getByRole('button', { name: etiquetas.abrirMenu }).first().click()

    const menu = page.getByRole('dialog', { name: etiquetas.menu })
    await expect(menu).toBeVisible()
    const ahora = { menu: await leerVentana(page) }
    comprobarFichas(referencia(`fichas/${project.name}/${idioma}-menu`, ahora), ahora)

    await page.keyboard.press('Escape')
    await expect(menu).toBeHidden()
  })
}

test('la navegación lateral lleva a cada sección', async ({ page }, { project }) => {
  test.skip(project.name !== 'escritorio', 'La barra lateral solo existe en escritorio')
  await abrir(page, '/es/')
  await page.evaluate(() => window.scrollTo({ top: 1500, behavior: 'instant' }))
  const barra = page.locator('aside').getByRole('navigation')
  await expect(barra).toBeVisible()
  const botones = await barra.getByRole('button').all()
  expect(botones.length).toBeGreaterThanOrEqual(8)
  const secciones = page.locator('section[id]')
  // El primero vuelve a la portada, donde la barra se esconde
  for (const [indice, boton] of botones.entries()) {
    if (indice === 0) continue
    await boton.click()
    await expect(secciones.nth(indice)).toBeInViewport()
    await expect(boton).toHaveAttribute('aria-current', 'page')
  }
})

for (const slug of PROYECTOS) {
  test(`galería de ${slug}`, async ({ page, baseURL }, { project }) => {
    await page.goto(`/es/projects/${slug}/`, { waitUntil: 'networkidle' })
    const galeria = page.locator('[aria-roledescription=carousel]').first()
    const siguiente = galeria.getByRole('button', { name: ETIQUETAS.es.imagenSiguiente })
    const total = Number(/\/ (\d+)/.exec(await galeria.innerText())?.[1] ?? 1)

    const rutaDe = async (imagen: Locator) => ((await imagen.getAttribute('src')) ?? '').replace(baseURL ?? '', '')

    const vistas: string[] = []
    for (let i = 0; i < total; i++) {
      const imagen = galeria.locator('img').last()
      await expect.poll(() => imagen.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0)
      vistas.push(await rutaDe(imagen))
      if (i < total - 1) {
        await siguiente.dispatchEvent('click')
        await expect.poll(() => rutaDe(galeria.locator('img').last())).not.toBe(vistas[i])
      }
    }
    const esperadas = referencia(`fichas/${project.name}/galeria-${slug}`, vistas)
    expect(esperadas.filter((imagen) => !vistas.includes(imagen)), 'Imágenes que faltan en la galería').toEqual([])

    await galeria.click({ position: { x: 60, y: 60 } })
    const ampliada = page.getByRole('dialog')
    await expect(ampliada.locator('img').first()).toBeVisible()
    await ampliada.getByRole('button', { name: ETIQUETAS.es.cerrarGaleria }).click()
    await expect(ampliada).toBeHidden()
  })
}

test('los vídeos de Code-XR se abren en su tarjeta', async ({ page }, { project }) => {
  await abrir(page, '/es/projects/code-xr/')
  const videos: Record<string, string> = {}
  for (const boton of await page.getByRole('button', { name: /^Ver la demo: / }).all()) {
    const nombre = (await boton.getAttribute('aria-label')) ?? ''
    await boton.click()
    const video = page.locator('iframe')
    await expect(video).toHaveCount(1)
    videos[nombre] = (await video.getAttribute('src')) ?? ''
    await page.keyboard.press('Escape')
    await expect(video).toHaveCount(0)
  }
  expect(videos).toEqual(expect.objectContaining(referencia(`fichas/${project.name}/videos-code-xr`, videos)))
})
