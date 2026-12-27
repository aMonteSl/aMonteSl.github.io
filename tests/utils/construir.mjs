// Build de los tests: igual que `npm run build`, pero con la fecha fijada y sin consultar las
// descargas de Code-XR en el Marketplace (se usa la cifra guardada en el repositorio).
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const fechaFija = fileURLToPath(new URL('./fecha-fija.cjs', import.meta.url))

function ejecutar(args, env = {}) {
  const { status } = spawnSync(process.execPath, args, { stdio: 'inherit', env: { ...process.env, ...env } })
  if (status !== 0) process.exit(status ?? 1)
}

ejecutar(['scripts/generate-project-images.mjs'])
ejecutar(['node_modules/next/dist/bin/next', 'build'], {
  NODE_ENV: 'production',
  NEXT_TELEMETRY_DISABLED: '1',
  NODE_OPTIONS: `${process.env.NODE_OPTIONS ?? ''} --require ${JSON.stringify(fechaFija)}`.trim(),
})
ejecutar(['scripts/postprocess-static-export.mjs'])
