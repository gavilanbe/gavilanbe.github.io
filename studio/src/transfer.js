// Posiciones en píxeles de pantalla. El borde delantero de la ranura recorta
// el modelo, así que también en horizontal se conserva la profundidad de inserción.
const clamp=x=>Math.min(1,Math.max(0,x))
const mix=(a,b,t)=>a+(b-a)*t
export const part=(x,a,b)=>clamp((x-a)/(b-a))
export function ease(x,a=0,b=1){
 const v=part(x,a,b)
 return v*v*(3-2*v)
}
export const contact=.758
export function placement(rect,opening){
 const {left,top,width:w,height:h}=rect
 const cx=left+w*.5
 const land=w>h
 const dock=opening.width
 const lip=opening.bottom
 const crown=opening.top
 const big=Math.min(w*(land?.38:.77),h*(land?.623:.429))
 const distance=Math.max(h*(land?.641:.456),big*.91+22)
 const rise=top+distance-lip+h*.054
 return {cx,top,h,w,land,lip,crown,dock,big,rise}
}
export function cameraPose(layout,t){
 const {lip,top,rise,land}=layout
 const ramp=ease(t,0,.316)
 const spring=part(t,contact,1)
 const drop=1-(1-spring)**3*(1+3*spring)*Math.cos(spring*2.35)
 const open=ramp*(1-drop)
 const bump=Math.sin(Math.min(spring*9,Math.PI))*Math.exp(-spring*7)
 const scale=1-open*(land?.15:.098)
 const y=open*rise+7*bump
 return {open,scale,y,edge:top+y+(lip-top)*scale}
}
// El contorno de pack.js mide 1,186 × 0,984 con el pivote bajo el centro.
const tip=.508/1.186,foot=.476/1.186
export function seated(layout,pose){
 const {cx,crown,lip,dock}=layout,w=dock*pose.scale
 return {x:cx,y:pose.edge-(lip-crown)*pose.scale+w*tip,w,rx:0,ry:0,rz:0,cut:pose.edge}
}
export function removal(layout,pose,t,dir){
 const start=seated(layout,pose)
 const pull=ease(t,.072,.237),exit=part(t,.202,.442),curve=exit*exit
 const w=start.w*(1-curve*.22)*(1-ease(t,.374,.442))
 return {
  x:start.x-dir*(layout.w*.55+start.w)*curve,
  y:mix(start.y,pose.edge-w*foot-7,pull)-Math.sin(exit*2.65)*layout.big*.17+curve*layout.big*.36,
  w,rx:.24*exit,ry:-dir*exit*1.98,rz:dir*exit*.72,cut:pose.edge
 }
}
export function insertion(layout,pose,t,dir=1,source=null,manual=false){
 const end=seated(layout,pose)
 const {cx,top,h,land,big,w:body}=layout
 const start=source||{x:cx+dir*(body*.58+big*.39),y:top+h*.29,w:big*.55}
 const approach=part(t,source?0:.18,.455)
 const landing=1-(1-approach)**3
 const roll=Math.sin(Math.PI*approach)
 const hold=ease(t,.39,.61)
 const guide=ease(t,.522,.681)
 const fall=part(t,.659,contact)
 const click=part(t,contact,.856)
 const rebound=click<1?Math.sin(click*Math.PI*2)*Math.exp(-click*3.6)*big*.041:0
 const heroY=top+h*(land?.344:.239)
 const lifted=pose.edge-end.w*foot-5
 const s=big*(1+.038*roll-.033*hold)
 let x=mix(start.x,cx+dir*big*(.026-.043*hold),landing)+(source?dir*big*.132*roll:0)
 let y=mix(start.y,heroY,landing)-roll*big*(land?.06:.12)-hold*big*.017
 let w=mix(start.w,s,landing)
 let rx=mix(source?0:.29,-.142+.209*hold,landing)-.19*roll
 let ry=dir*(mix(source?0:1.04,-.265+.453*hold,landing)+.47*roll)
 let rz=dir*(mix(source?0:-.29,.087-.144*hold,landing)-.094*roll)
 // Margen para la rotación en teléfonos cortos y para la salida desde
 // la primera o última columna. No se altera el punto de partida.
 const margin=w*(.43+.46*Math.abs(Math.sin(rz))+.12*Math.abs(Math.sin(rx)))+5
 const guard=ease(approach,0,.225)
 y=mix(y,Math.max(y,top+margin),guard)
 if(source){
  const reach=Math.max(0,body*.5-w*.533-3)
  const safe=cx+Math.min(reach,Math.max(-reach,x-cx))
  x=mix(x,safe,ease(approach,0,.214))
 }
 if(manual&&t<.49){
  const u=ease(t,.236,.439),pull=ease(t,.054,.236)
  x=mix(layout.cx,x,u)+Math.sin(u*Math.PI)*big*.056
  y=mix(mix(end.y,lifted,pull),y,u)
  w=mix(end.w,w,u)
  rx*=u;ry*=u;rz*=u
 }
 return {
  x:mix(x,cx,guide),w:mix(w,end.w,guide),
  y:mix(mix(y,lifted,guide),end.y,fall*fall)+rebound,
  rx:rx*(1-guide),ry:ry*(1-guide),rz:rz*(1-guide),
  cut:t>=.655||manual&&t<.42?pose.edge:Infinity
 }
}
