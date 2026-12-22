import * as THREE from 'three';import qrcode from 'qrcode-generator';
import * as W from './mundo.js';import * as O from './objetos.js';import * as P from './pantallas.js';import * as K from './camara.js';import * as S from './estante.js';import {son,despertar,silenciar,estaMudo} from './sonido.js';
import {JUEGOS,MODELOS,lista,TOTAL} from './datos.js';import {CARA,RENGLON,LETRAS,COL} from './marca.js';import {E,anim,espera,avanzar,lim,mix,Muelle,paso} from './util.js';
const $=s=>document.querySelector(s),B=W.B,V3=(x,y,z)=>new THREE.Vector3(x,y,z);const {nodos,cam,escena,tam,luz,TACTIL}=W;const ST=S.estante;
const cuerpo=document.body;const vista=v=>cuerpo.dataset.vista=v;export const est={v:'carga',filtro:null,ap:null,dentro:null,ocupado:false};
const quieto=matchMedia('(prefers-reduced-motion:reduce)').matches;const retrato=()=>tam.asp<.8;const QS=new URLSearchParams(location.search);

// ───── Marca en SVG para la interfaz
const caraSVG=`<svg viewBox="0 0 312 312">${CARA.map((c,i)=>`<svg x="${i%3*106}" y="${(i/3|0)*106}" width="100" height="100" viewBox="0 0 100 100"><rect width="100" height="100" fill="${c.f}"/>${c.c.map(([k,d])=>`<path fill="${k}" d="${d}"/>`).join('')}</svg>`).join('')}</svg>`;
$('#marca').innerHTML=caraSVG+`<svg viewBox="0 0 ${RENGLON.ancho} 100">${RENGLON.map(r=>`<path fill-rule="evenodd" transform="translate(${r.x})" d="${LETRAS[r.l][1]}"/>`).join('')}</svg>`;

// ───── Tomas de cámara
const casaP=()=>PUNTOS[puntoCasa];let puntoCasa='todos';
const PUNTOS={pc:V3(-6.3,2.7,0),todos:V3(-.7,2.7,1),consola:V3(5.1,2.5,0),portatil:V3(9.3,2.3,1.2)};
const T={
  casa:()=>retrato()?{c:casaP(),p:.16,w:puntoCasa==='portatil'?3.9:6.9,h:7,rh:.72,cy:.08,par:.6}:{c:V3(-.1,3.62,.4),p:.2,g:0,w:22.4,h:10.7,rh:1,cy:0},
  consola:()=>retrato()?{c:V3(4.75,2.35,0),p:.12,w:6.2,h:6,rh:.46,cy:.44,par:.6}:{c:V3(4.75,2.45,0),g:-.06,p:.1,w:6.8,h:6.3,cx:.30,cy:.26,rw:.6,rh:.72},
  pc:()=>retrato()?{c:V3(-6.45,2.9,0),p:.1,w:5.4,h:5.6,rh:.46,cy:.44,par:.6}:{c:V3(-6.35,2.95,0),g:.06,p:.1,w:6.4,h:6.1,cx:.30,cy:.26,rw:.6,rh:.72},
  portatil:()=>retrato()?{c:AIRE.p,p:0,w:2.6,h:3.5,rh:.45,cy:.45,par:.5}:{c:AIRE.p,g:0,p:0,w:4.4,h:3.5,cx:.28,cy:.25,rw:.6,rh:.7},
  ranura:()=>({c:V3(4.45,1.9,1.4),g:.32,p:.38,w:6.2,h:4.8,cx:0,cy:0,par:.3}),
  disco:()=>({c:V3(-5.0,1.3,.6),g:.34,p:.3,w:5,h:3.6,par:.3}),
  dentroTele:()=>pantallaToma('tv_pantalla',4.2,2.6),
  dentroPc:()=>({...pantallaToma('pc_pantalla',3.6,2.42),cubre:0,rh:retrato()?.5:.86,rw:.97,cy:retrato()?.3:.06}),
  dentroPor:()=>({c:AIRE.p.clone().add(giroPor?V3(0,0,.1):V3(0,.33,.1)),g:0,p:0,w:giroPor?2.7:1.7,h:giroPor?1.75:2.75,rh:.97,rw:.97,par:0}),
  cajon:i=>()=>{const c=O.cajones[i].position;return retrato()?{c:V3(c.x*.6-.3,c.y*.6+.9,1.3),p:.34,w:4.6,h:5,rh:.6,cy:.1}:{c:V3(c.x*.7,c.y*.6+.9,1.3),g:-.2,p:.34,w:9,h:6,cy:.05}},
};
const pantallaToma=(n,w,h)=>{const m=nodos[n];m.updateWorldMatrix(true,false);const c=m.getWorldPosition(V3()),d=V3(0,0,1);const q=m.getWorldQuaternion(new THREE.Quaternion());d.set(0,1,0).applyQuaternion(q);return{c,g:Math.atan2(d.x,d.z),p:Math.asin(lim(d.y,-1,1)),w,h,cubre:1,par:0}};
// La portátil vive en su base o en el aire
const AIRE={p:V3(8.6,5.4,5.6)};let giroPor=0;const por={b:null,q0:null,p0:null,aire:new Muelle(0,85,15),giro:new Muelle(0,110,15),sal:new Muelle(0,200,15)};
const qz=new THREE.Quaternion(),qx=new THREE.Quaternion().setFromAxisAngle(V3(1,0,0),Math.PI/2),qf=new THREE.Quaternion(),eu=new THREE.Euler();
function pasoPor(dt,t){const b=por.b,a=por.aire.paso(dt),g=por.giro.paso(dt);por.sal.paso(dt);const k=lim(a,0,1.1);b.position.lerpVectors(por.p0,AIRE.p,k);b.position.y+=Math.sin(lim(a)*Math.PI)*.5+por.sal.x*.28+Math.sin(t*1.3)*.03*lim(a)*(est.v==='jugar'?0:1);
  const f=est.v==='jugar'||est.v==='paso'?0:1;eu.set(-my*.12*f,mx*.2*f,0);qf.setFromEuler(eu);qz.setFromAxisAngle(V3(0,0,1),g*Math.PI/2);qf.multiply(qz).multiply(qx);b.quaternion.slerpQuaternions(por.q0,qf,lim(a));if(Math.abs(por.aire.v)>.01||Math.abs(por.sal.v)>.01)W.pideSombra()}

// ───── Puntero
let mx=0,my=0,px=0,py=0,abajo=null,arr=false;const ray=new THREE.Raycaster(),p2=new THREE.Vector2();
const zonas=[];const zona=(n,x,y,z,w,h,d,rot=0)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d));m.position.set(x,y,z);m.rotation.y=rot;m.updateMatrixWorld();m.userData.n=n;zonas.push(m);return m};
zona('consola',4.75,2.5,-1.5,5.9,5,3.6,-.07);zona('consola',4.45,.5,2,3.8,1,2.6);zona('consola',7.3,.25,2.9,2.8,.6,1.6);zona('pc',-6.5,2.8,-1.5,5,5.4,4.3,.1);zona('pc',-6.5,.3,2.35,4.8,.7,2,.1);zona('pc',-3.35,.2,2.6,2,.5,2);zona('portatil',9.35,2,1.2,2.1,4.2,1.6);zona('flexo',8.6,7,.9,2.6,2.2,2.4);zona('flexo',10.9,3,-1.8,1,5.6,1);
const zonasCajon=[];
function bajo(){p2.set(px,py);ray.setFromCamera(p2,cam);const h=ray.intersectObjects([...zonas,...zonasCajon],false)[0];return h?h.object.userData:null}
let sobre=null;const rot=$('#rotulo');const NOM={consola:'Consola',pc:'PC',portatil:'Portátil'};
function ponSobre(s){const k=s?s.n+(s.i??''):'';if(k===(sobre?sobre.n+(sobre.i??''):''))return;sobre=s;W.lienzo.style.cursor=s?'pointer':'';por.sal.o=s?.n==='portatil'&&est.v==='casa'?1:0;O.cajones.forEach((c,i)=>{if(!c.userData.abierto)c.userData.ab.o=s?.n==='cajon'&&s.i===i?.42:0});
  if(s&&est.v!=='intro'){if(s.n==='cajon'){son.paso(s.i,-.05);rot.innerHTML=`${MODELOS[s.i].n}<b>${O.cajones[s.i].userData.n}</b>`}else if(s.n==='flexo')rot.textContent=luz.noche>.5?'Día':'Noche';else{rot.innerHTML=`${NOM[s.n]}<b>${TOTAL[s.n]}</b>`;if(s.n==='consola'&&est.v==='casa')zapear(true);if(s.n==='pc')P.pulsaTecla();if(s.n==='portatil')son.roce(.7)}}
  rot.classList.toggle('v',!!s&&!TACTIL)}
const L=W.lienzo;
addEventListener('pointermove',e=>{mx=e.clientX/tam.w*2-1;my=e.clientY/tam.h*2-1;if(e.target===L||abajo){px=mx;py=-my}if(!TACTIL)rot.style.transform=`translate(${Math.min(e.clientX+18,tam.w-rot.offsetWidth-10)}px,${Math.max(8,e.clientY-46)}px)`;
  if(abajo){const dx=e.clientX-abajo.x;if(Math.abs(dx)>7)abajo.mov=true;if(abajo.mov){if(est.v==='ver'){const u=tam.w*(retrato()?.46:.10);const n=lim(abajo.i-dx/u,-.35,ST.juegos.length-.65);ST.pos.o=n;ST.pos.x=n;ST.pos.v=0;abajo.vel=abajo.vel*.6+(-(e.clientX-abajo.ux)/u)*.4;abajo.ux=e.clientX;if(S.ponerIdx(Math.round(n)))enfocar()}
      else if(est.v==='casa'&&retrato()){K.est.c.x=lim(abajo.cx-dx*.017,-7,9.6)}}}
  else if(e.target===L)mirarBajo();else ponSobre(null)});
function mirarBajo(){if(est.v==='ver'&&!TACTIL){const i=S.tocada(px,py);ST.sobre=i??-1;if(i!==null){ponSobre(null);L.style.cursor='pointer';return}const z=bajo();ponSobre(z&&(z.n==='cajon'||z.n==='flexo'||z.n===est.ap)?z:null);if(z?.n===est.ap)rot.classList.remove('v')}else if(est.v==='casa')ponSobre(bajo())}
L.addEventListener('pointerdown',e=>{despertar();px=e.clientX/tam.w*2-1;py=1-e.clientY/tam.h*2;abajo={x:e.clientX,ux:e.clientX,i:ST.pos.x,vel:0,cx:K.est.c.x};L.setPointerCapture(e.pointerId)});
L.addEventListener('pointerup',e=>{const a=abajo;abajo=null;if(!a)return;if(a.mov){if(est.v==='ver'){const n=lim(Math.round(ST.pos.x+a.vel*3.2),0,ST.juegos.length-1);if(S.ponerIdx(n))enfocar();ST.pos.o=n}else if(est.v==='casa'&&retrato()){const xs=Object.entries(PUNTOS).sort((p,q)=>Math.abs(p[1].x-K.est.c.x)-Math.abs(q[1].x-K.est.c.x));irPunto(xs[0][0])}return}pulsar()});
L.addEventListener('pointercancel',()=>abajo=null);
function pulsar(){if(est.ocupado)return;if(est.v==='casa'){const s=bajo();if(!s)return;if(s.n==='cajon')abrirCajon(s.i);else if(s.n==='flexo')conmutaLuz();else abrir({tipo:s.n});if(TACTIL)ponSobre(null)}
  else if(est.v==='ver'){const i=S.tocada(px,py);if(i!==null){if(i===ST.i)jugar();else{S.ponerIdx(i);ST.pos.o=i;enfocar()}return}const s=bajo();if(!s)return;if(s.n==='cajon')abrirCajon(s.i);else if(s.n==='flexo')conmutaLuz();else if(s.n===est.ap)jugar()}}
let ru=0;addEventListener('wheel',e=>{if(est.v!=='ver'||$('#busca').open)return;ru+=Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY;while(Math.abs(ru)>46){const s=Math.sign(ru);ru-=s*46;if(S.mover(s))enfocar()}},{passive:true});

// ───── Día / noche
let porLuz=null;function conmutaLuz(v){const d=v??(luz.noche>.5?0:1);son.luz(d);const a=luz.noche;porLuz=d;localStorage.setItem('gb-luz',d);anim(d?.75:.6,k=>{luz.noche=mix(a,d,k);W.pideSombra()},E.sale);rot.classList.remove('v');cuerpo.classList.toggle('osc',!!d)}
// ───── Zapeo en reposo
let zap=0;const conV=JUEGOS.filter(j=>j.video),conM=JUEGOS.filter(j=>j.movil&&j.videoM);const azar=a=>a[Math.random()*a.length|0];
function zapear(sonar){zap=5.2;const j=azar(conV);P.tele.poner(j);if(sonar){son.canal();anim(.25,k=>{const m=nodos.tv_mando1;m.rotation.z=mandoA+k*.6},E.sale).then(()=>mandoA=nodos.tv_mando1.rotation.z)}}let mandoA=0,zapP=2;

// ───── Navegación
const tipoFicha=j=>est.filtro.tipo==='portatil'?'tarjeta':j.aparato==='pc'?'disquete':'cartucho';
const aparatoDe=j=>est.filtro.tipo==='portatil'?'portatil':j.aparato;
async function abrirCajon(i){const c=O.cajones[i];if(est.ocupado)return;est.ocupado=true;ponSobre(null);O.cajones.forEach(o=>{if(o.userData.abierto&&o!==c)cerrarCajon(o)});vista('paso');ST.vis.o=0;c.userData.abierto=true;c.userData.ab.o=1.95;son.cajon(1,-.05);W.pideSombra(1.5);await K.ir(T.cajon(i),quieto?.1:.62,E.sale);est.ocupado=false;abrir({tipo:'modelo',id:MODELOS[i].id},0,c.getWorldPosition(V3()).add(V3(0,.3,1.4)))}
const cerrarCajon=o=>{o.userData.abierto=false;o.userData.ab.o=0;son.cajon(0,-.05);W.pideSombra(1)};
function abrir(f,i=0,origen=null){est.filtro=f;const js=lista(f);if(f.tipo!=='modelo')O.cajones.forEach(o=>o.userData.abierto&&cerrarCajon(o));if(f.tipo==='portatil'){por.aire.o=1;son.viento(.6)}else por.aire.o=0;S.llenar(js,tipoFicha,i,origen);ST.vis.o=1;ST.sobre=-1;est.v='ver';vista('ver');est.ap=null;son.coge();pintaMini();enfocar(true)}
function enfocar(primera){const j=ST.juegos[ST.i];if(!j)return;const ap=aparatoDe(j);if(ap!==est.ap){est.ap=ap;K.ir(T[ap],primera?1.05:.9);if(ap==='portatil'){P.por.on=1}if(!primera)son.viento(.5)}
  if(ap==='consola'){P.tele.on=1;P.tele.poner(j);son.canal();if(P.term.j)P.terminal(null)}else if(ap==='pc'){P.pc.on=1;P.terminal(j);son.canal()}else{giroPor=j.movil==='h'?1:0;por.giro.o=giroPor;P.por.u.giro.value=giroPor;P.por.poner(j,!giroPor);son.canal()}
  ficha(j);history.replaceState(null,'','#/'+j.id)}
const F={m:$('#modelo'),c:$('#cuenta'),t:$('#titulo'),s:$('#sub'),x:$('#texto'),j:$('#jugar'),k:$('#cambio'),r:$('#repo'),q:$('#qr')};
function ajusta(){const e=F.t;e.style.fontSize='';let z=parseFloat(getComputedStyle(e).fontSize);const alto=retrato()?1.05:2.1;while(z>20&&(e.scrollWidth>e.clientWidth+1||e.scrollHeight>z*alto+4)){z-=2;e.style.fontSize=z+'px'}}
function ficha(j){const f=$('#ficha');f.classList.remove('cambia');void f.offsetWidth;f.classList.add('cambia');f.style.setProperty('--c',j.mod.c);f.style.setProperty('--ct',j.mod.t);F.m.textContent=j.modelo+(j.con?` · ${j.con}`:'');F.c.textContent=`${ST.i+1} / ${ST.juegos.length}`;F.t.textContent=j.titulo;ajusta();F.s.textContent=j.sub;F.x.textContent=j.texto;F.j.textContent=j.roto?'Averiado':est.ap==='pc'?'Abrir':'Jugar';F.j.disabled=j.roto;F.r.href=j.repo;
  const otro=est.ap==='portatil'?'consola':j.movil?'portatil':'';F.k.hidden=!otro;F.k.textContent=otro==='portatil'?'En la portátil':'En la consola';F.k.onclick=()=>{const js=lista({tipo:otro});abrir({tipo:otro},js.indexOf(j))};
  const q=est.ap==='portatil'&&!TACTIL;F.q.classList.toggle('v',q);if(q){const c=qrcode(0,'M');c.addData(j.url);c.make();const n=c.getModuleCount();let d='';for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(c.isDark(y,x))d+=`M${x} ${y}h1v1h-1z`;F.q.innerHTML=`<svg viewBox="0 0 ${n} ${n}" shape-rendering="crispEdges" role="img" aria-label="Código QR"><path d="${d}"/></svg><span>En tu móvil</span>`}
  $('#ant').disabled=ST.i===0;$('#sig').disabled=ST.i===ST.juegos.length-1;document.title=`${j.titulo} · GAVILANBE`}
function aCasa(){if(est.v!=='ver'||est.ocupado)return;est.v='casa';vista('casa');ST.vis.o=0;ST.juegos=[];S.llenar([],tipoFicha);por.aire.o=0;giroPor=0;por.giro.o=0;P.por.u.giro.value=0;O.cajones.forEach(o=>o.userData.abierto&&cerrarCajon(o));if(P.pc.on)P.terminal(null);son.viento(.6);K.ir(T.casa,1.15);zap=2.5;zapP=1;history.replaceState(null,'',location.pathname+location.search);document.title='GAVILANBE';W.pideSombra(2)}
function irPunto(n){puntoCasa=n;K.ir(T.casa,.55,E.sale)}

// ───── Jugar
const J=$('#juego'),MA=$('#marco'),EX=$('#expulsar');let fuera=null,cierraT=0;
const ranuraP=()=>{const r=nodos.ranura;return{p:r.getWorldPosition(V3()),q:r.getWorldQuaternion(new THREE.Quaternion())}};
async function vuela(f,p1,q1,e1,s,arco=.6){const p0=f.position.clone(),q0=f.quaternion.clone(),e0=f.scale.x;await anim(s,k=>{f.position.lerpVectors(p0,p1,k);f.position.y+=Math.sin(k*Math.PI)*arco;f.quaternion.slerpQuaternions(q0,q1,k);f.scale.setScalar(mix(e0,e1,k));W.pideSombra()},E.entrasale)}
async function jugar(){if(est.v!=='ver'||est.ocupado)return;const f=S.actual();if(!f)return;const j=ST.juegos[ST.i];if(j.roto){ST.pos.v+=5;son.roce();return}est.ocupado=true;est.v='paso';quiereSalir=false;history.pushState({j:j.id},'','#/'+j.id+'/jugar');vista('paso');ponSobre(null);despertar();son.coge();ST.fuera=f;fuera={f,j,ap:est.ap};escena.attach(f);W.pideSombra(3);
  if(est.ap==='consola'){const r=ranuraP();K.ir(T.ranura,.7);await vuela(f,r.p.clone().add(V3(0,1.75,0)),r.q,1,.62);await espera(.05);son.mete();const y0=f.position.y,y1=r.p.y+.5;await anim(.15,k=>{f.position.y=mix(y0,y1,k);W.pideSombra()},E.entra);K.est.golpe=1;est.dentro=j;await anim(.2,k=>{f.position.y=y1+Math.sin(k*Math.PI*2)*.035*(1-k)},E.lin);nodos.con_boton.position.y-=.04;
    P.tele.u.ruido.value=1.4;P.tele.u.enc.value=0;son.tubo();ponerJuego(j);anim(.3,k=>{f.position.y=mix(y1,r.p.y-.36,k);W.pideSombra()},E.entrasale).then(()=>son.encaje(.5,.2));await K.ir(T.dentroTele,1.05,k=>k*k*(3-2*k));destella()}
  else if(est.ap==='pc'){const q=new THREE.Quaternion().setFromEuler(new THREE.Euler(0,.1,0)).multiply(new THREE.Quaternion().setFromAxisAngle(V3(1,0,0),-Math.PI/2));const d=V3(-Math.sin(.1),0,-Math.cos(.1)),b=V3(-4.98,.79,.40);K.ir(T.disco,.7);await vuela(f,b.clone().addScaledVector(d,-1.5),q,.9,.62,.4);son.disquetera();const p0=f.position.clone(),p1=b.clone().addScaledVector(d,.52);await anim(.3,k=>{f.position.lerpVectors(p0,p1,k);W.pideSombra()},E.entrasale);K.est.golpe=.6;est.dentro=j;await espera(.25);P.terminal(j);await K.ir(T.dentroPc,.95);est.v='jugar';est.enPc=true;J.hidden=false;J.classList.add('en3d');MA.innerHTML='';MA.style.cssText='display:none';barraPC(j);muestraExp();est.ocupado=false;return finEntrada()}
  else{K.ir(T.dentroPor,1.25);const top=giroPor?V3(-1.78,0,-.03):V3(0,1.78,-.03);const q=new THREE.Quaternion().setFromAxisAngle(V3(0,0,1),giroPor*Math.PI/2);const p1=AIRE.p.clone().add(top);await vuela(f,p1.clone().addScaledVector(top,.5),q,.95,.6,.2);son.mete();const p0=f.position.clone();await anim(.15,k=>f.position.lerpVectors(p0,p1,k),E.entra);por.b.attach(f);K.est.golpe=.5;est.dentro=j;P.por.u.ruido.value=1;await espera(.5);if(TACTIL||retrato()){ponerJuego(j)}else ponerJuego(j,true)}
  est.v='jugar';est.ocupado=false;muestraExp();finEntrada()}
let quiereSalir=false;const finEntrada=()=>{if(quiereSalir){quiereSalir=false;salir()}};
function destella(){W.fin.u.ab.value=.05;anim(.5,k=>W.fin.u.ab.value=.05*(1-k),E.sale)}
function ponerJuego(j,en3d=false){J.hidden=false;J.classList.toggle('en3d',en3d);J.classList.remove('v');MA.style.cssText='';const f=document.createElement('iframe');f.allow='autoplay; fullscreen; gamepad; accelerometer; gyroscope; clipboard-write';f.allowFullscreen=true;f.title=j.titulo;f.src=j.url;MA.replaceChildren(f);const t0=performance.now();let ya=false;const ver=async()=>{if(ya)return;ya=true;const m=1500-(performance.now()-t0);if(m>0)await new Promise(r=>setTimeout(r,m));if(f.isConnected){J.classList.add('v');f.focus();cierraT=performance.now()+500;P.tele.parar(1);P.por.parar(1);if(en3d)P.por.u.br.value=0}};f.onload=ver;setTimeout(ver,7000);if(en3d)colocaMarco()}
function colocaMarco(){const f=MA.querySelector('iframe');if(!f||!J.classList.contains('en3d'))return;const m=nodos.por_pantalla;m.updateWorldMatrix(true,false);const b=m.geometry.boundingBox||(m.geometry.computeBoundingBox(),m.geometry.boundingBox);let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const X of[b.min.x,b.max.x])for(const Z of[b.min.z,b.max.z]){const v=V3(X,b.max.y,Z).applyMatrix4(m.matrixWorld).project(cam);const a=(v.x+1)/2*tam.w,c=(1-v.y)/2*tam.h;x0=Math.min(x0,a);x1=Math.max(x1,a);y0=Math.min(y0,c);y1=Math.max(y1,c)}
  const w=x1-x0,h=y1-y0,W0=giroPor?760:390,H0=W0*h/w;Object.assign(MA.style,{left:x0+'px',top:y0+'px',width:w+'px',height:h+'px',borderRadius:Math.min(w,h)*.05+'px'});Object.assign(f.style,{width:W0+'px',height:H0+'px',transform:`scale(${w/W0})`})}
let recT;function muestraExp(){EX.classList.remove('rec');clearTimeout(recT);recT=setTimeout(()=>{if(est.v==='jugar'&&!est.enPc)EX.classList.add('rec')},2600)}
function barraPC(j){const d=document.createElement('div');d.id='bpc';d.innerHTML=`<button class="cp">Copiar comandos</button><a class="sec" target="_blank" rel="noopener" href="${j.repo}">Abrir en GitHub</a>`;J.append(d);d.querySelector('.cp').onclick=async e=>{await navigator.clipboard.writeText(P.comandosDe(j).join('\n')).catch(()=>{});son.boton();e.target.textContent='Copiado';setTimeout(()=>e.target.textContent='Copiar comandos',1500)}}
async function salir(){if(est.v!=='jugar'||est.ocupado)return;est.ocupado=true;const{f,ap}=fuera;est.v='paso';vista('paso');J.classList.remove('v');son.apaga();$('#bpc')?.remove();est.enPc=false;P.tele.parar(0);P.por.parar(0);P.por.u.br.value=1;if(MA.querySelector('iframe'))await new Promise(r=>setTimeout(r,260));J.hidden=true;MA.replaceChildren();
  escena.attach(f);est.dentro=null;if(ap==='consola')nodos.con_boton.position.y=botonY;const v=K.ir(T[ap],.95);await espera(.3);son.saca();if(ap==='consola'){const y=f.position.y;await anim(.22,k=>{f.position.y=y+k*1.9;W.pideSombra()},E.sale)}else if(ap==='pc'){const p=f.position.clone();await anim(.25,k=>{f.position.set(p.x+.1*k,p.y,p.z+1.3*k);W.pideSombra()},E.sale)}
  ST.vis.o=1;est.v='ver';vista('ver');S.vuelve(f);if(ap==='pc')P.terminal(ST.juegos[ST.i]);fuera=null;W.pideSombra(1);await v;est.ocupado=false;L.focus()}
EX.onclick=()=>{if(est.ocupado&&est.v==='paso'){quiereSalir=true;return}history.state?.j?history.back():salir()};addEventListener('popstate',()=>{if(est.v==='jugar'&&!est.ocupado)salir();else if(est.v==='paso'&&fuera)quiereSalir=true});
$('#jugar').onclick=jugar;const mv=d=>{despertar();if(S.mover(d))enfocar()};$('#ant').onclick=()=>mv(-1);$('#sig').onclick=()=>mv(1);$('#marca').onclick=aCasa;

// ───── Barra, muelle y búsqueda
const MU=[['pc','PC','M3 4h18v12H3zM9 20h6M12 16v4'],['todos','Catálogo','M4 4h16v16H4zM4 9.300h16M4 14.700h16M9.300 4v16M14.700 4v16'],['consola','Consola','M3 9h18v9H3zM8 9V5h8v4M15 14h3'],['portatil','Portátil','M7 2.500h10v19H7zM10 6h4v6h-4zM10.500 16.500h.01M13.500 17.500h.01']];
$('#muelle').innerHTML=MU.map(([k,n,d])=>`<button data-k="${k}"><svg viewBox="0 0 24 24"><path d="${d}"/></svg>${n}<em>${TOTAL[k]}</em></button>`).join('');
$('#muelle').onclick=e=>{const b=e.target.closest('button');if(!b||est.v!=='casa'||est.ocupado)return;despertar();son.boton();abrir({tipo:b.dataset.k},0,b.dataset.k==='todos'?V3(-.75,2.5,2):null)};
if(!TACTIL)$('#muelle').onpointerover=e=>{const k=e.target.closest('button')?.dataset.k;if(k==='portatil')por.sal.o=1;else por.sal.o=0};
$('#mini').innerHTML=MODELOS.map((m,i)=>`<button style="--x:${m.c==='#292B38'?'#4b4f66':m.c}" aria-label="${m.n}" data-i="${i}"></button>`).join('');$('#mini').onclick=e=>{const i=e.target.dataset.i;if(i===undefined||est.ocupado)return;const m=MODELOS[i];if(est.filtro.id===m.id){son.boton();abrir({tipo:'todos'})}else abrirCajon(+i)};
const pintaMini=()=>{const f=est.filtro.tipo==='modelo';$('#mini').classList.toggle('f',f);[...$('#mini').children].forEach((b,i)=>b.classList.toggle('on',f&&MODELOS[i].id===est.filtro.id))};
$('#luzb').onclick=()=>{despertar();conmutaLuz()};const pm=()=>cuerpo.classList.toggle('mudo',estaMudo());pm();$('#sonb').onclick=()=>{despertar();silenciar(!estaMudo());pm();if(!estaMudo())son.boton()};
const D=$('#busca'),q=$('#q'),res=$('#res');const nor=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();let rs=[],ri=0;
function buscar(){const s=nor(q.value.trim());rs=JUEGOS.map(j=>{const t=nor(j.titulo+' '+j.sub),k=!s?1:t.startsWith(s)?4:t.includes(s)?3:nor(j.id+' '+j.modelo).includes(s)?2:nor(j.texto).includes(s)?1:0;return[k,j]}).filter(r=>r[0]).sort((a,b)=>b[0]-a[0]).slice(0,s?14:83).map(r=>r[1]);ri=0;res.innerHTML=rs.map((j,i)=>`<button data-i="${i}" class="${i?'':'on'}"><img loading="lazy" src="${B+j.foto}" alt=""><b>${j.titulo}</b><span style="background:${j.mod.c};color:${j.mod.t}">${j.modelo}</span></button>`).join('')}
function abreBusca(c=''){if(est.ocupado||!['casa','ver'].includes(est.v))return;q.value=c;buscar();D.showModal();q.focus();son.roce()}$('#buscar').onclick=()=>{despertar();abreBusca()};q.oninput=buscar;const elige=i=>{const j=rs[i];if(!j)return;D.close();son.boton();const f={tipo:'todos'};abrir(f,JUEGOS.indexOf(j))};res.onclick=e=>{const b=e.target.closest('button');if(b)elige(+b.dataset.i)};D.onclick=e=>{if(e.target===D)D.close()};
D.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Enter'){e.preventDefault();elige(ri)}else if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();ri=lim(ri+(e.key==='ArrowDown'?1:-1),0,rs.length-1);[...res.children].forEach((b,i)=>b.classList.toggle('on',i===ri));res.children[ri]?.scrollIntoView({block:'nearest'})}});
addEventListener('keydown',e=>{if(D.open||e.metaKey||e.ctrlKey||e.altKey)return;const enBoton=/BUTTON|A/.test(document.activeElement?.tagName);if(est.v==='intro'){if((e.key==='Enter'||e.key===' ')&&!$('#entrar').hidden&&!enBoton)$('#entrar').click();return}
  if(est.v==='jugar'){if(e.key==='Escape')EX.click();return}if(est.v==='ver'){if(e.key==='ArrowRight'||e.key==='ArrowLeft'){mv(e.key==='ArrowRight'?1:-1);e.preventDefault()}else if(e.key==='Enter'&&!enBoton)jugar();else if(e.key==='Escape')aCasa()}
  if(/^[\p{L}\p{N}]$/u.test(e.key)&&['casa','ver'].includes(est.v)){e.preventDefault();abreBusca(e.key)}});
// Lista accesible y para buscadores
$('#lista').innerHTML='<h2>Todos los juegos</h2><ul>'+JUEGOS.map(j=>`<li><a tabindex="-1" href="${j.url||j.repo}">${j.titulo}</a> — ${j.modelo}</li>`).join('')+'</ul>';

// ───── Arranque: nueve bloques caen, dicen el nombre, saltan y se vuelven gavilán
const ciclo=new THREE.Group();let fondoM;function hacerCiclo(){const z=5.6,y=-.02,pts=[[z+16,y],[z+1.6,y]];for(let i=1;i<=14;i++){const a=i/14*Math.PI/2;pts.push([z+1.6-Math.sin(a)*1.6,y+1.6-Math.cos(a)*1.6])}pts.push([z,30]);const po=[],ix=[];pts.forEach(([a,b],i)=>{po.push(-60,b,a,60,b,a);if(i)ix.push(i*2-2,i*2-1,i*2,i*2-1,i*2+1,i*2)});const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(po,3));g.setIndex(ix);g.computeVertexNormals();
  fondoM=new THREE.MeshStandardMaterial({color:'#E9DCC6',roughness:1,side:THREE.DoubleSide,envMapIntensity:.9});fondoM.onBeforeCompile=s=>{s.uniforms.uR=fondoM.userData.r;s.uniforms.uA=fondoM.userData.a;s.uniforms.uO=fondoM.userData.o;s.fragmentShader='uniform float uR,uA;uniform vec2 uO;\n'+s.fragmentShader.replace('#include <clipping_planes_fragment>','if(length((gl_FragCoord.xy-uO)*vec2(1.,1.)/uA)<uR)discard;')};fondoM.userData={r:{value:0},a:{value:1},o:{value:new THREE.Vector2()}};const m=new THREE.Mesh(g,fondoM);m.receiveShadow=true;m.frustumCulled=false;ciclo.add(m);escena.add(ciclo)}
const Z0=8.2;const lugar=i=>{if(retrato()){const c=i%3,r=i/3|0;return V3((c-1)*1.3,.57+(2-r)*1.16,Z0)}return V3((i-4)*1.26,.57,Z0)};
async function intro(rapido){luz.intro=1;const bl=O.bloques;W.fijos.visible=W.sueltos.visible=false;W.ventana.visible=false;O.cajones.forEach(c=>c.visible=false);hacerCiclo();cuerpo.classList.toggle('osc',luz.noche>.5);if(luz.noche>.5)fondoM.color.set('#33447C');
  const tA=()=>retrato()?{c:V3(0,2.1,Z0),p:.1,w:4.9,h:6,cy:.06}:{c:V3(0,.95,Z0),p:.12,w:12.9,h:5,cy:.04};K.corta(tA);
  bl.forEach((b,i)=>{escena.add(b);b.position.copy(lugar(i)).setY(12);b.rotation.set(0,Math.PI,0)});est.v='intro';vista('intro');
  const orden=retrato()?[6,7,8,3,4,5,0,1,2]:[0,1,2,3,4,5,6,7,8];await Promise.all(orden.map(async(i,k)=>{const b=bl[i],p=lugar(i),g0=((i*37)%7-3)*.09;await espera(.12+k*.105);await anim(.34,t=>{b.position.y=mix(8,p.y,t);b.rotation.z=g0*(1-t);W.pideSombra()},t=>t*t);son.bloque(i,.9,(i-4)*.15);K.est.golpe=.35;await anim(.42,t=>{const r=Math.exp(-t*5);b.position.y=p.y+Math.abs(Math.sin(t*9))*.22*r*(1-t);b.rotation.z=-g0*.6*Math.sin(t*12)*r*(1-t);b.scale.set(1+.07*r*Math.cos(t*16),1-.09*r*Math.cos(t*16),1);W.pideSombra()},E.lin);b.scale.setScalar(1);b.position.copy(p);b.rotation.set(0,Math.PI,0)}));
  if(!rapido){const e=$('#entrar');e.hidden=false;await new Promise(r=>{let ya=0;e.onclick=()=>{if(ya++)return;e.hidden=true;despertar();r()};L.addEventListener('pointerup',()=>est.v==='intro'&&e.onclick(),{once:true})})}
  // salto y giro: de letras a gavilán
  const cara=i=>V3(((i%3)-1)*1.2,2.2+(1-(i/3|0))*1.2,Z0+.4);son.viento(1);K.ir(()=>({c:V3(0,2.2,Z0+.4),p:.02,w:5.6,h:5.6,rh:.84}),.95);
  await Promise.all(bl.map(async(b,i)=>{const p0=b.position.clone(),p1=cara(i);await espera(.03*i);son.bloque(i,.35,(i-4)*.15);await anim(.72,k=>{const t=k;b.position.lerpVectors(p0,p1,E.entrasale(t));b.position.y+=Math.sin(t*Math.PI)*1.1;b.position.z+=Math.sin(t*Math.PI)*(1+i%3*.5);b.rotation.set(Math.sin(t*Math.PI)*.5,Math.PI+Math.PI*E.entrasale(t),0);W.pideSombra()},E.lin);b.rotation.set(0,0,0);son.encaje(.5,(i%3-1)*.4)}));
  son.acorde();K.est.golpe=1.3;destella();anim(.5,k=>bl.forEach((b,i)=>{const u=Math.sin(k*Math.PI)*.14*(1-k);b.position.copy(cara(i)).add(V3(((i%3)-1)*u,(1-(i/3|0))*u,u))}),E.lin);await espera(.35);O.parpadear(9);await espera(.55);
  // se abre el telón
  luz.intro=0;W.fijos.visible=W.sueltos.visible=true;W.ventana.visible=true;O.cajones.forEach(c=>c.visible=true);W.pideSombra(3);await new Promise(requestAnimationFrame);const diag=Math.hypot(tam.w,tam.h)*tam.pr;fondoM.userData.o.value.set(tam.w*tam.pr/2,tam.h*tam.pr/2);son.viento(1.2);
  const vuelo=K.ir(T.casa,quieto?.3:1.9,E.entrasale);const ab=anim(1.05,k=>{fondoM.userData.r.value=k*diag*.62},E.entra).then(()=>{ciclo.removeFromParent();fondoM.dispose()});
  await espera(.35);await Promise.all(bl.map(async(b,i)=>{await espera(i*.06);const c=O.cajones[i];escena.attach(b);const p0=b.position.clone(),p1=c.position.clone().add(V3(0,0,0));await anim(.8,k=>{b.position.lerpVectors(p0,V3(p1.x,p1.y,p1.z+(1-k)*1.2),k);W.pideSombra()},E.entrasale);son.encaje(.8,(i%3-1)*.2);c.attach(b);b.position.set(0,0,0);b.rotation.set(0,0,0);c.userData.ab.v=-2.2}));
  P.tele.on=1;son.tubo();zapear();setTimeout(()=>{P.pc.on=1},260);setTimeout(()=>{P.por.on=1;P.por.poner(azar(conM.filter(j=>j.movil==='v')),true)},480);await vuelo;est.v='casa';vista('casa')}
function sinIntro(){O.bloques.forEach((b,i)=>O.cajones[i].add(b));K.corta(T.casa);P.tele.on=P.pc.on=P.por.on=1;zapear();P.por.poner(azar(conM.filter(j=>j.movil==='v')),true);est.v='casa';vista('casa');W.pideSombra(2)}

// ───── Polvo en el rayo de sol
let polvo;function hacerPolvo(){const n=W.LIGERO?90:220,p=new Float32Array(n*3),s=new Float32Array(n);for(let i=0;i<n;i++){p[i*3]=(Math.random()-.5)*22;p[i*3+1]=Math.random()*9+.5;p[i*3+2]=Math.random()*8-3;s[i]=Math.random()}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('s',new THREE.BufferAttribute(s,1));polvo=new THREE.Points(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{t:{value:0},o:{value:1},r:{value:1}},vertexShader:'attribute float s;uniform float t,r;varying float a;void main(){vec3 p=position;p.x+=sin(t*.11+s*40.)*1.1;p.y+=sin(t*.09+s*70.)*.7;p.z+=cos(t*.1+s*20.)*.8;vec4 m=modelViewMatrix*vec4(p,1.);a=(.35+.65*sin(t*.6+s*60.)*sin(t*.6+s*60.))*smoothstep(4.,9.,-m.z);gl_Position=projectionMatrix*m;gl_PointSize=r*(28.+46.*s)/-m.z;}',fragmentShader:'uniform float o;varying float a;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(vec3(1.,.9,.72)*a*o*.34*smoothstep(.5,.1,d),1.);}'}));polvo.frustumCulled=false;escena.add(polvo)}
let agH,agM;function hacerReloj(){const e=nodos.reloj_eje;const h=(l,w,z)=>{const g=new THREE.BoxGeometry(w,l,.03);g.translate(0,l/2-.1,z);const m=new THREE.Mesh(g,W.material('noche'));m.castShadow=true;e.add(m);return m};agH=h(.6,.075,.02);agM=h(.88,.05,.05);const s=new THREE.Mesh(new THREE.CylinderGeometry(.07,.07,.09,20).rotateX(Math.PI/2),W.material('brasa'));e.add(s)}

// ───── Bucle
let ant=performance.now(),tt=0,proxAve=9,botonY=0,pausado=false;
function bucle(a){requestAnimationFrame(bucle);let dt=Math.min(.05,(a-ant)/1000);const real=(a-ant)/1000;ant=a;if(document.hidden)return;
  // con un juego a pantalla completa no se gasta nada en el escritorio
  const tapado=est.v==='jugar'&&J.classList.contains('v')&&!J.classList.contains('en3d')&&performance.now()>cierraT;if(tapado){avanzar(dt);return}
  tt+=dt;avanzar(dt);K.pasoCamara(dt,TACTIL?0:mx,TACTIL?0:my,tt);S.pasoEstante(dt,TACTIL?0:mx,TACTIL?0:my);P.pasoPantallas(dt,tt,est);if(por.b)pasoPor(dt,tt);
  for(const c of O.cajones){const u=c.userData,x=u.ab.x;u.ab.paso(dt);c.position.z=u.z0+u.ab.x;if(Math.abs(u.ab.x-x)>.0004)W.pideSombra()}
  if(est.v!=='intro'||O.bloques[0]?.rotation.y===0)O.mirar(TACTIL?Math.sin(tt*.7):mx,TACTIL?Math.sin(tt*.43)*.6:-my),O.parpadear(dt);
  if(est.v==='casa'){if((zap-=dt)<0)zapear();if((zapP-=dt)<0){zapP=6.4;P.por.poner(azar(conM.filter(j=>j.movil==='v')),true)}}
  if(agH){const d=new Date(),m=d.getMinutes()+d.getSeconds()/60;agM.rotation.z=-m/60*Math.PI*2;agH.rotation.z=-(d.getHours()%12+m/60)/12*Math.PI*2}
  if(luz.noche<.5&&est.v==='casa'){proxAve-=dt;if(proxAve<0&&!W.ave.visible&&!quieto){W.ave.visible=true;W.ave.userData.t=0}}
  if(W.ave.visible){const u=W.ave.userData;u.t+=dt/3.6;W.ave.position.set(mix(-11,11,u.t),Math.sin(u.t*2.6)*1.5-.6,8);W.ave.rotation.z=-Math.PI/2+Math.cos(u.t*2.6)*.25;const al=u.t>.3&&u.t<.62?.12:Math.sin(tt*9)*.75;u.a.rotation.y=-al;u.b.rotation.y=al;W.ave.scale.setScalar(1.25);W.pideSombra();if(u.t>=1){W.ave.visible=false;proxAve=22+Math.random()*25;W.pideSombra(.3)}}
  if(polvo){polvo.material.uniforms.t.value=tt;polvo.material.uniforms.o.value=(1-luz.noche)*(est.v==='intro'?0:1);polvo.material.uniforms.r.value=tam.h*tam.pr/900}
  W.luzYa();O.luzEtiquetas();W.pintar(tt);W.vigilar(real);if(est.v==='jugar'&&J.classList.contains('en3d')&&!est.enPc)colocaMarco()}
addEventListener('resize',()=>{W.medir();K.recolocar();W.pideSombra()});
const hora=new Date().getHours();luz.noche=QS.has('noche')?1:QS.has('dia')?0:hora<8||hora>=19?1:0;
W.medir();const cg=[...$('#carga').children];cg.forEach((c,i)=>c.style.transitionDelay=i*18+'ms');
W.cargar(k=>cg.forEach((c,i)=>c.classList.toggle('on',i<k*9))).then(async()=>{O.hacerBloques();O.hacerCajones(escena);O.cajones.forEach((c,i)=>{const m=zona('cajon',c.position.x,c.position.y,1.4,1.2,1.2,.6);m.userData.i=i;zonasCajon.push(zonas.pop())});P.hacerPantallas();por.b=nodos.portatil;por.p0=por.b.position.clone();por.q0=por.b.quaternion.clone();botonY=nodos.con_boton.position.y;hacerReloj();hacerPolvo();
  cuerpo.classList.toggle('osc',luz.noche>.5);R0();await document.fonts.load('900 40px Archivo');requestAnimationFrame(t=>{ant=t;bucle(t)});const h=decodeURIComponent(location.hash).match(/^#\/([^/]+)/)?.[1],j=JUEGOS.find(x=>x.id===h);if(QS.has('sinintro'))sinIntro();else await intro();if(j)abrir({tipo:'todos'},JUEGOS.indexOf(j));document.documentElement.dataset.listo='1'}).catch(e=>{console.error(e);$('#lista').classList.remove('oculto');cuerpo.classList.add('fallo')});
function R0(){W.R.compile(escena,cam)}
window.__gb={est,luz,K,S,P,W,abrir,abrirCajon,jugar,salir,aCasa,conmutaLuz,JUEGOS,mv,T};
