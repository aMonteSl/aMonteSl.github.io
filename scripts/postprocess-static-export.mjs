import { readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

const OUT_DIR = path.resolve('out');
/** Every language but English, which is the one Next writes. Same list as src/i18n/config.ts. */
const TRANSLATIONS = [
  { locale: 'es', dir: 'ltr' },
  { locale: 'zh', dir: 'ltr' },
  { locale: 'hi', dir: 'ltr' },
  { locale: 'ar', dir: 'rtl' },
  { locale: 'fr', dir: 'ltr' },
  { locale: 'de', dir: 'ltr' },
];

async function findHtmlFiles(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = await Promise.all(
    entries.map((entry) => {
      const fullPath = path.join(dir, entry.name);

      if (entry.isDirectory()) {
        return findHtmlFiles(fullPath);
      }

      return entry.isFile() && entry.name.endsWith('.html') ? [fullPath] : [];
    }),
  );

  return files.flat();
}

/** Next writes the same <html> for the whole site, so each language gets its own `lang` and `dir` here */
async function updateHtmlLang({ locale, dir }) {
  const htmlFiles = await findHtmlFiles(path.join(OUT_DIR, locale));

  await Promise.all(
    htmlFiles.map(async (filePath) => {
      const html = await readFile(filePath, 'utf8');
      const nextHtml = html
        .replace('<html lang="en" dir="ltr"', `<html lang="${locale}" dir="${dir}"`)
        .replaceAll('\\"lang\\":\\"en\\",\\"dir\\":\\"ltr\\"', `\\"lang\\":\\"${locale}\\",\\"dir\\":\\"${dir}\\"`);

      if (nextHtml === html) throw new Error(`postbuild: no <html lang="en" dir="ltr"> in ${filePath}.`);
      await writeFile(filePath, nextHtml);
    }),
  );

  console.log(`postbuild: set lang="${locale}" dir="${dir}" in ${htmlFiles.length} HTML file(s).`);
}

/**
 * React serves large <Suspense> blocks hidden at the end of the page, with a script that moves them into
 * place. The home page only uses them to start up in small steps, so here they go back where they belong:
 * the content must be there without JavaScript.
 */
async function inlineSuspenseBlocks() {
  let moved = 0;

  for (const filePath of await findHtmlFiles(OUT_DIR)) {
    let html = await readFile(filePath, 'utf8');

    for (const [, id] of [...html.matchAll(/<template id="B:([0-9a-f]+)"><\/template>/g)]) {
      const slot = `<!--$?--><template id="B:${id}"></template><!--/$-->`;
      const opening = `<div hidden id="S:${id}">`;
      const reveal = `$RC("B:${id}","S:${id}")</script>`;
      const start = html.indexOf(opening);
      const scriptStart = html.lastIndexOf('</div><script>', html.indexOf(reveal));

      if (!html.includes(slot) || start < 0 || scriptStart < start) {
        throw new Error(`postbuild: unknown Suspense markup in ${filePath} (block ${id}).`);
      }

      const content = html.slice(start + opening.length, scriptStart);
      html = html.slice(0, start) + html.slice(html.indexOf(reveal) + reveal.length);
      html = html.replace(slot, () => `<!--$-->${content}<!--/$-->`);
      moved += 1;
    }

    if (/ hidden id="S:|\$RC\(/.test(html)) {
      throw new Error(`postbuild: Suspense content left hidden in ${filePath}.`);
    }
    await writeFile(filePath, html);
  }

  console.log(`postbuild: put ${moved} Suspense block(s) back in place.`);
}

for (const translation of TRANSLATIONS) await updateHtmlLang(translation);
await inlineSuspenseBlocks();
