export type Idioma = 'es' | 'en'

export const PROYECTOS = ['code-xr', 'dependentium', 'obt', 'honor-course-1', 'honor-course-2']

const PAGINAS = [
  { nombre: 'inicio', ruta: '/' },
  { nombre: 'uses', ruta: '/uses/' },
  ...PROYECTOS.map((slug) => ({ nombre: slug, ruta: `/projects/${slug}/` })),
]

export const IDIOMAS: Idioma[] = ['es', 'en']

export const conIdioma = (ruta: string, idioma: Idioma) => (idioma === 'es' ? `/es${ruta}` : ruta)

/** Las 14 páginas de la web: siete en cada idioma */
export const RUTAS = IDIOMAS.flatMap((idioma) =>
  PAGINAS.map(({ nombre, ruta }) => ({ idioma, id: `${idioma}-${nombre}`, nombre, ruta: conIdioma(ruta, idioma) })),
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
    aviso: 'Este sitio está escrito en inglés y español',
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
    aviso: 'This site is written in English and Spanish',
    noExiste: 'This page does not exist',
  },
} as const
