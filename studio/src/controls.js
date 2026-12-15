import {glyph} from './glyphs.js'
const $=id=>document.getElementById(id)
const buttons='button,a.secondary,a.round'
const keyNames={home:'',room:'1',shelf:'2',unit:'3',pocket:'4',play:'A',fav:'B',info:'X',random:'Y',next:'→',prev:'←',catalog:'C',close:'Esc',back:'Esc',night:'N',search:'/',help:'?',sound:'M',explore:'E',insertPak:'↵',inspect:'V'}
export const cap=(letter='A')=>'<i aria-hidden="true" class="padCap key'+letter+'">'+letter+'</i>'
export function feedback({sound}){
 const motion=matchMedia('(prefers-reduced-motion: reduce)')
 const tip=$('keyHint')
 let over=null,timer=0,blurTimer=0,activeInput='pointer'
 const padSelectors={play:'#enjoy,#play,#insertPak',fav:'#heartRoom,#like,#pickFav',info:'[data-do=info]',random:'[data-do=random]',prev:'[data-do=prev]',next:'[data-do=next]'}
 function hide(){
  clearTimeout(timer);clearTimeout(blurTimer)
  over=null;tip.hidden=true
 }
 function show(el,force=false){
  if(el.closest('#portable,#powerOn,.guideTabs,.padGrid,.crossKeys')||el===over||el.disabled||el.dataset.pin||el.id==='splashAction')return
  hide()
  if(el.title){el.dataset.tip=el.title.replace(/\s*\(.{1,3}\)$/,'');el.removeAttribute('title')}
  const key=el.dataset.do||el.id
  const card=el.matches('.bay,.cartBtn')
  const readable=el.textContent.trim().replace(el.querySelector('.padCap')?.textContent||'','').trim()
  const label=card?(force?'Ver ficha':'Mantén pulsado para ver la ficha'):(el.getAttribute('aria-label')||el.dataset.tip||readable).replace(/\s*\(.{1,3}\)$/,'')
  const shortcut=card?(force?'X':''):el.closest('dialog')&&key!=='close'?null:keyNames[key]||({pickFav:'B',insertPak:'↵'})[key]
  if(!label||(!shortcut&&readable===label&&el.offsetWidth>60))return
  over=el
  timer=setTimeout(()=>{
   const r=el.getBoundingClientRect()
   if(!r.width||el!==over||!el.isConnected||el.disabled)return
   const target=el.closest('dialog')||document.body
   if(tip.parentNode!==target)target.append(tip)
   tip.replaceChildren(document.createTextNode(label))
   if(shortcut){const b=document.createElement('kbd');b.textContent=shortcut;tip.append(b)}
   tip.hidden=false
   const w=tip.offsetWidth,h=tip.offsetHeight
   const anchor=Math.min(innerWidth-w/2-9,Math.max(9+w/2,r.left+r.width/2))
   const below=r.top<Math.max(92,h+14)&&r.bottom+h+15<innerHeight
   tip.style.left=anchor+'px';tip.style.top=Math.max(6,below?r.bottom+12:r.top-h-11)+'px'
   tip.dataset.below=String(below)
   blurTimer=setTimeout(hide,3400)
  },force?125:card?1150:410)
 }
 function dust(btn,kind){
  if(motion.matches||!btn)return
  const r=btn.getBoundingClientRect()
  if(!r.width)return
  const holder=btn.closest('dialog')||document.body
  const count=kind==='fav'?8:5
  for(let i=0;i<count;i++){
   const k=document.createElement('i'),a=i/count*Math.PI*2+.18
   k.className='clickBit'
   k.style.left=r.x+r.width*.5+'px';k.style.top=r.y+r.height*.46+'px'
   k.innerHTML=kind==='fav'&&i%3===0?glyph('heart'):glyph('star')
   holder.append(k)
   const x=Math.cos(a)*(.44*r.width+21),y=Math.sin(a)*(.5*r.height+21)
   k.animate([{transform:'translate(-50%,-50%) scale(.2)',opacity:0},{transform:'translate(calc(-50% + '+x*.86+'px),calc(-50% + '+y*.86+'px)) scale(1.05)',opacity:1,offset:.36},{transform:'translate(calc(-50% + '+x*1.36+'px),calc(-50% + '+(y*1.15-18)+'px)) scale(.3)',opacity:0}],{duration:420+33*i,easing:'ease-out'}).onfinish=()=>k.remove()
  }
 }
 function hit(action,b){
  const btn=b||[...document.querySelectorAll(padSelectors[action]||'[data-do="'+action+'"]')].find(o=>o.offsetWidth)
  if(!btn||btn.disabled||!btn.offsetWidth||btn.closest('#portable'))return
  if(!motion.matches){
   const el=btn.querySelector('.glyph,.padCap,svg')||btn
   el.getAnimations().filter(x=>x.id==='impact').forEach(x=>x.cancel())
   const spin=action==='random'
   el.animate([{scale:1,rotate:'0deg'},{scale:.74,rotate:(spin?75:-9)+'deg',offset:.19},{scale:1.19,rotate:(spin?335:8)+'deg',offset:.62},{scale:1,rotate:(spin?360:0)+'deg'}],{id:'impact',duration:spin?465:270,easing:'ease-out'})
  }
  if((action==='fav'&&btn.getAttribute('aria-pressed')==='true')||action==='random')dust(btn,action)
 }
 document.addEventListener('keydown',()=>{activeInput='keys';hide()},true)
 document.addEventListener('pointerover',e=>{
  if(e.pointerType!=='mouse'||e.buttons)return
  const btn=e.target.closest(buttons)
  if(btn&&btn!==e.relatedTarget?.closest?.(buttons))show(btn)
 })
 document.addEventListener('pointerout',e=>{if(over&&!over.contains(e.relatedTarget))hide()})
 document.addEventListener('focusin',e=>{if(activeInput==='keys'&&e.target.matches(buttons))show(e.target,true)})
 document.addEventListener('focusout',hide)
 document.addEventListener('pointerdown',e=>{
  activeInput='pointer';hide()
  const b=e.target.closest(buttons)
  if(!b||b.disabled||e.button!==0||b.matches('.bay,.cartBtn,#splashAction,.bootSkip'))return
  if(b.id!=='sound')sound('down')
 },true)
 document.addEventListener('click',e=>{
  const b=e.target.closest(buttons)
  if(!b||b.disabled||b.matches('.bay,.cartBtn,#splashAction,.bootSkip'))return
  hide()
  const action=b.dataset.fave||b.id==='pickFav'?'fav':b.dataset.do||b.dataset.pin||b.id
  hit(action,b)
  if(b.id!=='sound')sound('up')
 })
 window.addEventListener('blur',hide);window.addEventListener('resize',hide)
 document.addEventListener('scroll',hide,true)
 return {hide,hit,dust}
}

// Los marcadores se proyectan con la cámara de Three.js. Cada uno es un botón
// normal, se puede enfocar aunque el modelo bajo el puntero sea pequeño.
export function discovery({icon,run}){
 const root=$('markers'),toggle=$('reveal')
 const names={cat:'Acariciar al gato',radio:'Radio',lamp:'Lámpara',bird:'Saludar a Gavi',night:'Cambiar la luz',unit:'Ver consola',shelf:'Estantería',play:'Jugar',remove:'Extraer',power:'Encendido',restart:'Reiniciar',info:'Ficha',random:'Aleatorio',fav:'Favorito',prev:'Anterior',next:'Siguiente'}
 const glyph={cat:'heart',radio:'note',lamp:'bulb',bird:'star',night:'moon',unit:'pad',shelf:'shelf',play:'play',remove:'eject',power:'power',restart:'reset',info:'info',random:'shuffle',fav:'heart',prev:'prev',next:'next'}
 const pins=new Map()
 for(const [a,name] of Object.entries(names)){
  const b=document.createElement('button')
  b.dataset.pin=a;b.title='';b.setAttribute('aria-label',name)
  b.innerHTML=icon(glyph[a])+'<span>'+name+'</span>';b.hidden=true
  b.addEventListener('click',()=>run(a))
  root.appendChild(b);pins.set(a,b)
 }
 let on=false
 function set(v){
  on=v;root.hidden=!on;toggle.setAttribute('aria-pressed',String(on))
  toggle.setAttribute('aria-label',on?'Ocultar acciones':'Mostrar acciones')
  for(const b of pins.values())b.hidden=true
 }
 function plot(points,route,state){
  if(!on)return
  if(!points){if(!root.hidden)root.hidden=true;return}
  if(root.hidden)root.hidden=false
  // Los botones del mando quedan muy próximos al alejar la cámara.
  // Amplía la cruceta de acciones alrededor del centro proyectado del mando.
  const pad=route==='unit'
  if(pad&&points.play&&points.info&&points.fav&&points.random){
   const gap=Math.min(50,Math.max(34,Math.hypot(points.fav[0]-points.random[0],points.fav[1]-points.random[1])*.51))
   const x=Math.min(innerWidth-gap-25,(points.fav[0]+points.random[0])*.5)
   const y=(points.info[1]+points.play[1])*.5
   points.fav=[x+gap,y];points.random=[x-gap,y];points.info=[x,y-gap];points.play=[x,y+gap]
   if(points.prev&&points.next){
    const l=Math.min(points.prev[0],x-92)
    const r=Math.min(x-45,Math.max(l+45,points.next[0]))
    const top=Math.max(points.prev[1],y+14)
    points.prev=[Math.max(l,23),top+gap*.95]
    points.next=[r,top+gap*.95]
   }
  }
  const used=[]
  const status={power:state.power?'Apagar':'Encender',remove:state.loaded?'Extraer':'Insertar',radio:state.music?'Apagar la radio':'Encender la radio',night:state.night?'Atardecer':'Noche',play:state.loaded?'Jugar':'Insertar'}
  const floor=innerWidth<=700&&innerHeight>510?145:89
  const bottom=innerHeight-(innerWidth<=510?165:76)
  for(const [a,b] of pins){
   const p=points[a]
   if(!p||p[0]<10||p[0]>innerWidth-10||p[1]<floor-60||p[1]>bottom+15){
    if(!b.hidden)b.hidden=true
    continue
   }
   const x=Math.min(innerWidth-23,Math.max(23,p[0])),y=Math.min(bottom,Math.max(floor,p[1]))
   if(used.some(([u,v])=>Math.hypot(x-u,y-v)<40)){
    if(!b.hidden)b.hidden=true
    continue
   }
   used.push([x,y])
   if(b.hidden)b.hidden=false
   const left=Math.round(x)+'px',top=Math.round(y)+'px'
   if(b.style.left!==left)b.style.left=left
   if(b.style.top!==top)b.style.top=top
   const name=status[a]||names[a]
   if(a==='remove'||a==='play'){
    const symbol=state.loaded?glyph[a]:'put'
    if(b.dataset.symbol!==symbol){
     b.firstElementChild.outerHTML=icon(symbol)
     b.dataset.symbol=symbol
    }
   }
   if(b.lastElementChild.textContent!==name)b.lastElementChild.textContent=name
   const label=(pad?['power','restart','remove'].includes(a)?'Consola · ':'Mando · ':'Habitación · ')+name
   if(b.getAttribute('aria-label')!==label)b.setAttribute('aria-label',label)
   const side=x<91?'right':x>innerWidth-91?'left':'top'
   if(b.dataset.side!==side)b.dataset.side=side
   const edge=y<floor+42?'low':'high'
   if(b.dataset.edge!==edge)b.dataset.edge=edge
  }
 }
 set(false)
 return {set,plot,get on(){return on}}
}

// El click inserta. Mantener el dedo quieto abre la ficha sin tocar la ranura.
// El desplazamiento y el arrastre tienen prioridad sobre la pulsación larga.
export function previewGesture(open){
 let hold=null,swallow=false
 const selector='.cartBtn,.bay'
 function release(){
  if(!hold)return
  clearTimeout(hold.timer)
  hold.circle.remove()
  hold=null
 }
 window.addEventListener('pointerdown',e=>{
  swallow=false;release()
  const b=e.target.closest(selector)
  if(!b||e.button!==0||!e.isPrimary)return
  const circle=document.createElement('span')
  circle.setAttribute('aria-hidden','true')
  circle.className='holdRing'
  circle.style.left=e.clientX+'px'
  circle.style.top=Math.max(32,e.clientY-39)+'px'
  document.body.append(circle)
  hold={circle,id:e.pointerId,x:e.clientX,y:e.clientY,timer:setTimeout(()=>{
   release()
   if(!b.offsetWidth||document.querySelector('dialog[open]'))return
   swallow=true
   open(b)
  },465)}
 },true)
 window.addEventListener('pointermove',e=>{
  if(hold&&e.pointerId===hold.id&&Math.hypot(e.clientX-hold.x,e.clientY-hold.y)>9)release()
 },true)
 for(const name of ['scroll','pointercancel','pointerup','blur','keydown'])window.addEventListener(name,release,true)
 window.addEventListener('contextmenu',e=>{if(e.pointerType==='touch'&&e.target.closest(selector))e.preventDefault()},true)
 window.addEventListener('click',e=>{
  if(swallow&&e.detail){swallow=false;e.preventDefault();e.stopPropagation()}
 },true)
}
