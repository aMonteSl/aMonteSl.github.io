import type { Page } from '@playwright/test'
import { readFileSync } from 'node:fs'

export interface Contenido {
  /** Textos en el orden en que aparecen, agrupados por sección */
  textos: Record<string, string[]>
  /** Destinos de los enlaces */
  enlaces: string[]
  /** Archivo y texto alternativo de cada imagen */
  imagenes: string[]
}

const { codeXr } = JSON.parse(readFileSync('src/content/marketplaceStats.json', 'utf8'))
const descargas = String(codeXr.displayDownloads).replace('+', '')

/** La cifra de descargas de Code-XR se actualiza sola: que cambie no es perder contenido. */
export const normalizar = (texto: string) =>
  texto.replace(new RegExp(`(?<!\\d)${descargas}(?=\\+)`, 'g'), '«descargas»')

interface Opciones {
  /** Selector del que leer; por defecto, la página entera */
  desde?: string
  /** `true`: solo lo que se ve. `false`: todo lo que hay en el HTML */
  soloVisible?: boolean
}

/** Lee lo que la página muestra sin depender de sus componentes ni de sus clases. */
export async function extraer(page: Page, { desde = 'body', soloVisible = true }: Opciones = {}): Promise<Contenido> {
  const contenido = await page.evaluate(
    ({ desde, soloVisible }) => {
      const raiz = document.querySelector(desde)
      if (!raiz) throw new Error(`No existe ${desde}`)

      const seVe = (el: Element) => !soloVisible || el.checkVisibility({ opacityProperty: true, visibilityProperty: true })
      const seccion = (el: Element) =>
        el.closest('section[id]')?.id ?? (el.closest('footer') ? 'pie' : el.closest('header, aside') ? 'cabecera' : 'general')
      const bloque = (el: Element) => {
        let actual = el
        while (actual !== raiz && actual.parentElement && getComputedStyle(actual).display.startsWith('inline')) {
          actual = actual.parentElement
        }
        return actual
      }

      const textos: Record<string, string[]> = {}
      const nodos = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT)
      let anterior: Element | null = null
      while (nodos.nextNode()) {
        const texto = nodos.currentNode.textContent ?? ''
        const padre = nodos.currentNode.parentElement
        if (!padre || !texto.trim() || padre.closest('script, style, noscript, template') || !seVe(padre)) continue

        const lista = (textos[seccion(padre)] ??= [])
        const actual = bloque(padre)
        if (actual === anterior && lista.length > 0) lista[lista.length - 1] += texto
        else lista.push(texto)
        anterior = actual
      }
      for (const [id, lista] of Object.entries(textos)) {
        textos[id] = lista.map((texto) => texto.replace(/\s+/g, ' ').trim())
      }

      const unicos = (valores: string[]) => [...new Set(valores)].sort()
      return {
        textos,
        enlaces: unicos([...raiz.querySelectorAll('a[href]')].map((a) => a.getAttribute('href') ?? '')),
        imagenes: unicos(
          [...raiz.querySelectorAll('img')].map((img) => `${img.getAttribute('src')} | ${img.getAttribute('alt') ?? ''}`),
        ),
      }
    },
    { desde, soloVisible },
  )

  for (const [id, lista] of Object.entries(contenido.textos)) contenido.textos[id] = lista.map(normalizar)
  return contenido
}
