import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { expect } from '@playwright/test'
import type { Contenido } from './extraer'

export const ACTUALIZAR = process.env.ACTUALIZAR_REFERENCIA === '1'

/** Devuelve lo registrado. Con ACTUALIZAR_REFERENCIA=1 lo sustituye antes por lo que hay ahora. */
export function referencia<T>(nombre: string, actual: T): T {
  const archivo = join('tests/referencia', `${nombre}.json`)
  if (ACTUALIZAR) {
    mkdirSync(dirname(archivo), { recursive: true })
    writeFileSync(archivo, `${JSON.stringify(actual, null, 2)}\n`)
  }
  if (!existsSync(archivo)) throw new Error(`Falta la referencia ${archivo}`)
  return JSON.parse(readFileSync(archivo, 'utf8'))
}

// Sin espacios, para que dé igual en cuántas etiquetas HTML esté partido un texto
const compacto = (texto: string) => texto.replace(/\s+/g, '')
const veces = (texto: string, frase: string) => texto.split(frase).length - 1

/** Frases que estaban y ya no están, o que aparecen menos veces. Añadir contenido nunca es un fallo. */
export function frasesPerdidas(antes: string[], ahora: string[]): string[] {
  const textoAntes = compacto(antes.join(' '))
  const textoAhora = compacto(ahora.join(' '))
  return [...new Set(antes)].filter((frase) => veces(textoAhora, compacto(frase)) < veces(textoAntes, compacto(frase)))
}

export function comprobarContenido(antes: Contenido, ahora: Contenido) {
  for (const [seccion, frases] of Object.entries(antes.textos)) {
    expect.soft(frasesPerdidas(frases, ahora.textos[seccion] ?? []), `Textos perdidos en «${seccion}»`).toEqual([])
  }
  expect.soft(antes.enlaces.filter((href) => !ahora.enlaces.includes(href)), 'Enlaces perdidos').toEqual([])
  expect.soft(antes.imagenes.filter((imagen) => !ahora.imagenes.includes(imagen)), 'Imágenes perdidas').toEqual([])
}
