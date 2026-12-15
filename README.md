<div align="center">

# 🎮 gavilanbe 64

**Una habitación de los 90 con todos mis juegos en cartucho, cada uno del color del modelo que lo hizo. Coge uno de la pared, mételo en la consola y pulsa START.**

[![jugar](https://img.shields.io/badge/▶_abrir_la_colección-ff5b35?style=for-the-badge&labelColor=1c1a22)](https://gavilanbe.github.io/)

</div>

![gavilanbe 64](og.jpg)

## Cómo funciona

- **START** abre la habitación o enciende la portátil. Toca la animación de entrada, pulsa Intro o usa el botón Saltar para pasar directamente al título.
- **Habitación** muestra la tele, la consola, las baldas y las mascotas. Arrastra para mover la cámara. Usa el ojo o pulsa E para encontrar los objetos interactivos. Pulsa N para cambiar la luz y M para el sonido.
- **Estantería** agrupa los cartuchos por modelo. Busca por número o nombre, pulsa un cartucho para insertarlo o mantenlo pulsado para ver su ficha. Con el ratón puedes cogerlo y soltarlo sobre la ranura.
- **Consola** permite girar la cámara, elegir carcasa, sacar el cartucho y usar el mando. La opción Portátil del escritorio abre ORBIT en 3D.
- **Catálogo** filtra por modelo, género y plataforma. Guarda favoritos con el corazón. El número del lomo se conserva al filtrar y ordenar. El contador de navegación muestra la posición en los resultados actuales.
- **Jugar** abre los juegos web en un reproductor. Los proyectos de terminal muestran las indicaciones y el enlace al repositorio. Los controles de cada juego dependen del proyecto.
- Usa 1, 2, 3 y 4 para cambiar de vista. La tecla / abre la búsqueda y ? abre la guía.
- Los enlaces directos como [Westie Ware](https://gavilanbe.github.io/#westieware) abren la colección con ese cartucho.

### En un equipo lento

El [modo ligero](https://gavilanbe.github.io/?lite) abre directamente la portátil con los juegos, el buscador y los favoritos. Se puede combinar con un cartucho, por ejemplo [Glup](https://gavilanbe.github.io/?lite#glup). Para volver al 3D, abre el menú de la portátil y elige Habitación.

La web ajusta la resolución mientras mueves la cámara o cambias de juego. Si el navegador no ofrece aceleración suficiente, está activo el ahorro de datos o tarda demasiado en preparar el 3D, se activa el modo ligero. Los juegos se ejecutan en sus propias páginas y pueden tener requisitos gráficos distintos.

### En el teléfono

La [portátil](https://gavilanbe.github.io/?pocket) se adapta a la orientación. A o START abre el juego, B guarda un favorito, X enseña la ficha e Y elige al azar. SELECT abre el catálogo. Usa la cruceta para elegir otro título o saltar entre modelos.

Mantén pulsado el cartucho superior para extraerlo, desliza a los lados y suelta para insertarlo. Gavi cambia la carcasa. Desde el menú se puede entrar en la habitación. Los enlaces `?pocket` y `?desktop` fuerzan cada modalidad.

La versión [clásica](https://gavilanbe.github.io/classic/) sigue disponible. El código de la habitación anterior se conserva en [g64/](g64/).

## Desarrollo

- La aplicación vive en [studio/src/](studio/src/). La plantilla y las hojas de estilo están en [studio/web/](studio/web/). El catálogo se construye a partir de `data.js`, `editions.js` y `studio/notes.json`.
- Instala con `npm ci`. Tras editar el código, estilos, modelos o reseñas, ejecuta `npm run bundle` para regenerar `index.html` y `lib/collection/`. Los nombres de los recursos incluyen una versión derivada del contenido.
- `npm run build` también prepara la carpeta `dist/`. Para probarla, ejecuta `python3 -m http.server 4391 --bind 127.0.0.1 --directory dist` y abre [la portada local](http://127.0.0.1:4391/).
- `npm test` comprueba catálogo, recursos, numeración, geometría de inserción, compilación y edición clásica. `npm run smoke` comprueba la navegación, el catálogo, la inserción y la apertura del reproductor en Chromium. La primera vez ejecuta `npx playwright install chromium`.
- En la versión anterior, `npm run bundle:legacy` genera `legacy.html` y `lib/g64/`. Para probar esa edición con Chromium se mantiene `npm run smoke:legacy`. El laboratorio antiguo sigue en `g64/lab.html?a=cart` con las dependencias instaladas.
- `npm run thumbs` genera con ImageMagick las miniaturas WebP de 320 × 200 y agrupa las portadas visibles de la habitación en `assets/collection/shelf.webp`. Ejecuta `npm run bundle` para incorporar el nuevo índice de portadas. Si añades un juego antes de regenerarlas, la balda usa su miniatura individual. Las fuentes y Three.js se sirven en el propio sitio. Sus licencias están en [assets/collection/licenses/](assets/collection/licenses/).

## Añadir un juego

1. Añade su entrada en `data.js` (orden alfabético por `name`):

```js
{
  "name": "mi-juego",                                   // slug del repo
  "title": "🎮 MI JUEGO · Un subtítulo",                // emoji, título y, si quieres, subtítulo tras « · »
  "tagline": "Una frase con gancho.",
  "type": "web",                                        // "web" | "terminal"
  "play": "https://gavilanbe.github.io/mi-juego/",      // vacío si es terminal
  "repo": "https://github.com/gavilanbe/mi-juego",
  "thumb": "thumbs/mi-juego.jpg",                       // 640×400 (16:10)
  "wip": false,                                          // cinta «WIP» en la etiqueta
  "new": true,                                           // pegatina «NUEVO»; sale puesto en la consola
  "kind": "juego",
  "model": "fable-5.2",                                  // una clave de editions.js
  "also": {"model": "opus-5.5", "note": "con"}           // opcional: un segundo modelo
}
```

2. Deja su captura en `thumbs/mi-juego.jpg` (640×400) y ejecuta `npm run thumbs`.
3. Quita el `"new": true` de la hornada anterior.
4. `npm test`, commit y push a `main`. Los datos se leen al cargar: **no hace falta reempaquetar**.

**Un modelo nuevo** es una línea en `EDITIONS` de [`editions.js`](editions.js) (nombre, color del
plástico, color de fondo, tinta y material) y después `npm run bundle`.

La ficha puede incluir `genre` y `short` en [studio/notes.json](studio/notes.json). Si se omiten, se usa «Otros» y la descripción de `data.js`. Ejecuta `npm run bundle` después de cambiar las reseñas.

La estantería tiene una balda por modelo. Comprueba visualmente la distribución al añadir ediciones o ampliar una balda. La edición anterior, que también utiliza los datos de la colección, tiene espacio para 18 columnas de seis cartuchos.

El cartucho **TRAZO** es de edición `astra` (plástico fosforito) y se publica en [gavilanbe.github.io/trazo/](https://gavilanbe.github.io/trazo/). Su código vive en [gavilanbe/trazo](https://github.com/gavilanbe/trazo).

El cartucho **NAGU & GAVI · El corazón de la selva** también es `astra`: [jugar](https://gavilanbe.github.io/nagu-gavi/) · [código](https://github.com/gavilanbe/nagu-gavi). Incluye intro con retratos parlantes, cinco semillas de sol y 36 plumas.

El cartucho **INVOCA** (ajedrez de bestias isométrico en micro pixel art) es de edición `fable-5.1` (hielo): [jugar](https://gavilanbe.github.io/invoca/) · [código](https://github.com/gavilanbe/invoca).

El cartucho **CEBA** (aventura 3D tipo Ocarina de una cebolla dulce, con arte estilo picoCAD) estrena la edición `fable-5.2` (coral): [jugar](https://gavilanbe.github.io/ceba/) · [código](https://github.com/gavilanbe/ceba).
