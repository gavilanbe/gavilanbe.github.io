import {placement,cameraPose,insertion,removal,seated,part,ease,contact} from './transfer.js'
import {stageDOM} from './slotDOM.js'

const $=id=>document.getElementById(id)
const quiet=matchMedia('(prefers-reduced-motion: reduce)')
const px=v=>v+'px'
const set=(el,key,value)=>el.style.setProperty(key,value)
const clamp=v=>Math.min(1,Math.max(0,v))

export function cartridgeSlot({host,display,fx,step}){
 const hand=host.querySelector('.pHand'),door=$('pCart')
 const screen=$('pLibrary'),iris=$('pBlack'),screenLine=$('pBeam')
 const stage=document.createElement('div')
 stage.id='pStage';stage.hidden=true;stage.setAttribute('aria-hidden','true')
 stage.innerHTML='<div class="pHalo"></div><div class="pAir"></div><div class="pShadow"></div><div class="pActors"></div><div class="pEdge"></div><div class="pGlints"></div>'
 document.body.append(stage)
 const [halo,dots,shadow,actors,edge,bits]=stage.children
 const art=Object.create(null)
 let layout,renderer,loaded,choice,origin,task,raf=0,timer=0,pressed=false,playing=null
 let hoverFrame=0,noGPU=false
 let startEmpty=false,visible=false,dir=1,inside=false,grip,consume=false
 const show=(el,on)=>{if(el.hidden===on)el.hidden=!on}
 const at=(el,x,y,w)=>Object.assign(el.style,{left:px(x),top:px(y),width:px(w)})
 const stars=Array.from({length:31},(_,i)=>{
  const o=document.createElement('i')
  o.className=i%4===0?'big':''
  dots.append(o)
  return o
 })
 const sparks=Array.from({length:34},(_,i)=>{
  const o=document.createElement('i')
  o.className=i%4===0?'big':i%3===0?'slash':''
  bits.append(o)
  return o
 })
 function preload(g){
  if(!g||art[g.name]?.full)return
  const image=new Image()
  image.onload=()=>{next.image=image;if(visible&&!task&&loaded===g)rest()}
  const previous=art[g.name]?.image
  const next=art[g.name]={image:previous||image,full:true}
  image.onerror=()=>{next.full=false}
  image.src=window.G64Intro.mode.lite&&g.preview||g.thumb
 }
 function prepare(){
  const engine=window.G64Intro.graphics
  if(renderer&&(renderer.canvas||!engine||noGPU))return
  if(!engine){renderer=stageDOM(actors);return}
  actors.replaceChildren()
  try{
   renderer=engine.stage3D(actors,art)
   renderer.canvas.addEventListener('webglcontextlost',()=>{
    noGPU=true;actors.replaceChildren();renderer=stageDOM(actors)
    if(visible&&!task)rest()
   },{once:true})
  }catch{
   noGPU=true;actors.replaceChildren();renderer=stageDOM(actors)
  }
 }
 // Coordenadas de la boca en reposo. Durante el vuelo se calculan a partir
 // de la misma matriz que mueve la carcasa, sin leer el DOM por fotograma.
 function measure(){
  hand.style.transform=''
  layout=placement(hand.getBoundingClientRect(),door.getBoundingClientRect())
  const {w,h,cx,big,top}=layout
  for(const [i,s] of stars.entries()){
   const x=(i*41%97)/96-.5,y=(i*67%103)/102
   at(s,cx+x*Math.min(w,big*1.72),top+big*y*1.13,big*(i%4===0?.049:.006+.006*(i%3)))
  }
  set(stage,'--unit',px(big))
 }
 function plate(game){
  if(!game)return
  hand.style.setProperty('--label',game.edition.plastic)
  hand.style.setProperty('--labelInk',game.edition.dark?'#fff':game.edition.ink)
  $('pLabel').textContent='#'+game.serial+' · '+game.edition.model
  door.setAttribute('aria-label',startEmpty?'Elegir cartucho':'Cambiar cartucho #'+game.serial+' · '+game.caption+' · '+game.edition.model)
 }
 function resetExit(){
  if(!inside)return
  inside=false
  const app=$('app')
  document.body.classList.remove('pLeaving')
  app.inert=false;app.style.opacity='';app.style.transform=''
  app.querySelector('.pPicked')?.classList.remove('pPicked')
  app.scrollTop=0
 }
 function fadeCatalog(source){
  if(!source?.list)return
  const app=$('app')
  inside=true
  document.body.classList.add('pLeaving')
  source.node?.classList.add('pPicked')
  app.inert=true;app.scrollTop=source.scroll
 }
 function still(){
  hand.style.transform='';hand.classList.remove('pExchange','pWaiting','pInHand')
  hand.style.removeProperty('--power');hand.style.removeProperty('--spring')
  iris.style.opacity='0';screenLine.style.opacity='0'
  screen.style.transform='';screen.style.filter=''
  show(halo,false);show(dots,false);show(shadow,false);show(bits,false);show(edge,false)
  resetExit()
 }
 function rest(){
  if(!visible)return
  still()
  const game=loaded||choice
  if(!game)return
  plate(game)
  hand.classList.toggle('pEmpty',startEmpty)
  stage.hidden=startEmpty
  if(startEmpty)return
  if(!layout)measure()
  prepare();renderer.begin()
  renderer.draw(1,game,seated(layout,cameraPose(layout,1)))
  const {cx,lip,dock}=layout
  at(edge,cx,lip,dock+2);show(edge,true);edge.style.opacity=1;set(edge,'--flash',0)
 }
 function end(commit=true){
  cancelAnimationFrame(raf);raf=0;clearTimeout(timer);timer=0
  task=null
  cancelAnimationFrame(hoverFrame)
  if(commit&&choice){
   loaded=choice;display(loaded)
  }
  if(visible)rest()
  else still()
 }
 function particles(p,t,a){
  const {cx,big}=layout
  const sweep=part(t,.31,.659)
  const star=Math.sin(sweep*Math.PI)
  show(halo,star>0);show(dots,star>0)
  if(star>0){
   at(halo,p.x,p.y,p.w*1.92)
   halo.style.opacity=star*.96
   halo.style.transform='translate(-50%,-50%) rotate('+sweep*19+'deg)'
   dots.style.opacity=star
   dots.style.transform='translateY('+px((.54-sweep)*big*.18)+')'
  }
  const impact=part(t,contact,.958)
  const glitter=part(t,.365,.601)
  const hit=impact>0&&impact<1
  const v=hit?impact:glitter
  show(bits,v>0&&v<1)
  if(v<=0||v>=1)return
  const n=hit?sparks.length:12
  for(const [i,b] of sparks.entries()){
   show(b,i<n);if(i>=n)continue
   const side=i%2?-1:1,seed=(i*23%37)/37
   const k=part(v,(i%3)*.035,.74+.26*seed)
   const z=1-(1-k)**2
   const angle=(.12+(i*13%19)/19)*1.44
   let x,y
   if(hit){
    const len=big*(.1+seed*.337)
    x=cx+side*(p.w*(.14+.31*seed)+Math.cos(angle)*len*z)
    y=a.edge-Math.sin(angle)*len*z+big*.2*k*k
   }else{
    x=p.x+side*p.w*(.428+seed*.24*z)
    y=p.y+p.w*((i*19%31)/31-.5)*(.87+z*.37)
   }
   const size=big*(i%4===0?.061:i%3===0?.047:.018)
   const scale=Math.sin(k*Math.PI)**.62
   b.style.transform='translate3d('+px(x)+','+px(y)+',0) rotate('+(i%3===0&&i%4?-angle*side:k*side*1.58)+'rad) scale('+scale+')'
   b.style.width=px(size);b.style.opacity=clamp(1.7-k*1.75)
  }
 }
 function paint(t){
  const a=task
  if(!a)return
  if(inside){
   const f=ease(t,.039,.216)
   if(f>=1)resetExit()
   else{
    $('app').style.transform='translateY('+px(f*layout.h*.11)+') scale('+(1-.084*f)+')'
    $('app').style.opacity=1-f
   }
  }
  const camera=cameraPose(layout,t),{open,scale,y,edge:front}=camera
  const {cx,dock}=layout
  hand.style.transform='translate3d(0,'+px(y)+',0) scale('+scale+')'
  const flash=Math.sin(Math.PI*part(t,.752,.865))
  set(hand,'--power',1-ease(t,0,.084)+ease(t,contact,.828))
  set(hand,'--spring',px(Math.sin(part(t,.714,.835)*Math.PI)*3.3))
  const dark=ease(t,0,.093)*(1-ease(t,.786,.888))
  iris.style.opacity=dark
  const boot=part(t,.764,.934)
  const line=Math.sin(Math.PI*part(t,0,.12))+Math.sin(boot*Math.PI)
  screenLine.style.opacity=line
  screenLine.style.transform='scaleY('+(1+line**4*9)+')'
  screen.style.transform='scaleY('+(1-.95*dark)+')'
  screen.style.filter='brightness('+(1+.92*line)+')'
  const p=insertion(layout,camera,t,a.dir,a.source,a.manual)
  if(a.held){
   const r=ease(t,.24,.46)*(1-ease(t,.5,.663))
   p.x+=a.shift*r;p.rz-=a.shift/layout.big*.38*r
   p.ry+=a.shift/layout.big*1.12*r
  }
  a.pose=p
  if(a.retarget){
   const k=ease(performance.now()-a.retarget,0,165)
   p.ry+=a.dir*(1-k)*.9
   p.x+=a.dir*(1-k)*layout.big*.48
  }
  const eject=a.before&&t<.442
  const incoming=a.manual||a.source||t>=.18
  // La etiqueta seleccionada solo pasa a la pantalla al cerrarse el pestillo.
  if(t>=contact&&!a.clicked){
   a.clicked=true;loaded=a.game
   plate(loaded);display(loaded)
   fx('snap')
  }
  if(t>.091&&!a.out){a.out=true;if(a.before||a.manual)fx('out')}
  if(t>.379&&!a.sheen){a.sheen=true;fx('lift')}
  if(t>.668&&!a.slide){a.slide=true;fx('slide')}
  const glint=part(t,.357,.607)
  const old=eject&&removal(layout,camera,t,a.dir)
  renderer.begin()
  if(old)renderer.draw(0,a.before,old,0,.2)
  if(incoming)renderer.draw(1,a.game,p,glint,flash*3)
  const s=incoming?p:old
  show(shadow,!!s&&s.cut!==Infinity&&t<contact)
  if(!shadow.hidden){
   at(shadow,s.x,front,s.w*1.13)
   shadow.style.opacity=.68
  }
  show(edge,true);at(edge,cx,front,dock*scale+2)
  edge.style.opacity=a.source&&t<.33?ease(t,.217,.33):1
  set(edge,'--flash',flash)
  if(incoming)particles(p,t,camera)
  else{show(bits,false);show(halo,false);show(dots,false)}
  a.phase=t
 }
 function tick(now){
  const a=task
  if(!a)return
  if(!a.since)a.since=now-a.phase*a.duration
  // No saltar el encaje en un móvil que esté calentando las texturas.
  if(now-a.last>80&&a.last&&a.phase<.05)a.since+=Math.min(135,now-a.last-80)
  a.last=now
  let t=clamp((now-a.since)/a.duration)
  if(a.held){
   const target=.49+(a.pressure||0)*.234
   if(a.phase>=.49)t=a.phase+(target-a.phase)*.34
   else t=Math.min(.49,t)
  }
  if(a.pressed)t=Math.min(.506,t)
  paint(t)
  if(t>=1){
   const after=playing
   playing=null;end()
   if(after&&visible)after()
   return
  }
  if(a.pressed&&!a.held&&t>=.49){raf=0;return}
  raf=requestAnimationFrame(tick)
 }
 function fly(g,{source=null,before=loaded,duration=1100,manual=false}={}){
  if(!visible||!g||quiet.matches||document.hidden){loaded=g;display(g);rest();return}
  clearTimeout(timer);timer=0
  if(task)end(false)
  cancelAnimationFrame(hoverFrame);lift=0
  prepare();measure();preload(g);preload(before)
  hand.classList.remove('pWaiting','pEmpty')
  hand.classList.add('pExchange')
  stage.hidden=false
  set(stage,'--tint',g.edition.studio)
  set(hand,'--tint',g.edition.studio)
  task={game:g,source,before:manual?null:before,manual,duration,dir:source?(source.x<layout.cx?-1:1):dir,phase:0,held:manual,shift:0}
  fadeCatalog(source)
  paint(0)
  raf=requestAnimationFrame(tick)
 }
 function take(g,node,list){
  if(quiet.matches)return
  const r=node?.getBoundingClientRect()
  const valid=r?.width&&r.top<innerHeight&&r.bottom>0
  origin={name:g.name,node,scroll:scrollY,list:list&&!!valid,
   x:valid?r.x+r.width*.5:innerWidth*.5,y:valid?r.y+r.height*.5:innerHeight*.42,
   w:valid?Math.min(r.width,r.height*1.26):Math.min(innerWidth*.36,202)}
  preload(g)
 }
 function choose(g,direction,initial=false){
  if(origin&&origin.name!==g.name)return
  const from=origin;origin=null
  if(choice===g&&!from)return
  choice=g;preload(g);dir=direction||1
  playing=null
  if(initial||!visible||quiet.matches||document.hidden){end();return}
  if(task?.held&&!from){
   task.game=g;task.retarget=performance.now();task.dir=dir
   set(stage,'--tint',g.edition.studio)
   fx('slide')
   return
  }
  if(!from&&task&&!task.clicked&&task.phase<.667){
   task.game=g;task.dir=dir;task.retarget=performance.now()
   task.pressed=pressed
   task.phase=Math.min(task.phase,.445)
   task.since=0;task.last=0;task.sheen=false
   set(stage,'--tint',g.edition.studio)
   if(!raf)raf=requestAnimationFrame(tick)
   return
  }
  if(task)end(false)
  clearTimeout(timer);timer=0
  if(pressed&&!from){
   const stillDown=hand.classList.contains('pWaiting')
   if(stillDown)display(g)
   else timer=setTimeout(()=>{if(pressed&&visible)display(choice)},255)
   hand.classList.add('pWaiting')
   return
  }
  fly(g,{source:from,duration:from?1570:1090})
 }
 function pressing(on){
  if(pressed===on)return
  pressed=on
  if(task&&task.pressed&&!on){
   task.pressed=false;task.since=0;task.last=0
   if(!raf)raf=requestAnimationFrame(tick)
  }
  if(!on&&hand.classList.contains('pWaiting')){
   clearTimeout(timer)
   timer=setTimeout(()=>{
    timer=0
    if(visible&&!pressed&&!task)fly(choice,{duration:978})
   },132)
  }
 }
 function beginTitle(){
  playing=null;startEmpty=true
  end();hand.classList.add('pEmpty')
 }
 function power(insert=true){
  startEmpty=false;hand.classList.remove('pEmpty')
  if(insert&&visible&&!quiet.matches)fly(choice,{before:null,duration:1270})
  else rest()
 }
 let watch,album=0,paintJob=0
 function forgetGrid(){
  watch?.disconnect();watch=null;album++
  cancelAnimationFrame(paintJob);paintJob=0
 }
 function grid(nodes,games){
  forgetGrid()
  if(visible||!nodes.length||!window.IntersectionObserver||!window.G64Intro.graphics||window.G64Intro.economy)return
  const token=album,waiting=new Set(),lookup=new Map()
  for(const [i,node] of nodes.entries())lookup.set(node,games[i])
  function schedule(){
   if(!paintJob&&waiting.size&&token===album)paintJob=requestAnimationFrame(next)
  }
  function next(){
   paintJob=0
   if(visible||token!==album||!waiting.size||document.hidden)return
   const el=waiting.values().next().value
   waiting.delete(el)
   const g=lookup.get(el)
   if(!el.offsetWidth||el.querySelector('canvas')){schedule();return}
   const image=el.querySelector('img')
   if(!image.complete){
    image.addEventListener('load',()=>{
     if(token!==album||visible)return
     waiting.add(el);schedule()
    },{once:true})
   }else if(image.naturalWidth){
    prepare()
    if(!renderer.photo)return
    const thumb=document.createElement('canvas')
    thumb.width=Math.min(408,Math.ceil(el.clientWidth*Math.max(1.5,devicePixelRatio)/6)*6);thumb.height=thumb.width*5/6;thumb.setAttribute('aria-hidden','true')
    if(!art[g.name])art[g.name]={image}
    else if(!art[g.name].image.naturalWidth)art[g.name].image=image
    renderer.photo(g,thumb)
    el.append(thumb)
   }
   schedule()
  }
  watch=new IntersectionObserver(entries=>{
   for(const e of entries){
    const el=e.target
    if(e.isIntersecting)waiting.add(el)
    else{waiting.delete(el);el.querySelector('canvas')?.remove()}
   }
   schedule()
  },{rootMargin:'146px 0px'})
  for(const node of nodes)watch.observe(node)
 }
 function showSlot(v){
  if(v)forgetGrid()
  visible=v
  if(!v){
   resetGrip()
   pressed=false;playing=null;end()
   stage.hidden=true;layout=null
  }else{
   layout=null
   if(choice&&!task)rest()
  }
 }
 function direct(){
  if(visible&&choice&&!task&&!startEmpty)fly(choice,{before:null,duration:1330})
 }
 function pause(){
  resetGrip()
  if(task||timer||hand.classList.contains('pWaiting')){
   playing=null;pressed=false;end()
  }
 }
 function queuePlay(fn){
  if(!task&&!timer&&!hand.classList.contains('pWaiting'))return false
  if(task?.held)return true
  playing=fn
  return true
 }
 function fit(){
  if(!visible)return
  measure()
  if(task)paint(task.phase)
  else if(!hand.classList.contains('pWaiting'))rest()
 }
 // Resorte de la pestaña. Solo se dibuja durante el recorrido del puntero.
 let lift=0
 function tease(target){
  if(quiet.matches||!visible||task||startEmpty||!loaded||!layout)return
  cancelAnimationFrame(hoverFrame)
  const from=lift,t0=performance.now()
  function update(now){
   if(!visible||task||startEmpty||!loaded||!layout)return
   const x=part(now-t0,0,180)
   lift=from+(target-from)*ease(x)
   const pos=seated(layout,cameraPose(layout,1))
   pos.y-=lift*Math.min(4,layout.crown*.78)
   renderer.begin();renderer.draw(1,loaded,pos,.32*lift,.27*lift)
   if(x<1)hoverFrame=requestAnimationFrame(update)
  }
  hoverFrame=requestAnimationFrame(update)
 }
 door.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'&&!e.buttons)tease(1)})
 door.addEventListener('pointerleave',()=>tease(0))
 // La captura permite sujetar el juego aunque la consola retroceda.
 function resetGrip(){
  if(!grip)return
  clearTimeout(grip.arm)
  grip=null
  hand.classList.remove('pInHand')
  if(!task?.held){tease(0);return}
  task.held=false;task.shift=0;task.duration=1060;task.since=0;task.last=0
  if(!raf)raf=requestAnimationFrame(tick)
 }
 function grab(){
  if(!grip||grip.active)return
  clearTimeout(grip.arm)
  consume=true;grip.active=true
  if(!task)fly(choice,{manual:true,duration:754})
  if(!task)return
  task.held=true;task.pressed=false
  if(!raf)raf=requestAnimationFrame(tick)
  hand.classList.add('pInHand')
 }
 host.addEventListener('pointerdown',e=>{
  if(e.button!==0||!e.isPrimary)return
  consume=false
  if(!visible||quiet.matches||startEmpty||!choice)return
  const p=task?.pose
  const catchIt=task&&p&&task.phase>.3&&task.phase<.644&&Math.abs(e.clientX-p.x)<p.w*.51&&Math.abs(e.clientY-p.y)<p.w*.437
  if(!catchIt&&(!door.contains(e.target)||task))return
  if(!catchIt)tease(-.8)
  const target=catchIt?host:door
  target.setPointerCapture(e.pointerId)
  grip={x:e.clientX,y:e.clientY,id:e.pointerId}
  if(catchIt){e.stopImmediatePropagation();grab()}
  else grip.arm=setTimeout(grab,276)
 },true)
 host.addEventListener('pointermove',e=>{
  if(!grip||grip.id!==e.pointerId)return
  const dx=e.clientX-grip.x,dy=e.clientY-grip.y
  if(!grip.active&&Math.hypot(dx,dy)>9)grab()
  if(!grip.active||!task)return
  const span=Math.min(98,layout.big*.32)
  task.pressure=part(dy,layout.big*.12,layout.big*.74)
  task.shift=Math.max(-span,Math.min(span,dx))*.47
  if(Math.abs(dx)>=span&&task.pressure<.6){
   task.shift=0;grip.x=e.clientX
   step(dx<0?'next':'prev')
  }
 },true)
 const letGo=e=>{if(grip?.id===e.pointerId)resetGrip()}
 for(const name of ['pointerup','pointercancel','lostpointercapture'])host.addEventListener(name,letGo,true)
 host.addEventListener('click',e=>{
  if(!consume||!e.detail)return
  consume=false;e.preventDefault();e.stopImmediatePropagation()
 },true)
 window.addEventListener('blur',resetGrip)
 const observer=new ResizeObserver(fit)
 observer.observe(hand);observer.observe(host)
 quiet.addEventListener('change',()=>{if(quiet.matches)pause()})
 document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();else fit()})
 return {take,choose,grid,forgetGrid,show:showSlot,pressing,beginTitle,power,pause,queuePlay,direct}
}
