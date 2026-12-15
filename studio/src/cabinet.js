import {cap} from './controls.js'
import * as T from 'three'
import {gamePack} from './pack.js'
import {lightbox} from './console.js'
import {byTitle,matches} from './collection.js'
import {timber} from './kit.js'

const $=id=>document.getElementById(id)
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const format=n=>String(n).padStart(2,'0')
const clamp=(x,lo,hi)=>Math.max(lo,Math.min(x,hi))
const press=(o,a)=>o.setAttribute('aria-pressed',String(a))
const mediaName=g=>g.wip?'En desarrollo':g.type==='terminal'?'Terminal':'Web'

// La vitrina tiene desplazamiento nativo. Solo las piezas que entran en el
// encuadre se montan en el segundo plano de dibujo. Cada una usa el molde
// y la etiqueta del cartucho que vuela y se inserta en la sobremesa.
function showcase(canvas,art,cover,refresh){
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(20,1,1,12000)
 const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:!window.G64Intro.economy,powerPreference:'low-power'})
 renderer.setClearColor(0,0)
 if(!window.G64Intro.economy)lightbox(renderer,scene)
 const sky=new T.HemisphereLight(0xfff7f6,0xffd0b9,1.58)
 const lamp=new T.DirectionalLight(0xfff1de,1.94);lamp.position.set(-2,5,4)
 const edge=new T.DirectionalLight(0xb7d8ff,1.1);edge.position.set(1,2,-1)
 scene.add(sky,lamp,edge)
 const pool=[gamePack(scene,art,true)]
 let ready=false
 renderer.compileAsync(scene,camera).catch(()=>{}).finally(()=>{ready=true;refresh()})
 let width=0,height=0
 function paint(cells,scroll,active,night){
  if(!canvas.clientWidth||!canvas.clientHeight)return
  if(width!==canvas.clientWidth||height!==canvas.clientHeight){
   width=canvas.clientWidth;height=canvas.clientHeight
   camera.position.z=Math.max(1430,width*1.65)
   camera.aspect=width/height;camera.fov=360/Math.PI*Math.atan(height*.5/camera.position.z)
   camera.updateProjectionMatrix();renderer.setPixelRatio(Math.min(2,devicePixelRatio,Math.sqrt((window.G64Intro.economy?930000:1750000)/(width*height))))
   renderer.setSize(width,height,false)
  }
  scene.environmentIntensity=night?.34:.53
  sky.intensity=night?1.17:1.55;sky.color.set(night?0xcad3ff:0xfff5f2)
  lamp.color.set(night?0xf9cbff:0xffeddb)
  const visible=cells.filter(c=>c.y-scroll> -c.w*.56&&c.y-scroll<height+c.w*.56)
  for(const item of visible)cover(item.game)
  if(!ready)return
  const needed=new Set(visible.map(c=>c.game))
  const free=pool.filter(p=>!needed.has(p.game))
  for(const p of free)p.g.visible=false
  for(const item of visible){
   const {y,x,w,game}=item,pos=y-scroll
   let pak=pool.find(p=>p.game===game)||free.pop()
   if(!pak){pak=gamePack(scene,art,true);pool.push(pak)}
   const {g,gloss}=pak
   pak.game=game;pak.print(game)
   const k=item.k,turn=item===active?k:0
   g.visible=true
   g.scale.setScalar(w*(1+k*.049)/1.19)
   const z=(-.109+.16*k)*w
   const correction=1-(z+.11*w)/camera.position.z
   g.position.set((x-width/2)*correction,(height/2-pos+k*w*.024)*correction,z)
   g.rotation.set(-.088+turn*item.v*.15,clamp((width/2-x)/2500,-.17,.17)-turn*item.u*.32,-.019*turn)
   gloss.material.opacity=.35+turn*(.33+.31*item.u)
  }
  renderer.render(scene,camera)
 }
 return paint
}

export function cabinet({games,editions,liked,esc,icon,art,cover,event,getCurrent,loaded,isNight,drag}){
 const wrap=$('cabinet'),canvas=$('wallPaks'),scroll=$('caseScroll'),grid=$('sockets'),series=$('series'),q=$('findPak')
 let hoverTimer,hovered,goTo=false,filter='',onlyWeb=false,onlyLiked=false,active=null,shown=false,cells=[],list=[],paint,cols,raf=0,layout=true,last=0,pressStart=null
 const models=['',...Object.keys(editions)]
 function wood(){
  const grain=timber('#854028',5)
  grain.image.toBlob(blob=>{
   if(blob)wrap.style.setProperty('--grain','url('+URL.createObjectURL(blob)+')')
  },'image/jpeg',.84)
  grain.dispose()
 }
 function drawModels(){
  const matching=games.filter(test)
  series.innerHTML=models.map(id=>{
   const e=editions[id],count=matching.filter(g=>!id||id===g.model).length
   return '<button data-line="'+id+'" aria-pressed="'+(filter===id)+'">'+(e?'<i style="--dye:'+e.plastic+'"></i>':icon('grid'))+'<span>'+(e?esc(e.model):'Todos')+'</span><b>'+count+'</b></button>'
  }).join('')
 }
 function test(g){return (!onlyWeb||g.type==='web'&&!g.wip)&&(!onlyLiked||liked.has(g.name))&&matches(g,q.value)}
 function queue(){if(shown&&!raf)raf=requestAnimationFrame(draw)}
 function draw(now){
  raf=0;if(!shown)return
  const delta=Math.min(.09,(now-last)/1000);last=now
  if(layout){
   const available=scroll.clientWidth
   if(!available)return
   const oldCols=cols,h=scroll.clientHeight
   cols=clamp(Math.round(available/(available<540?162:h<553?161:187)),2,9)
   const few=list.length>0&&list.length<=cols
   if(few)cols=list.length
   grid.classList.toggle('few',few)
   if(few)grid.style.width=Math.min(available,Math.min(334,h*.93)*cols)+'px'
   else grid.style.removeProperty('width')
   grid.style.setProperty('--columns',cols)
   const tile=grid.clientWidth/cols,lip=clamp(tile*.23,40,65),natural=tile*.824+lip
   const rows=Math.max(1,Math.round(h/natural)),step=h/rows
   const aligned=!few&&step/natural>.88&&step/natural<1.17
   const span=aligned?step:natural
   grid.style.setProperty('--lip',lip+'px')
   grid.style.setProperty('--type',clamp(tile*.08,13,19)+'px')
   grid.style.setProperty('--badge',clamp(tile*.07,11,15)+'px')
   grid.style.setProperty('--well',(span-lip)+'px')
   grid.style.setProperty('--pack',Math.min(tile*.83,(span-lip)*1.034)+'px')
   const a=scroll.getBoundingClientRect(),unit=a.width/scroll.offsetWidth
   for(const c of cells){
    const rect=c.mount.getBoundingClientRect()
    c.x=(rect.x-a.x+rect.width/2)/unit;c.y=(rect.y-a.y+rect.height/2)/unit+scroll.scrollTop;c.w=rect.width/unit
   }
   layout=false
   if(oldCols!==cols||goTo)reveal(true);goTo=false
  }
  for(const c of cells){
   const dst=c===active?1:0
   if(Math.abs(c.k-dst)<.002)c.k=dst
   else{c.k+=(dst-c.k)*(reduced.matches?1:1-Math.exp(-delta*19));queue()}
  }
  paint?.(cells,scroll.scrollTop,active,isNight())
 }
 function reveal(instant=false){
  if(!active)return
  const b=active.el,r=b.getBoundingClientRect(),a=scroll.getBoundingClientRect()
  if(r.top<a.top||r.bottom>a.bottom){
   const ratio=a.width/scroll.offsetWidth
   const rows=Math.max(1,Math.floor(a.height/r.height))
   const top=Math.max(0,Math.floor(active.i/cols)-Math.floor(rows/2))*r.height/ratio
   scroll.scrollTo({top,behavior:instant||reduced.matches?'instant':'smooth'})
  }
 }
 function update(){
  const g=active?.game
  $('pickBar').classList.toggle('empty',!g)
  if(!g)return
  const placed=loaded()&&getCurrent()===g
  $('pickNum').textContent='#'+g.serial
  $('pickMeta').textContent=g.edition.model+' · '+g.genre+' · '+mediaName(g)
  $('pickName').textContent=g.full
  $('pickName').title=g.full
  $('pickCount').textContent=format(active.i+1)+' / '+format(list.length)
  for(const b of $('pickNav').querySelectorAll('button'))b.disabled=list.length<2
  $('insertPak').innerHTML=placed?(g.type==='terminal'?icon('terminal')+'Terminal':g.wip?icon('info')+'Ficha':cap('A')+'Jugar'):icon('put')+'Insertar'
  press($('pickFav'),liked.has(g.name))
 }
 function point(c,scrollTo=false,immediate=false){
  if(c!==active){
   if(active){
    active.el.removeAttribute('data-point');active.el.tabIndex=-1
    active.el.removeAttribute('aria-current')
   }
   active=c
   if(c){
    c.el.dataset.point='';c.el.tabIndex=0;c.el.setAttribute('aria-current','true')
    if(!immediate)event('tick',c.game.name)
   }
   update();queue()
  }
  if(scrollTo)reveal(immediate)
 }
 function sorter(){
  return $('sortPak').value==='alpha'?byTitle:$('sortPak').value==='desc'?(a,b)=>byTitle(b,a):(a,b)=>a.serial-b.serial
 }
 function fill(target,reset=true){
  clearTimeout(hoverTimer);hovered=null
  drawModels()
  const g=target||active?.game||getCurrent()
  list=games.filter(g=>(!filter||g.model===filter)&&test(g))
  if($('sortPak').value!=='number')list.sort(sorter())
  grid.innerHTML=list.map((game,i)=>{
   const equipped=getCurrent()===game&&loaded()
   const flag=game.wip?'WIP':game.type==='terminal'?'&gt;_':''
   return '<button class="bay" data-pak="'+game.name+'" tabindex="-1" aria-label="'+esc(game.serial+' · '+game.full+' · '+game.edition.model+' · '+mediaName(game)+(equipped?' · En consola':''))+'" style="--n:'+i+';--dye:'+game.edition.plastic+'">'+
    '<span class="nest"><span class="mold"></span>'+
    (equipped?'<span class="placed">'+icon('pad')+' En consola</span>':flag?'<span class="cli">'+flag+'</span>':'')+
    '<span class="tagged" '+(liked.has(game.name)?'':'hidden')+'>'+icon('heart')+'</span></span>'+
    '<span class="nameplate"><b>'+game.serial+'</b><span>'+esc(game.caption)+'</span></span></button>'
  }).join('')
  cells=[...grid.children].map((el,i)=>({el,i,game:list[i],mount:el.querySelector('.mold'),k:0,u:0,v:0}))
  if(!paint)for(const c of cells)c.mount.innerHTML='<img loading="lazy" decoding="async" alt="" src="'+(c.game.preview||c.game.thumb)+'">'
  if(reset)scroll.scrollTop=0
  active=null;point(cells.find(c=>c.game===g)||cells[0]||null,false,true);update()
  $('noPaks').hidden=!!list.length
  if(!list.length)$('noPaks').querySelector('span').textContent=onlyLiked&&!liked.size?'Marca un corazón para guardar tu primer favorito.':'Prueba con otro título o quita los filtros.'
  goTo=reset;layout=true;queue()
 }
 function reset(){
  onlyLiked=onlyWeb=false;filter='';q.value='';$('sortPak').value='number'
  press($('shelfFav'),false);press($('shelfWeb'),false)
 }
 function show(game,id){
  if(!paint)try{
   paint=showcase(canvas,art,cover,queue)
   requestAnimationFrame(wood)
  }catch(e){console.warn('Carátulas planas',e)}
  if(id!==undefined){reset();filter=id;game=games.find(g=>g.model===id)}
  else if(game||!test(getCurrent())||filter&&getCurrent().model!==filter)reset()
  const target=game||getCurrent()
  shown=true;wrap.hidden=false;wrap.dataset.night=isNight()
  fill(target)
  const tab=series.querySelector('[aria-pressed=true]')
  if(tab)series.scrollLeft=Math.max(0,tab.offsetLeft-series.clientWidth/2+tab.offsetWidth/2)
  wrap.classList.remove('unfold');void wrap.offsetWidth;wrap.classList.add('unfold')
 }
 function hide(){shown=false;wrap.hidden=true;pressStart=null;clearTimeout(hoverTimer);hovered=null}
 function move(dx,dy=0){
  if(!active)return
  clearTimeout(hoverTimer);hovered=null
  const next=dy?clamp(active.i+dy*cols,0,cells.length-1):(active.i+dx+cells.length)%cells.length
  point(cells[next],true)
  if(grid.contains(document.activeElement)||document.activeElement?.closest('#modelsPanel'))active.el.focus({preventScroll:true})
 }
 function insert(){if(active)event('choose',active.game.name)}
 function cell(e){
  const id=e.target.closest('.bay')?.dataset.pak
  return id&&cells.find(c=>c.game.name===id)
 }
 const hover=e=>{
  if(pressStart||e.pointerType!=='mouse'||!e.movementX&&!e.movementY)return
  const c=cell(e);if(!c)return
  if(hovered!==c){
   clearTimeout(hoverTimer);hovered=c
   hoverTimer=setTimeout(()=>{if(shown&&hovered===c)point(c)},92)
  }
  const b=c.mount.getBoundingClientRect()
  c.u=clamp(2*(e.clientX-b.x)/b.width-1,-1,1);c.v=clamp(2*(e.clientY-b.y)/b.height-1,-1,1)
  queue()
 }
 grid.addEventListener('pointermove',hover)
 grid.addEventListener('pointerleave',()=>{clearTimeout(hoverTimer);hovered=null})
 grid.addEventListener('pointerdown',e=>{
  const c=cell(e)
  if(!c||e.button!==0||e.pointerType==='touch')return
  clearTimeout(hoverTimer);point(c);pressStart={x:e.clientX,y:e.clientY,id:e.pointerId,c}
 })
 window.addEventListener('pointermove',e=>{
  if(!pressStart||!(e.buttons&1)||e.pointerId!==pressStart.id||e.pointerType!=='mouse'||reduced.matches)return
  const {c,x,y}=pressStart
  if(Math.hypot(e.clientX-x,e.clientY-y)<11)return
  pressStart=null
  if(c.game!==getCurrent()||!loaded())drag(c.game,e)
 })
 for(const type of ['pointerup','pointercancel'])window.addEventListener(type,()=>{pressStart=null})
 grid.addEventListener('click',e=>{const c=cell(e);if(!shown||!c)return;point(c);insert()})
 grid.addEventListener('focusin',e=>{const c=cell(e);if(c)point(c,!pressStart)})
 grid.addEventListener('dragstart',e=>e.preventDefault())
 scroll.addEventListener('scroll',()=>{clearTimeout(hoverTimer);hovered=null;queue()},{passive:true})
 series.addEventListener('click',e=>{
  const el=e.target.closest('[data-line]');if(!el)return
  filter=el.dataset.line;event('pop')
  fill(games.filter(g=>(!filter||g.model===filter)&&test(g)).sort(sorter())[0])
  series.querySelector('[aria-pressed=true]').scrollIntoView({block:'nearest',inline:'nearest'})
 })
 q.addEventListener('input',()=>{fill()})
 q.addEventListener('keydown',e=>{
  if(e.key==='Enter'||e.key==='ArrowDown'){
   e.preventDefault();e.stopPropagation()
   if(e.key==='Enter'&&list.length===1){q.blur();insert()}
   else{active?.el.focus({preventScroll:true});reveal(true)}
  }
 })
 $('sortPak').addEventListener('change',()=>{
  event('pop');fill();point(cells[0]||null,false,true);scroll.scrollTop=0
 })
 $('resetShelf').addEventListener('click',()=>{reset();fill()})
 $('shelfWeb').addEventListener('click',()=>{onlyWeb=!onlyWeb;press($('shelfWeb'),onlyWeb);fill()})
 $('shelfFav').addEventListener('click',()=>{onlyLiked=!onlyLiked;press($('shelfFav'),onlyLiked);fill()})
 $('pickFav').addEventListener('click',()=>{if(active)event('likePak',active.game.name)})
 new ResizeObserver(()=>{layout=true;queue()}).observe(scroll)
 return {show,hide,move,insert,reset,
  preview(id){pressStart=null;clearTimeout(hoverTimer);hovered=null;point(cells.find(c=>c.game.name===id))},
  get category(){return [filter&&editions[filter].model,onlyWeb&&'Web',onlyLiked&&'Favoritos',q.value&&'Búsqueda',({alpha:'A–Z',desc:'Z–A'})[$('sortPak').value]].filter(Boolean).join(' · ')},
  refresh(){if(shown){wrap.dataset.night=isNight();queue()}},
  like(){if(shown){if(onlyLiked)fill(null,false);else{for(const c of cells)c.el.querySelector('.tagged').hidden=!liked.has(c.game.name);update()}}},
  get selected(){return active?.game},get opened(){return shown},
  get order(){return list},select(id){point(cells.find(c=>c.game.name===id),true)}}
}
