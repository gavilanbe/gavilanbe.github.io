// El arranque y la interfaz comparten una única decisión de vista. La prueba
// usa el propio lienzo de la sala, sin reservar un contexto WebGL de prueba.
const params=new URLSearchParams(location.search)
const route=params.get('vista')||(params.has('pocket')?'movil':params.has('desktop')?'habitacion':'')
const desktop=['habitacion','consola','estanteria'].includes(route)
const small=matchMedia('(max-width: 700px), (max-width: 960px) and (max-height: 510px)')
const src=new URL(document.currentScript.dataset.graphics,document.baseURI).href
const economy=navigator.hardwareConcurrency<=4||navigator.deviceMemory<=4
let lite=params.has('lite')||(!desktop&&(navigator.connection?.saveData||navigator.connection?.effectiveType?.endsWith('2g')))
let pending,graphics,gl
const portable=()=>lite||route==='movil'||(small.matches&&!desktop)
function context(){
 if(!gl){
  const canvas=document.getElementById('bedroom')
  gl=canvas.getContext('webgl2',{alpha:true,antialias:false,powerPreference:'high-performance',failIfMajorPerformanceCaveat:!desktop})
 }
 return gl
}
function load(){
 if(lite)return Promise.resolve(null)
 if(!pending){
  try{
   if(!window.WebGL2RenderingContext||(!portable()&&!context())){lite=true;return Promise.resolve(null)}
   pending=import(src).then(mod=>lite?null:graphics=mod).catch(()=>{lite=true;return null})
  }catch{lite=true;return Promise.resolve(null)}
 }
 return pending
}
async function prepare(){
 if(portable())return
 let timer
 const timeout=new Promise(resolve=>{
  timer=setTimeout(()=>{lite=true;resolve(null)},Math.max(100,2800-performance.now()))
 })
 try{await Promise.race([load(),timeout])}finally{clearTimeout(timer)}
}
export const performanceMode={small,route,economy,portable,load,prepare,context,
 get graphics(){return lite?null:graphics},get lite(){return !!lite},
 fallback(){lite=true}
}
