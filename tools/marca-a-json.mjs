import fs from 'fs';import {LETRAS,RENGLON,CARA} from '../src/marca.js';import {aplanar} from '../src/trazos.js';
fs.writeFileSync('blender/marca.json',JSON.stringify({ancho:RENGLON.ancho,letras:RENGLON.map(r=>({x:r.x,w:r.w,p:aplanar(LETRAS[r.l][1])})),cara:CARA.map(t=>({f:t.f,c:t.c.map(([c,d])=>({c,p:aplanar(d)}))}))}));
