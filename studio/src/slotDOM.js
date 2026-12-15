// La misma geometría de trayectoria sigue funcionando sin aceleración WebGL.
export function stageDOM(container){
 const pieces=[0,1].map(()=>{
  const mask=document.createElement('div')
  mask.className='pSpare'
  mask.innerHTML='<div class="pDummy"><b></b><small></small><img alt="" draggable="false"></div>'
  container.append(mask);return mask
 })
 function draw(i,g,p){
  const mask=pieces[i],box=mask.firstElementChild
  mask.hidden=false
  if(box.dataset.game!==g.name){
   box.dataset.game=g.name
   box.style.setProperty('--dye',g.edition.plastic)
   box.querySelector('b').textContent=g.serial+'  ·  '+g.edition.model
   box.querySelector('small').textContent=g.caption
   box.querySelector('img').src=window.G64Intro.mode.lite&&g.preview||g.thumb
  }
  mask.style.height=Math.min(innerHeight,p.cut)+'px'
  box.style.width=p.w+'px'
  box.style.transform='translate3d('+(p.x-p.w/2)+'px,'+(p.y-p.w*.428)+'px,0) perspective(840px) rotateZ('+(-p.rz)+'rad) rotateX('+p.rx+'rad) rotateY('+p.ry+'rad)'
 }
 return {draw,begin(){for(const p of pieces)p.hidden=true}}
}
