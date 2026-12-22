import sharp from 'sharp';import fs from 'fs';import {execFileSync} from 'child_process';
const T='tmp/luz/',O='public/mundo/';fs.mkdirSync(O,{recursive:true});const j=JSON.parse(fs.readFileSync(T+'luz.json'));const raw={width:j.res,height:j.res,channels:3};
for(const n of['dia','flexo','letrero','extra']){const d=fs.readFileSync(T+n+'.rgb');for(const r of[4096,2048]){if(r>j.res||(r===4096&&n!=='dia'))continue;await sharp(d,{raw}).resize(r,r,{kernel:'lanczos3'}).webp({quality:r===4096?86:90,effort:5,smartSubsample:true}).toFile(`${O}${n}-${r}.webp`)}}
for(const n of['t_mesa','t_abedul','t_contra'])await sharp(T+n+'.png').webp({quality:86}).toFile(O+n+'.webp');
for(const d of['dia','noche'])fs.copyFileSync(T+`entorno-${d}.hdr`,O+`entorno-${d}.hdr`);
fs.writeFileSync('src/luz.json',JSON.stringify(j.esc));
for(const m of['escena','piezas'])execFileSync('npx',['gltf-transform','optimize',T+m+'.glb',O+m+'.glb','--compress','meshopt','--join','false','--flatten','false','--simplify','false','--palette','false','--instance','false','--prune','false','--texture-compress','false'],{stdio:'inherit'});
for(const f of fs.readdirSync(O))console.log(f,(fs.statSync(O+f).size/1024|0)+' KB');
