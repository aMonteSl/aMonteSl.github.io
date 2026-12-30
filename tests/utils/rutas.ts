export type Idioma = 'es' | 'en'

export const PROYECTOS = ['code-xr', 'dependentium', 'obt', 'honor-course-1', 'honor-course-2']

const PAGINAS = [
  { nombre: 'inicio', ruta: '/' },
  { nombre: 'uses', ruta: '/uses/' },
  { nombre: 'fosdem', ruta: '/talks/fosdem-2027/' },
  ...PROYECTOS.map((slug) => ({ nombre: slug, ruta: `/projects/${slug}/` })),
]

export const IDIOMAS: Idioma[] = ['es', 'en']

export const conIdioma = (ruta: string, idioma: Idioma) => (idioma === 'es' ? `/es${ruta}` : ruta)

/** Las 16 páginas de la web: ocho en cada idioma */
export const RUTAS = IDIOMAS.flatMap((idioma) =>
  PAGINAS.map(({ nombre, ruta }) => ({ idioma, id: `${idioma}-${nombre}`, nombre, ruta: conIdioma(ruta, idioma) })),
)

/** Idiomas que no guardan referencia de textos: se comprueba que están completos y que sus páginas funcionan */
export const OTROS_IDIOMAS = [
  { idioma: 'zh', navegador: 'zh-CN', direccion: 'ltr' },
  { idioma: 'hi', navegador: 'hi-IN', direccion: 'ltr' },
  { idioma: 'ar', navegador: 'ar-EG', direccion: 'rtl' },
  { idioma: 'fr', navegador: 'fr-CA', direccion: 'ltr' },
  { idioma: 'de', navegador: 'de-AT', direccion: 'ltr' },
] as const

export const RUTAS_OTROS_IDIOMAS = OTROS_IDIOMAS.flatMap(({ idioma, direccion }) =>
  PAGINAS.map(({ nombre, ruta }) => ({ idioma, direccion, nombre, ruta: `/${idioma}${ruta}` })),
)

/** Nombres accesibles por los que los tests encuentran los controles, como los oye un lector de pantalla */
export const ETIQUETAS = {
  es: {
    verGrupo: 'Ver grupo',
    abrirMenu: 'Abrir menú de navegación',
    menu: 'Menú de navegación',
    irAlProyecto: 'Ir al proyecto',
    imagenSiguiente: 'Imagen siguiente',
    cerrarGaleria: 'Cerrar la galería',
    correoCopiado: 'Correo copiado',
    cambiarA: { en: 'Cambiar a English', es: 'Cambiar a Español' },
    elegirIdioma: /^Selección de idioma/,
    aviso: 'Este sitio está escrito en inglés, español, chino, hindi, árabe, francés y alemán',
    noExiste: 'Esta página no existe',
  },
  en: {
    verGrupo: 'View group',
    abrirMenu: 'Open navigation menu',
    menu: 'Navigation menu',
    irAlProyecto: 'Go to project',
    imagenSiguiente: 'Next image',
    cerrarGaleria: 'Close image gallery',
    correoCopiado: 'Email copied',
    cambiarA: { en: 'Switch to English', es: 'Switch to Español' },
    elegirIdioma: /^Language selection/,
    aviso: 'This site is written in English, Spanish, Chinese, Hindi, Arabic, French and German',
    noExiste: 'This page does not exist',
  },
} as const
