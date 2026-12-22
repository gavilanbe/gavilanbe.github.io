#!/bin/bash
# blender/ver.sh salida camX camY camZ tX tY tZ lente [dia|noche]
blender -b "$(dirname "$0")/escena.blend" -P "$(dirname "$0")/mirar.py" -- "$PWD/tmp/$1.png" "${@:2}" 2>&1 | grep -iE 'error|line' ; true
