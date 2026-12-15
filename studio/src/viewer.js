import * as T from 'three'
import {gamePack} from './pack.js'
import {lightbox} from './console.js'

const pi=Math.PI, clamp=T.MathUtils.clamp
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
let viewer

// Un solo visor para toda la colección, sin bucle activo al cerrar la ficha.
function makeViewer(art){
 const renderer=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'})
 const canvas=renderer.domElement,scene=new T.Scene(),camera=new T.PerspectiveCamera(22,1,.1,10)
 const variants=new Map()
 let pak
 lightbox(renderer,scene)
 scene.environmentIntensity=.51
 const key=new T.DirectionalLight(0xfff0db,2.1),rim=new T.DirectionalLight(0xcedbff,2.15)
 key.position.set(-2.2,3.8,4);rim.position.set(1.7,2,-1.7)
 scene.add(key,rim,new T.HemisphereLight(0xfffbf7,0xffcfb2,1.22))
 renderer.setClearColor(0,0)
 canvas.setAttribute('role','img')
 let frame=0,last=0,game,turn,sound,drag,bank=0,yaw=0,pitch=0,offset=0
 const schedule=()=>{if(!frame)frame=requestAnimationFrame(draw)}
 const observer=new ResizeObserver(resize)
 function resize(){
  const w=canvas.clientWidth,h=canvas.clientHeight
  if(!w||!h)return
  camera.aspect=w/h;camera.position.z=Math.max(3.38,4.2*h/w)
  camera.updateProjectionMatrix();renderer.setPixelRatio(Math.min(2.5,devicePixelRatio))
  renderer.setSize(w,h,false);schedule()
 }
 function draw(now){
  frame=0
  if(!game||!canvas.isConnected)return
  const dt=clamp((now-last)/1000,.006,.065);last=now
  const d=reduced.matches?1:1-Math.exp(-dt*(drag?31:11))
  const rot=pak.g.rotation,goalX=(Math.cos(yaw)*.125+pitch),goalY=yaw-.24+offset
  rot.y+=(goalY-rot.y)*d;rot.x+=(goalX-rot.x)*d;rot.z+=(.079+bank-rot.z)*d
  pak.gloss.material.opacity=.36+.55*Math.abs(Math.sin(rot.y*2))
  pak.print(game)
  if(pak.flash){
   pak.flash.material.map.offset.x=.2-Math.sin(rot.y+.24)*.51
   pak.flash.material.opacity=Math.min(.59,Math.abs(Math.sin(rot.y+.24))*.89)
  }
  renderer.render(scene,camera)
  if(Math.abs(goalX-rot.x)+Math.abs(goalY-rot.y)+Math.abs(.079+bank-rot.z)>.0005||!art[game.name]?.image?.width&&now-lastOpen<2400)schedule()
 }
 function snap(angle){
  yaw=Math.round(angle/pi)*pi
  offset=pitch=bank=0;drag=null
  const back=!!(Math.round(yaw/pi)%2)
  turn.setAttribute('aria-label',back?'Ver la portada':'Ver el reverso')
  turn.lastElementChild.textContent=back?'Portada':'Girar'
  canvas.setAttribute('aria-label',(back?'Reverso':'Portada')+' del cartucho de '+game.display)
  schedule()
 }
 function flip(direction=1){if(!game)return;snap(yaw+direction*pi);sound()}
 canvas.onpointerdown=e=>{
  if(e.button!==0||drag)return
  canvas.setPointerCapture(e.pointerId)
  drag={x:e.clientX,y:e.clientY,id:e.pointerId,start:yaw}
  canvas.classList.add('caught')
 }
 canvas.onpointermove=e=>{
  if(drag&&e.pointerId===drag.id){
   const dx=e.clientX-drag.x,dy=e.clientY-drag.y
   yaw=drag.start+dx*pi/Math.min(190,canvas.clientWidth*.44)
   pitch=clamp(-dy*.009,-.8,.85);bank=clamp(dx*.00054,-.093,.093)
   offset=0
  }else if(!drag&&e.pointerType==='mouse'&&!reduced.matches){
   const r=canvas.getBoundingClientRect()
   offset=((e.clientX-r.left)/r.width-.5)*.51
   pitch=(.5-(e.clientY-r.top)/r.height)*.48
  }
  schedule()
 }
 canvas.onpointerleave=()=>{if(!drag){offset=pitch=0;schedule()}}
 canvas.onlostpointercapture=e=>{
  canvas.classList.remove('caught')
  if(!drag||!game)return
  const start=drag.start,delta=yaw-start
  if(e.type==='pointercancel')snap(start)
  else if(Math.abs(delta)<.044&&Math.abs(pitch)<.1)flip()
  else{snap(Math.abs(delta)>.31*pi&&Math.abs(delta)<pi?start+Math.sign(delta)*pi:yaw);if(yaw!==start)sound()}
 }
 canvas.onpointercancel=canvas.onlostpointercapture
 let lastOpen
 function open(host,g,button,fx){
  game=g;turn=button;sound=fx;lastOpen=performance.now()
  const portable=document.body.dataset.room==='mobile'
  if(pak)pak.g.visible=false
  if(!variants.has(portable))variants.set(portable,gamePack(scene,art,false,portable))
  pak=variants.get(portable)
  host.replaceChildren(canvas,turn)
  host.classList.add('turntable')
  turn.onclick=()=>flip()
  pak.g.visible=true
  pak.g.rotation.set(-.04,reduced.matches?-.24:-.85,.13,'ZXY')
  snap(0);resize();observer.observe(canvas)
 }
 function stop(){
  observer.disconnect();cancelAnimationFrame(frame);frame=0;game=turn=drag=null
  canvas.classList.remove('caught');canvas.remove()
 }
 return {open,flip,stop}
}
export function displayPack(host,g,art,icon,sound){
 if(!art)return
 try{
  viewer??=makeViewer(art)
  const button=document.createElement('button')
  button.className='turnPak';button.innerHTML=icon('orbit')+'<span>Girar</span>'
  viewer.open(host,g,button,sound)
 }catch(error){console.warn('Vista plana del cartucho',error)}
}
export function closePack(){viewer?.stop()}
export function rotatePack(dir){viewer?.flip(dir)}
