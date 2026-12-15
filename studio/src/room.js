import {resolution} from './resolution.js'
import {gamePack} from './pack.js'
import {reactions} from './fx.js'
import {optics} from './finish.js'
import {lightbox} from './console.js'
import * as T from 'three'
import {pi,vec,choice,rand,mat,unlit,node,box,ball,cylinder,wire,rod,panel,ground,glow,hoop,shadow,bulb,tex,label,bake,timber,star,clamp,radial} from './kit.js'
import {furnish} from './bedroom.js'
import {television} from './tv.js'
import {shelves} from './shelf.js'
import {hardware} from './hardware.js'
import {createPals} from './pals.js'

const smooth=x=>x*x*(3-2*x)
const lerp=T.MathUtils.lerp
const ease=x=>smooth(clamp(x,0,1))
export function* buildRoom(canvas,games,api,context,economy,warm){
 const budget=resolution(economy)
 if(!context)throw new Error("WebGL no disponible")
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(42,1,.05,79)
 const renderer=new T.WebGLRenderer({canvas,context})
 renderer.setClearColor(0x532543)
 if(!economy)lightbox(renderer,scene)
 scene.environmentIntensity=.335
 const lens=optics(renderer,camera,economy)
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
 renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const amb=new T.HemisphereLight(0xffe6f4,0xf19385,1.52),sun=new T.DirectionalLight(0xffce98,2.38)
 sun.position.set(-7.3,9.4,2.5);sun.castShadow=true
 Object.assign(sun.shadow.camera,{left:-12,right:12,top:11,bottom:-11,near:.12,far:34})
 const shadowSize=economy?1024:2048
 sun.shadow.mapSize.set(shadowSize,shadowSize);sun.shadow.bias=-.00023;sun.shadow.normalBias=.018;sun.shadow.radius=3
 const rim=new T.DirectionalLight(0xbda2ff,.713);rim.position.set(6,5,-2)
 scene.add(amb,sun,rim)
 const light=bulb(scene,0xff882f,17,10,-4.24,4.264,-3.18)
 const bounce=bulb(scene,0xff9f65,7,9,3.8,5.31,-.77)
 const spot=bulb(scene,0xffd9ba,3.3,6,.22,3.4,2.15)
 const hot=[]
 function action(obj,action,title){
  hot.push(obj);Object.assign(obj.userData,{action,title});return obj
 }
 // Las texturas de los pósteres conservan su identidad. Una cubierta pequeña
 // puede aparecer primero, pero nunca sustituye a otra ya cargada en alta.
 const art=Object.create(null)
 let rack,tele,current
 for(const game of games){
  const t=art[game.name]=new T.Texture()
  t.colorSpace=T.SRGBColorSpace;t.anisotropy=4
 }
 function cover(game,full=false){
  const t=art[game.name],data=t.userData
  full=full||!game.preview
  if(data.hi||!full&&data.low)return
  const key=full?'hi':'low'
  data[key]=true
  const img=new Image()
  img.decoding='async';img.fetchPriority=full?'high':'low'
  img.onload=()=>{
   if(!full&&data.full)return
   t.image=img;t.needsUpdate=true;data.full=full
   rack?.redraw(game)
   if(current===game)tele?.redraw()
   api('cover')
  }
  img.onerror=()=>{
   data[key]=false
   if(!full)cover(game,true)
  }
  img.src=full?game.thumb:game.preview
 }
 for(const game of games)if(['ceba','trazo','nima','splashooter','invoca','spore-quest'].includes(game.name))cover(game)
 yield
 const pals=createPals(T),room=furnish(scene,art,action,pals)
 yield
 rack=shelves(scene,games,art,action,room,cover);tele=television(scene,art,pals,action,economy)
 const fx=reactions(scene)
 const main=gamePack(scene,art),spare=gamePack(scene,art)
 function burst(where,kind,count){if(!reduced.matches)fx.burst(where,kind,count)}
 let firstTitleFrame=false,behindLogo=false
 let powered=true,opening=false,intro=0,release=0,gesture=null,cmd=null,dip=0,lastTrack=0
 yield
 const hw=hardware(T),unit=hw.console,pad=hw.pad
 scene.add(unit,pad)
 unit.position.set(-.43,.046,.57);unit.rotation.y=-.083;unit.scale.setScalar(1.138)
 pad.position.set(2.435,.048,1.14);pad.rotation.y=-.426;pad.scale.setScalar(1.172)
 action(unit,'unit','Ver la consola');action(pad,'play','Jugar con el mando')
 for(const obj of [unit,pad,pals.cat,pals.bird])obj.traverse(o=>{if(o.isMesh&&!o.material.transparent&&!o.material.isMeshBasicMaterial){o.castShadow=true;o.receiveShadow=true}})
 const socket=unit.localToWorld(hw.slot.clone()),jack=pad.localToWorld(hw.jack.clone()),port=unit.localToWorld(hw.cables[0].clone())
 const slotRot=unit.getWorldQuaternion(new T.Quaternion())
 shadow(scene,-.449,.041,.578,4.78,3.79,.93)
 const contact=tex(384,256,c=>{
   c.shadowColor='#210b22';c.shadowBlur=18;c.fillStyle='#1b1028';c.beginPath();c.roundRect(34,28,316,200,56);c.fill()
  })
 const under=ground(scene,unlit(contact,{transparent:true,opacity:.61,depthWrite:false}),-.434,.04,.57,3.12,2.25)
 under.rotation.order='YXZ';under.rotation.y=unit.rotation.y;under.renderOrder=1
 shadow(scene,2.415,.043,1.16,3.67,2.35,.97)
 const cable=[port,port.clone().add(vec(0,-.061,.274)),[-1.203,.092,2.474],[-.561,.087,2.83],[.572,.083,2.575],[1.107,.09,1.787],[1.239,.091,.754],[1.584,.091,.153],[2.033,.101,.031],jack.clone().add(vec(.049,-.045,-.256)),jack]
 wire(scene,0x211933,cable,.043,88,10)
 wire(scene,0x24172a,[[-1.404,.232,-.16],[-1.638,.092,-.478],[-1.788,.085,-1.073],[-2.115,.093,-2.422],[-2.436,.49,-2.704]],.041,32)
 const motes=new T.BufferGeometry(),ps=[]
 for(let j=0;j<175;j++)ps.push(rand()*15-7.5,rand()*6.41,rand()*7.89-3.61)
 motes.setAttribute('position',new T.Float32BufferAttribute(ps,3))
 const dust=new T.Points(motes,new T.PointsMaterial({map:radial,transparent:true,opacity:.59,depthWrite:false,color:0xffdd9d,size:.061,blending:T.AdditiveBlending}))
 scene.add(dust)
 const marker=ground(scene,unlit(0x2a1325,{map:radial,transparent:true,opacity:.7,depthWrite:false}),0,.051,0,1.6,.59)
 let shelfAt=0,isNight=false
 function night(v){
  isNight=v;room.night(v)
  amb.color.set(v?0xc1c5ff:0xffe6f4);amb.groundColor.set(v?0xa35ca6:0xf19385);scene.environmentIntensity=v?.19:.32;amb.intensity=v?.613:1.064
  sun.color.set(v?0x8799ff:0xffce98);sun.intensity=v?.86:2.116
  light.color.set(v?0x543bff:0xff882f);light.intensity=v?14:23
  bounce.color.set(v?0xff7350:0xff9f65);bounce.intensity=v?14:7
  spot.color.set(v?0xff96c2:0xffd9ba);spot.intensity=v?5.4:3.3
  rim.color.set(v?0x7867ff:0xbda2ff);rim.intensity=v?.86:.713
  dust.material.color.set(v?0xc8e0ff:0xffdd9d)
 }
 let smoothUntil=0
 let route='room',travel=null,inserted=true,hover=null,visible=false,raf=0,modeRadio=false
 const look=vec(),target=vec(),cam=vec(),pointer=new T.Vector2(),hitRay=new T.Raycaster()
 let width=0,height=0,aspect=1,aim=40,last=0,drag=null,spin=0,tilt=0,hoverPt=[0,0],ready=false,focus=0,shake=0,launchTime=0,launchFn,paused=false
 if(warm){
  // Ceder el hilo mientras la GPU prepara el primer fotograma.
  yield lens.warm(scene)
  if(context.isContextLost())throw new Error('Se perdió el contexto gráfico')
 }
 const lifted=vec(-.44,2.076,.425),big=vec(-.22,2.18,2.243)
 let held=null,rebound=null,drop=null
 const guide=hoop(scene,unlit(0xffe26e,{transparent:true,opacity:.91,depthWrite:false}),socket.x,socket.y+.013,socket.z,1,.031)
 guide.rotation.x=-pi/2;guide.visible=false
 function carry(event){
  held.event=event
  const pos=held.slot.o
  const p=vec(event.clientX/width*2-1,-event.clientY/height*2+1,.5)
  const onScreen=socket.clone().project(camera)
  const d=Math.hypot((p.x-onScreen.x)*width,(p.y-onScreen.y)*height)
  const close=d<Math.min(405,width*.49,height*.51)
  if(held.close!==close){
   held.close=close
   api('grip',close?'Suelta para insertar':'Arrastra a la consola')
   guide.material.color.set(close?0x67ffce:0xffe26e)
  }
  guide.visible=true
  p.unproject(camera).sub(camera.position).normalize()
  const at=camera.position.clone().addScaledVector(p,Math.min(6,camera.position.distanceTo(look)*.58))
  pos.position.copy(at);pos.quaternion.copy(camera.quaternion)
  pos.rotateY(-.211);pos.rotateZ(.11);pos.scale.setScalar(Math.min(1.158,aspect*1.521))
 }
 function letGo(cancel){
  guide.visible=false
  const carry=held;held=null;api('grip')
  const s=carry.slot
  const a={slot:s,at:s.o.position.clone(),q:s.o.quaternion.clone(),size:s.o.scale.x,t:performance.now()}
  if(!cancel&&carry.close){drop=a;api(carry.shelf?'dropPak':'game',s.game.name);drop=null}
  else {rebound=a;api('pop')}
 }
 const normal=new T.Quaternion(),offset=vec(0,0,1).applyQuaternion(rack.rack.quaternion)
 function pose(slot,pos,rotation,scale){
  slot.o.position.copy(pos);slot.o.quaternion.copy(rotation);slot.o.scale.setScalar(scale)
 }
 function rest(slot){
  pose(slot,slot.position,slot.rotation,slot.scale)
  slot.o.position.addScaledVector(offset,slot.offset*(slot.spine?.81:.34))
  if(slot.spine)slot.o.rotateY(-slot.offset*1.03)
  slot.o.scale.multiplyScalar(1+slot.offset*.19)
 }
 function park(game){
  const item=rack.slots.get(game.name);item.offset=0
  pose(item,socket,slotRot,1.138)
 }
 function settle(){
  for(const s of rack.slots.values()){s.offset=0;rest(s)}
  if(current&&inserted)park(current)
  travel=null;focus=0;marker.visible=false
  hw.loading(inserted,current?.edition.plastic)
 }
 function select(g,instant=false,eject=false){
  cover(g,!instant||!window.G64Intro.active||!!current)
  powered=!eject
  const previous=inserted?current:null
  if(travel||rebound){rebound=null;settle()}
  current=g;inserted=!eject
  rack.reserve(inserted?g:null)
  const shelved=route==='shelf'
  if(shelved)api(reduced.matches?'unit':'room')
  if(instant||reduced.matches){
   api('land')
   settle();hw.power(inserted);if(inserted)tele.set(g,true);else tele.off();return
  }
  const old=previous?rack.slots.get(previous.name):null,next=eject?null:rack.slots.get(g.name)
  if(old===next){settle();tele.set(g,true);hw.power(true);return}
  const dt=shelved?210:0
  travel={old,next,start:performance.now()+dt,shelved,done:false,popped:false,hand:drop}
  api('lift')
  if(old)park(previous)
 }
 function stepFlight(now){
  const f=travel,t=Math.max(0,now-f.start)*(f.hand?1.2:1.56),out=f.old?1:0
  if(!f.popped&&now>=f.start){
   f.popped=true;hw.power(false);hw.press('remove');tele.off();api('pop')
  }
  if(f.old){
   const q=f.old,b=ease(t/219),v=ease((t-180)/784)
   const pos=socket.clone().lerp(lifted,b).lerp(q.position,v)
   pos.y+=1.38*Math.sin(v*pi);pos.z+=1.74*Math.sin(v*pi)
   pose(q,pos,slotRot.clone().slerp(q.rotation,v),lerp(1.138,q.scale,v))
   q.o.rotateY(-.83*Math.sin(pi*v))
  }
  if(f.next){
   const q=f.next,v=f.hand?t+944:t-out*267
   if((!f.old||t>163)&&v<1450)hw.loading(false)
   if(v>1450)hw.loading(true,q.game.edition.plastic)
   const take=ease(v/268),present=ease((v-155)/726),put=ease((v-1067)/523),snap=ease((v-1585)/169)
   let pos=q.position.clone().addScaledVector(offset,.745*take)
   pos.lerp(big,present);pos.y+=.967*Math.sin(present*pi)
   pos.lerp(lifted,put);pos.lerp(socket,snap)
   let rotation=q.rotation.clone().slerp(normal,present).slerp(slotRot,put)
   pose(q,pos,rotation,q.scale+take*(.632-q.scale)+present*.916-put*.41)
   q.o.rotateY(present*pi*2-.18*present*(1-put));q.o.rotateX(-.192*present*(1-put));q.o.rotateZ(.076*Math.sin(pi*present*.71)*(1-put))
   if(f.hand){
    const heldToSlot=ease(t/633)
    q.o.position.copy(f.hand.at).lerp(lifted,heldToSlot).lerp(socket,snap)
    q.o.position.y+=.36*Math.sin(heldToSlot*pi)
    q.o.quaternion.copy(f.hand.q).slerp(slotRot,heldToSlot)
    q.o.scale.setScalar(lerp(f.hand.size,1.138,heldToSlot))
   }
   if(present>.84&&!f.turn){f.turn=true;burst(q.o.position,'spark',9);api('glide')}
   focus=ease((v-115)/717)*(1-ease((v-1740)/703))
   marker.visible=v>203&&v<1754;marker.position.x=pos.x;marker.position.z=pos.z;marker.material.opacity=.56/(.84+pos.y)
   if(v>1752&&!f.done){
    f.done=true;shake=1;park(current);hw.power(true);tele.set(current);api('clack')
    burst([socket.x,socket.y-.142,socket.z],'snap',23)
   }
   if(f.shelved&&v>1753&&route==='room'){f.shelved=false;route='unit';api('docked')}
   if(v>2444){settle();api('land')}
  }else if(t>965){settle();api('land')}else if(t>155)hw.loading(false)
 }
 function navigate(view){
  smoothUntil=performance.now()+740
  route=view;spin=tilt=0;hover=null;api('hideHint');queue()
  if(opening&&view!=='room')exitTitle()
  if(view==='shelf'&&travel){settle();hw.power(inserted);if(inserted)tele.set(current,true);else tele.off();api('land')}
  if(view==='shelf')shelfAt=performance.now()
 }
 function title(booting=false){
   if(travel){settle();api('land')}
   route='room';spin=tilt=0;focus=0;opening=true;intro=1;release=0
   ready=false;firstTitleFrame=booting;tele.start(booting);clear();hw.power(true);api('title')
 }
 function exitTitle(){
   if(!opening)return
   opening=false;behindLogo=false;cover(current,true);queue();release=performance.now();smoothUntil=release+1130;tele.press(false);api('entered')
   powered=inserted=true;rack.reserve(current);settle();tele.set(current,true);hw.power(true);ready=true
   api('power')
   if(reduced.matches)intro=0
   else{pals.chirp();burst([-1.01,2.833,-1.546],'spark',19)}
 }
 function desired(now){
  let baseFov=40.5
  const portrait=aspect<.94
  const mx=(reduced.matches?0:hoverPt[0]),my=(reduced.matches?0:hoverPt[1])
  if(route==='shelf'){
   const mid=rack.center,dir=offset
   const dist=aspect<.85?7.34:6.837
   cam.copy(mid).addScaledVector(dir,dist);target.copy(mid)
   const shift=spin*1.14
   cam.x+=shift;target.x+=shift;cam.y+=.18+tilt-.28;target.y+=tilt-.28
   baseFov=2*Math.atan(Math.max((5.44)*.5/(aspect<.85?.51:.682),3.674/aspect)/dist)*180/pi
   if(portrait){target.y-=.53;cam.y-=.47}
  }else if(route==='unit'){
   const a=clamp(spin,-1.41,1.41)
   cam.set(-1.478+Math.sin(a)*5.483,3.89+tilt,.98+Math.cos(a)*4.821);target.set(.447,.723,1.054)
   baseFov=2*Math.atan(Math.max(1.973,3.123/aspect)/5.87)*180/pi
   if(portrait){cam.set(-1.65+Math.sin(a)*4.7,4.76+tilt,.666+Math.cos(a)*4.8);target.set(.589,.556,.85);baseFov=Math.min(105,2*Math.atan(2.965/(6.53*aspect))*180/pi)}
  }else{
   const adjust=clamp((1.5-aspect)/.84,0,1),hOff=clamp((.94-aspect)*1.5,0,.7)
   cam.set(-2.04+mx*.373+spin*.69,5.465+my*.187+tilt*.3,10.94+adjust*.29)
   target.set(.06+spin+mx*.078-hOff*.783,2.107+tilt+my*.039,-1.104)
   baseFov=Math.max(44.6,Math.min(63,2*Math.atan(.692/aspect)*180/pi))
   if(portrait){baseFov=Math.min(75,58+(.94-aspect)*30);target.y=1.269+tilt;cam.x=.225+spin*.45;target.x+=.243;cam.y=4.991}
  }
  if(focus>0){
   const close=route==='unit'
   cam.lerp(vec(-.4,3.527,close?5.14:6.533),focus*.825)
   target.lerp(vec(-.426,1.55,.756),focus)
   baseFov=lerp(baseFov,aspect<.89?61:42,focus)
  }
  if(intro>0){
   if(!opening)intro=1-ease((now-release)/870)
   const zDist=4.36,shift=1-intro
   const targetTV=tele.target.clone();targetTV.y+=.225
   const tvCamera=targetTV.clone().add(vec(mx*.131+Math.sin(shift*pi)*2.911,.011+my*.101+Math.sin(shift*pi)*1.8,zDist))
   cam.lerp(tvCamera,intro);target.lerp(targetTV,intro)
   baseFov=lerp(baseFov,Math.atan(Math.max(1.955,2.42/aspect)/zDist)*360/pi,intro)
  }
  if(launchTime){
   const v=ease((now-launchTime)/480)
   cam.lerp(tele.target.clone().add(vec(0,0,.297)),v)
   target.lerp(tele.target,v)
   if(v>=1){
    const cb=launchFn;launchTime=0;launchFn=null;cb?.()
   }
  }
  aim=baseFov
 }
 function resize(scaling=false){
  width=canvas.clientWidth;height=canvas.clientHeight
  if(width<2||height<2){visible=false;return}
  aspect=width/height;camera.aspect=aspect
  const ratio=budget.ratio(width,height,devicePixelRatio)
  if(renderer.getPixelRatio()!==ratio)renderer.setPixelRatio(ratio)
  if(canvas.width!==Math.floor(width*ratio)||canvas.height!==Math.floor(height*ratio))renderer.setSize(width,height,false)
  lens.resize()
  visible=true
  if(scaling!==true){ready=false;budget.reset()}
  queue()
 }
 function queue(){if(visible&&!paused&&!behindLogo&&!document.hidden&&!raf)raf=requestAnimationFrame(loop)}
 function animatePackages(){
  const active=travel?travel.next:inserted?rack.slots.get(current.name):null
  const returning=travel?.old
  for(const s of rack.slots.values())s.o.visible=true
  let a=active&&active.o.scale.x>.605?active:null
  let b=returning&&returning.o.scale.x>.605?returning:null
  if(!b)b=held?.slot||rebound?.slot
  if(a)a.o.visible=false
  if(b)b.o.visible=false
  main.update(a);spare.update(b);rack.sync()
 }
 // Anclas en coordenadas del cuarto y de las piezas móviles de la consola.
 let pinsOn=false
 const roomPins={cat:vec(-5.3,1.96,1.005),bird:vec(.58,5.25,-2.62),lamp:vec(-3.78,2.52,-2.4),radio:vec(5.2,6.35,-2.1),
  night:vec(-5.72,4.14,-4.55),play:tele.target,shelf:rack.center,unit:vec(-.43,.68,1.05)}
 const unitPins={remove:[unit,vec(0,.71,.167)],power:[unit,vec(-.952,.69,.19)],restart:[unit,vec(.952,.69,.19)],
  play:[pad,vec(.58,.368,.211)],fav:[pad,vec(.91,.34,-.16)],info:[pad,vec(.534,.357,-.505)],
  random:[pad,vec(.146,.36,-.18)],prev:[pad,vec(-.595,.41,-.239)],next:[pad,vec(-.04,.42,.246)]}
 const out=vec()
 function pinPositions(){
  if(!pinsOn)return
  if(launchTime||travel||opening||drag||held||intro>.06){api('pins',null);return}
  const points={}
  function project(name){
   out.project(camera)
   if(out.z>0&&out.z<1)points[name]=[(out.x+1)*width/2,(1-out.y)*height/2]
  }
  if(route==='room'){
   for(const name in roomPins){out.copy(roomPins[name]);project(name)}
  }else if(route==='unit'){
   for(const name in unitPins){
    const [parent,point]=unitPins[name]
    out.copy(point).applyMatrix4(parent.matrixWorld);project(name)
   }
  }
  api('pins',points,route,{night:isNight,power:powered,loaded:inserted,music:modeRadio})
 }
 function loop(now){
  raf=0;if(!visible||paused||document.hidden)return
  const delta=Math.min(.09,Math.max(.0005,(now-last)/1000))
  // 30 Hz en reposo. Durante un gesto, la salida de la tele o el vuelo
  // se sigue cada fotograma hasta 60 Hz, también en monitores de 120 Hz.
  const active=travel||drag||rebound||launchTime||now<smoothUntil
  if(ready&&delta<(active?.014:economy?.039:.028)){queue();return}
  if(ready&&budget.sample(now-last,active))resize(true)
  const t=reduced.matches?0:now/1000;last=now
  if(rebound){
   const f=ease((now-rebound.t)/334),s=rebound.slot
   pose(s,rebound.at.clone().lerp(s.position,f),rebound.q.clone().slerp(s.rotation,f),lerp(rebound.size,s.scale,f))
   if(f>=1)rebound=null
  }
  if(guide.visible)guide.scale.set(1.349+Math.sin(t*7)*.077,.539+.085*Math.sin(t*7),1)
  if(travel)stepFlight(now)
  animatePackages()
  if(opening)tele.animate(now,hoverPt[0],hoverPt[1],reduced.matches)
  fx.update(now)
  for(const s of rack.slots.values()){
   if((s.game===current&&inserted)||travel?.old===s||travel?.next===s||held?.slot===s||rebound?.slot===s)continue
   const dst=hover?.userData.slug===s.game.name?1:0
   if(Math.abs(dst-s.offset)>.001){s.offset+=(dst-s.offset)*(reduced.matches?1:1-Math.exp(-delta*15));rest(s)}
  }
  const k=!ready||reduced.matches?1:1-Math.exp(-delta*(launchTime?18:drag?15:6.83))
  desired(now);camera.position.lerp(cam,k);look.lerp(target,k)
  camera.fov+=(aim-camera.fov)*k
  shake*=Math.exp(-delta*12)
  camera.lookAt(look.x,look.y+shake*.108*Math.sin(now*.089),look.z)
  camera.rotateZ(Math.sin(intro*pi)*.096+focus*.047*Math.sin(now/391))
  camera.updateProjectionMatrix();camera.updateMatrixWorld()
  if(held?.event)carry(held.event)
  unit.position.y=.046-shake*.037;unit.rotation.x=-.015*shake;pad.position.y=.048+shake*.087
  if(!travel&&inserted&&main.g.visible)main.g.position.y-=shake*.037
  room.tick(t);rack.update(t,modeRadio);tele.tick(now);pals.update(t);hw.update(t)
  dust.position.y=.185*Math.sin(t*.58);dust.rotation.y=t*.024
  const focusDistance=camera.position.distanceTo(look)
  const moving=travel&&travel.next&&focus>.38
  const depth=moving?lerp(focusDistance,camera.position.distanceTo(travel.next.o.position),ease((focus-.38)/.52)):focusDistance
  const aperture=intro>.01?2:route==='unit'?12.3:route==='shelf'?9:1.55
  lens.paint(scene,depth,lerp(aperture,9.5,focus),shake*.145)
  if(firstTitleFrame){
   firstTitleFrame=false;behindLogo=true
   api('titleReady',()=>tele.placement(camera,width,height),spark=>{
    behindLogo=false;budget.reset();tele.land();queue()
    if(spark&&opening)burst([.315,4.59,-2.324],'spark',10)
   })
  }
  pinPositions()
  ready=true;if(route!=='shelf'||now-shelfAt<760)queue()
 }
 function getHit(e){
  hw.hover();cmd=null
  const r=canvas.getBoundingClientRect()
  pointer.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1)
  hitRay.setFromCamera(pointer,camera)
  if(opening)return null
  const hits=hitRay.intersectObjects(hot,true)
  for(const h of hits){
   let o=h.object;while(o&&!o.userData.action)o=o.parent
   if(!o||o.visible===false&&!o.userData.slug)continue
   if(o.userData.action==='game'&&o.userData.slug===current?.name&&inserted){
    cmd=route==='unit'?'remove':null;hw.hover(cmd);return unit
   }
   if(o===unit||o===pad){
    cmd=hw.hit(o===unit?'unit':'pad',o.worldToLocal(h.point.clone()));hw.hover(cmd)
   }
   return o
  }
 }
 function clear(){hw.hover();hoverPt=[0,0];hover=null;canvas.style.cursor='grab';api('hideHint')}
 canvas.addEventListener('pointermove',e=>{
  if(!reduced.matches&&!opening)smoothUntil=performance.now()+260
  if(launchTime||route==='shelf'||travel&&!drag){clear();return}
  if(drag){
   let dx=(e.clientX-drag.x)/width,dy=(e.clientY-drag.y)/height
   if(Math.abs(dx)+Math.abs(dy)>.009)drag.moved=true
   if(drag.moved){
    if(held||(!travel&&!reduced.matches&&drag.hit?.userData.action==='game'&&drag.hit?.userData.slug!==current.name&&route!=='unit')){
     if(!held){
      if(rebound){rest(rebound.slot);rebound=null}
      held={slot:rack.slots.get(drag.hit.userData.slug),close:null}
      if(route==='shelf')api('room')
      held.slot.offset=0;clear();api('pop');canvas.style.cursor='grabbing'
     }
     carry(e);return
    }
    const maxSpin=route==='unit'?1.4:route==='shelf'?.79:aspect<1?5.32:1.5
    spin=clamp(drag.s-dx*maxSpin*2.35,-maxSpin,maxSpin);tilt=clamp(drag.t+dy*2.3,-.773,.921)
    clear();canvas.style.cursor='grabbing'
   }
  }else if(e.pointerType==='mouse'){
   const lastHover=hover
   hover=getHit(e);hoverPt=[pointer.x,pointer.y]
   if(opening){canvas.style.cursor='pointer';return}
   if(hover!==lastHover&&hover&&hover.userData.slug&&performance.now()-lastTrack>86){
    lastTrack=performance.now();api('tick',hover.userData.slug)
   }
   canvas.style.cursor=hover?'pointer':'grab'
   if(hover){
    let title=hover.userData.title
    if(hover===unit&&route==='unit')title=inserted?'Cambiar juego':'Elegir cartucho'
    const hints={power:powered?'Apagar':'Encender',restart:'Reiniciar',play:'Jugar',prev:'Anterior',next:'Siguiente',fav:'Favorito',info:'Ficha',random:'Aleatorio',remove:inserted?'Extraer cartucho':'Insertar cartucho'}
    title=hints[cmd]||title
    if(hover.userData.action==='night')title=isNight?'Ver el atardecer':'Ver de noche'
    if(hover.userData.action==='game')title=rack.slots.get(hover.userData.slug).game
    api('hint',title,e.clientX,e.clientY)
   }else api('hideHint')
  }
 })
 canvas.addEventListener('pointerleave',clear)
 canvas.addEventListener('pointerdown',e=>{
  if(e.button!==0||drag||launchTime||route==='shelf')return
  if(opening){tele.press(true);gesture=true;return}
  canvas.setPointerCapture(e.pointerId);drag={id:e.pointerId,x:e.clientX,y:e.clientY,s:spin,t:tilt,hit:getHit(e),cmd,moved:false};api('hideHint')
 })
 function interact(action){
  if(opening||launchTime)return
  if(action==='power'||action==='restart'){
   hw.press(action)
   if(travel){settle();api('land')}
   if(!inserted){api('remove');return}
   powered=action==='restart'||!powered
   hw.power(powered)
   if(powered){tele.set(current);api('clack')}else{tele.off();api('pop')}
   api('power')
  }
  else if(action==='bird'){pals.chirp();burst([.28,5.21,-2.496],'heart',6);api('chirp')}
  else if(action==='cat'){pals.wake();burst([-5.368,2.24,1.14],'heart',6);api('purr')}
  else if(action==='lamp'){room.lampSwitch();api('lampClick')}
  else if(action==='radio'){modeRadio=!modeRadio;api('radio',modeRadio);if(modeRadio)burst([5.19,6.41,-2.08],'radio',6)}
  else api(action)
 }
 function up(e){
  if(opening&&gesture){tele.press(false);gesture=null;exitTitle();return}
  if(!drag||drag.id!==e.pointerId)return
  const d=drag;drag=null;clear()
  if(held){letGo(e.type!=='pointerup');return}
  if(e.type==='pointercancel'||d.moved)return
  if(!d.hit){if(route!=='room')api('room');return}
  const {slug,action}=d.hit.userData
  if(d.cmd){interact(d.cmd);return}
  if(action==='game')api(rack.slots.get(slug).spine||width<700?'locate':'game',slug)
  else if(action==='model')api('line',d.hit.userData.model)
  else if(action==='poster'){api('game',slug)}
  else if(action==='unit'&&route==='unit')api('shelf')
  else if(['bird','lamp','radio','cat'].includes(action))interact(action)
  else if(action==='play'&&!inserted)api('remove')
  else api(action)
 }
 canvas.addEventListener('pointerup',up);canvas.addEventListener('pointercancel',up);canvas.addEventListener('lostpointercapture',up)
 const ro=new ResizeObserver(resize);ro.observe(canvas)
 document.addEventListener('visibilitychange',()=>{budget.reset();queue()})
 canvas.addEventListener('webglcontextlost',e=>{
  e.preventDefault();paused=true;api('lost')
 },{once:true})
 resize()
 return {art,cover,select,navigate,night,title,exitTitle,startPress(v){if(opening)tele.press(v)},interact,showPins(v){pinsOn=v;queue()},
  grab(game,e){
   if(travel||!game)return
   if(rebound){rest(rebound.slot);rebound=null}
   desired(performance.now());camera.position.copy(cam);look.copy(target)
   camera.fov=aim;camera.lookAt(look);camera.updateProjectionMatrix();camera.updateMatrixWorld()
   drag={id:e.pointerId,x:e.clientX,y:e.clientY,s:spin,t:tilt,hit:null,cmd:null,moved:true}
   canvas.setPointerCapture(e.pointerId)
   held={slot:rack.slots.get(game.name),close:null,shelf:true}
   held.slot.offset=0;clear();api('pop');canvas.style.cursor='grabbing';carry(e)
  },press:hw.press,reset(){spin=tilt=0},pause(p){if(paused===p)return;paused=p;if(p)clear();else resize()},
  power(v){if(v!==inserted)select(current,false,!v)},get inserted(){return inserted},get powered(){return powered},
  paint(hex){hw.setColor(hex)},mute(){modeRadio=false},
  boot(fn){if(reduced.matches||paused||launchTime){if(!launchTime)fn();return}
   if(travel||!inserted||!powered){powered=true;inserted=true;rack.reserve(current);settle();tele.set(current,true);hw.power(true);api('land')}
   clear();launchFn=fn;launchTime=performance.now();queue()
  }}
}
