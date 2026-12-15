import assert from 'node:assert/strict'
import {readFileSync as file,existsSync} from 'node:fs'
import {runInNewContext,Script} from 'node:vm'
import {transform} from 'esbuild'
import {JSDOM} from 'jsdom'
import {artifacts} from './bundle.mjs'
import {EDITIONS} from '../editions.js'
import {catalog} from '../studio/catalog.js'
import {resolution} from '../studio/src/resolution.js'
import {collection,matches,byModel} from '../studio/src/collection.js'
import {glyph} from '../studio/src/glyphs.js'
import {handheldHTML} from '../studio/src/mobile.js'
import {bootArt} from '../studio/src/bootArt.js'
import {placement,cameraPose,insertion,contact,seated} from '../studio/src/transfer.js'

const read=p=>file(p,'utf8')
for(const [name,body] of await artifacts()){
 assert.ok(read(name)===body,'Ejecuta npm run bundle para actualizar '+name)
 if(name.endsWith('/graphics.js'))await transform(body,{format:'esm'})
 else if(name.endsWith('.js'))new Script(body)
}
const games=runInNewContext(read('data.js')+';GAMES')
const data=catalog(games,JSON.parse(read('studio/notes.json')))
const ordered=collection([...data],EDITIONS)
for(const [i,g] of ordered.entries()){
 assert.ok(g.genre&&g.short&&g.edition&&g.thumb)
 assert.ok(matches(g,'#'+g.serial))
 assert.ok(byModel(g,g.model))
 if(g.also){
  assert.ok(byModel(g,g.also.model))
  assert.ok(matches(g,EDITIONS[g.also.model].model))
  assert.equal(g.modelLabel,g.edition.model+' + '+EDITIONS[g.also.model].model)
 }
 assert.equal(Number(g.serial),i+1)
 for(const path of [g.thumb,g.preview].filter(Boolean))assert.ok(existsSync(path.split('?')[0]),path)
}
const doc=new JSDOM(read('index.html')).window.document
doc.querySelector('#portable').innerHTML=handheldHTML(glyph)
doc.querySelector('#powerOn').insertAdjacentHTML('beforeend',bootArt())
const ids=Array.from(doc.querySelectorAll('[id]'),n=>n.id)
assert.equal(ids.length,new Set(ids).size)
for(const name of ['pLCD','pCart','pStart','pSelect','pGavi','pKeyA','pKeyB','pKeyX','pKeyY','bedroom','powerOn','sockets','grid','monitor'])assert.ok(ids.includes(name),name)
assert.equal(doc.querySelectorAll('.bootLetter').length,11)
for(const a of doc.querySelectorAll('script[src],link[rel="stylesheet"],link[rel="preload"]')){
 const url=a.getAttribute('src')||a.getAttribute('href')
 assert.ok(existsSync(url.split('?')[0]),url)
}
assert.doesNotMatch(read('index.html'),/localhost|127\.0\.0\.1|file:\/\/|node_modules/)
for(const [width,height] of [[320,568],[375,667],[390,844],[430,932],[844,390],[932,430],[667,375]]){
 const dock=Math.min(width*.55,height*.31)
 const l=placement({left:0,top:0,width,height},{width:dock,top:5,bottom:5+dock*.317})
 const cam=cameraPose(l,contact),end=seated(l,cam)
 for(const dir of [-1,1]){
  const pose=insertion(l,cam,contact,dir,null,false)
  for(const k of Object.keys(end))assert.ok(Math.abs(pose[k]-end[k])<1e-6,k)
 }
}
console.log('✔ Compilación, '+ordered.length+' juegos, recursos, numeración, portada y ranura.')

// El arranque ligero no debe recuperar una dependencia estática del motor.
const graphic=doc.querySelector('script[data-graphics]')
assert.match(graphic.dataset.graphics,/^lib\/collection\/graphics\.js\?v=/)
assert.ok(existsSync(graphic.dataset.graphics.split('?')[0]))
assert.ok(graphic.textContent.length>0)
assert.equal(doc.querySelectorAll('script[src*="graphics"],link[href*="graphics"]').length,0)
assert.equal(doc.querySelector('#powerOn .bootLite').getAttribute('href'),'?lite')
assert.ok(read('lib/collection/main.js').length<180000,'La interfaz debe cargar sin Three.js')
const atlas=JSON.parse(read('studio/shelf.json'))
assert.ok(existsSync(atlas.url.split('?')[0]))
assert.equal(atlas.keys.length,new Set(atlas.keys).size)
assert.ok(atlas.width>0&&atlas.height>0&&atlas.columns>0)
const screen=resolution(false),low=resolution(true)
const ratio=()=>screen.ratio(1920,1080,2)
const initial=ratio()
assert.ok(low.ratio(1920,1080,2)<initial)
for(let i=0;i<30;i++)screen.sample(33,false)
assert.equal(ratio(),initial)
for(let i=0;i<6;i++)screen.sample(50,true)
assert.ok(ratio()<initial,'Los gestos también ajustan la resolución')
for(let i=0;i<120;i++)screen.sample(16,true)
assert.equal(ratio(),initial)
console.log('✔ Arranque independiente del motor, miniaturas y resolución adaptativa.')
