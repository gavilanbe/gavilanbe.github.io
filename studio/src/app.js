import {cartridgeSlot} from './slot.js'
import {createPortable,nextModel} from './mobile.js'
import {manual,chooseGuide} from './manual.js'
import {glyph} from './glyphs.js'
import {cap,feedback,discovery,previewGesture} from './controls.js'
import {collection,byTitle,matches} from './collection.js'
import {finishes} from './finishes.js'

const $=id=>document.getElementById(id), all=(s,root=document)=>[...root.querySelectorAll(s)]
const escapeHTML=t=>String(t).replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[x])
const svg={
  eye:'<path d="M2 12c3-5 6-7 10-7s7 2 10 7c-3 5-6 7-10 7S5 17 2 12Z"/><circle cx="12" cy="12" r="3.1"/><path d="M19 3v4m-2-2h4"/>',
  bulb:'<path d="M9 17c0-4-4-4-4-9a7 7 0 0 1 14 0c0 5-4 5-4 9H9Zm1 4h4"/>',
  note:'<path d="M9 17V6l11-3v11"/><ellipse cx="6" cy="17" rx="3" ry="2.5"/><ellipse cx="17" cy="14" rx="3" ry="2.5"/>',
  power:'<path d="M12 2v10M7 5a9 9 0 1 0 10 0"/>',
  check:'<path d="m4 12 5 5L20 6"/>',

  put:'<path d="M12 2v12m-5-5 5 5 5-5M4 13H2v7h20v-7h-2M7 17h10"/>',
  help:'<circle cx="12" cy="12" r="9"/><path d="M9.3 9a2.8 2.8 0 1 1 4.1 2.5c-1.1.6-1.4 1-1.4 2M12 17v-.15"/>',
  search:'<circle cx="10.7" cy="10.7" r="7.5"/><path d="m16.5 16.5 4.6 4.6"/>',
  on:'<path d="M3 9h4l5-4v14l-5-4H3zm13-1a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>',
  off:'<path d="M3 9h4l5-4v14l-5-4H3zm13.5.5 5 5m0-5-5 5"/>',
  contract:'<path d="M4 8h4V4M20 8h-4V4M4 16h4v4M20 16h-4v4"/>',
  expand:'<path d="M8.5 4H4v4.5M15.5 4H20v4.5M8.5 20H4v-4.5m11.5 4.5H20v-4.5"/>',
  prev:'<path d="M14.5 6 8.5 12l6 6"/>',next:'<path d="m9.5 6 6 6-6 6"/>',down:'<path d="m6 9 6 6 6-6"/>',
  play:'<path fill="currentColor" d="M5 4.9A1.7 1.7 0 0 1 7.6 3.5l12.2 7.1a1.6 1.6 0 0 1 0 2.8L7.6 20.5A1.7 1.7 0 0 1 5 19Z"/>',
  x:'<path d="m6 6 12 12M6 18 18 6"/>', orbit:'<ellipse cx="12" cy="12" rx="10" ry="5"/><path d="M13 14l-3 3 3 3M12 3v9"/>',
  eject:'<path d="M4 14h16L12 4ZM4 18h16"/>',reset:'<path d="M4 11a8 8 0 1 1 1.4 5.5M4 5v6h6"/>',
  external:'<path d="M9 5H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4M13 3h8v8m0-8L10 14"/>',
  terminal:'<path d="m4 5 7 7-7 7m9-1h7"/>', code:'<path d="m7 7-5 5 5 5M17 7l5 5-5 5M14 4l-4 16"/>',
  copy:'<rect x="8" y="8" width="13" height="13" rx="3"/><path d="M4 16a2 2 0 0 1-1-2V5a2 2 0 0 1 2-2h9a2 2 0 0 1 2 1"/>'
}
const icon=k=>glyph(k)||'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.95" stroke-linecap="round" stroke-linejoin="round">'+svg[k]+'</svg>'
const planet='<svg aria-hidden="true"><use href="#planet"/></svg>'
all('[data-icon]').forEach(n=>n.insertAdjacentHTML('afterbegin',icon(n.dataset.icon)))

const key='gb-orbit:',read=(k,f)=>{try{return JSON.parse(localStorage.getItem(key+k))??f}catch{return f}}
const save=(k,v)=>{try{localStorage.setItem(key+k,JSON.stringify(v))}catch{}}
const boot=window.G64Intro
let sound=boot?.sound??read('fx',true),audio=boot?.audio,noticeTimer
window.addEventListener('g64-sound',e=>{sound=e.detail;audio??=boot?.audio;updateSound()})
function tone(note=550,type='sine',length=.106,delay=0){
  if(!sound)return
  try{
    audio??=boot?.audio||new AudioContext();if(audio.state==='suspended')audio.resume()
    const o=audio.createOscillator(),v=audio.createGain(),t=audio.currentTime+delay
    o.type=type;o.frequency.value=note
    v.gain.setValueAtTime(.0001,t);v.gain.exponentialRampToValueAtTime(.067,t+.009)
    v.gain.exponentialRampToValueAtTime(.0001,t+length)
    o.connect(v);v.connect(audio.destination);o.start(t);o.stop(t+length+.002)
  }catch{}
}
function tune(...notes){notes.forEach((v,i)=>tone(v,'triangle',.24,.069*i))}
function updateSound(){
  portable?.updateSound(sound)
  if(boot)boot.sound=sound
  $('sound').innerHTML=icon(sound?'on':'off')
  $('sound').setAttribute('aria-pressed',String(sound))
  $('sound').setAttribute('aria-label',(sound?'Desactivar':'Activar')+' el sonido de la consola')
}
function toast(text){
  clearTimeout(noticeTimer)
  const node=$('toast'),parent=$('modal').open?$('modal'):document.body
  if(node.parentNode!==parent)parent.append(node)
  node.textContent=text;node.classList.add('visible')
  noticeTimer=setTimeout(()=>node.classList.remove('visible'),1900)
}
const editions=window.EDITIONS
const games=collection(window.GAMES,editions)
let wall=null,sequence=games,sequenceTitle='',catalogList=games,catalogTitle=''
function setSequence(list=games,title=''){
 sequence=list.length?list:games
 sequenceTitle=sequence===games?'':title
 const reset=$('wholeSet')
 reset.hidden=!sequenceTitle;reset.title='Quitar filtro · '+sequenceTitle
 reset.innerHTML='<span>'+esc(sequenceTitle)+'</span>'+icon('x')
}
function followShelf(){
 if(wall?.category)setSequence(wall.order,wall.category)
 else setSequence()
}
const gameMap=new Map(games.map(g=>[g.name,g])), liked=new Set(read('favorites',[]))
let historyList=read('recent',[]),current=gameMap.get(location.hash.slice(1))||gameMap.get('nagu-gavi')||games[0],page='home',focused=false,model=null,paint=read('finish',0)
let lastPage='home',lastScroll=0,previousCard=null
const esc=escapeHTML, reduce=matchMedia('(prefers-reduced-motion: reduce)')
const scrollBehavior=()=>reduce.matches?'instant':'smooth'
const pressed=(n,bool)=>n.setAttribute('aria-pressed',String(bool))
let isTitle=false,bedroom,viewpoint='room',night=read('night',false),caseIndex=read('case64',0)
const dyes=[['Índigo','#6446ef'],['Fresa','#ea315e'],['Marfil','#f9eacf'],['Menta','#29cea9'],['Carbón','#33334d']]
const mode=boot.mode
const {route:startView,small:smallScreen,portable:useMobile}=mode
let initialized=false
const portableNav=document.querySelector('nav [data-do=pocket]')
let melody=0,controls,explore,portable,roomTried=false
function refreshNav(){
 portableNav.dataset.do=smallScreen.matches||startView==='movil'?'mobile':'pocket'
}
function portableHome(){
 return viewpoint==='mobile'&&page==='home'
}
function keySound(kind){
 if(!sound)return
 if(kind==='down'){soundSweep(235,63,.055,.061);tone(871,'sine',.032)}
 else{soundSweep(417,732,.033,.021)}
}
function progress(stage){
 const bar=$('loadingPak')
 if(!stage){bar.hidden=true;return}
 bar.firstElementChild.textContent=stage
 bar.hidden=false
}
function exploreMode(v){
 if(v&&!roomTried)switchTo('room')
 if(!explore||!bedroom)return
 if(!v&&!explore.on)return
 if(v&&(page!=='home'||!['room','unit'].includes(viewpoint)))switchTo('room')
 $('hint').hidden=true;explore.set(v);bedroom.showPins(v)
 if(v)tune(524,784);else tone(330)
}
function controllerTap(action){
 if(viewpoint==='unit'||viewpoint==='room')bedroom?.press(action)
 if(viewpoint==='pocket')model?.press?.(action)
}

function radio(v){
 clearInterval(melody);melody=0
 if(!v){bedroom?.mute();return}
 if(!sound){sound=true;save('fx',true);updateSound()}
 const notes=[64,67,71,74,72,67,64,62,60,64,67,71,69,67,64,59,57,60,64,67,69,64,60,55,59,62,67,69,71,69,67,62]
 const hz=k=>440*2**((k-69)/12)
 let beat=0
 const tick=()=>{
  if(document.hidden||player.open)return
  const i=beat++%32
  if(i%4===0)tone(hz([40,36,33,31][Math.floor(i/8)]),'sine',1.14)
  tone(hz(notes[i]),'triangle',i%4===3?.73:.45)
  if(i%8===2)tone(hz(notes[i]+12),'sine',.64,.148)
 }
 tick();melody=setInterval(tick,276)
}
function soundSweep(from,to,duration,volume=.077){
 if(!sound)return
 try{
  audio??=new AudioContext();audio.resume()
  const t=audio.currentTime,osc=audio.createOscillator(),v=audio.createGain()
  osc.type='triangle';osc.frequency.setValueAtTime(from,t);osc.frequency.exponentialRampToValueAtTime(to,t+duration)
  v.gain.setValueAtTime(.001,t);v.gain.exponentialRampToValueAtTime(volume,t+.012);v.gain.exponentialRampToValueAtTime(.001,t+duration)
  osc.connect(v);v.connect(audio.destination);osc.start(t);osc.stop(t+duration+.01)
 }catch{}
}
// Impulsos de ruido filtrado y tonos breves, sincronizados con la mecánica.
function cartridgeSound(stage){
 if(stage==='snap'&&sound&&!reduce.matches&&navigator.userActivation?.hasBeenActive)navigator.vibrate?.(13)
 if(!sound)return
 try{
  audio??=boot?.audio||new AudioContext()
  if(audio.state==='suspended')audio.resume()
  function click(freq,end,seconds,level,lag=0){
   const t=audio.currentTime+lag,buffer=audio.createBuffer(1,Math.ceil(audio.sampleRate*seconds),audio.sampleRate)
   const data=buffer.getChannelData(0)
   for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
   const source=audio.createBufferSource(),filter=audio.createBiquadFilter(),gain=audio.createGain()
   source.buffer=buffer;filter.type='bandpass';filter.Q.value=.97
   filter.frequency.setValueAtTime(freq,t);filter.frequency.exponentialRampToValueAtTime(end,t+seconds)
   gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(level,t+.004)
   gain.gain.exponentialRampToValueAtTime(.0001,t+seconds)
   source.connect(filter);filter.connect(gain);gain.connect(audio.destination)
   source.start(t)
  }
  if(stage==='out'){
   click(1150,480,.106,.31);click(3300,1720,.069,.17,.029)
   soundSweep(162,508,.157,.128)
  }else if(stage==='lift'){
   click(470,3200,.31,.095);tone(659,'sine',.177,.075);tone(988,'sine',.178,.122)
  }else if(stage==='slide'){
   click(2700,340,.122,.14)
   for(let j=0;j<4;j++)click(860+j*214,520,.043,.082,j*.016)
  }else if(stage==='snap'){
   click(2280,311,.103,.58);click(4440,1255,.09,.38,.032)
   soundSweep(196,42,.174,.26);tone(93,'triangle',.17);tone(158,'triangle',.119,.038)
   tone(784,'triangle',.203,.107);tone(1174.66,'sine',.277,.159)
  }
 }catch{}
}
function pulse(node,name='pop-in'){
 if(!node||reduce.matches)return
 node.classList.remove(name);void node.offsetWidth;node.classList.add(name)
}
function roomEvent(type,param,x,y){
 switch(type){
  case 'lost':
   mode.fallback()
   if(!initialized)return
   if(isTitle)bedroom.exitTitle()
   boot.ready()
   switchTo('mobile')
   toast('Modo ligero activo')
   break
  case 'pins':explore?.plot(param,x,y);break
  case 'titleReady':boot?.ready(param,x);break
  case 'title':
   exploreMode(false);controls?.hide()
   isTitle=true;document.body.classList.add('starting')
   $('living').inert=true;document.querySelector('header').inert=true
   break
  case 'entered':
   isTitle=false;document.body.classList.remove('starting')
   $('living').inert=false;document.querySelector('header').inert=false
   if(!boot?.enter()){
    tone(329.63,'triangle',.367);tone(493.88,'triangle',.314,.09);tone(659.25,'triangle',.46,.176);tone(987.8,'sine',.67,.253)
   }
   pulse($('roomHud'),'arrived')
   break
  case 'tick':tone(430+games.indexOf(gameMap.get(param))*3,'triangle',.085);break
  case 'lift':document.body.classList.add('swapping');pulse($('now'));progress(bedroom?.inserted?'Cambiando cartucho':'Extrayendo');break
  case 'land':document.body.classList.remove('swapping');progress();removeLabel();break
  case 'glide':progress('Insertando');soundSweep(330,1200,.163);tone(830,'sine',.236,.072);break
  case 'game':select(gameMap.get(param));break
  case 'dropPak':followShelf();select(gameMap.get(param));break
  case 'docked':switchTo('unit');break
  case 'line':switchTo('shelf',undefined,param);break
  case 'locate':switchTo('shelf',gameMap.get(param));break
  case 'likePak':favorite(param);break
  case 'choose':{
   const game=gameMap.get(param)
   followShelf()
   if(current===game&&bedroom.inserted)switchTo('unit')
   else select(game)
   break
  }
  case 'cover':wall?.refresh();break
  case 'power':removeLabel();break
  case 'hint':{
   if(explore?.on&&typeof param==='string')return
   const hint=$('hint')
   hint.hidden=false
   if(typeof param==='string'){hint.textContent=param;hint.classList.remove('artHint')}
   else if(hint.dataset.slug!==param.name||!hint.classList.contains('artHint')){
    hint.classList.add('artHint');hint.dataset.slug=param.name
    hint.innerHTML='<img alt="" src="'+param.thumb+'"><div>'+'#'+param.serial+' · '+esc(param.caption)+'<small>'+esc(param.edition.model)+' · '+esc(param.genre)+'</small></div>'
   }
   hint.style.left=Math.max(hint.offsetWidth/2+10,Math.min(innerWidth-hint.offsetWidth/2-10,x))+'px'
   hint.style.top=(y<hint.offsetHeight+31?y+hint.offsetHeight+27:y-23)+'px';break
  }
  case 'grip':$('grip').hidden=!param;$('grip').textContent=param||'';break
  case 'hideHint':$('hint').hidden=true;break
  case 'pop':soundSweep(120,523,.211);tone(155,'triangle',.126);break
  case 'clack':progress();removeLabel();pulse($('enjoy'),'thunk');soundSweep(260,61,.132,.18);tone(125,'triangle',.12);tone(77,'square',.075,.046);tone(698,'sine',.16,.124);break
  case 'purr':soundSweep(449,266,.532,.11);break
  case 'chirp':soundSweep(1147,1967,.18);tone(1550,'sine',.19,.114);break
  case 'lampClick':tone(271,'triangle',.088);break
  case 'radio':radio(param);toast(param?'Radio encendida':'Radio apagada');break
  default:controls?.hit(type);run(type)
 }
}
function setNight(v){
 night=v;bedroom?.night(v);save('night',v);wall?.refresh()
 $('day').innerHTML=icon(v?'sun':'moon')
 $('day').setAttribute('aria-label',v?'Ver el atardecer':'Ver de noche')
}
function dye(i){
 caseIndex=dyes[i]?i:0;bedroom?.paint(dyes[caseIndex][1]);save('case64',caseIndex)
 all('#unitColors button').forEach((el,j)=>pressed(el,caseIndex===j))
}
function removeLabel(){
 const loaded=bedroom?.inserted,powered=loaded&&bedroom?.powered
 $('remove').innerHTML=icon(loaded?'eject':'put')+(loaded?'Extraer':'Insertar')
 $('powered').textContent=powered?'En consola':loaded?'Consola apagada':'Ranura vacía'
 $('powered').classList.toggle('dim',!powered)
 $('enjoy').innerHTML=loaded?primaryAction(current):icon('put')+'Insertar'
 $('enjoy').dataset.do=loaded?'play':'remove'
}
function pauseScene(v){
 model?.pause(v||page!=='home'||viewpoint!=='pocket')
 bedroom?.pause(v||page!=='home'||viewpoint==='pocket'||viewpoint==='mobile')
}
function handheld(){
 if(!$('rail').childElementCount){
  $('rail').innerHTML=games.map(g=>tile(g)).join('')
  $('rail').querySelector('[data-id="'+current.name+'"]').dataset.selected=''
 }
 if(model||$('device').hidden)return
 try{model=mode.graphics.createConsole($('device'),run);paintConsole(paint);model.select(current,true)}
 catch(e){console.warn('Vista plana disponible',e);$('device').hidden=true;$('flat').hidden=false;$('flat').querySelector('img').src=current.thumb;$('inspect').hidden=true}
}
function switchTo(which,game,id){
 if(which!=='mobile'&&!mode.graphics){
  if(mode.lite){
   if(initialized){
    const target={room:'habitacion',unit:'consola',shelf:'estanteria'}[which]
    if(target&&startView!==target){location.assign('?vista='+target+'#'+current.name);return}
    toast('El 3D no está disponible en este navegador')
    return
   }
   which='mobile'
  }else{
   toast('Preparando el 3D…')
   mode.load().then(graphics=>{
    if(graphics&&!player.open&&!modal.open)switchTo(which,game,id)
    else if(!graphics)toast('Sigues en modo ligero')
   })
   return
  }
 }
 if(which!=='mobile'&&which!=='pocket'&&!roomTried)mountRoom()
 if(!bedroom&&which!=='mobile'&&which!=='pocket')which='mobile'
 if(which==='mobile'&&isTitle)bedroom?.exitTitle()
 if(which!=='mobile'&&modal.open&&modal.querySelector('.pOptions'))modal.close()
 if(which!=='mobile'&&portable.title)portable.wake()
 if(which==='mobile'&&melody)radio(false)
 controls?.hide()
 if(which!=='room'&&which!=='unit'&&explore?.on)exploreMode(false)
 const previously=viewpoint
 viewpoint=which;document.body.dataset.room=which
 if(focused)focusConsole(false)
 if(page!=='home')view('home')
 const living=which!=='pocket'&&which!=='mobile'
 portable.show(which==='mobile')
 $('deck').hidden=which!=='pocket';$('living').hidden=!living
 document.body.classList.toggle('atHome',living)
 $('world').hidden=!living
 all('nav button').forEach(n=>{
  if(n.dataset.do===which)n.setAttribute('aria-current','page')
  else n.removeAttribute('aria-current')
 })
 if(which==='shelf'){wall.show(game,id);$('hint').hidden=true}
 else wall?.hide()
 if(living){
  if(previously==='mobile'){bedroom.navigate('room');bedroom.select(current,true)}
  bedroom.navigate(which)
 }
 else if(which==='pocket'){handheld();heading(current);revealCard(true)}
 else if(previously==='shelf')bedroom?.navigate('room')
 pauseScene(player.open||modal.open);syncTitle()
 if(previously!==which&&!boot?.active&&which!=='mobile')tone(514,'sine',.09)
}
function syncTitle(){
 const g=current,screen=$('specTitle'),mobile=innerWidth<630
 if(viewpoint==='mobile'&&sequence.includes(g))portable.render(g,sequence,sequenceTitle,liked.has(g.name))
 $('specModel').textContent='#'+g.serial+' · '+g.edition.model
 $('specDisc').style.background=g.edition.plastic
 $('specGenre').textContent=g.wip?'En desarrollo':g.genre+(g.type==='terminal'?' · Terminal':'')
 screen.innerHTML=g.caption.split('&').map(esc).join('<em>&amp;</em>')
 removeLabel()
 $('index').innerHTML='<b>'+String(1+sequence.indexOf(g)).padStart(2,'0')+'</b> / '+String(sequence.length).padStart(2,'0')
 $('index').setAttribute('aria-label','Posición '+(sequence.indexOf(g)+1)+' de '+sequence.length)
 for(const b of all('.stepper [data-do=next],.stepper [data-do=prev]'))b.disabled=sequence.length===1
 const limit=mobile?innerWidth*.9:innerWidth*.585
 screen.style.removeProperty('font-size');screen.style.removeProperty('transform')
 if(screen.offsetWidth>limit)screen.style.fontSize=Math.max(22,parseFloat(getComputedStyle(screen).fontSize)*limit/screen.offsetWidth)+'px'
 if(screen.offsetWidth>limit)screen.style.transform='scaleX('+limit/screen.offsetWidth+')'
}
function mountRoom(){
 // Al cambiar de vista con la sesión iniciada, el llamante necesita la escena terminada.
 const steps=assemble()
 while(!steps.next().done){}
}
function* assemble(warm=false){
 roomTried=true
 $('unitColors').innerHTML=dyes.map(([name,color],i)=>'<button data-dye="'+i+'" style="--finish:'+color+'" aria-label="Carcasa '+name+'" title="'+name+'"></button>').join('')
 try{
  bedroom=yield* mode.graphics.buildRoom($('bedroom'),games,roomEvent,mode.context(),mode.economy,warm)
  wall=mode.graphics.cabinet({games,editions,liked,esc,icon,art:bedroom.art,cover:bedroom.cover,event:roomEvent,getCurrent:()=>current,loaded:()=>bedroom.inserted,isNight:()=>night,drag:(game,e)=>{switchTo('room');bedroom.grab(game,e)}})
 }
 catch(error){bedroom=null;mode.fallback();console.warn('Portátil en modo ligero',error)}
 setNight(night);dye(caseIndex)
}


function sparkles(){
  let stars=''
  for(const [x,y,size,opacity] of [[548,212,11,1],[1240,177,20,.9],[1382,370,9,.84],[644,527,12,.87],[1258,498,8,1],[699,152,5,.9],[430,434,6,.94],[1112,602,8,.95],[1322,211,4,.9],[486,274,4,.68]]){
    stars+='<path fill="white" opacity="'+opacity+'" transform="translate('+x+' '+y+') scale('+size/12+')" d="M0 -13Q1 -1 11 0Q1 1 0 13Q-1 1 -11 0Q-1 -1 0 -13"/>'
  }
  for(let i=1;i<106;i++)stars+='<circle fill="white" opacity=".8" cx="'+(450+(i*497.22)%1020)+'" cy="'+(80+(i*i*197.1)%550)+'" r="'+(.6+i%4*.28)+'"/>'
  $('stars').innerHTML=stars
}
function cartridge(g,big=false){
  const e=g.edition
  return '<span class="pak" style="--plastic:'+e.plastic+';--logo:'+(e.dark?'#fff':e.ink)+';--wash:'+e.studio+'"><span aria-hidden="true" class="mark"><b>'+g.serial+'</b> '+esc(e.model)+'</span><span class="sticker"><img alt="" '+(big?'':'loading="lazy" decoding="async" ')+'draggable="false" src="'+(big?g.thumb:g.preview||g.thumb)+'"></span><span class="groove"></span></span>'
}
function favoriteMarkup(g){
  return '<button class="miniheart" data-fave="'+g.name+'" aria-pressed="'+liked.has(g.name)+'" aria-label="Favorito · '+esc(g.display)+'">'+icon('heart')+'</button>'
}
function tile(g,inGrid=false){
  return '<article class="item" data-id="'+g.name+'"><button class="cartBtn" data-cart="'+g.name+'" title="'+esc(g.full)+'">'+cartridge(g)+'<span class="name">'+esc(g.caption)+'</span></button>'+
    (inGrid?favoriteMarkup(g)+'<div class="tileinfo"><span>'+esc(g.edition.model)+'</span> · '+(g.wip?'En desarrollo':g.type==='terminal'?'Terminal':g.genre)+'</div>':'')+'</article>'
}
let compact=false
function heading(g){
  compact=innerWidth<=700
  const words=g.label.split(/\s+/)
  let lines=[g.label],pos=1,score=1e3
  if(words.length>1&&g.label.length>(compact?14:8)){
    for(let i=1;i<words.length;i++){
      let a=words.slice(0,i).join(' '),b=words.slice(i).join(' ')
      let d=Math.abs(a.length-b.length)+(a.endsWith('&')?5:0)
      if(d<score){score=d;pos=i}
    }
    lines=[words.slice(0,pos).join(' '),words.slice(pos).join(' ')]
  }
  $('gameName').innerHTML=lines.map(t=>'<span>'+t.split('&').map(esc).join('<em>&amp;</em>')+'</span>').join(' ')
  fitHeading()
}
function fitHeading(){
  if(page!=='home'||focused||viewpoint!=='pocket')return
  if(compact!==(innerWidth<=700))return heading(current)
  const h=$('gameName'),spans=all('span',h)
  h.style.removeProperty('font-size')
  const base=parseFloat(getComputedStyle(h).fontSize)
  const max=h.clientWidth*(compact?.975:.875)
  const longest=Math.max(...spans.map(n=>n.offsetWidth))
  const factor=Math.min(1,max/longest)
  h.style.fontSize=base*Math.max(.47,factor)+'px'
  spans.forEach(n=>{n.style.transform='scaleX('+Math.min(1,max/n.offsetWidth)+')'})
}
function paintConsole(i){
  if(!finishes[i])i=0
  paint=i;model?.finish(i);save('finish',i)
  all('#paints button').forEach((el,j)=>pressed(el,j===i))
  $('paintname').textContent=finishes[i][0]
  $('flat').style.setProperty('--case',finishes[i][1])
}
function updateHeart(){
  const yes=liked.has(current.name)
  portable?.favorite(yes)
  pressed($('like'),yes);pressed($('heartRoom'),yes);$('heartRoom').setAttribute('aria-label',(yes?'Quitar de':'Guardar en')+' favoritos')
  $('like').setAttribute('aria-label',(yes?'Quitar de':'Guardar en')+' favoritos')
}
function favorite(id){
  const had=liked.has(id)
  if(had)liked.delete(id);else liked.add(id)
  save('favorites',[...liked]);updateHeart();wall?.like()
  all('[data-fave="'+id+'"]').forEach(n=>pressed(n,!had))
  if(had&&page==='favs')drawGrid()
  if(had)tone(370);else {tune(659,880);pulse($('heartRoom'),'thunk');pulse($('like'),'thunk')}
  toast(had?'Eliminado de favoritos':'Guardado en favoritos')
}
function revealCard(immediate=false){
  const rail=$('rail'),node=rail.querySelector('[data-id="'+current.name+'"]')
  if(!node||!rail.clientWidth)return
  const bounds=node.getBoundingClientRect(),pad=parseFloat(getComputedStyle(rail).paddingLeft)
  if(bounds.left<pad-3||bounds.right>rail.clientWidth-pad+3){
    rail.scrollTo({left:rail.scrollLeft+bounds.left-(rail.clientWidth-bounds.width)/2,behavior:immediate?'instant':scrollBehavior()})
  }
}
function primaryAction(g){
 return g.wip?icon('code')+'Ver ficha':g.type==='terminal'?icon('terminal')+'Terminal':cap('A')+(g.kind==='juego'?'Jugar':'Abrir')
}
function select(g,initial=false){
  if(!g)return
  if(!sequence.includes(g)||viewpoint==='pocket')setSequence()
  const changed=g!==current;current=g
  document.title=g.display+' · gavilanbe 64'
  if(changed){
    try{history.replaceState(null,'','#'+g.name)}catch{}
    if(viewpoint==='mobile')tone(415+Number(g.serial)*3,'triangle',.092)
    else tune(293.66,440,587.33)
    const el=$('intro');el.classList.remove('enter');void el.offsetWidth;el.classList.add('enter')
  }
  if(changed||initial||model?.inserted===false)model?.select(g,initial||viewpoint!=='pocket')
  if(viewpoint!=='mobile'&&(changed||initial||bedroom?.inserted===false))bedroom?.select(g,initial||viewpoint==='pocket')
  $('model').textContent=g.edition.model
  $('genre').textContent=g.wip?'En desarrollo':g.genre+(g.type==='terminal'?' · Terminal':'')
  $('subtitle').textContent=g.sub
  $('synopsis').textContent=g.short
  $('play').innerHTML=primaryAction(g)
  if(!$('flat').hidden)$('flat').querySelector('img').src=g.thumb
  heading(g);updateHeart();syncTitle()
  $('rail').querySelector('[data-selected]')?.removeAttribute('data-selected')
  const selected=$('rail').querySelector('[data-id="'+g.name+'"]')
  if(selected)selected.dataset.selected=''
  updateEject();revealCard(initial)
}
function change(step){
  if(viewpoint==='shelf'){wall.move(step);return}
  const list=viewpoint==='pocket'?games:sequence
  if(list.length>1)select(list[(list.indexOf(current)+step+list.length)%list.length])
}
function randomGame(){
  if(viewpoint==='shelf'){
   const pool=wall.order.filter(g=>g!==wall.selected)
   if(pool.length)wall.select(pool[Math.floor(Math.random()*pool.length)].name)
   return
  }
  let pool=(viewpoint==='pocket'?games:sequence).filter(g=>g!==current&&!g.wip&&g.type==='web')
  if(!pool.length&&sequenceTitle&&viewpoint!=='pocket'){
    pool=sequence.filter(g=>g!==current)
    if(!pool.length){toast('Solo hay un cartucho en esta selección');return}
  }
  if(!pool.length)pool=games.filter(g=>g!==current&&!g.wip&&g.type==='web')
  select(pool[Math.floor(Math.random()*pool.length)])
}
function view(which,preserve=false){
  controls?.hide();if(which!=='home')exploreMode(false)
  if(focused)focusConsole(false)
  if(which==='home'&&page!=='home'){lastPage=page;lastScroll=scrollY;portable.slot.forgetGrid()}
  page=which
  $('browse').hidden=page==='home';$('deck').hidden=page!=='home'||viewpoint!=='pocket'
  portable.show(portableHome())
  $('living').hidden=$('world').hidden=page!=='home'||viewpoint==='pocket'||viewpoint==='mobile'
  document.body.classList.toggle('atHome',!$('living').hidden)
  document.body.classList.toggle('browsing',page!=='home')
  all('nav button').forEach(el=>{
    if(el.dataset.do===viewpoint&&page==='home')el.setAttribute('aria-current','page');else el.removeAttribute('aria-current')
  })
  if(page!=='home'){
    if(!preserve)clearFilters();else drawGrid()
  }else{fitHeading();revealCard(true)}
  pauseScene(page!=='home');syncTitle();scrollTo(0,preserve?lastScroll:0)
}
function updateEject(){
 if(!model)return
 $('eject').innerHTML=icon(model.inserted?'eject':'put')+(model.inserted?'Extraer':'Insertar')
 $('play').innerHTML=model.inserted?primaryAction(current):icon('put')+'Insertar'
}
function focusConsole(v){
  if(!model)return
  focused=v;document.body.classList.toggle('focused',v)
  model.focus(v)
  if(v){$('stage').querySelector('[data-do="back"]').focus({preventScroll:true})}
  else {fitHeading();revealCard(true);$('inspect').focus({preventScroll:true})}
}
const normalize=t=>t.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim()
function clearFilters(){
  $('query').value='';['models','genres','platform','order'].forEach(id=>$(id).value='')
  drawGrid()
}
function drawGrid(){
  const q=normalize($('query').value),edition=$('models').value,genre=$('genres').value,platform=$('platform').value,order=$('order').value
  let list=games.filter(g=>(page!=='favs'||liked.has(g.name))&&matches(g,q)
    &&(!edition||g.model===edition||g.also?.model===edition)&&(!genre||genre===g.genre)&&(!platform||g.type===platform))
  if(order==='alpha')list.sort(byTitle)
  if(order==='desc')list.sort((a,b)=>byTitle(b,a))
  if(order==='last')list.sort((a,b)=>(historyList.indexOf(a.name)+1||500)-(historyList.indexOf(b.name)+1||500))
  catalogList=list
  catalogTitle=[page==='favs'&&'Favoritos',edition&&editions[edition].model,genre,platform&&$('platform').selectedOptions[0].text,q&&'Búsqueda',({alpha:'A–Z',desc:'Z–A',last:'Recientes'})[order]].filter(Boolean).join(' · ')
  $('onlyFav').dataset.do=page==='favs'?'catalog':'favs'
  $('onlyFav').innerHTML=page==='favs'?icon('grid')+'Todos':icon('heart')+'Favoritos'
  $('sectionTitle').textContent=page==='favs'?'Favoritos':'Catálogo'
  $('hits').textContent=list.length+(list.length===1?' cartucho':' cartuchos')
  $('clear').hidden=!(q||edition||genre||platform||order)
  $('grid').innerHTML=list.map(g=>tile(g,true)).join('')
  portable.slot.grid(all('#grid .pak'),list)
  const here=$('grid').querySelector('[data-id="'+current.name+'"]')
  if(here&&(viewpoint==='mobile'||(viewpoint==='pocket'?model?.inserted:bedroom?.inserted))){
   here.classList.add('pInstalled')
   here.querySelector('.cartBtn').insertAdjacentHTML('beforeend','<small class="pMounted">En consola</small>')
   here.querySelector('button').setAttribute('aria-current','true')
  }
  $('empty').hidden=!!list.length
  if(!list.length)$('empty').innerHTML=page==='favs'&&!liked.size?
    icon('heart')+'<h3>Todavía no hay favoritos</h3><p>Pulsa el corazón de un cartucho para guardarlo aquí.</p><button class="primary" data-do="catalog">Ver catálogo</button>':
    icon('search')+'<h3>No hay coincidencias</h3><p>Prueba otro título o cambia los filtros.</p><button class="primary" data-do="clear">Limpiar filtros</button>'
}

const modal=$('modal'),player=$('player')
function dialog(html){
  if(portableHome())portable.slot.pause()
  if($('toast').parentNode===modal)document.body.append($('toast'))
  controls?.hide();$('keyHint').hidden=true;document.body.append($('keyHint'))
  mode.graphics?.closePack()
  modal.innerHTML='<button data-do="close" class="round dismiss" aria-label="Cerrar">'+icon('x')+'</button>'+html
  modal.showModal();modal.scrollTop=0;pauseScene(true)
}
// El visor reutiliza el mismo diccionario incluso si aún no se ha creado la habitación.
const previewArt=Object.create(null)
function artwork(g){
 if(!previewArt[g.name]){
  if(bedroom?.art[g.name]?.image?.width&&bedroom.art[g.name].userData.full)previewArt[g.name]=bedroom.art[g.name]
  else{const image=new Image();image.src=g.thumb;previewArt[g.name]={image}}
 }
 return previewArt
}
function detail(g=current){
  if(!g)return
  const cli=g.type==='terminal'
  const fromList=page!=='home'||viewpoint==='pocket'&&g!==current
  const insert=fromList||(viewpoint==='pocket'?model&&!model.inserted:g!==current||viewpoint!=='mobile'&&!bedroom?.inserted)
  const extra=g.also?' + '+editions[g.also.model].model:''
  dialog('<section class="sheet"><div class="visual" style="--wash:'+g.edition.studio+'">'+cartridge(g,true)+'</div><div class="bio">'+
    '<div class="meta"><i class="speed"></i>'+'#'+g.serial+' · '+esc(g.edition.model+extra)+' · '+esc(g.genre)+'</div><h2 id="modalName">'+esc(g.full)+'</h2><p>'+esc(g.tagline)+'</p>'+
    (cli?'<section class="instructions"><h3>Juego de terminal</h3><p>Clona el repositorio y sigue las instrucciones de su README para instalarlo y jugar.</p><div class="clone"><code>git clone '+esc(g.repo)+'.git</code><button class="round" data-do="copy" aria-label="Copiar comando">'+icon('copy')+'</button></div></section>':'')+
    (g.wip?'<div class="instructions"><h3>En desarrollo</h3><p>Faltan recursos para jugar. Puedes consultar el proyecto en GitHub.</p></div>':'')+
    '<div class="modaltools">'+(insert?'<button class="primary" data-do="'+(fromList||viewpoint==='pocket'?'choosePreview':viewpoint==='shelf'?'insertPak':'remove')+'">'+icon('put')+'Insertar</button>':cli||g.wip?'':'<button class="primary" data-do="play">'+$('play').innerHTML+'</button>')+
    '<a class="secondary" target="_blank" rel="noopener" href="'+esc(g.repo)+'">'+icon('code')+'Código</a>'+
    favoriteMarkup(g)+'</div></div></section>')
  mode.graphics?.displayPack(modal.querySelector('.visual'),g,artwork(g),icon,()=>soundSweep(185,670,.128,.045))
}
function help(){
 if(portableHome())return portable.menu()
 dialog(manual(icon,!!bedroom))
}
function testControl(action){
 modal.close();pauseScene(false)
 if(page!=='home')view('home')
 if(action==='reveal'){switchTo('room');exploreMode(true);return}
 if(viewpoint==='shelf'&&!wall?.selected){toast('Elige un cartucho en la estantería');return}
 run(action);controls?.hit(action)
}
async function copyCommand(){
  const text=modal.querySelector('code').textContent
  try{await navigator.clipboard.writeText(text);toast('Comando copiado')}
  catch{
    const el=modal.querySelector('code'),range=document.createRange()
    range.selectNodeContents(el);getSelection().removeAllRanges();getSelection().addRange(range)
    let ok=false;try{ok=document.execCommand('copy')}catch{}
    toast(ok?'Comando copiado':'Texto seleccionado para copiar')
  }
}
function loadGame(){
  const f=document.createElement('iframe')
  f.setAttribute('allow','autoplay; fullscreen; gamepad')
  f.allowFullscreen=true;f.title=current.full;f.src=current.play
  $('pending').hidden=false
  $('pending').innerHTML=glyph('pad')+'<span>Iniciando '+esc(current.display)+'</span>'
  f.addEventListener('load',()=>{if(player.open&&f.isConnected){$('pending').hidden=true;f.focus()}},{once:true})
  $('monitor').replaceChildren(f)
}
function play(){
  if(portableHome()&&portable.slot.queuePlay(play))return
  if(!current.play||current.wip||current.type==='terminal'){if(!modal.open)detail();return}
  if(modal.open){modal.close();pauseScene(false)}
  if(viewpoint!=='pocket'&&viewpoint!=='mobile'&&bedroom&&!modal.open){tune(330,494);bedroom.boot(openPlayer)}
  else openPlayer()
}
function openPlayer(){
  if(!current.play||current.wip||current.type==='terminal'){if(!modal.open)detail();return}
  if(modal.open)modal.close()
  if(!model?.inserted)model?.select(current,true)
  removeLabel()
  updateEject();tune(440,554.36,659.26,880)
  historyList=[current.name,...historyList.filter(id=>id!==current.name)].slice(0,games.length);save('recent',historyList)
  $('playingTitle').textContent=current.display;$('openGame').href=current.play
  controls?.hide();player.showModal();pauseScene(true);loadGame()
}
function closeGame(){
  if(document.fullscreenElement)document.exitFullscreen().catch(()=>{})
  controls?.hide();player.close();$('monitor').replaceChildren()
}
function fullscreen(){
  if(document.fullscreenElement){document.exitFullscreen().catch(()=>{});return}
  const elem=document.documentElement
  function fallback(){player.classList.toggle('maximized');updateScreen()}
  if(player.classList.contains('maximized')||!elem.requestFullscreen)fallback()
  else elem.requestFullscreen().catch(()=>{if(player.open)fallback()})
}
function updateScreen(){
 const full=!!document.fullscreenElement||player.classList.contains('maximized')
 const b=player.querySelector('[data-do=full]')
 b.setAttribute('aria-label',full?'Salir de pantalla completa':'Pantalla completa')
 b.innerHTML=icon(full?'contract':'expand')
 pressed(b,full)
}
function goBack(){
  if(player.open)return closeGame()
  if(modal.open)return modal.close()
  if(focused)return focusConsole(false)
  if(page!=='home')return view('home')
  if(explore?.on){exploreMode(false);return}
  if(viewpoint==='unit'||viewpoint==='shelf')switchTo('room')
  else if(viewpoint==='pocket')model?.reset();else if(portableHome())portable.menu();else bedroom?.reset()
}
function run(action){
  if(!action||!initialized)return
  if(isTitle){bedroom?.exitTitle();return}
  if(viewpoint==='mobile'&&portable.title&&!['sound','help','close','back'].includes(action))portable.wake()
  controllerTap(action)
  switch(action){
    case 'explore':exploreMode(!explore.on);break
    case 'home':
      if(page==='home'&&viewpoint==='room'&&bedroom)bedroom.title(boot?.begin())
      else switchTo('room')
      break
    case 'room':switchTo('room');break
    case 'unit':case 'shelf':case 'pocket':case 'mobile':switchTo(action);break
    case 'up':case 'down':{
      const g=nextModel(sequence,current,action==='down'?1:-1)
      if(g)select(g)
      else toast('Solo hay un modelo en esta selección')
      break
    }
    case 'night':setNight(!night);tone(374);break
    case 'center':bedroom?.reset();break
    case 'remove':if(modal.open)modal.close();bedroom?.power(!bedroom.inserted);removeLabel();break
    case 'catalog':case 'favs':
      view(action,action===lastPage&&previousCard!==null&&page==='home')
      if(previousCard&&page!=='home'){document.querySelector('#grid [data-cart="'+previousCard+'"]')?.focus({preventScroll:true});previousCard=null}
      break
    case 'search':
      if(page==='home'&&viewpoint==='shelf'){$('findPak').focus();$('findPak').select()}
      else{view('catalog');$('query').focus()}
      break
    case 'whole':setSequence();wall?.reset();syncTitle();tone(553);break
    case 'prev':change(-1);break
    case 'next':change(1);break
    case 'random':randomGame();break
    case 'play':
      if(viewpoint==='shelf'&&!modal.open){run('insertPak');break}
      if(viewpoint==='pocket'&&model&&!model.inserted&&!modal.open){run('eject');break}
      if(viewpoint!=='pocket'&&viewpoint!=='mobile'&&bedroom&&!bedroom.inserted&&!modal.open){run('remove');return}
      play();break
    case 'choosePreview':{
      const viewed=modal.querySelector('[data-fave]')?.dataset.fave
      if(viewed&&viewpoint==='mobile')portable.slot.take(gameMap.get(viewed),modal.querySelector('.visual'),false)
      modal.close()
      if(viewed)chooseCart(viewed,true)
      break
    }
    case 'insertPak':
      if(modal.open){
       const viewed=modal.querySelector('[data-fave]')?.dataset.fave
       modal.close()
       if(viewed&&viewed!==wall.selected?.name){setSequence();select(gameMap.get(viewed));break}
      }
      if(!wall?.selected)break
      if(wall.selected===current&&bedroom.inserted){followShelf();switchTo('unit');play()}
      else wall.insert()
      break
    case 'fav':if(viewpoint!=='shelf'||wall.selected)favorite(viewpoint==='shelf'?wall.selected.name:current.name);break
    case 'info':if(viewpoint!=='shelf'||wall.selected)detail(viewpoint==='shelf'?wall.selected:current);break
    case 'help':help();break
    case 'back':case 'close':goBack();break
    case 'clear':clearFilters();break
    case 'copy':copyCommand();break
    case 'inspect':if(viewpoint==='pocket')focusConsole(!focused);else switchTo(viewpoint==='unit'?'room':'unit');break
    case 'reset':model?.reset();break
    case 'flip':model?.flip();break
    case 'eject':model?.eject();run(model?.inserted?'inserted':'ejected');break
    case 'inserted':case 'ejected':updateEject();tune(...(action==='inserted'?[360,720]:[720,360]));break
    case 'sound':sound=!sound;if(!sound)radio(false);save('fx',sound);updateSound();tune(523,659,784);toast(sound?'Sonido activado':'Sonido desactivado');break
    case 'reload':loadGame();break
    case 'closeGame':closeGame();break
    case 'full':fullscreen();break
  }
  if(!boot?.active&&['catalog','home','favs','inspect','flip','reset','clear','help','info','search','back'].includes(action))tone(692,'sine',.075)
}
function chooseCart(cart,preview=false){
    if(page!=='home'){
      if(viewpoint==='mobile'&&!preview)portable.slot.take(gameMap.get(cart),$('grid').querySelector('[data-cart="'+cart+'"] .pak'),true)
      previousCard=cart;if(catalogTitle)setSequence(catalogList,catalogTitle);else setSequence();wall?.reset();view('home');if(viewpoint==='shelf'&&cart===current.name)switchTo('unit')
      $(portableHome()?'pKeyA':viewpoint==='pocket'?'play':'enjoy').focus({preventScroll:true})
    }
    if(viewpoint==='pocket'&&current.name===cart&&model&&!model.inserted){run('eject');return}
    select(gameMap.get(cart))
}
document.addEventListener('click',e=>{
  const b=e.target.closest('button')
  if(!b||b.dataset.pak||b.hasAttribute('data-line'))return
  const {cart,fave,finish,do:action}=b.dataset
  if(b.dataset.guide!==undefined){chooseGuide(modal,b.dataset.guide);return}
  if(b.dataset.test){testControl(b.dataset.test);return}
  if(b.dataset.dye!==undefined){dye(+b.dataset.dye);tone(526);return}
  if(cart)chooseCart(cart)
  else if(fave)favorite(fave)
  else if(finish!==undefined){paintConsole(+finish);tone(402+110*Number(finish))}
  else run(action)
})
modal.addEventListener('click',e=>{if(e.target===modal){const r=modal.getBoundingClientRect();if(e.clientX<r.x||e.clientX>r.right||e.clientY<r.y||e.clientY>r.bottom)modal.close()}})
modal.addEventListener('close',()=>{if(modal.open)return;mode.graphics?.closePack();controls?.hide();document.body.append($('keyHint'));if(modal.contains($('toast')))document.body.append($('toast'));if(!player.open&&page==='home')pauseScene(false)})
document.addEventListener('fullscreenchange',updateScreen)
player.addEventListener('close',()=>{controls?.hide();document.body.append($('keyHint'));player.classList.remove('maximized');updateScreen();$('monitor').replaceChildren();pauseScene(false)})
window.addEventListener('keydown',e=>{
  if(!initialized||e.ctrlKey||e.altKey||e.metaKey||e.isComposing)return
  if(isTitle){if(e.key.toLowerCase()==='m'){sound=!sound;save('fx',sound);updateSound();return}if(['Enter',' ','Escape'].includes(e.key)){e.preventDefault();bedroom.exitTitle()}return}
  if(player.open)return
  if(modal.open){
    if(modal.querySelector('.turntable')&&['ArrowRight','ArrowLeft'].includes(e.key)){
     e.preventDefault();if(!e.repeat)mode.graphics?.rotatePack(e.key==='ArrowRight'?1:-1)
    }else if(modal.querySelector('.manual')&&!e.repeat){
     const key={a:'play',b:'fav',x:'info',y:'random',e:'reveal',arrowleft:'prev',arrowright:'next'}[e.key.toLowerCase()]
     if(key){e.preventDefault();testControl(key)}
    }
    return
  }
  if(portableHome()){
    const k=e.key.toLowerCase()
    const a=({arrowup:'up',arrowdown:'down',arrowleft:'prev',arrowright:'next',a:'play',b:'fav',x:'info',y:'random',r:'random',i:'info',f:'fav',m:'sound',c:'catalog','?':'menu',escape:'menu',enter:'play',' ':'play'})[k]
    if(a){
     if((k==='enter'||k===' ')&&e.target.closest('button'))return
     e.preventDefault()
     if(!e.repeat||k.startsWith('arrow'))portable.key(a)
     return
    }
  }
  if(e.key==='Escape'){
    if((e.target===$('query')||e.target===$('findPak'))&&e.target.value)return
    goBack();return
  }
  if(e.target.closest('input,select,textarea'))return
  const preview=e.target.closest('.cartBtn,.bay')
  if(preview&&['x','i'].includes(e.key.toLowerCase())){
   e.preventDefault();if(!e.repeat){if(preview.dataset.pak)wall?.preview(preview.dataset.pak);detail(gameMap.get(preview.dataset.cart||preview.dataset.pak))}
   return
  }
  if(e.key==='/'&&!focused){e.preventDefault();run('search');return}
  if(e.key==='?'){e.preventDefault();run('help');return}
  if(page!=='home'){
    const common={1:'room',2:'shelf',3:'unit',4:portableNav.dataset.do,m:'sound',c:'back',e:'explore'}[e.key.toLowerCase()]
    if(common&&!e.repeat){e.preventDefault();run(common)}
    return
  }
  if(viewpoint==='shelf'&&['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key)){
    e.preventDefault();wall.move(e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0,e.key==='ArrowDown'?1:e.key==='ArrowUp'?-1:0);return
  }
  if(e.key==='Enter'&&e.target.closest('button,a')&&!(viewpoint==='shelf'&&e.target.closest('nav')))return
  const action={a:'play',b:'fav',x:'info',y:'random',c:'catalog',e:'explore',1:'room',2:'shelf',3:'unit',4:portableNav.dataset.do,n:'night',arrowleft:'prev',arrowright:'next',enter:'play',f:'fav',v:'inspect',m:'sound',i:'info',r:'random'}[e.key.toLowerCase()]
  if(action){e.preventDefault();if(!e.repeat||action==='prev'||action==='next'){run(action);controls?.hit(action)}}
})
$('rail').addEventListener('wheel',e=>{
  const rail=$('rail')
  if(Math.abs(e.deltaX)>=Math.abs(e.deltaY)||e.ctrlKey||innerWidth<761||document.body.scrollHeight>innerHeight+8)return
  if(e.deltaY<0&&rail.scrollLeft<2||e.deltaY>0&&rail.scrollLeft+rail.clientWidth>=rail.scrollWidth-2)return
  e.preventDefault();rail.scrollLeft+=e.deltaY*(e.deltaMode===1?17:1)
},{passive:false})
window.addEventListener('resize',()=>{if(!initialized)return;fitHeading();syncTitle();if(page==='home')revealCard(true)})
window.addEventListener('hashchange',()=>{if(initialized&&gameMap.has(location.hash.slice(1))&&!player.open){if(modal.open)modal.close();view('home');select(gameMap.get(location.hash.slice(1)))}})
function init(){
  portable=createPortable({icon,run,read,save,dialog,boot,tune,toast,burst:(b,a)=>controls.dust(b,a),cartridgeSlot,cartridgeSound})
  refreshNav();sparkles();updateSound()
  $('total').textContent=games.length
  $('paints').innerHTML=finishes.map(([label,col],i)=>'<button data-finish="'+i+'" style="--finish:'+col+'" aria-label="Carcasa '+label+'" title="'+label+'"></button>').join('')
  Object.entries(editions).forEach(([id,m])=>{const o=new Option(m.model,id);o.style.setProperty('--swatch',m.plastic);$('models').add(o)})
  ;[...new Set(games.map(g=>g.genre))].sort().forEach(x=>$('genres').add(new Option(x,x)))
  $('query').addEventListener('input',drawGrid)
  $('query').addEventListener('keydown',e=>{
   if(!['ArrowDown','Enter'].includes(e.key)||!catalogList.length)return
   e.preventDefault();e.stopPropagation()
   if(e.key==='Enter'&&catalogList.length===1){chooseCart(catalogList[0].name);return}
   $('grid').querySelector('.cartBtn')?.focus()
  })
  all('#browse select').forEach(el=>el.addEventListener('change',()=>{keySound('up');drawGrid()}))
  controls=feedback({sound:keySound})
  explore=discovery({icon,run:a=>{if(['night','shelf','unit','play','info','random','fav','prev','next','remove'].includes(a))run(a);else bedroom?.interact(a)}})
  if(useMobile()&&!mode.lite&&!location.hash&&!reduce.matches)portable.slot.beginTitle()
  switchTo(useMobile()?'mobile':'room');select(current,true)
  previewGesture(button=>{
   const id=button.dataset.cart||button.dataset.pak
   if(button.dataset.pak)wall?.preview(id)
   tune(617,925);detail(gameMap.get(id))
  })
  const start=$('splashAction')
  start.addEventListener('pointerdown',e=>{if(isTitle&&e.button===0){bedroom.startPress(true);keySound('down')}})
  for(const name of ['pointerup','pointercancel','pointerleave'])start.addEventListener(name,()=>{if(isTitle)bedroom.startPress(false)})
  if(portableHome()&&!mode.lite&&!location.hash&&!reduce.matches)portable.start()
  else if(portableHome()){boot?.ready();if(!mode.lite)portable.slot.direct()}
  else if(bedroom&&startView==='estanteria')switchTo('shelf')
  else if(bedroom&&startView==='consola')switchTo('unit')
  else if(bedroom&&!location.hash&&!reduce.matches)bedroom.title(boot?.active)
  else boot?.ready()
  smallScreen.addEventListener('change',()=>{
   refreshNav()
   if(startView||mode.lite)return
   if(!smallScreen.matches&&!mode.graphics){mode.load();return}
   if(page!=='home'){
    if(smallScreen.matches||viewpoint==='mobile'){
     if(!smallScreen.matches){
      if(!roomTried)mountRoom()
      bedroom?.navigate('room');bedroom?.select(current,true)
     }
     if(viewpoint==='shelf')wall.hide()
     viewpoint=smallScreen.matches?'mobile':bedroom?'room':'pocket'
     document.body.dataset.room=viewpoint;pauseScene(true)
    }
    return
   }
   if(smallScreen.matches&&viewpoint!=='mobile'){
    const entering=isTitle||boot?.active
    switchTo('mobile')
    if(entering)portable.start()
   }else if(!smallScreen.matches&&viewpoint==='mobile'){
    const entering=portable.title
    switchTo('room')
    if(entering&&bedroom)bedroom.title(boot?.active)
    else boot?.ready()
   }
  })
  initialized=true
  document.documentElement.classList.remove('loading')
  // La portátil ya responde mientras llega el molde de los cartuchos.
  if(portableHome()&&!mode.lite)requestAnimationFrame(()=>mode.load())
  document.fonts.ready.then(()=>{fitHeading();syncTitle()})
}
async function startCollection(){
 if(boot.active)$('portable').inert=$('app').inert=$('world').inert=$('splashAction').inert=true
 await mode.prepare()
 if(useMobile()){init();return}
 const stages=assemble(true)
 let timer
 const deadline=new Promise(resolve=>{
  timer=setTimeout(()=>resolve(false),Math.max(350,3600-performance.now()))
 })
 try{
  for(const wait of stages){
   const work=wait||new Promise(resolve=>requestAnimationFrame(resolve))
   if(!await Promise.race([work.then(()=>true,()=>false),deadline])){
    mode.fallback()
    break
   }
  }
 }finally{clearTimeout(timer)}
 init()
}
startCollection()
