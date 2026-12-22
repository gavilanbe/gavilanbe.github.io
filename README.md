# GAVILANBE

El catálogo de juegos de [gavilanbe](https://github.com/gavilanbe) como un escritorio en 3D: los juegos web van en **cartucho** a la consola, los de terminal en **disquete** al PC y los que tienen versión táctil en **tarjeta** a la portátil. El fichero tiene nueve cajones, uno por modelo.

```sh
npm install
npm run dev        # http://localhost:4410
npm test           # recorrido completo en Chromium (con dev en marcha)
npm run build
```

`?dia` / `?noche` fuerzan la luz, `?sinintro` salta el arranque y `#/ceba` abre un juego concreto.

## Añadir un juego

`npm run sync` compara el catálogo con los repos públicos y enseña lo que falta. `npm run sync -- --anadir` añade los que digan su modelo en la descripción («Hecho con Claude Opus 5.5»), graba su metraje para la tele y la portátil y saca la portada. Los repos que no son juegos van en `data/fuera.json`.

- Carátula: `node tools/caratulas.mjs <id>` la recorta de la portada o del metraje; sin fichero en `public/portadas/`, la web dibuja una.
- Táctil: añadirlo a `MOVIL` en `src/datos.js` (`v` vertical, `h` apaisado).
- De terminal: sus órdenes en `data/comandos.json` y su captura en `public/thumbs/`.
- Modelo nuevo: una entrada en `MODELOS`. Son nueve cajones; `ids` admite varios modelos en uno.

## Cómo está hecho

- `src/mundo.js` motor: luz horneada en cinco grupos que se mezclan en vivo, profundidad de campo y aparatos que botan (`bota`, `golpeMesa`).
- `src/ui.js` la interfaz: teclas, ficha y regla son objetos 3D maquetados en píxeles. Los botones del HTML van encima, transparentes, para el teclado y los lectores de pantalla.
- `src/estante.js` la balda y lo que llevas en la mano · `src/gavilan.js` el gavilán · `src/main.js` el recorrido.

## Cambiar el mundo

`blender/escena.py` modela el escritorio, `blender/piezas.py` cartucho, disquete y tarjeta, y `blender/gavilan.py` el personaje. Las serigrafías salen de `tools/calcos.mjs`.

```sh
node tools/calcos.mjs
for f in escena piezas gavilan; do blender -b -P blender/$f.py; done
./tools/hornear.sh 4096 768      # hornea la luz y lo empaqueta todo en public/mundo
```

El logo sale entero de `src/marca.js`; `node tools/marca.mjs` exporta los SVG y los iconos. Maderas y yeso: [Poly Haven](https://polyhaven.com), CC0.
