import {performanceMode as mode} from './performance.js'
import {bootArt} from './bootArt.js'

// Primer paquete, sin dependencias de Three.js ni del catálogo.
const layer=document.getElementById('powerOn')
const quiet=matchMedia('(prefers-reduced-motion: reduce)')
const skip=layer.querySelector('.bootSkip'),speaker=layer.querySelector('.bootSound')
const quick=layer.querySelector('.bootLite')
const duration=1050
quick.href='?lite'+location.hash
let active=false,closing=false,drawn=false,skipped=false,due=false,bounds
let timer,session=0,audio,sound=true,bus,heard=false,land,landingTimer
try{sound=JSON.parse(localStorage.getItem('gb-orbit:fx')??localStorage.getItem('g64:sound')??'true')}catch{}
function soundLabel(){
 const live=sound&&heard
 speaker.setAttribute('aria-label',live?'Silenciar el encendido':'Activar el sonido de inicio')
 speaker.setAttribute('aria-pressed',String(live))
}
function cutSound(){
 if(!bus)return
 const now=audio.currentTime
 bus.gain.cancelScheduledValues(now)
 bus.gain.setTargetAtTime(.0001,now,.014)
 bus=null
}
// Acorde original de cinco ataques. El último combina cristal y un pulso corto.
function ping(short=false,entered=false){
 if(!audio||audio.state!=='running'||!sound||heard||(!active&&!entered)||skipped)return
 heard=true;soundLabel()
 const start=audio.currentTime+.016
 const mix=audio.createGain();bus=mix;mix.gain.value=.42;mix.connect(audio.destination)
 function bell(hz,when,length,gain,wave,detune=0){
  const tone=audio.createOscillator(),level=audio.createGain()
  tone.type=wave;tone.frequency.value=hz;tone.detune.value=detune
  const t=start+when*(short?1:.56)
  level.gain.setValueAtTime(.00001,t);level.gain.exponentialRampToValueAtTime(gain,t+.009)
  level.gain.exponentialRampToValueAtTime(.00001,t+length)
  tone.connect(level);level.connect(mix);tone.start(t);tone.stop(t+length+.016)
 }
 const voices=short?[[76,0],[83,.071],[88,.147]]:[[64,.18],[71,.355],[78,.536],[80,.705],[88,1.035]]
 for(const [i,[n,t]] of voices.entries()){
  const f=440*2**((n-69)/12),last=i===voices.length-1
  const len=last?1.19:.415
  bell(f,t,len,last?.19:.157,'sine')
  bell(f*.5,t+.003,len*.81,last?.097:.076,'triangle')
  bell(f*2,t,.16,.031,'sine',5)
  bell(f,t+.128,len*.74,.035,'sine',-9)
  if(last){bell(f*.75,t+.009,1.07,.083,'sine');bell(f*1.25,t+.013,.98,.038,'sine')}
 }
}
// No dejamos notas pendientes en un contexto bloqueado por el navegador.
function chime(gesture=false){
 if(!sound||heard)return
 try{
  audio??=new AudioContext()
  if(audio.state==='running'){ping(gesture);return}
  const id=session
  if(gesture)audio.resume().then(()=>{if(id===session)ping(true)}).catch(()=>{})
  else audio.addEventListener('statechange',()=>{if(id===session&&!closing&&active)ping()},{once:true})
 }catch{}
}
// Si el navegador no autorizó el audio, START recupera la firma en tres notas.
function enter(){
 if(!session||!sound||heard||skipped||!audio||audio.state==='closed')return false
 const id=session
 if(audio.state==='running')ping(true,true)
 else audio.resume().then(()=>{if(id===session)ping(true,true)}).catch(()=>{})
 return true
}
function toggle(){
 const live=sound&&heard
 if(live){cutSound();sound=false;heard=false}
 else{sound=true;chime(true)}
 soundLabel()
 try{localStorage.setItem('gb-orbit:fx',JSON.stringify(sound))}catch{}
 window.dispatchEvent(new CustomEvent('g64-sound',{detail:sound}))
}
function inert(on){
 for(const id of ['app','world','splashAction','portable']){
  const el=document.getElementById(id)
  if(el)el.inert=on
 }
}
function showMascot(spark){
 clearTimeout(landingTimer)
 land?.(spark);land=null
}
function flyToTV(logo,perch){
 const bird=logo.querySelector('.bootBird')
 const rect=bird.getBoundingClientRect()
 const x=perch.x-rect.x-rect.width*.5,y=perch.y-rect.y-rect.height*.5
 const scale=perch.size/rect.width
 const pos=(u,v,k,r)=>'translate3d('+u+'px,'+v+'px,0) scale('+k+') rotate('+r+'deg)'
 bird.classList.add('returning')
 bird.setAttribute('aria-hidden','true')
 Object.assign(bird.style,{left:rect.x+'px',top:rect.y+'px',width:rect.width+'px'})
 layer.append(bird)
 bird.animate([
  {transform:'none',opacity:1},
  {transform:pos(0,rect.height*.07,.95,-6),offset:.12,easing:'ease-out'},
  {transform:pos(x*.44,Math.max(-rect.y+10,y*.81-rect.height*.175),1.06,9),offset:.48},
  {transform:pos(x*.88,Math.max(-rect.y+2,y-rect.height*.063),scale,3),opacity:1,offset:.71},
  {transform:pos(x,y,scale,0),opacity:1,offset:.82},
  {transform:pos(x,y,scale,0),opacity:0}
 ],{duration:342,fill:'forwards'})
 landingTimer=setTimeout(()=>showMascot(true),268)
}
function finish(id=session){
 if(!active||id!==session)return
 clearTimeout(timer);showMascot(false)
 const focused=layer.contains(document.activeElement)
 active=closing=false
 layer.hidden=true;layer.classList.remove('waiting','retract')
 layer.querySelector('.bootSheet')?.remove()
 layer.querySelector('.returning')?.remove()
 document.documentElement.classList.remove('booting')
 inert(false)
 const target=document.getElementById('portable')?.hidden===false?document.getElementById('pLCD'):document.getElementById('splashAction')
 if(focused&&target?.offsetWidth)target.focus({preventScroll:true})
}
function retract(){
 if(!active||closing)return
 if(!drawn){if(due)layer.classList.add('waiting');return}
 if(skipped||quiet.matches||!layer.animate||mode.lite){finish();return}
 if(!due)return
 closing=true;layer.classList.add('retract')
 const id=session,sheet=layer.querySelector('.bootSheet'),logo=layer.querySelector('.bootEmblem')
 const tube=bounds?.()
 if(!tube){
  sheet.animate([{opacity:1},{opacity:0}],{duration:225,fill:'forwards'}).onfinish=()=>finish(id)
  return
 }
 const {x,y,w,h}=tube
 const dx=x-innerWidth*.5,dy=y-innerHeight*.5-h*.187
 flyToTV(logo,tube.perch)
 const a=Math.max(0,y-h*.5),b=Math.max(0,innerWidth-x-w*.5),c=Math.max(0,innerHeight-y-h*.5),d=Math.max(0,x-w*.5)
 const edge='inset('+[a,b,c,d].map(n=>n+'px').join(' ')+' round '+w*.085+'px)'
 const scale=w*1.04/logo.offsetWidth
 const ease='cubic-bezier(.6,.015,.26,1)'
 const crop=sheet.animate([
  {clipPath:'inset(0px 0px 0px 0px round 0px)',opacity:1,easing:ease},
  {clipPath:edge,opacity:1,offset:.69},{clipPath:edge,opacity:0}
 ],{duration:412,fill:'forwards'})
 logo.animate([{transform:'none',opacity:1,easing:ease},
  {transform:'translate3d('+dx+'px,'+dy+'px,0) scale('+scale+')',opacity:1,offset:.73},
  {transform:'translate3d('+dx+'px,'+dy+'px,0) scale('+scale+')',opacity:0}
 ],{duration:298,fill:'forwards'})
 crop.onfinish=()=>finish(id)
}
function begin(){
 if(active||quiet.matches)return false
 active=true;closing=drawn=skipped=due=heard=false;bounds=null
 const id=++session
 document.documentElement.classList.add('booting')
 quick.hidden=true
 skip.querySelector('span').textContent='Saltar'
 layer.hidden=false;layer.insertAdjacentHTML('afterbegin',bootArt())
 for(const a of layer.getAnimations?.({subtree:true})||[])a.playbackRate=2
 inert(true);soundLabel();chime()
 setTimeout(()=>{if(active&&id===session&&!drawn)quick.hidden=false},1500)
 timer=setTimeout(()=>{if(id===session){due=true;retract()}},duration)
 return true
}
function ready(getBounds,show){
 if(!active){show?.(false);return}
 bounds=getBounds;land=show;drawn=true
 retract()
}
function omit(){
 if(!active)return
 cutSound()
 skipped=true
 if(drawn)finish()
 else{layer.classList.add('waiting');skip.querySelector('span').textContent='Preparando…'}
}
layer.addEventListener('click',e=>{
 if(e.target.closest('.bootLite'))return
 e.preventDefault();e.stopPropagation()
 if(e.target.closest('.bootSound'))toggle()
 else omit()
})
window.addEventListener('keydown',e=>{
 if(!active||e.altKey||e.ctrlKey||e.metaKey)return
 e.stopImmediatePropagation()
 if(e.key==='Tab'||e.target===quick&&e.key==='Enter')return
 if(e.repeat){e.preventDefault();return}
 if(e.key.toLowerCase()==='m'){e.preventDefault();toggle();return}
 if(e.target===speaker&&[' ','Enter'].includes(e.key))return
 if(['Enter','Escape',' '].includes(e.key)){e.preventDefault();omit()}
},true)
quiet.addEventListener('change',()=>{if(active&&quiet.matches)omit()})

window.G64Intro={mode,get graphics(){return mode.graphics},get economy(){return mode.economy},begin,ready,enter,get active(){return active},get audio(){return audio},get sound(){return sound},set sound(v){sound=v;if(!v)cutSound()}}
const {route}=mode
if(!mode.lite&&!location.hash&&route!=='estanteria'&&route!=='consola')begin()

// Solapa la descarga del motor con la del catálogo y los estilos.
if(!mode.portable())requestAnimationFrame(()=>{
 if(document.getElementById('bedroom'))mode.load()
})
