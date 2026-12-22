// Catálogo vivo: compara data/games.json con los repos públicos de GitHub.
// node tools/sincronizar.mjs           → enseña lo que falta
// node tools/sincronizar.mjs --anadir  → añade los que digan su modelo («Hecho con Claude Opus 5.5») y graba su metraje
import fs from 'fs';import {execFileSync,spawnSync} from 'child_process';
const G=JSON.parse(fs.readFileSync('data/games.json'));const FUERA=new Set(JSON.parse(fs.readFileSync('data/fuera.json')));
const R=JSON.parse(execFileSync('gh',['repo','list','gavilanbe','--limit','300','--visibility','public','--json','name,description,homepageUrl,createdAt,isFork,isArchived'],{encoding:'utf8'}));
const id=s=>{const m=(s||'').match(/(opus|fable|sonnet|haiku|astra)\s*([\d.]+)?/i);if(!m)return'';const n=m[1].toLowerCase(),v=m[2]?.replace(/\.$/,'');return n==='fable'&&v==='5'?'fable':v?`${n}-${v}`:n};
const faltan=R.filter(r=>!r.isFork&&!r.isArchived&&!FUERA.has(r.name)&&!G.some(g=>g.name===r.name||g.repo.endsWith('/'+r.name)));
if(!faltan.length){console.log(`Al día: ${G.length} juegos.`);process.exit()}
for(const r of faltan)console.log(`${r.name.padEnd(24)} ${(id(r.description)||'¿modelo?').padEnd(12)} ${r.homepageUrl||'terminal'}  ${r.description||''}`);
if(process.argv.includes('--anadir')){const n=[];for(const r of faltan){const m=id(r.description);if(!m){console.log('· sin modelo, no lo añado:',r.name);continue}
    const t=(r.description||'').replace(/\s*[·.—-]?\s*Hecho con .*$/i,'').trim();const web=(r.homepageUrl||'').includes('github.io');G.push({name:r.name,title:r.name.replace(/[-_]/g,' ').replace(/^./,c=>c.toUpperCase()),tagline:t,type:web?'web':'terminal',play:web?r.homepageUrl:'',repo:`https://github.com/gavilanbe/${r.name}`,thumb:`thumbs/${r.name}.jpg`,wip:false,kind:'juego',model:m});n.push([r.name,web])}
  fs.writeFileSync('data/games.json',JSON.stringify(G,null,1));const w=n.filter(x=>x[1]).map(x=>x[0]).join(',');if(w)for(const m of['pc','movil'])spawnSync('node',['tools/grabar.mjs',m,'0/1',w],{stdio:'inherit'});
  const sharp=(await import('sharp')).default;for(const[k,web]of n)if(web&&fs.existsSync(`tmp/grab-pc/${k}.jpg`)&&!fs.existsSync(`public/thumbs/${k}.jpg`))await sharp(`tmp/grab-pc/${k}.jpg`).resize(640,400,{fit:'cover'}).jpeg({quality:86}).toFile(`public/thumbs/${k}.jpg`);
  console.log('Añadidos:',n.map(x=>x[0]).join(', ')||'ninguno')}
