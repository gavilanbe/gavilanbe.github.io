import {createBedding} from './fabric.js'
import * as T from 'three'
import {pi,vec,rand,choice,node,mesh,mat,unlit,box,ball,cylinder,hoop,wire,rod,panel,ground,glow,shadow,bulb,tex,label,bake,timber,textile,star,radial} from './kit.js'
import {sky} from './sky.js'
export function furnish(scene,art,action,pals){
 const room=node(scene),wall=node(room,0,0,-4.66),things=node(scene)
 const cream=0xffe6ac,wood=0x9a4226,light=0xfb9950,edge=0x562137,ink=0x292039,oak=mat(timber('#bb5a2e')),plum=0x572957
 const floor=timber('#cd7445',12,true);floor.wrapS=floor.wrapT=T.RepeatWrapping;floor.repeat.set(2.6,1.8)
 ground(room,mat(floor),0,0,3.98,25,18)
 // Papeles pintados, guardas de madera y rodapiés
 const paper=tex(512,512,c=>{
  c.fillStyle='#ffae74';c.fillRect(0,0,512,512)
  for(let i=0;i<8;i++){
   c.fillStyle='#d662482e';c.fillRect(64*i,0,14,512)
   c.fillStyle='#ffe09847';c.fillRect(64*i+15,0,3,512)
   for(let j=0;j<7;j++){
    c.strokeStyle='#b8483136';c.lineWidth=1.6;c.beginPath();c.moveTo(i*64+32,j*80+38);c.lineTo(i*64+39,j*80+26);c.lineTo(i*64+46,j*80+38);c.lineTo(i*64+39,j*80+50);c.closePath();c.stroke()
   }
  }
 });paper.wrapS=paper.wrapT=T.RepeatWrapping;paper.repeat.set(4.2,1.6)
 const wallpaper=mat(paper)
 function siding(p){
  panel(p,wallpaper,0,4.76,-.07,21.5,9.52)
  box(p,0x346071,0,.796,0,21.5,1.59,.094)
  for(let j=0;j<48;j++)box(p,0x254556,j*.451-10.75,.8,.046,.023,1.58,.033)
  for(const [y,m,h,d] of [[.11,edge,.22,.21],[.225,wood,.066,.235],[1.545,edge,.196,.181],[1.647,wood,.082,.23],[1.7,light,.037,.25]])box(p,m,0,y,.048,21.45,h,d)
 }
 siding(wall)
 ground(room,0x542330,0,9.44,4,22,18).rotation.x=pi/2
 for(let j=0;j<9;j++)box(room,0x7d392b,0,9.197,-4.5+j*2.15,19,.49,.263)
 for(const s of [-1,1]){
  const side=node(room,s*9.36,0,6);side.rotation.y=-s*pi*.5;siding(side)
  box(room,edge,s*9.25,4,-4.59,.22,8,.27)
 }
 // Gran ventana con visillos, nubes y ciudad ilustrada.
 const win=node(wall,-5.69,3.83,.04)
 const views=[false,true].map(n=>{const t=new T.CanvasTexture(sky(n));t.colorSpace=T.SRGBColorSpace;t.magFilter=T.NearestFilter;return t})
 const horizon=unlit(views[0]),winLight=[]
 const image=panel(win,horizon,0,0,.075,6.43,4.2)
 action(image,'night','Cambiar la luz')
 box(win,edge,0,0,.012,6.68,4.41,.1,.049)
 for(const s of [-1,1]){
  box(win,wood,s*3.23,0,.18,.194,4.4,.28,.036)
  box(win,wood,0,s*2.114,.176,6.75,.18,.33,.041)
  box(win,edge,s*3.1,0,.13,.057,4.1,.111)
 }
 box(win,0xffac52,0,-2.14,.29,6.97,.146,.72,.041)
 box(win,0x7d3520,-.076,0,.171,.098,4.14,.14,.02)
 box(win,0x8e3b27,0,1.27,.161,6.4,.088,.16,.01)
 box(win,0x632239,0,2.38,.48,7.43,.089,.092,.032)
 // Tela ondulada con pliegues y recogida.
 const folds=[]
 const striped=tex(512,512,c=>{
  c.fillStyle='#e65c38';c.fillRect(0,0,512,512)
  for(let i=0;i<8;i++){c.fillStyle='#ffb15e4f';c.fillRect(i*64,0,17,512)}
  c.fillStyle='#ffe9b5';c.fillRect(0,478,512,5);c.fillRect(0,491,512,2)
 })
 for(const s of [-1,1]){
  ball(win,0xf6a849,s*3.72,2.38,.48,.132)
  const cloth=new T.PlaneGeometry(1,1,48,20),attr=cloth.attributes.position
  for(let i=0;i<attr.count;i++){
   let f=attr.getY(i)+.5,u=attr.getX(i)+.5,cinch=Math.exp(-((f-.28)**2)/.013),width=.87+.55*f-.56*cinch
   attr.setXYZ(i,s*(3.52-width/2+.065*Math.sin(pi*2*f))+(u-.5)*width,4.59*f-2.27+.045*Math.cos(8*pi*u)*(1-f),.49+.15*Math.sin(8*pi*u)*(1-cinch*.73)+.16*Math.sin(pi*f))
  }
  attr.needsUpdate=true;cloth.computeVertexNormals()
  const o=mesh(node(scene),cloth,mat(striped,{side:T.DoubleSide}),-5.69,3.83,-4.62);folds.push([o,s,attr.array.slice()])
  ball(win,0xffb534,s*3.37,-.98,.61,.391,.099,.149)
  for(let i=0;i<6;i++)hoop(win,0xffb450,s*(2.18+i*.255),2.34,.476,.094,.024).rotation.y=pi/2
 }
 const sunGlow=glow(win,.71,.12,.48,0xffad43,5.9,5.2,.46)
 const sunPuddle=ground(room,unlit(tex(512,512,(c,w,h)=>{
   const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#ffb545c8');g.addColorStop(.95,'#ffd25a00')
   c.fillStyle=g
   for(let i=0;i<2;i++)for(let j=0;j<2;j++)c.fillRect(i*260,j*250,244,233)
 }),{transparent:true,depthWrite:false,blending:T.AdditiveBlending}),-3.34,.012,1.57,6,9)
 sunPuddle.rotation.order='YXZ';sunPuddle.rotation.y=.54
 // Plantas
 function plant(p,x,y,z,s,colour=0xf96536,palm=false){
  const q=node(p,x,y,z);q.scale.setScalar(s)
  cylinder(q,colour,0,.276,0,.39,.273,.553);cylinder(q,colour,0,.516,0,.44,.429,.113)
  cylinder(q,0x4c2620,0,.576,0,.395,.395,.02)
  cylinder(q,0xfcb450,0,.156,0,.319,.313,.045)
  for(let i=0;i<13;i++){
   let a=i*2.4,f=.22+rand()*.63,h=(palm?1.64:.63)*(.55+rand()*.8),u=Math.cos(a),v=Math.sin(a)
   const leaf=node(q,0,.57,0);leaf.rotation.y=a
   const color=choice([0x428344,0x228357,0x79a335,0x196455,0x5ba745])
   if(palm){
    wire(leaf,0x297043,[[0,0,0],[.15,h*.62,0],[f*.68,h,0]],.02,6,5)
    let o=ball(leaf,color,f*.86,h,0,.493,.094,.215,9);o.rotation.z=.92-f*1.28
    let l=ball(leaf,0x89b842,f*.86,h+.084,0,.417,.014,.017,7);l.rotation.z=o.rotation.z
   }else ball(leaf,color,f*.46,h*.36,0,.126,.41,.132,9).rotation.z=-f*1.26
  }
  shadow(p,x,y+.002,z,s*1.48,s*1.25)
 }
 plant(win,1.99,-2.06,.432,.59,0x36b8b2)
 plant(room,8.607,0,-.243,1.025,0xf7773f,true)
 plant(room,-8.22,0,-1.47,1.38,0x4072aa,true)
 // Cama, edredón y almohadas
 const bed=node(room,-6.41,0,-.91)
 box(bed,edge,0,.43,0,3.92,.574,5.94,.118)
 box(bed,oak,0,1.004,-2.88,4.05,1.83,.22,.1)
 box(bed,oak,0,.4,2.92,4,.65,.14,.05)
 createBedding(T,bed)
 shadow(room,-6.35,.014,-.3,6,9,.98)
 // Alfombra tejida con bandas, sol y flecos.
 const rug=tex(1536,1024,(c,w,h)=>{
  function frame(inset,r,col){c.fillStyle=col;c.beginPath();c.roundRect(inset,inset,w-2*inset,h-2*inset,r);c.fill()}
  frame(2,189,'#401b3b');frame(14,183,'#f4b062');frame(34,166,'#ed573f');frame(51,157,'#701e4d')
  frame(68,147,'#ffd382');frame(88,124,'#18465b');frame(103,117,'#307987')
  c.save();c.translate(w/2,h/2)
  for(let i=0;i<34;i++){
    c.rotate(pi/17);c.beginPath();c.moveTo(-2,191);c.lineTo(-27,390);c.lineTo(27,390);c.fillStyle='#5e9390';c.fill()
  }
  for(const [r,m] of [[313,'#ffd589'],[292,'#ee6b46'],[253,'#f4a739'],[184,'#ffe2a1']]){
    c.fillStyle=m;c.beginPath();c.arc(0,0,r,0,pi*2);c.fill()
  }
  for(const s of [-1,1])for(let i=0;i<11;i++)star(c,s*(368+rand()*245),-350+i*69,rand()*24+10,4,'#ffdc8c')
  c.restore()
 })
 const carpet=ground(room,mat(textile(rug),{alphaTest:.5}),-.06,.032,2.013,8.38,5.58);carpet.rotation.order='YXZ';carpet.rotation.y=.035
 for(let i=0;i<61;i++)for(const s of [-1,1]){
  const x=s*4.24,z=-2.06+i*.069
  box(room,cream,x-.058+.035*z,.024,2.013+z-.035*x,.13+rand()*.045,.027,.039)
 }
 // Carteles, revistas y recordatorios.
 function poster(p,id,x,y,w,h,ang=0,frame=false){
  const g=node(p,x,y,.139);g.rotation.z=ang
  box(g,frame?edge:0xffe7ac,0,0,0,w+.092,h+.093,.04)
  const artCard=panel(g,mat(art[id]),0,0,.023,w,h)
  action(artCard,'poster','Elegir '+id.toUpperCase());artCard.userData.slug=id
  if(!frame)for(const s of [-1,1])box(g,0xffdb9c,s*w*.415,h*.51,.034,.32,.11,.015).rotation.z=-s*.217
  return g
 }
 poster(wall,'ceba',-1.785,5.57,2.09,1.35,.079)
 poster(wall,'trazo',.395,5.785,1.898,1.20,-.086)
 poster(wall,'nima',-2.162,4.197,1.312,.837,-.091)
 const east=node(room,9.228,0,.8);east.rotation.y=-pi/2
 poster(east,'splashooter',1.04,3.648,3.1,2.066,.045,true)
 const west=node(room,-9.21,0,.9);west.rotation.y=pi/2
 poster(west,'invoca',.29,3.56,3.168,2.05,-.053,true)
 // Reloj digital al lado de la tele, y lámpara de lectura.
 const nightstand=node(room,-3.798,0,-2.16)
 box(nightstand,oak,0,.62,0,1.12,1.19,1.134,.063)
 for(let i=0;i<2;i++){
  box(nightstand,0xc86b36,0,.365+.528*i,.58,1.033,.463,.078,.038)
  ball(nightstand,light,0,.365+.528*i,.642,.062)
 }
 function clock(p,x,y,z,s){
  const q=node(p,x,y,z);q.scale.setScalar(s)
  box(q,0xff7442,0,.219,0,1.03,.431,.505,.11)
  box(q,ink,0,.219,.244,.918,.344,.071,.032)
  const text=tex(256,80,()=>{});panel(q,unlit(text),0,.219,.288,.8,.24)
  let prev=''
  return ()=>{let now=new Date(),str=now.toTimeString().slice(0,5)
   if(str===prev)return
   prev=str;const c=text.image.getContext('2d');c.fillStyle='#261932';c.fillRect(0,0,256,80)
   c.font='900 72px monospace';c.textAlign='center';c.shadowColor='#ff6729';c.shadowBlur=15;c.fillStyle='#ffd786';c.fillText(str,128,64);text.needsUpdate=true
  }
 }
 const tick=clock(nightstand,0,1.21,.32,.86)
 const lamp=node(things,-3.796,1.22,-2.418)
 cylinder(lamp,0x437584,0,.107,0,.18,.35,.215)
 cylinder(lamp,light,0,.689,0,.052,.065,1.06)
 const shade=mat(0xffcd6f,{emissive:0xff9638,emissiveIntensity:1.04,side:T.DoubleSide})
 cylinder(lamp,shade,0,1.486,0,.398,.672,.87,10)
 for(let i=0;i<2;i++)hoop(lamp,0xfd8b34,0,1.06+i*.85,0,i?.4:.666,.024,10).rotation.x=pi/2
 const bulbLight=bulb(lamp,0xff8939,6.1,5,0,1.01,.31)
 const warm=glow(lamp,0,1.36,.41,0xff8222,3.74,3.11,.47)
 action(lamp,'lamp','Lámpara')
 let lampOn=true
 function lampSwitch(){
  lampOn=!lampOn;shade.emissiveIntensity=lampOn?1.04:0
  warm.visible=bulbLight.visible=lampOn
 }
 // Guirnalda con bombillas que palpitan levemente
 const lights=[]
 for(let j=0;j<4;j++){
  const x=-9.2+4.57*j, y=6.9,z=.815,drop=[1.11,.96,.78,1.16][j]
  const pt=f=>[x+4.57*f,y-Math.sin(pi*f)*drop,z+.09*Math.sin(f*pi)]
  wire(wall,0x351b37,[pt(0),pt(.25),pt(.5),pt(.75),pt(1)],.014)
  for(let i=0;i<9;i++){
   const [u,v,w]=pt(i/9)
   cylinder(wall,edge,u,v-.04,w,.041,.039,.096,7)
   const col=choice([0xffae35,0xffb539,0xff5731,0xffc33f,0xff7855])
   ball(wall,unlit(0xfff4b0),u,v-.157,w,.058,.094,.058,9)
   lights.push(glow(wall,u,v-.172,w+.05,col,.75,.75,.54))
  }
 }
 // Gato y cojín en el extremo de la cama.
 const cat=node(things,-5.286,1.387,.949);cat.rotation.y=.33;cat.scale.setScalar(1.13)
 shadow(bed,1.04,1.427,2.03,2.86,1.963,.84)
 cat.add(pals.cat);action(cat,'cat','Acariciar al gato')
 // Revistas y libros junto a la alfombra
 const book=node(room,4.477,0,1.873);book.rotation.y=-.23
 for(let i=0;i<3;i++){
  const v=node(book,0,i*.104,0);v.rotation.y=i*.065
  box(v,cream,0,.069,0,1.123,.081,.886,.025)
  box(v,[plum,ink,0xe45735][i],0,.107,0,1.15,.027,.914)
  if(i===2)ground(v,mat(art['spore-quest']),0,.125,0,1.1,.836)
 }
 shadow(book,0,.025,0,2.6,1.68)
 bake(room);bake(lamp)
 return {
  tick(t){
   tick()
   for(let i=0;i<lights.length;i++){lights[i].material.opacity=.59+.137*Math.sin(t*1.8+i*12.157)}
   warm.material.opacity=.45+Math.sin(t*2)*.026
   for(const [cloth,s,pos] of folds){
    const a=cloth.geometry.attributes.position
    for(let i=0;i<a.count;i++){
     const y=pos[i*3+1];a.setZ(i,pos[i*3+2]+(.5-y*.206)*.082*Math.cos(t*1.55+y*1.055+s))
    }
    a.needsUpdate=true
   }
  },plant,clock,lampSwitch,night(v){horizon.map=views[v?1:0];sunGlow.visible=sunPuddle.visible=!v}
 }
}
