import {badgeArt} from './bootArt.js'
import {startScreen} from './start.js'
import {cap} from './controls.js'

// La LCD y las teclas comparten el estado del catálogo con la habitación.
const $=id=>document.getElementById(id)
const labels={prev:'Cartucho anterior',next:'Cartucho siguiente',up:'Modelo anterior',down:'Modelo siguiente'}
const face=[['A','play','Jugar'],['B','fav','Favorito'],['X','info','Ficha'],['Y','random','Al azar']]
const paint=[['Violeta','#a598f9'],['Fresa','#fb7c98'],['Marfil','#eadfcd'],['Menta','#74d7be'],['Grafito','#525268']]
const count=n=>String(n).padStart(2,'0')
const motion=()=>!matchMedia('(prefers-reduced-motion: reduce)').matches
export function nextModel(games,current,step){
 const editions=[...new Set(games.map(g=>g.model))]
 if(editions.length<2)return
 const i=(editions.indexOf(current.model)+step+editions.length)%editions.length
 return games.find(g=>g.model===editions[i])
}
export function handheldHTML(icon){
 return `<div class="pHand">
  <div class="pShell" aria-hidden="true"></div>
  <div class="pSlot">
   <div class="pWell" aria-hidden="true"></div>
   <button id="pCart" data-hand="catalog" aria-label="Cambiar cartucho">
    <span id="pLabel"></span>
    <span id="pShutter"><i></i>Cartuchos<i></i></span>
   </button>
   <div class="pMouth" aria-hidden="true"><i></i><i></i></div>
  </div>
  <button class="pUtility" id="pAudio" data-hand="sound"></button>
  <button class="pUtility" id="pMenu" data-hand="menu" aria-label="Menú de la portátil">
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.7" stroke-linecap="round"><path d="M4 6h16M4 12h16M4 18h16"/></svg>
  </button>
  <div class="pFrame">
   <div class="pGlass">
    <button id="pLCD" data-hand="play" aria-label="Pulsa START para entrar en la portátil" hidden>
      <canvas width="864" height="864" aria-hidden="true"></canvas>
    </button>
    <div id="pBlack" aria-hidden="true"><div class="pTip"><span>← &nbsp; Desliza para cambiar &nbsp; →</span><strong>Suelta para insertar</strong><i>⌄</i></div></div><i id="pBeam" aria-hidden="true"></i>
    <div id="pLibrary">
     <div class="pStatus">
      <button id="pBrowse" data-hand="catalog">${icon('grid')}Catálogo</button>
      <button id="pFilter" data-hand="whole" hidden><span></span>${icon('x')}</button>
      <div class="pMeter"><button data-hand="prev" aria-label="Retroceder">${icon('prev')}</button>
       <span id="pCount"></span><button data-hand="next" aria-label="Avanzar">${icon('next')}</button></div>
     </div>
     <button id="pGame" data-hand="play">
       <span class="pArt"><img id="pBleed" draggable="false" alt=""><img id="pImage" draggable="false" alt=""></span>
       <span class="pCaption">
        <span class="pNames" aria-live="polite" aria-atomic="true"><strong id="pName"></strong><small id="pGenre"></small></span>
        <span class="pPlay">${cap('A')}<b id="pPlayLabel"></b></span>
       </span>
     </button>
     <div class="pHints"><button data-hand="fav" id="pFavorite">${cap('B')}<span>Favorito</span></button>
      <button data-hand="info">${cap('X')}Ficha</button>
      <button data-hand="random">${cap('Y')}Al azar</button>
     </div>
    </div>
   </div>
   <div class="pChin" aria-hidden="true"><span><i></i>POWER</span>
    <b>gavilanbe<em>64</em></b><i class="pBands"></i>
   </div>
  </div>
  <div class="pPad" role="group" aria-label="Cruceta">
    <div class="pCross" aria-hidden="true"><i></i></div>
    ${Object.entries(labels).map(([id,label])=>'<button data-direction="'+id+'" data-hand="'+id+'" aria-label="'+label+'"><i></i></button>').join('')}
  </div>
  <div class="pKeys" role="group" aria-label="Botones de juego">
    ${face.map(([k,a,name])=>'<button data-hand="'+a+'" id="pKey'+k+'" aria-label="'+k+' · '+name+'"><span>'+k+'</span></button>').join('')}
  </div>
  <button class="pOval" id="pSelect" data-hand="catalog" aria-label="SELECT · Catálogo"><i></i>SELECT</button>
  <button class="pOval" id="pStart" data-hand="play" aria-label="START"><i></i>START</button>
  <button id="pGavi" data-hand="color" aria-label="Gavi · Cambiar color de la carcasa"><span>${badgeArt()}</span></button>
  <div class="pSpeaker" aria-hidden="true">${'<i></i>'.repeat(6)}</div>
 </div>`
}
export function createPortable({icon,run,read,save,dialog,boot,tune,toast,burst,cartridgeSlot,cartridgeSound}){
 const host=$('portable')
 host.innerHTML=handheldHTML(icon)
 const lcd=$('pLCD'),canvas=lcd.firstElementChild,screen=$('pGame'),sticker=$('pGavi').firstElementChild
 const hand=host.firstElementChild,glass=host.querySelector('.pGlass')
 let current,frame,draw,last=0,down=false,shade=0,delta=0,hold,drag,blocked=false
 let title=false,fx=true
 const slot=cartridgeSlot({host,display,fx:cartridgeSound,step:command})
 function coat(i){
  shade=paint[i]?i:0
  hand.style.setProperty('--coatColor',paint[shade][1])
  hand.classList.toggle('graphite',shade===4)
  for(const btn of document.querySelectorAll('.pPaint button'))btn.setAttribute('aria-pressed',String(+btn.dataset.paint===shade))
 }
 coat(read('portable',0))
 function color(i){
  coat(i);save('portable',shade);tune(494,739)
  if(!$('modal').open)toast('Carcasa '+paint[shade][0])
 }
 function menu(){
  dialog(`<section class="pOptions">
   <h2 id="modalName">${icon('pocket')} Portátil${boot.mode.lite?' · Modo ligero':''}</h2>
   <div class="pPages">${[['catalog','grid','Catálogo'],['favs','heart','Favoritos'],['room','home','Habitación'],['shelf','shelf','Estantería'],['unit','pad','Sobremesa'],['pocket','pocket','ORBIT 3D']].filter(([a])=>!boot.mode.lite||['catalog','favs','room','shelf'].includes(a)).map(([a,k,n])=>'<button data-page="'+a+'">'+icon(k)+n+'</button>').join('')}</div>
   <div class="pPaint" role="group" aria-label="Color de la carcasa"><strong>Carcasa</strong>${paint.map(([name,c],i)=>'<button data-paint="'+i+'" style="--sw:'+c+'" aria-label="'+name+'" aria-pressed="'+(shade===i)+'"></button>').join('')}</div>
   <div class="pGuide"><p><b>← →</b> Cambia de cartucho o desliza la portada.</p><p><b>↑ ↓</b> Salta al primer juego de otro modelo.</p>
   <p><b>SELECT</b> Abre el catálogo. <b>START</b> Abre el juego.</p>
   <p><b>Cartucho</b> Toca el lomo para elegir otro. Mantenlo pulsado para sacarlo, desliza a los lados para cambiarlo y suelta para insertarlo.</p>
   <p>Durante la partida se usan los controles de cada juego.</p></div>
   <button data-page="reboot">${icon('power')} Repetir encendido</button>
  </section>`)
  $('modal').querySelector('.pOptions').onclick=e=>{
   const b=e.target.closest('button')
   if(!b)return
   if(b.dataset.paint!=null){color(+b.dataset.paint);return}
   $('modal').close()
   if(b.dataset.page==='reboot'){start(true);return}
   run(b.dataset.page)
  }
 }
 function updateSound(enabled){
  fx=enabled
  const b=$('pAudio')
  b.innerHTML=icon(fx?'on':'off')
  b.setAttribute('aria-pressed',String(fx))
  b.setAttribute('aria-label',(fx?'Desactivar':'Activar')+' sonido')
 }
 function favorite(on){
  $('pKeyB').setAttribute('aria-pressed',String(on))
  $('pFavorite').setAttribute('aria-pressed',String(on))
  $('pFavorite').lastElementChild.innerHTML=on?icon('heart')+' Guardado':'Favorito'
 }
 function animate(el,frames,duration=320){
  if(!motion()||!el.animate)return
  el.getAnimations().filter(a=>a.id==='pFx').forEach(a=>a.cancel())
  el.animate(frames,{id:'pFx',duration,easing:'cubic-bezier(.16,.76,.38,1)'})
 }
 function render(g,list,filter,liked){
  const pos=list.indexOf(g)
  host.querySelector('.pTip span').hidden=list.length<2
  $('pCount').innerHTML='<b>'+count(pos+1)+'</b> / '+count(list.length)
  $('pFilter').hidden=!filter;$('pBrowse').hidden=!!filter
  $('pFilter').firstElementChild.textContent=filter
  $('pFilter').setAttribute('aria-label','Quitar filtro '+filter)
  host.querySelectorAll('[data-hand=next],[data-hand=prev]').forEach(b=>b.disabled=list.length<2)
  favorite(liked)
  const first=!current
  current=g
  slot.choose(g,delta,first)
  delta=0
 }
 function display(g){
  screen.style.setProperty('--game-tint',g.edition.plastic)
  $('pName').textContent=g.caption
  $('pName').classList.toggle('lengthy',g.caption.length>13)
  $('pName').classList.toggle('medium',g.caption.length>10&&g.caption.length<=13)
  $('pGenre').textContent=g.wip?'En desarrollo':g.genre+(g.type==='terminal'?' · Terminal':'')
  const image=boot.mode.lite&&g.preview||g.thumb
  if($('pImage').getAttribute('src')!==image)$('pBleed').src=$('pImage').src=image
  const verb=g.wip?'Ficha':g.type==='terminal'?'Terminal':g.kind==='juego'?'Jugar':'Abrir'
  $('pPlayLabel').textContent=verb
  screen.setAttribute('aria-label',verb+' · '+g.caption)
  $('pKeyA').setAttribute('aria-label','A · '+(title?'Empezar':verb))
 }
 function paintTitle(now){
  if(!title||host.hidden||document.hidden||$('modal').open)return
  if(!last||now-last>=32){
   if(!lcd.clientWidth||!lcd.clientHeight)return
   const h=Math.round(canvas.width*lcd.clientHeight/lcd.clientWidth)
   if(h>0&&canvas.height!==h)canvas.height=h
   draw(canvas.getContext('2d'),1.47+now*.001,0,0,down,true)
   last=now
  }
  if(motion())frame=requestAnimationFrame(paintTitle)
 }
 function refresh(){
  cancelAnimationFrame(frame);last=0
  if(title&&!host.hidden)frame=requestAnimationFrame(paintTitle)
 }
 function bounds(){
  if(!title||host.hidden)return
  const r=glass.getBoundingClientRect(),p=sticker.getBoundingClientRect()
  return {x:r.x+r.width/2,y:r.y+r.height/2,w:r.width,h:r.height,perch:{x:p.x+p.width/2,y:p.y+p.height/2,size:p.width}}
 }
 function start(replay=false){
  if(replay)boot?.begin()
  draw??=startScreen()
  slot.beginTitle()
  title=true;lcd.hidden=false;$('pLibrary').hidden=true
  $('pKeyA').setAttribute('aria-label','A · Empezar')
  hand.classList.add('pTitle')
  sticker.style.visibility=boot?.active?'hidden':''
  refresh()
  requestAnimationFrame(()=>{
   const land=spark=>{
    sticker.style.visibility=''
    if(spark)animate(sticker,[{scale:1.3,rotate:'14deg'},{scale:.92,offset:.46},{scale:1}],348)
   }
   if(boot&&title&&!host.hidden)boot.ready(bounds,land)
   else land(false)
  })
 }
 function wake(insert=false){
  if(!title)return
  title=down=false;cancelAnimationFrame(frame)
  hand.classList.remove('pTitle')
  lcd.hidden=true;$('pLibrary').hidden=false
  $('pKeyA').setAttribute('aria-label','A · '+$('pPlayLabel').textContent)
  if(!boot?.enter())tune(330,494,659,988)
  slot.power(insert)
 }
 function show(visible){
  host.hidden=!visible;slot.show(visible)
  if(!visible){stopHold();drag=null;screen.style.transform=''}
  refresh()
 }
 function command(action){
  if(action==='menu'){menu();return}
  if(action==='color'){color((shade+1)%paint.length);burst($('pGavi'),'color');return}
  if(title&&action!=='sound'){
   wake(action==='play')
   if(action==='play')return
  }
  delta=action==='prev'||action==='up'?-1:1
  run(action)
  if(action==='random')burst($('pKeyY'),'random')
  if(action==='fav'&&$('pKeyB').getAttribute('aria-pressed')==='true')burst($('pKeyB'),'fav')
 }
 function stopHold(){
  slot.pressing(false)
  clearTimeout(hold);host.querySelector('.pPad').removeAttribute('data-push');down=false
 }
 host.addEventListener('pointerdown',e=>{
  if(e.button!==0||!e.isPrimary)return
  const b=e.target.closest('button')
  if(!b||b.disabled)return
  blocked=false
  const dir=b.dataset.direction
  if(dir){
   b.setPointerCapture(e.pointerId)
   b.parentNode.dataset.push=dir;slot.pressing(true)
   blocked=true;command(dir)
   const repeat=()=>{command(dir);hold=setTimeout(repeat,172)}
   hold=setTimeout(repeat,390)
  }
  if(title&&b.dataset.hand==='play')down=true
  if(b===screen){
   screen.setPointerCapture(e.pointerId)
   drag={x:e.clientX,y:e.clientY,id:e.pointerId}
  }
 })
 host.addEventListener('pointermove',e=>{
  if(!drag||drag.id!==e.pointerId)return
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y
  if(Math.abs(dx)+Math.abs(dy)>11)blocked=true
  if(motion())screen.style.transform='translateX('+Math.max(-55,Math.min(55,dx*.46))+'px)'
 })
 function release(e){
  if(!e.isPrimary)return
  stopHold()
  if(!drag||drag.id!==e.pointerId)return
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y
  drag=null;screen.style.transform=''
  if(e.type==='pointerup'&&Math.abs(dx)>30&&Math.abs(dx)>Math.abs(dy)){
   blocked=true;command(dx<0?'next':'prev')
  }
 }
 for(const name of ['pointerup','pointercancel','lostpointercapture'])host.addEventListener(name,release)
 window.addEventListener('blur',stopHold)
 host.addEventListener('click',e=>{
  const b=e.target.closest('[data-hand]')
  if(!b||b.disabled)return
  if(blocked&&e.detail){blocked=false;return}
  command(b.dataset.hand)
 })
 function key(action){
  const target=host.querySelector('[data-direction="'+action+'"],.pKeys [data-hand="'+action+'"],.pOval[data-hand="'+action+'"]')
  if(target)animate(target.firstElementChild,[{translate:'0 0'},{translate:'0 3px',offset:.15},{translate:'0 0'}],160)
  command(action)
 }
 new ResizeObserver(refresh).observe(glass)
 document.addEventListener('visibilitychange',()=>{stopHold();refresh()})
 $('modal').addEventListener('close',refresh)
 return {show,render,start,updateSound,favorite,menu,key,wake,slot,get title(){return title}}
}
