# Tests de la web

Comprueban que la web sigue teniendo todo su contenido y que nada se ha roto. Comparan lo que se ve
con una referencia registrada desde `main` (`ecbd75a`, 27 de diciembre de 2026) y se ejecutan en local.

## Cómo se ejecutan

La primera vez:

```bash
npm install
npx playwright install chromium
```

Después:

```bash
npm test                  # todo, compilando antes la web
npm run test:contenido    # todo menos las capturas
npm run test:aspecto      # solo las capturas
npm run test:informe      # informe con las capturas de antes y ahora
npx playwright test -g trayectoria         # solo los tests con esa palabra en el nombre
npx playwright test --project=movil        # solo un tamaño: movil, tableta, escritorio o sitio
```

Con `SIN_BUILD=1` delante se usa la carpeta `out/` que ya exista. Solo sirve si no ha cambiado
el código desde la última compilación.

La compilación de los tests finge que es 27 de diciembre de 2026, para que la trayectoria no cambie
cada día. Antes de publicar `out/` a mano, compila con `npm run build`.

## Qué comprueban

- **Textos, enlaces e imágenes** de las 14 páginas, en español e inglés, en móvil (390 px), tableta (820 px) y escritorio (1440 px).
- **Lo que solo se ve al pulsar**: fichas de competencias, etapas y logros de la trayectoria, proyectos destacados, galerías, vídeos y menú.
- **Lo que lee un buscador** sin JavaScript: títulos, descripciones, datos estructurados y contenido.
- **Archivos**: imágenes con sus medidas, CV y documentos. También los textos de `es.json`, `en.json` y `projects.json`, se usen o no.
- **Tarjetas de proyectos**: llegan giradas y acaban en la cuadrícula; con movimiento reducido no se mueven.
- **Pantalla completa**: los títulos llenan el ancho sin salirse, Code-XR tapa el suyo al subir, la frase de «Sobre mí» se ilumina y las referencias caben enteras.
- **Teclado y lectores de pantalla**: el foco nunca cae en algo invisible, las fichas de competencias lo retienen mientras están abiertas, los títulos van en orden y ningún control está dentro de otro.
- **Funcionamiento**: sin errores en consola, sin imágenes ni enlaces internos rotos, sin desbordamiento horizontal, cambio de idioma.
- **Entrada**: la página servida no se vuelve a montar al arrancar, aunque se abra otro día, otro mes, otro año o en otro huso horario que al compilarla.
- **Chino, hindi, árabe y francés**: ningún texto sin traducir, cada página en su idioma y su dirección, sin salirse de la pantalla, y cada navegador llega a su versión. No se guarda referencia de sus textos ni de su aspecto.
- **Aspecto**: capturas en los tres tamaños, con el movimiento reducido. Solo se comparan en Linux.
- **Apertura de proyectos**: la imagen viaja de la tarjeta a la cabecera y vuelve, sin dejar restos ni perder la posición; de un proyecto a otro, las dos imágenes se cruzan; no lo hace con movimiento reducido ni sin soporte del navegador.
- **Con animaciones activas**: tras recorrer la página, ningún texto se queda oculto.
- **Al volver a subir**: cada animación se rearma solo cuando ha salido por debajo de la pantalla, y no se repite al llegar desde abajo ni en la portada.

No comprueban si las animaciones son fluidas ni si los enlaces externos responden.

Añadir contenido nunca hace fallar los tests de contenido. Buscan los textos en su sección y los controles
por su nombre accesible, no por componentes ni clases, así que se puede reorganizar el código por dentro.

## Cuando un cambio es intencionado

Si se cambia un texto o el diseño a propósito, se vuelve a registrar solo lo afectado:

```bash
ACTUALIZAR_REFERENCIA=1 npx playwright test aspecto
```

Después hay que revisar con `git diff tests/referencia` que solo ha cambiado lo que se quería. Las líneas
borradas son contenido que la web ha perdido.
