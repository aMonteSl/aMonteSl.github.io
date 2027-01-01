#!/usr/bin/env node
/**
 * Draws the images shown when a page is shared (LinkedIn, WhatsApp, X), all 1200x630:
 *   public/images/og/portfolio-<locale>.png  the home, one per language, with the texts of its hero
 *   public/images/og/<slug>.png                one per project, valid for every language
 *
 * Chromium draws them (Playwright, already used by the tests) because it shapes Arabic and Hindi properly.
 * The fonts come from Google Fonts, so every computer draws the same. Run it after changing the hero
 * headline, adding a language or adding a project: `npm run gen:og`. It is not part of the build.
 * LinkedIn keeps an image by its address: a redrawn one only shows there under a new file name.
 */
import { readdir, readFile, stat } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from '@playwright/test'
import sharp from 'sharp'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const OUTPUT_DIR = path.join(ROOT, 'public/images/og')
const MESSAGES = path.join(ROOT, 'src/i18n/messages')
const SIZE = { width: 1200, height: 630 }
const DOMAIN = 'adrianmonteslinares.com'
const RTL = ['ar']

/** What each project's card says and shows. Names only: the title below the image is already translated. */
const PROJECTS = {
  'code-xr': { name: 'Code-XR', tags: ['VS Code', 'TypeScript', 'WebXR'], image: 'code-xr/xr-room-v1-2-0.webp' },
  dependentium: { name: 'Dependentium', tags: ['Python', 'Nix', 'GitHub API'], image: 'dependentium/01-nix-file-size-density.webp' },
  obt: { name: 'OBT', tags: ['React', 'TypeScript', 'Azure'], image: 'obt/logo.jpg' },
  'honor-course-1': { name: 'GreenHouse', tags: ['C++', 'UML', 'Doxygen'], image: 'honor-course-1/01-umlet-architecture.webp' },
  'honor-course-2': { name: 'StepByStep', tags: ['Android', 'Kotlin', 'GPX'], image: 'honor-course-2/02-new-route-map.webp' },
}

const FONTS =
  'https://fonts.googleapis.com/css2?family=Inter:wght@400;700&family=Noto+Sans+Arabic:wght@400&family=Noto+Sans+Devanagari:wght@400&family=Noto+Sans+SC:wght@400&display=block'

// Design tokens (src/app/globals.css)
const STYLES = `
  * { margin: 0; box-sizing: border-box }
  body {
    ${Object.entries(SIZE).map(([side, value]) => `${side}: ${value}px`).join(';')};
    display: flex; align-items: center; justify-content: space-between; gap: 56px; padding: 0 80px;
    color: #D2B6A1; font-family: Inter, 'Noto Sans Arabic', 'Noto Sans Devanagari', 'Noto Sans SC', sans-serif;
    background:
      radial-gradient(circle 440px at 82% 24%, rgb(166 107 87 / .22), transparent),
      radial-gradient(circle 380px at 12% 100%, rgb(166 107 87 / .12), transparent), #040304;
  }
  .text { flex: 1; min-width: 0 }
  h1 { color: #EFD2BC; font-size: 60px; line-height: 1.1; letter-spacing: -.02em }
  p { font-size: 30px; line-height: 1.4; text-wrap: balance }
  .role { margin-top: 24px; font-size: 36px }
  .accent { color: #DCA293; margin-top: 8px }
  .domain { margin-top: 36px; padding-top: 32px; border-top: 1px solid rgb(166 107 87 / .64); font-size: 28px }
  .portrait { width: 270px; height: 270px; border-radius: 50%; border: 4px solid #DCA293; object-fit: cover }
  .project .text { flex: 0 0 420px }
  .project .accent { font-size: 28px; white-space: nowrap }
  .shot { max-width: 564px; max-height: 510px; border-radius: 12px }
`

// The hyphen that does not break keeps "Full-Stack" in one line
const escapeHtml = (value) => value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/-/g, '\u2011')

async function toDataUrl(file) {
  const png = await sharp(path.join(ROOT, 'public', file)).png().toBuffer()
  return `data:image/png;base64,${png.toString('base64')}`
}

const page = ({ locale = 'en', className = '', body }) => `<!doctype html>
<html lang="${locale}" dir="${RTL.includes(locale) ? 'rtl' : 'ltr'}">
<head><meta charset="utf-8"><link rel="stylesheet" href="${FONTS}"><style>${STYLES}</style></head>
<body class="${className}">${body}</body></html>`

async function homeCards() {
  const portrait = await toDataUrl('images/profile/hero-320@2x.jpg')
  const files = (await readdir(MESSAGES)).filter((file) => file.endsWith('.json'))

  return Promise.all(
    files.map(async (file) => {
      const locale = path.basename(file, '.json')
      const { hero } = JSON.parse(await readFile(path.join(MESSAGES, file), 'utf8'))
      const [role, studies] = hero.headline.split(' · ')

      return {
        file: `portfolio-${locale}.png`,
        html: page({
          locale,
          body: `<div class="text">
            <h1><bdi>${escapeHtml(hero.name)}</bdi></h1>
            <p class="role">${escapeHtml(role)}</p>
            <p>${escapeHtml(studies)}</p>
            <p class="accent">${escapeHtml(hero.headlineSub)}</p>
            <p class="domain"><bdi>${DOMAIN}</bdi></p>
          </div><img class="portrait" src="${portrait}">`,
        }),
      }
    }),
  )
}

async function projectCards() {
  const projects = JSON.parse(await readFile(path.join(ROOT, 'src/content/projects.json'), 'utf8'))

  return Promise.all(
    projects.map(async ({ slug }) => {
      const card = PROJECTS[slug]
      if (!card) throw new Error(`og: add "${slug}" to PROJECTS in scripts/generate-og.mjs`)

      return {
        file: `${slug}.png`,
        html: page({
          className: 'project',
          body: `<div class="text">
            <h1>${escapeHtml(card.name)}</h1>
            <p class="accent">${escapeHtml(card.tags.join(' · '))}</p>
            <p class="domain">Adrián Montes Linares<br>${DOMAIN}</p>
          </div><img class="shot" src="${await toDataUrl(`projects/${card.image}`)}">`,
        }),
      }
    }),
  )
}

const cards = [...(await homeCards()), ...(await projectCards())]
const browser = await chromium.launch()
const tab = await browser.newPage({ viewport: SIZE })

for (const { file, html } of cards) {
  await tab.setContent(html, { waitUntil: 'networkidle' })
  await tab.evaluate(() => document.fonts.ready)
  const { hasFont, overflows } = await tab.evaluate(() => ({
    hasFont: document.fonts.check('700 60px Inter'),
    overflows: document.body.scrollWidth > innerWidth || document.body.scrollHeight > innerHeight,
  }))
  if (!hasFont) throw new Error('og: the fonts could not be downloaded')
  if (overflows) throw new Error(`og: the text of ${file} does not fit`)

  // WhatsApp ignores heavy images: a palette keeps them well under 300 KB
  const output = path.join(OUTPUT_DIR, file)
  await sharp(await tab.screenshot()).png({ palette: true, quality: 90, compressionLevel: 9 }).toFile(output)
  console.log(`og: ${file} ${Math.round((await stat(output)).size / 1024)} KB`)
}

await browser.close()
