import * as T from 'three'
import {pi,vec,tex,rand,unlit,hoop,star,clamp} from './kit.js'
export function reactions(scene){
 const sparkle=tex(96,96,c=>{
  c.shadowBlur=10;c.shadowColor='white'
  star(c,48,48,40,4,'#fff')
 })
 const heart=tex(90,90,c=>{
  c.fillStyle='#ff5397';c.lineWidth=7;c.strokeStyle='#fff5dc'
  c.beginPath();c.moveTo(45,79);c.bezierCurveTo(-43,19,32,-10,45,24);c.bezierCurveTo(58,-10,133,19,45,79)
  c.stroke();c.fill()
 })
 const notes=tex(96,96,c=>{c.font='900 84px Arial';c.fillStyle='#ffea84';c.fillText('♫',4,80)})
 const pop=hoop(scene,unlit(0xffcc66,{transparent:true,opacity:.8,depthWrite:false}),0,0,0,1,.034,52)
 pop.rotation.x=-pi/2;pop.visible=false
 const particles=[]
 for(let i=0;i<32;i++){
  const p=new T.Sprite(new T.SpriteMaterial({map:sparkle,transparent:true,depthWrite:false}))
  scene.add(p);p.visible=false;particles.push({p,v:vec(),at:vec(),born:0,life:0})
 }
 let start=0,offset=0
 function burst(where,kind='spark',count=14){
  const pt=where.isVector3?where:vec(...where)
  const now=performance.now()/1000
  if(kind==='snap'){start=now;pop.position.copy(pt);pop.visible=true}
  for(let i=0;i<count;i++){
   const k=particles[offset++%particles.length],a=i*2*pi/count
   const icon=kind==='heart'||kind==='radio'
   k.p.visible=true;k.born=now+rand()*.067;k.life=(icon?.87:.43)+rand()*.328
   k.at.copy(pt);k.at.x+=Math.cos(a)*(icon?.145:.48);k.at.z+=.13+Math.sin(a)*.222
   k.v.set(Math.cos(a)*(icon?.47:1.817),1.25+rand()*(icon?.41:1.406),Math.sin(a)*(icon?.17:.85))
   k.icon=icon;k.sz=(icon?.353:.118)+rand()*.122
   k.p.material.map=kind==='heart'?heart:kind==='radio'?notes:sparkle
   k.p.material.color.set(icon?0xffffff:[0xffe055,0xffffff,0x71ffdc,0xff956b][i%4])
   k.p.position.copy(k.at)
  }
 }
 function update(now){
  const t=now/1000
  if(pop.visible){
   const f=clamp((t-start)/.41,0,1)
   pop.material.opacity=.85*(1-f)**2;pop.scale.set(.73+1.3*f,.36+f,1);pop.visible=f<1
  }
  for(const k of particles){
   if(!k.p.visible)continue
   const f=clamp((t-k.born)/k.life,0,1)
   k.p.visible=f<1;k.p.position.copy(k.at).addScaledVector(k.v,f*k.life)
   k.p.position.y-=f*f*(k.icon?.119:1.07)
   k.p.scale.setScalar(k.sz*Math.sin(f*pi)**.65)
   k.p.material.rotation=(k.icon?.232:1.29)*Math.sin(f*7+k.v.x*7)
   k.p.material.opacity=1-f*f
  }
 }
 return {burst,update}
}
