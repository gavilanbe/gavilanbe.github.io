#!/bin/bash
# Hornea la luz completa del escritorio: tools/hornear.sh [resolución] [muestras]
cd "$(dirname "$0")/.."; R=${1:-4096}; M=${2:-384}
h(){ blender -b blender/horno.blend -P blender/hornear.py -- "$@" 2>&1 | grep -E 'HORN|ENT|rror|line'; }
blender -b blender/escena.blend -P blender/hornear.py -- preparar 2>&1 | grep -E 'rror|line|LISTO|UV'
(h grupo sol $R $M; h grupo cielo $R $M; h grupo ao $R 128)& (h grupo flexo $R $M; h grupo letrero $R $M)& (h grupo tele $R $M; h grupo pc $R $M; h entorno dia; h entorno noche)& wait
blender -b --python-exit-code 1 -P blender/combinar.py 2>&1 | grep -E 'COMB|rror|line'; node tools/empaquetar.mjs 2>&1 | grep -E 'KB|rror'
