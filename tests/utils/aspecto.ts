import { existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import type { Locator, Page, TestInfo } from '@playwright/test'
import sharp from 'sharp'
import { expect } from './base'
import { ACTUALIZAR } from './referencia'

// Las capturas se guardan a mitad de tamaño y en WebP: en PNG ocuparían 40 MB en el repositorio.
const ESCALA = 0.5
/** Lado de cada zona comparada, en píxeles de la captura reducida (64 px en pantalla) */
const ZONA = 32
/** Diferencia de color (0-255) a partir de la cual un píxel cuenta como distinto */
const TOLERANCIA = 24
/** Parte de la zona que tiene que cambiar para darla por distinta */
const PROPORCION = 0.15

const pixeles = async (imagen: Buffer | string) => {
  const { data, info } = await sharp(imagen).removeAlpha().raw().toBuffer({ resolveWithObject: true })
  return { data, ancho: info.width, alto: info.height }
}

/** Compara por zonas, para que un botón que desaparece se note igual en una página corta que en una larga. */
async function zonasDistintas(antes: string, ahora: Buffer): Promise<string[]> {
  const [a, b] = await Promise.all([pixeles(antes), pixeles(ahora)])
  if (Math.abs(a.ancho - b.ancho) > 1 || Math.abs(a.alto - b.alto) > 1) {
    const medidas = ({ ancho, alto }: typeof a) => `${ancho / ESCALA}×${alto / ESCALA}`
    return [`El tamaño ha pasado de ${medidas(a)} a ${medidas(b)} px`]
  }

  const ancho = Math.min(a.ancho, b.ancho)
  const alto = Math.min(a.alto, b.alto)
  const zonas: string[] = []
  for (let y0 = 0; y0 < alto; y0 += ZONA) {
    for (let x0 = 0; x0 < ancho; x0 += ZONA) {
      let distintos = 0
      for (let y = y0; y < Math.min(y0 + ZONA, alto); y++) {
        for (let x = x0; x < Math.min(x0 + ZONA, ancho); x++) {
          const i = (y * a.ancho + x) * 3
          const j = (y * b.ancho + x) * 3
          if ([0, 1, 2].some((canal) => Math.abs(a.data[i + canal] - b.data[j + canal]) > TOLERANCIA)) distintos++
        }
      }
      if (distintos > ZONA * ZONA * PROPORCION) zonas.push(`x=${x0 / ESCALA}, y=${y0 / ESCALA}`)
    }
  }
  return zonas
}

export async function comprobarAspecto(objetivo: Page | Locator, nombre: string, testInfo: TestInfo, { fullPage = true } = {}) {
  // El navegador descodifica las imágenes aparte: sin esperar, alguna puede salir en negro
  const pagina = 'goto' in objetivo ? objetivo : objetivo.page()
  await pagina.evaluate(() =>
    Promise.all([...document.images].filter((imagen) => imagen.complete).map((imagen) => imagen.decode().catch(() => {}))),
  )

  const opciones = { animations: 'disabled', caret: 'hide', scale: 'css' } as const
  const captura = 'goto' in objetivo
    ? await objetivo.screenshot({ ...opciones, fullPage })
    : await objetivo.screenshot(opciones)

  const { width = 0 } = await sharp(captura).metadata()
  const reducida = await sharp(captura).resize({ width: Math.round(width * ESCALA) }).webp({ quality: 85 }).toBuffer()
  const archivo = join('tests/referencia/aspecto', testInfo.project.name, `${nombre}.webp`)

  if (ACTUALIZAR) {
    mkdirSync(dirname(archivo), { recursive: true })
    writeFileSync(archivo, reducida)
  }
  if (!existsSync(archivo)) throw new Error(`Falta la referencia ${archivo}`)

  const zonas = await zonasDistintas(archivo, reducida)
  if (zonas.length > 0) {
    await testInfo.attach(`${nombre} (antes)`, { path: archivo, contentType: 'image/webp' })
    await testInfo.attach(`${nombre} (ahora)`, { body: reducida, contentType: 'image/webp' })
  }
  expect.soft(zonas, `Zonas de «${nombre}» que han cambiado de aspecto`).toEqual([])
}
