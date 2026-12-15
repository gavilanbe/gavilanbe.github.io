import * as T from 'three'
import {gamePack} from './pack.js'

// Un solo búfer transparente para las dos piezas. Cada pasada tiene su propio
// plano de recorte, de modo que la que llega puede tapar el frontal de la consola.
export function stage3D(container,art){
 const renderer=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:'low-power'})
 const scene=new T.Scene(),camera=new T.OrthographicCamera(0,1,1,0,.1,5000)
 camera.position.z=2000
 const pieces=[gamePack(scene,art,false,true),gamePack(scene,art,false,true)]
 const canvas=renderer.domElement
 canvas.className='pMould';container.append(canvas)
 const lamp=(hex,intensity,x,y,z)=>{
  const l=new T.DirectionalLight(hex,intensity)
  l.position.set(x,y,z);scene.add(l);return l
 }
 lamp(0xfff7df,2.1,-3,6,5)
 lamp(0xd0ceff,.8,4,-1,3)
 lamp(0xb4eaff,3.8,2,4,-3)
 lamp(0xffbc8e,1.66,-3,-1,-2)
 const key=lamp(0xfff5ec,1.04,-2,3,3)
 scene.add(new T.HemisphereLight(0xfffaff,0xd1bcff,1.28))
 renderer.autoClear=false;renderer.setClearColor(0,0)
 let w=0,h=0,printing=false
 function resize(){
  const width=innerWidth,height=innerHeight
  if(width===w&&height===h&&!printing)return
  printing=false
  w=width;h=height
  const ratio=Math.min(2.25,Math.max(1.6,devicePixelRatio),Math.sqrt(1900000/(w*h)))
  if(renderer.getPixelRatio()!==ratio)renderer.setPixelRatio(ratio)
  renderer.setSize(w,h,false)
  camera.right=w;camera.top=h;camera.updateProjectionMatrix()
 }
 function begin(){
  resize()
  renderer.setScissorTest(false)
  renderer.clear()
 }
 function draw(i,g,p,foil=0,light=0){
  if(!p||!g||!p.w)return
  const pak=pieces[i],m=pak.g
  pak.print(g);m.visible=true
  m.scale.setScalar(p.w/1.186)
  m.position.set(p.x,h-p.y,0)
  m.rotation.set(p.rx,p.ry,p.rz,'ZXY')
  pak.gloss.material.opacity=.29+Math.min(.46,Math.abs(p.ry))
  pak.flash.material.opacity=Math.sin(Math.PI*foil)*.59
  pak.flash.material.map.offset.x=.61-foil*.82
  key.position.x=-3+foil*6;key.intensity=.76+light
  const cut=Math.min(h,Math.max(0,p.cut))
  renderer.setScissorTest(true);renderer.setScissor(0,h-cut,w,cut)
  renderer.clearDepth()
  renderer.render(scene,camera)
  m.visible=false
 }
 // Fotografías del mismo molde para las baldas. Se dibujan cuando el visor
 // está oculto. Una balda nunca crea otro contexto WebGL.
 function photo(g,output){
  printing=true
  const W=output.width,H=output.height
  if(w!==W||h!==H||renderer.getPixelRatio()!==1){
   if(renderer.getPixelRatio()!==1)renderer.setPixelRatio(1)
   renderer.setSize(W,H,false)
   camera.right=W;camera.top=H;camera.updateProjectionMatrix()
  }
  w=W;h=H
  renderer.setScissorTest(false);renderer.clear()
  draw(1,g,{x:W*.5,y:H*.511,w:W*.974,rx:-.098,ry:-.018,rz:0,cut:H},0,.04)
  output.getContext('2d').drawImage(canvas,0,0)
 }
 return {begin,draw,canvas,photo}
}

// La misma geometría de trayectoria sigue funcionando sin aceleración WebGL.
export function stageDOM(container){
 const pieces=[0,1].map(()=>{
  const mask=document.createElement('div')
  mask.className='pSpare'
  mask.innerHTML='<div class="pDummy"><b></b><small></small><img alt="" draggable="false"></div>'
  container.append(mask);return mask
 })
 function draw(i,g,p){
  const mask=pieces[i],box=mask.firstElementChild
  mask.hidden=false
  if(box.dataset.game!==g.name){
   box.dataset.game=g.name
   box.style.setProperty('--dye',g.edition.plastic)
   box.querySelector('b').textContent=g.serial+'  ·  '+g.edition.model
   box.querySelector('small').textContent=g.caption
   box.querySelector('img').src=g.thumb
  }
  mask.style.height=Math.min(innerHeight,p.cut)+'px'
  box.style.width=p.w+'px'
  box.style.transform='translate3d('+(p.x-p.w/2)+'px,'+(p.y-p.w*.428)+'px,0) perspective(840px) rotateZ('+(-p.rz)+'rad) rotateX('+p.rx+'rad) rotateY('+p.ry+'rad)'
 }
 return {draw,begin(){for(const p of pieces)p.hidden=true}}
}
