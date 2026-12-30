import { execFileSync } from "node:child_process";
import type { NextConfig } from "next";

const isProd = process.env.NODE_ENV === 'production';
const isUserPages = true; // Este es un repo <usuario>.github.io

// Fecha del build (YYYY-MM-DD, hora de Madrid): "hoy" con el que se pre-renderiza el HTML estático
const buildDate = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Madrid' }).format(new Date());

// Día del último commit, para el mapa del sitio. Sin git (una copia descargada), el del build
function getLastModified(): string {
  try {
    return execFileSync('git', ['log', '-1', '--format=%cs'], { encoding: 'utf8' }).trim() || buildDate;
  } catch {
    return buildDate;
  }
}

const nextConfig: NextConfig = {
  // Sin esto, `next dev` escribe sus propias instrucciones en AGENTS.md
  agentRules: false,
  experimental: { agentUpgrade: false },
  output: "export",              // Imprescindible para GitHub Pages
  env: {
    NEXT_PUBLIC_BUILD_DATE: buildDate,
    NEXT_PUBLIC_LAST_MODIFIED: getLastModified(),
  },
  trailingSlash: true,           // Ayuda con rutas relativas en GH Pages
  distDir: isProd ? 'out' : '.next-dev',  // Evita conflictos: .next-dev en dev, out en prod
  images: {
    unoptimized: true,           // Evita optimizador de imágenes (no funciona en GH Pages)
  },
  // Para user pages (<usuario>.github.io), basePath y assetPrefix están vacíos
  basePath: isUserPages ? '' : (isProd ? '/aMonteSl.github.io' : ''),
  assetPrefix: isUserPages ? '' : (isProd ? '/aMonteSl.github.io/' : ''),
};

export default nextConfig;
