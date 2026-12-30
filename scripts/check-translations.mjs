#!/usr/bin/env node

import { readdir, readFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

/**
 * Comprueba que cada idioma tiene los mismos textos que el inglés: ni una clave
 * de menos ni de más, y con los mismos huecos ({year}, {title}...).
 */

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const MESSAGES = path.join(ROOT, 'src/i18n/messages')
const PROJECT_TEXTS = path.join(ROOT, 'src/content/projectTexts')

const readJson = async file => JSON.parse(await readFile(file, 'utf8'))

function flatten(value, prefix = '', result = new Map()) {
  if (value && typeof value === 'object') {
    for (const [key, child] of Object.entries(value)) {
      if (key !== '_comment') flatten(child, prefix ? `${prefix}.${key}` : key, result)
    }
  } else {
    result.set(prefix, value)
  }
  return result
}

const placeholders = text => (String(text).match(/\{\w+\}/g) ?? []).sort().join(' ')

function compare(name, reference, translated) {
  const problems = []
  for (const [key, text] of reference) {
    if (!translated.has(key)) problems.push(`${name}: falta "${key}"`)
    else if (String(translated.get(key)).trim() === '' && String(text).trim() !== '') problems.push(`${name}: "${key}" está vacío`)
    else if (placeholders(text) !== placeholders(translated.get(key))) problems.push(`${name}: "${key}" no tiene los mismos huecos que el inglés`)
  }
  for (const key of translated.keys()) {
    if (!reference.has(key)) problems.push(`${name}: sobra "${key}"`)
  }
  return problems
}

const problems = []

const english = flatten(await readJson(path.join(MESSAGES, 'en.json')))
const languages = (await readdir(MESSAGES)).filter(file => file.endsWith('.json') && file !== 'en.json')
for (const file of languages) {
  problems.push(...compare(`messages/${file}`, english, flatten(await readJson(path.join(MESSAGES, file)))))
}

// Los textos de los proyectos en inglés y español viven en projects.json; los
// demás idiomas tienen todos el mismo esquema en projectTexts.
const projects = await readJson(path.join(ROOT, 'src/content/projects.json'))
const texts = (await readdir(PROJECT_TEXTS)).filter(file => file.endsWith('.json'))
const first = flatten(await readJson(path.join(PROJECT_TEXTS, texts[0])))
for (const file of texts) {
  const translated = await readJson(path.join(PROJECT_TEXTS, file))
  problems.push(...compare(`projectTexts/${file}`, first, flatten(translated)))

  for (const project of projects) {
    const text = translated[project.slug]
    if (!text) {
      problems.push(`projectTexts/${file}: falta el proyecto "${project.slug}"`)
      continue
    }
    for (const key of Object.keys(project).filter(key => key.endsWith('_en'))) {
      const translatedText = text[key.slice(0, -'_en'.length)]
      if (translatedText === undefined) {
        problems.push(`projectTexts/${file}: a "${project.slug}" le falta "${key.slice(0, -'_en'.length)}"`)
      } else if (Array.isArray(project[key]) && project[key].length !== translatedText.length) {
        problems.push(`projectTexts/${file}: "${project.slug}.${key}" no tiene el mismo número de elementos`)
      }
    }
  }
}

if (problems.length > 0) {
  console.error(problems.join('\n'))
  process.exit(1)
}

console.log(`Los textos de ${languages.length + 1} idiomas tienen las mismas claves (${english.size}).`)
