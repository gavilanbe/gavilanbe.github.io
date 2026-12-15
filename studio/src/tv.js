import {startScreen} from './start.js'
import * as T from 'three'
import {pi,vec,choice,rand,mat,unlit,node,box,ball,cylinder,wire,rod,panel,ground,glow,hoop,shadow,bulb,tex,label,bake,timber,star} from './kit.js'

export function television(scene,art,pals,action,economy){
 const stand=node(scene,-.877,.008,-3.058),tv=node(stand,0,1.083,0),shell=node(tv)
 const ink=0x1e172c,edge=0x562035,brown=0xad542d,cream=0xffdb9c,walnut=mat(timber('#bb6032',4))
 const grey=0x4e4163,graphite=0x29233b,lavender=mat(0xc8bcdf,{roughness:.27,metalness:.18})
 shadow(stand,0,.005,.023,7,3.8,.94)
 for(const x of [-2.26,2.26])for(const z of [-.643,.643])cylinder(stand,edge,x,.125,z,.133,.107,.243)
 for(const [w,y,m,h] of [[5.09,.24,brown,.16],[5.3,.998,walnut,.179]])box(stand,m,0,y,0,w,h,2.18,.052)
 box(stand,edge,0,.58,-1,5.08,.94,.13)
 for(const x of [-2.443,-.901,.901,2.443])box(stand,brown,x,.62,0,.143,.734,2.075,.026)
 // VHS, revistas, cintas de colores y altavoces
 const vcr=node(stand,0,.31,.36)
 box(vcr,ink,0,.172,.12,1.64,.323,1.05,.049)
 box(vcr,grey,-.242,.209,.65,.95,.101,.039,.013)
 box(vcr,ink,-.242,.215,.671,.89,.053,.012)
 panel(vcr,unlit(label('12:00','#110d21','#92ffe3')), .466,.2,.659,.435,.103)
 for(let j=0;j<4;j++)box(vcr,j===3?0xff4924:0xb1a1b0,.304+.113*j,.086,.653,.077,.046,.023)
 for(let j=0;j<3;j++){
  const tape=node(vcr,-.1,.36+j*.075,.13);tape.rotation.y=j*.108-.12
  box(tape,[0xf57142,ink,0x366291][j],0,0,0,1.072,.075,.638)
  box(tape,cream,-.106,0,.322,.592,.051,.01)
 }
 for(let s of [-1,1]){
  const sub=node(stand,s*2.045,.603,.582)
  box(sub,ink,0,0,0,.593,.59,.79,.045)
  cylinder(sub,grey,0,0,.403,.25,.25,.032).rotation.x=pi/2
  cylinder(sub,graphite,0,0,.423,.204,.186,.035).rotation.x=pi/2
  hoop(sub,0xc57847,0,0,.455,.196,.011)
  ball(sub,ink,0,0,.466,.119,.119,.061)
  for(let i=0;i<6;i++){
   const h=.406+rand()*.176,g=node(stand,s*(1.056+.111*i),.32+h/2,.67)
   box(g,choice([0xde6128,0xe2a447,0x42828f,0x216973,0xf6d894,0x922b4f]),0,0,0,.104,h,.564)
   box(g,cream,0,h*.25,.285,.077,.044,.008)
  }
 }
 // Tele de tubo redondeada de dos tonos.
 for(let s of [-1,1])box(shell,graphite,s*1.52,.118,0,.462,.232,1.39,.054)
 box(shell,grey,0,1.742,-.393,4.056,3.011,1.704,.28,4)
 box(shell,graphite,0,1.741,.365,4.387,3.181,.833,.382,5)
 box(shell,0x211c33,0,1.741,.371,4.492,3.241,.702,.35,5)
 box(shell,lavender,0,1.74,.622,4.515,3.23,.936,.428,6)
 box(shell,0x74648c,0,1.861,.971,4.283,2.822,.331,.164,5)
 box(shell,mat(0xc9aeba,{metalness:.51,roughness:.241}),0,1.865,1.026,4.223,2.777,.306,.151,6)
 box(shell,0x453359,0,1.876,1.061,4.15,2.71,.301,.149,6)
 box(shell,mat(0x1e172c,{roughness:.194,metalness:.24}),0,1.876,1.095,4.085,2.637,.323,.161,6)
 const screen=tex(1024,640,()=>{})
 // El tubo se actualiza durante el título. Evita reconstruir la pirámide de
 // texturas en cada cuadro y vuelve a filtrarla al alejar la cámara.
 function mipmaps(enabled){
  screen.generateMipmaps=enabled
  screen.minFilter=enabled?T.LinearMipmapLinearFilter:T.LinearFilter
  screen.anisotropy=enabled?4:1
 }
 const face=new T.PlaneGeometry(3.876,2.434,44,32),a=face.attributes.position
 for(let i=0;i<a.count;i++){
  const x=a.getX(i)/1.938,y=a.getY(i)/1.217
  a.setX(i,x*(1-.028*y*y)*1.938);a.setY(i,y*(1-.029*x*x)*1.217);a.setZ(i,.207*(1-.51*x*x-.48*y*y))
 }
 const monitor=new T.Mesh(face,unlit(screen,{alphaTest:.49}));monitor.position.set(0,1.882,1.253);tv.add(monitor)
 action(tv,'play','Encender y jugar')
 const shine=tex(1024,640,(c,w,h)=>{
  c.beginPath();c.roundRect(0,0,w,h,70);c.clip()
  let g=c.createLinearGradient(0,0,463,483)
  g.addColorStop(0,'#ffecdb6d');g.addColorStop(.33,'#fffada22');g.addColorStop(.334,'#fff8dd04');g.addColorStop(1,'#fffeef02')
  c.fillStyle=g;c.fillRect(0,0,w,h)
  for(let i=0;i<h;i+=4){c.fillStyle='#13082224';c.fillRect(0,i,w,1.45)}
  let v=c.createRadialGradient(w/2,h/2,120,w/2,h/2,578);v.addColorStop(.35,'#20153500');v.addColorStop(1,'#190a2f88')
  c.fillStyle=v;c.fillRect(0,0,w,h)
 })
 const glaze=monitor.clone();glaze.position.z+=.006;glaze.material=unlit(shine,{transparent:true,depthWrite:false});tv.add(glaze)
 // Panel inferior de la tele, ranuras de sonido, teclas y entradas de vídeo.
 box(shell,0x443650,0,.341,1.075,3.819,.334,.125,.061,4)
 box(shell,0x766883,0,.341,1.14,3.739,.267,.041,.018)
 for(let s of [-1,1]){
  const gr=node(shell,1.087*s,.349,1.157)
  box(gr,0x423958,0,0,.012,.761,.224,.029,.012)
  for(let j=0;j<15;j++){
   box(gr,0x191731,-.327+j*.047,0,.023,.022,.177,.019,.008,1)
   box(gr,0xa89bb1,-.314+j*.047,0,.032,.006,.162,.007)
  }
  for(let i=0;i<14;i++)box(shell,0x37293d,s*2.032,2.024,-.866+i*.073,.026,.61,.039)
 }
 box(shell,0x342940,0,.346,1.156,1.288,.199,.035,.017)
 panel(shell,unlit(label('GAVILANBE',null,'#f8e5ce',512,108,87),{transparent:true}),0,.342,1.181,.857,.187)
 for(let i=0;i<3;i++)box(shell,[0x40b6bb,0xffaf39,0xfa573f][i],-.56+.046*i,.35,1.179,.033,.08,.019).rotation.z=-.242
 for(let j=0;j<3;j++){
  const x=1.529+j*.124
  cylinder(shell,ink,x,.359,1.167,.061,.061,.065).rotation.x=pi/2
  hoop(shell,[0xfce122,0xfffccc,0xff422b][j],x,.359,1.207,.042,.013,16)
 }
 cylinder(shell,ink,-1.724,.345,1.179,.124,.124,.067).rotation.x=pi/2
 cylinder(shell,0xff531e,-1.724,.345,1.211,.098,.098,.047).rotation.x=pi/2
 hoop(shell,cream,-1.724,.345,1.24,.048,.009,20)
 box(shell,cream,-1.724,.394,1.242,.015,.062,.015)
 const ledColor=unlit(0x83ffb4)
 ball(shell,ledColor,-1.531,.344,1.181,.029)
 const shineLamp=glow(shell,-1.531,.344,1.201,0x52ffbf,.283,.277,.84)
 const decal=tex(156,156,(c,w,h)=>{
   c.translate(78,78);c.fillStyle='#ffec87';c.beginPath();c.arc(0,0,66,0,pi*2);c.fill();c.strokeStyle='#fffcec';c.lineWidth=10;c.stroke()
   c.fillStyle='#582149';c.fillRect(-28,-28,11,26);c.fillRect(19,-28,11,26)
   c.strokeStyle='#582149';c.lineWidth=9;c.beginPath();c.arc(0,0,40,.18,2.99);c.stroke()
 })
 const sticker=panel(shell,unlit(decal,{transparent:true,alphaTest:.1}),1.903,3.049,1.298,.235,.235)
 sticker.rotation.z=.284
 const glowTube=bulb(tv,0x77caff,2.8,4,0,1.76,1.777)
 const halo=glow(tv,0,1.853,1.62,0x7bcfff,6.03,4.11,.062)
 cylinder(shell,ink,-1.305,3.411,.05,.176,.283,.13)
 for(let s of [-1,1]){
  const pin=[-1.305+s*.631,4.353-s*.184,.044]
  rod(shell,0x352738,[-1.305,3.4,.048],pin,.028,.018)
  ball(shell,cream,...pin,.055)
 }
 bake(shell)
 const mascot=node(tv,1.195,3.34,.527);mascot.scale.setScalar(1.086);mascot.rotation.y=-.146
 mascot.add(pals.bird);action(mascot,'bird','Saludar a Gavi')
 shadow(tv,1.18,3.35,.42,1.728,1.24,.67)
 let current,mode='on',time=0,lastPaint=-1,title,started=0,press=false
 function draw(game,boot=1){
  const c=screen.image.getContext('2d')
  c.clearRect(0,0,1024,640);c.save();c.beginPath();c.roundRect(0,0,1024,640,67);c.clip()
  c.fillStyle='#110d24';c.fillRect(0,0,1024,640)
  if(boot>0){
   const image=art[game.name]?.image
   if(image?.width){
    const w=image.width,h=image.height,scale=w/h<1.17||w/h>2.12?Math.min(1024/w,640/h):Math.max(1024/w,640/h)
    c.save();c.translate(512,320);c.scale(1,Math.max(.003,1-(1-boot)**3))
    c.drawImage(image,-w*scale/2,-h*scale/2,w*scale,h*scale);c.restore()
   }
   if(boot<1){c.fillStyle='rgba(222,239,255,'+((1-boot)**4)+')';c.fillRect(0,0,1024,640)}
  }else if(boot<0){
   c.fillStyle='#2c1f4a';c.fillRect(0,0,1024,640)
   c.globalAlpha=.6
   for(let i=0;i<300;i++){c.fillStyle=i%2?'#292342':'#7a7fa0';c.fillRect(rand()*1024,rand()*640,rand()*177,2)}
   c.globalAlpha=1;c.font='italic 1000 126px Arial';c.fillStyle='#fff3c8';c.textAlign='center';c.fillText('gavilanbe',404,352);c.fillStyle='#ff5a37';c.fillText('64',796,352)
   for(let i=0;i<4;i++){c.fillStyle=['#34baa9','#ffb43b','#ff4531','#7653f0'][i];c.fillRect(320+i*96,412,96,12)}
  }
  c.restore();screen.needsUpdate=true
 }
 return {target:vec(-.877,2.99,-1.53),
  set(game,instant=false){mipmaps(true);mascot.visible=true;glowTube.color.set(game.edition.plastic).lerp(new T.Color(0xffffff),.38);halo.material.color.copy(glowTube.color);current=game;time=performance.now();mode=instant?'on':'flash';draw(game,instant?1:-1);lastPaint=-1},
  off(){mode='off';draw(null,0)},redraw(){if(mode==='on'&&current)draw(current)},
  // Proyecta el tubo y la repisa desde la posición real de la cámara.
  placement(camera,width,height){
   const pixel=(mesh,p)=>{
    mesh.localToWorld(p).project(camera)
    return {x:(1+p.x)*width/2,y:(1-p.y)*height/2}
   }
   const l=pixel(monitor,vec(-1.925,1.197,.108)),r=pixel(monitor,vec(1.925,-1.197,.108))
   const perch=pixel(mascot,vec(0,.48,.079))
   const base=pixel(mascot,vec(0,0,.079))
   return {x:(l.x+r.x)/2,y:(l.y+r.y)/2,w:r.x-l.x,h:r.y-l.y,perch:{...perch,size:(base.y-perch.y)*2}}
  },
  land(){mascot.visible=true},
  start(booting=false){mipmaps(false);mascot.visible=!booting;glowTube.color.set(0x77caff);halo.material.color.set(0x7bcfff);title??=startScreen();mode='title';started=performance.now()-(booting?1380:0);press=false;lastPaint=-100},
  animate(now,mx,my,quiet){
   if(mode==='title'&&now-lastPaint>(economy?48:32)){
    title(screen.image.getContext('2d'),quiet?2:(now-started)/1000,mx,my,press);screen.needsUpdate=true;lastPaint=now
   }
  },
  press(v){press=v},
  tick(now){
   if(mode==='flash'&&now-lastPaint>29){
    const progress=Math.min(1,(now-time)/485);draw(current,progress<.45?-1:(progress-.45)/.55);lastPaint=now
    if(progress>=1)mode='on'
   }
   const v=mode==='off'?0:mode==='flash'?1.61:1
   ledColor.color.set(v?0x83ffb4:0xff4432);shineLamp.visible=!!v
   glowTube.intensity=(1.68+.21*Math.sin(now/117))*v;halo.material.opacity=.033*v
  }}
}
