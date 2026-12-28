import { existsSync } from 'node:fs';
import { readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

const OUT_DIR = path.resolve('out');
const SPANISH_OUT_DIR = path.join(OUT_DIR, 'es');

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

async function updateSpanishHtmlLang() {
  if (!existsSync(SPANISH_OUT_DIR)) {
    console.log('postbuild: no Spanish export directory found, skipping lang patch.');
    return;
  }

  const htmlFiles = await findHtmlFiles(SPANISH_OUT_DIR);
  let updated = 0;

  await Promise.all(
    htmlFiles.map(async (filePath) => {
      const html = await readFile(filePath, 'utf8');
      const nextHtml = html
        .replace('<html lang="en"', '<html lang="es"')
        .replaceAll('\\"lang\\":\\"en\\"', '\\"lang\\":\\"es\\"');

      if (nextHtml !== html) {
        await writeFile(filePath, nextHtml);
        updated += 1;
      }
    }),
  );

  console.log(`postbuild: patched lang="es" in ${updated} Spanish HTML file(s).`);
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

await updateSpanishHtmlLang();
await inlineSuspenseBlocks();
