import {outlines} from './bootType.js'

// El logotipo se dibuja en capas vectoriales. El relieve, los brillos y las
// siluetas de color viajan con cada letra, incluso sin WebGL.
function wordmark(){
 let left=122
 return Array.from('gavilanbe64',(char,i)=>{
  const [advance,path]=outlines[char],hot=i>8
  const k=hot?.216:.167,id='biosLetter'+i
  if(i===9)left+=10
  const x=left-23,w=advance*k+52
  left+=(advance-12)*k
  const fill=hot?['#ffb239','#ff692c','#ff522f','#f42b39']:['#8581ff','#5d58ea','#534cd9','#3a2eb6']
  const extrusion=hot?'#b9264d':'#271d72'
  const offset=hot?54:62
  const svg='<svg aria-hidden="true" viewBox="0 0 '+w+' 252" xmlns="http://www.w3.org/2000/svg">'+
   '<defs><path id="'+id+'" d="'+path+'"/><linearGradient id="'+id+'Paint" x1="0" x2="0" y1="0" y2="1">'+
   [0,.48,.5,1].map((t,j)=>'<stop offset="'+t+'" stop-color="'+fill[j]+'"/>').join('')+
   '</linearGradient></defs><g stroke-linejoin="round" transform="translate(23 192) skewX(-5) scale('+k+')">'+
   '<use href="#'+id+'" y="'+offset+'" stroke="'+extrusion+'" stroke-width="16" fill="'+extrusion+'"/>'+
   '<use href="#'+id+'" y="26" stroke="'+extrusion+'" stroke-width="16" fill="'+extrusion+'"/>'+
   '<use href="#'+id+'" stroke="'+extrusion+'" stroke-width="16" fill="'+(hot?'#ffe177':'#a2b3ff')+'"/>'+
   '<use href="#'+id+'" y="16" fill="url(#'+id+'Paint)"/></g></svg>'
  const lag=i<9?185+i*59:i===9?794:845
  return '<span class="bootLetter'+(hot?' hot':'')+'" style="left:'+x/14+'%;width:'+w/14+'%;--lag:'+lag+'ms">'+svg+'</span>'
 }).join('')
}

// Gavi, con cresta, pañuelo de dos vueltas y reflejos en el iris.
// El emblema y la pegatina pueden convivir en el mismo documento.
const wing='<svg viewBox="0 0 46 50" aria-hidden="true"><path stroke="#421f36" stroke-width="3" stroke-linejoin="round" fill="#874030" d="M43 7C15-7 7 11 2 32q-1 6 7 1-2 13 9 6 3 12 15 1 8-7 10-33Z"/><path fill="#c15f2d" d="M35 9Q14 2 8 26l13-10-4 12 17-11Z"/></svg>'
function falcon(id){
 const eye=(x)=>`<g transform="translate(${x} 61)" class="gaviEye">
  <ellipse rx="17.4" ry="19.5" fill="#371932"/>
  <ellipse rx="15.1" ry="16.8" fill="#23172f"/>
  <path fill="#84587a" d="M-14 3Q-3 20 14 4C10 22-10 22-14 3Z"/>
  <ellipse cx="-5.5" cy="-7.5" rx="6.3" ry="6.7" fill="#fffdf7"/>
  <circle cx="7" cy="3" r="3" fill="#ffe9be"/></g>`
 return `<svg viewBox="0 0 144 144" aria-hidden="true">
 <defs>
 <linearGradient id="${id}crest" x2=".28" y2="1"><stop stop-color="#fa9a4f"/><stop offset=".48" stop-color="#b35832"/><stop offset="1" stop-color="#673044"/></linearGradient>
 <linearGradient id="${id}fluff" x2="0" y2="1"><stop stop-color="#fffdf2"/><stop offset=".72" stop-color="#fff0cb"/><stop offset="1" stop-color="#eeb084"/></linearGradient>
 </defs>
 <g stroke="#3b1a31" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">
 <path fill="#a24e2d" d="M35 78C5 134 54 133 72 133s67 1 37-55"/>
 <path fill="url(#${id}fluff)" stroke="none" d="M37 114q6-34 34-32c25 0 32 12 35 33q-9 16-34 16t-35-17"/>
 <path stroke="#dc9166" stroke-width="3" fill="none" d="m67 113 5 4 5-4m-21-9 4 4 4-4m16 0 4 4 4-4"/>
 <path fill="#ffad20" d="M35 134c0-12 25-16 29-2 3 12-29 12-29 2Zm45-2c4-14 29-10 29 2 0 10-32 10-29-2Z"/>
 <path fill="#fff3a1" stroke="none" d="M41 132q8-10 16-3Zm46-3q8-6 16 3Z"/>
 <path fill="#f64533" d="M52 91c-18 17-29-6-44 12l9 1-4 9q20 5 35-14l-11 20 13-1 1-10 6-14Z"/>
 <path fill="#d62637" d="M34 79Q25 92 44 97q32 9 61-1 13-6 3-18Z"/>
 <path stroke="#ff7456" fill="none" d="M54 93q26 6 49-2"/>
 <path fill="url(#${id}crest)" d="M69 14Q37-7 43 14q-21-4-14 10C14 34 10 51 9 67l7-1C21 88 46 91 72 91s52-3 57-25l6 1c-1-22-9-40-32-48q13-19-18-8L88 4Q81 1 69 14Z"/>
 <path stroke="none" fill="#ffbd6d" d="M23 45Q28 29 41 27t11 8q-13-3-29 10ZM55 18Q44 6 68 18q-6 3-13 0Z"/>
 <path stroke="none" fill="url(#${id}fluff)" d="M17 63Q18 32 45 34C61 36 62 52 72 53c10 0 11-17 27-19 27-2 28 29 28 29l-5-4c1 24-26 30-50 30S21 83 22 59Z"/>
 <path fill="#ff9975" stroke="none" d="M24 71a8 4 0 1 0 16 0 8 4 0 1 0-16 0M104 71a8 4 0 1 0 16 0 8 4 0 1 0-16 0"/>
 <g stroke="none">${eye(47)}${eye(97)}</g>
 <path fill="#ffac1b" stroke-width="3.2" d="M58 67Q71 52 86 67c1 6-10 14-14 17-5-3-15-11-14-17Z"/>
 <path stroke="none" fill="#ffe780" d="M62 67q11-10 20 0l-11 4Z"/>
 </g></svg>`
}
const spark=(x,y,n,color,t)=>'<i class="bootSpark" style="--star:'+color+';left:'+x/14+'%;top:'+y/5.8+'%;width:'+n/14+'%;--lag:'+t+'ms"></i>'
export function bootArt(){
 const feather=wing
 const face=falcon('bios')
 return '<div class="bootSheet" aria-hidden="true"><div class="bootEmblem">'+
  '<div class="bootMark">'+wordmark()+'</div>'+
  '<div class="bootBird"><div class="bootFly"><i class="bootPlume">'+feather+'</i><i class="bootPlume right">'+feather+'</i>'+face+'</div></div>'+
  '<div class="bootStripe"><i></i><i></i><i></i><i></i></div>'+
  [[82,256,57,'#ffb313',394],[145,187,27,'#55d8bb',476],[382,169,32,'#8984ff',694],[514,111,41,'#ffa400',895],[827,130,52,'#ffaf1a',1078],[873,87,21,'#fd624a',1193],[1288,180,69,'#ffb81c',1326],[1353,229,29,'#7762f8',1400],[1255,427,27,'#41cbb5',1074],[286,448,27,'#ff6c48',526]].map(a=>spark(...a)).join('')+
  '</div></div>'
}
export const badgeArt=()=>falcon('badge')
