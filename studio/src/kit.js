import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

export const pi=Math.PI,vec=(...a)=>new T.Vector3(...a),clamp=T.MathUtils.clamp
let seed=71
export const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
export const choice=list=>list[Math.floor(rand()*list.length)]
export function tex(w,h,paint,sharp=false){
 const el=document.createElement('canvas');el.width=w;el.height=h;paint(el.getContext('2d'),w,h)
 const t=new T.CanvasTexture(el);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4
 if(sharp)t.magFilter=T.NearestFilter
 return t
}
const paintCache=new Map(),geomCache=new Map()
export function mat(color,params={}){
 if(color?.isMaterial)return color
 if(color?.isTexture)return new T.MeshStandardMaterial({map:color,roughness:.82,...params})
 if(Object.keys(params).length)return new T.MeshStandardMaterial({color,...params})
 if(!paintCache.has(color))paintCache.set(color,new T.MeshStandardMaterial({color,roughness:.73}))
 return paintCache.get(color)
}
export const unlit=(color,opt={})=>new T.MeshBasicMaterial(color?.isTexture?{map:color,...opt}:{color,...opt})
export function add(p,o,x=0,y=0,z=0){o.position.set(x,y,z);p.add(o);return o}
export function node(p,...a){return add(p,new T.Group(),...a)}
export function mesh(p,g,m,x,y,z){
 const o=add(p,new T.Mesh(g,mat(m)),x,y,z)
 o.castShadow=!o.material.isMeshBasicMaterial&&!o.material.transparent;o.receiveShadow=o.castShadow
 return o
}
function cache(id,fn){if(!geomCache.has(id))geomCache.set(id,fn());return geomCache.get(id)}
export function box(p,m,x,y,z,w,h,d,r=0,n=2){
 const g=cache(['cube',w,h,d,r,n].join(),()=>r?new RoundedBoxGeometry(w,h,d,n,r):new T.BoxGeometry(w,h,d))
 return mesh(p,g,m,x,y,z)
}
export function ball(p,m,x,y,z,w,h=w,d=w,n=16){
 const g=cache('ball'+n,()=>new T.SphereGeometry(1,n,Math.ceil(n*.75)))
 const o=mesh(p,g,m,x,y,z);o.scale.set(w,h,d);return o
}
export function cylinder(p,m,x,y,z,top,bottom,h,n=24){
 const g=cache(['cyl',top,bottom,h,n].join(),()=>new T.CylinderGeometry(top,bottom,h,n))
 return mesh(p,g,m,x,y,z)
}
export function hoop(p,m,x,y,z,r,b,n=36){
 const g=cache(['tor',r,b,n].join(),()=>new T.TorusGeometry(r,b,9,n))
 return mesh(p,g,m,x,y,z)
}
export function panel(p,m,x,y,z,w,h){
 const pl=mesh(p,cache('plane',()=>new T.PlaneGeometry(1,1)),m,x,y,z)
 pl.scale.set(w,h,1);pl.castShadow=false
 return pl
}
export function ground(p,m,x,y,z,w,h){
 const o=panel(p,m,x,y,z,w,h);o.rotation.x=-pi/2;return o
}
export function wire(p,m,points,r,n=32,segments=8){
 const curve=new T.CatmullRomCurve3(points.map(v=>v.isVector3?v:vec(...v)))
 return mesh(p,new T.TubeGeometry(curve,n,r,segments,false),m)
}
export function rod(p,m,start,end,r,r2=r,n=12){
 const a=vec(...start),b=vec(...end),mid=a.clone().add(b).multiplyScalar(.5)
 const o=cylinder(p,m,...mid.toArray(),r2,r,a.distanceTo(b),n)
 o.quaternion.setFromUnitVectors(vec(0,1,0),b.sub(a).normalize());return o
}
export const radial=tex(128,128,c=>{
 const v=c.createRadialGradient(64,64,0,64,64,64)
 for(const [k,a] of [[0,1],[.14,.91],[.32,.62],[.5,.31],[.73,.085],[1,0]])v.addColorStop(k,'rgba(255,255,255,'+a+')')
 c.fillStyle=v;c.fillRect(0,0,128,128)
})
export function glow(p,x,y,z,color,w,h,a=.5){
 const o=add(p,new T.Sprite(new T.SpriteMaterial({map:radial,color,transparent:true,opacity:a,depthWrite:false,blending:T.AdditiveBlending})),x,y,z)
 o.scale.set(w,h,1);o.raycast=()=>{};return o
}
export function shadow(p,x,y,z,w,d,a=.6){
 const o=ground(p,unlit(0x230f26,{map:radial,transparent:true,depthWrite:false,opacity:a}),x,y,z,w,d);o.renderOrder=1;o.raycast=()=>{};return o
}
export function bulb(p,color,intensity,dist,x,y,z){return add(p,new T.PointLight(color,intensity,dist,1.8),x,y,z)}
export function label(text,bg,ink,w=512,h=128,sz=82){
 return tex(w,h,c=>{
  if(bg){c.fillStyle=bg;c.fillRect(0,0,w,h)}
  c.font='900 '+sz+'px "Arial Black", Arial, sans-serif';c.textBaseline='middle';c.textAlign='center';c.fillStyle=ink
  c.fillText(text,w/2,h*.54,w*.94)
 })
}
// Fusionar piezas opacas con colores por vértice, conservando texturas y pivotes móviles.
export function bake(root){
 root.updateWorldMatrix(true,true);const inv=root.matrixWorld.clone().invert()
 const groups=new Map()
 function walk(o){
  if(o.userData.moving)return
  if(o.isMesh&&o.material.isMeshStandardMaterial&&!o.material.transparent&&!o.material.map&&!o.material.emissive.getHex()&&!o.material.vertexColors){
   const key=[o.castShadow,o.receiveShadow,o.material.metalness,o.material.roughness,o.material.side].join()
   if(!groups.has(key))groups.set(key,[])
   groups.get(key).push(o)
  }
  for(const a of o.children)walk(a)
 }
 walk(root)
 for(const list of groups.values()){
  if(list.length<3)continue
  const m=list[0].material.clone();m.vertexColors=true;m.color.set(0xffffff)
  const gs=list.map(o=>{
   const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone(),col=o.material.color
   g.applyMatrix4(inv.clone().multiply(o.matrixWorld))
   const colors=new Float32Array(g.attributes.position.count*3)
   for(let j=0;j<colors.length;j+=3){colors[j]=col.r;colors[j+1]=col.g;colors[j+2]=col.b}
   for(const name of Object.keys(g.attributes))if(!['position','normal'].includes(name))g.deleteAttribute(name)
   g.setAttribute('color',new T.BufferAttribute(colors,3));o.removeFromParent();return g
  })
  const o=mesh(root,mergeGeometries(gs),m);o.castShadow=list[0].castShadow;o.receiveShadow=list[0].receiveShadow;gs.forEach(g=>g.dispose())
 }
 return root
}
export function timber(base,rows=7,floor=false){
 return tex(1024,1024,(c,w,h)=>{
  c.fillStyle=base;c.fillRect(0,0,w,h)
  for(let j=0;j<rows;j++){
   let H=h/rows,y=j*H
   c.fillStyle=choice(['#3912281a','#fff3b217','#d8683e22','#39122809']);c.fillRect(0,y,w,H)
   for(let i=0;i<78;i++){
    const cy=y+rand()*H
    c.beginPath();c.moveTo(0,cy);c.bezierCurveTo(393,cy+rand()*11-5,710,cy+rand()*18-9,w,cy)
    c.strokeStyle=choice(['#fff0c512','#31102a11','#3912300c']);c.lineWidth=rand()*2.2;c.stroke()
   }
   if(floor){
    c.fillStyle='#461b30b0';c.fillRect(0,y,w,2);c.fillStyle='#ffd99272';c.fillRect(0,y+2,w,1.4)
    for(let i=0;i<2;i++){
     const x=((j*.27+i*.5)%1)*w;c.fillStyle='#4b1f3290';c.fillRect(x,y,2,H)
     for(const v of [.18,.82]){c.beginPath();c.arc(x+8,y+H*v,1.8,0,pi*2);c.fill()}
    }
   }
  }
 })
}
export function textile(t){
 const c=t.image.getContext('2d'),w=c.canvas.width,h=c.canvas.height
 for(let i=0;i<w;i+=3){c.fillStyle='#fff9ea0c';c.fillRect(i,0,1,h);c.fillStyle='#24102909';c.fillRect(0,i,w,1)}
 for(let i=0;i<17000;i++){c.fillStyle=i%2?'#ffffff17':'#10042221';c.fillRect(rand()*w,rand()*h,2,2)}
 return t
}
export function star(c,x,y,rad,n,color,rot=0){
 c.fillStyle=color;c.beginPath()
 for(let j=0;j<2*n;j++){const a=rot+j*pi/n,r=j%2?rad*.4:rad;c.lineTo(x+r*Math.sin(a),y-r*Math.cos(a))}
 c.fill()
}
