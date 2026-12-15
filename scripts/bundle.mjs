// El arranque, la aplicación y las fuentes de la web son recursos independientes.
// Se conserva data.js como script externo para poder añadir títulos sin recompilar.
import {build,transform} from 'esbuild'
import {createHash} from 'node:crypto'
import {readFile,mkdir,writeFile} from 'node:fs/promises'
import {fileURLToPath,pathToFileURL} from 'node:url'
import {join} from 'node:path'

const root=fileURLToPath(new URL('../',import.meta.url))
const read=path=>readFile(join(root,path),'utf8')
const url=(name,body)=>name+'?v='+createHash('sha256').update(body).digest('hex').slice(0,12)
const social=`<link rel="canonical" href="https://gavilanbe.github.io/">
  <meta property="og:type" content="website">
  <meta property="og:title" content="gavilanbe 64 · La colección de juegos en cartucho">
  <meta property="og:description" content="Explora la habitación, elige un cartucho y pulsa START. En el móvil te espera la portátil de gavilanbe 64.">
  <meta property="og:image" content="https://gavilanbe.github.io/og.jpg">
  <meta property="og:url" content="https://gavilanbe.github.io/">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="apple-touch-icon" href="apple-touch-icon.png">
  <link rel="icon" href="favicon.svg" type="image/svg+xml">`

export async function artifacts(){
 const files=new Map()
 const script=async entry=>{
  const result=await build({absWorkingDir:root,entryPoints:[entry],bundle:true,format:'iife',
   minify:true,target:'es2020',legalComments:'inline',alias:{three:'three-studio'},write:false})
  return result.outputFiles[0].text.replace(/[ \t]+$/gm,'')
 }
 const [boot,main,style,template]=await Promise.all([
  script('studio/src/boot.js'),script('studio/entry.js'),
  Promise.all(['style','interface','boot','mobile'].map(n=>read('studio/web/'+n+'.css'))),
  read('studio/web/index.template.html')
 ])
 const sheet=(await transform(style.join('\n').replaceAll('url(fonts/', 'url(../../fonts/'),{loader:'css',minify:true,target:'es2020'})).code
 files.set('lib/collection/boot.js',boot)
 files.set('lib/collection/main.js',main)
 files.set('lib/collection/screen.css',sheet)
 const html=template.replace(/<link rel="icon" [^\n]+/,social)
  .replace(/<link rel="stylesheet" href="style.css">[\s\S]*?<link rel="stylesheet" href="mobile.css">/,
    '<link rel="stylesheet" href="'+url('lib/collection/screen.css',sheet)+'">')
  .replace('src="boot.js"', 'src="'+url('lib/collection/boot.js',boot)+'"')
  .replace('src="catalog.js"','src="data.js"')
  .replace('src="orbit.js"','src="'+url('lib/collection/main.js',main)+'"')
 files.set('index.html','<!-- Generado por scripts/bundle.mjs desde studio/web/index.template.html -->\n'+html)
 return files
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 await mkdir(join(root,'lib/collection'),{recursive:true})
 for(const [name,body] of await artifacts())await writeFile(join(root,name),body)
 console.log('gavilanbe 64 · portada y recursos compilados')
}
