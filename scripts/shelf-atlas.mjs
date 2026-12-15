// Empaquetado opcional de miniaturas para la balda lejana. Se ejecuta al
// actualizar las capturas con npm run thumbs. La ficha conserva la original.
import {readFileSync,writeFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {fileURLToPath} from 'node:url'
import {EDITIONS} from '../editions.js'
import {catalog} from '../studio/catalog.js'
import {collection,frontCount} from '../studio/src/collection.js'
process.chdir(fileURLToPath(new URL('../',import.meta.url)))
const data=runInNewContext(readFileSync('data.js','utf8')+';GAMES')
const games=collection(catalog(data,JSON.parse(readFileSync('studio/notes.json'))),EDITIONS)
const tiles=Object.keys(EDITIONS).flatMap(id=>{
 const row=games.filter(g=>g.model===id)
 return row.slice(0,frontCount(row.length))
}).filter(g=>g.preview)
const width=112,height=70,columns=6
const file='assets/collection/shelf.webp'
const inputs=tiles.map(g=>g.preview.split('?')[0])
execFileSync('magick',['montage',...inputs,'-tile',columns+'x','-geometry',width+'x'+height+'!+0+0','-background','#251831','-quality','74','-define','webp:method=6',file])
const version=createHash('sha256').update(readFileSync(file)).digest('hex').slice(0,12)
const atlas={width,height,columns,url:file+'?v='+version,keys:tiles.map(g=>g.preview)}
writeFileSync('studio/shelf.json',JSON.stringify(atlas,null,2)+'\n')
console.log(tiles.length+' portadas empaquetadas en '+file)
