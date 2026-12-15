import assert from 'node:assert/strict'
import {readFileSync as file,existsSync} from 'node:fs'
import {runInNewContext,Script} from 'node:vm'
import {JSDOM} from 'jsdom'
import {artifacts} from './bundle.mjs'
import {EDITIONS} from '../editions.js'
import {catalog} from '../studio/catalog.js'
import {collection,matches} from '../studio/src/collection.js'
import {glyph} from '../studio/src/glyphs.js'
import {handheldHTML} from '../studio/src/mobile.js'
import {bootArt} from '../studio/src/bootArt.js'
import {placement,cameraPose,insertion,contact,seated} from '../studio/src/transfer.js'

const read=p=>file(p,'utf8')
for(const [name,body] of await artifacts()){
 assert.ok(read(name)===body,'Ejecuta npm run bundle para actualizar '+name)
 if(name.endsWith('.js'))new Script(body)
}
const games=runInNewContext(read('data.js')+';GAMES')
const data=catalog(games,JSON.parse(read('studio/notes.json')))
const ordered=collection([...data],EDITIONS)
for(const [i,g] of ordered.entries()){
 assert.ok(g.genre&&g.short&&g.edition&&g.thumb)
 assert.ok(matches(g,'#'+g.serial))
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
