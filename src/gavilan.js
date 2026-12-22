// El gavilán: vive en el escritorio, mira lo que haces y te lleva los cartuchos.
import * as THREE from 'three';import {LIGERO,nodos,escena,pideSombra,bota,grupos} from './mundo.js';import {Muelle,lim,mix,E,anim,espera,PI,sin,cos,abs} from './util.js';import {son} from './sonido.js';import {plumas} from './efectos.js';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);let N={};
export const g={listo:false,pos:V(),dir:0,percha:'fichero',vuela:false,garra:null,dormido:0,humor:0,talla:1.3};
const m={sq:new Muelle(0,330,14),yaw:new Muelle(0,95,14),pit:new Muelle(0,95,14),rol:new Muelle(0,80,11),ala:new Muelle(0,150,17),cola:new Muelle(0,120,10),ceja:new Muelle(0,190,15),pico:new Muelle(0,420,22),gir:new Muelle(0,70,13),inc:new Muelle(0,80,13),ojo:new Muelle(1,500,34),pata:new Muelle(0,120,14)};
let fase=0,bate=0,prox=2,parp=3,quieto=0,objetivo=null,obT=0;
// Perchas: [x, y, z, hacia dónde mira]
export const PERCHAS={fichero:[.55,4.41,.35,.18],tele:[3.55,4.74,-1.35,-.3],pc:[-5.3,5.36,-1.35,.35],flexo:[10.85,.31,-1.2,-.5],mesa:[2.7,0,3.35,.1],libros:[-10.9,.75,1.7,.6]};
export function preparar(){const r=nodos.gavilan;N={r,c:nodos.g_cuerpo,k:nodos.g_cabeza,oD:nodos.g_ojoD,oI:nodos.g_ojoI,pD:nodos.g_pupD,pI:nodos.g_pupI,cD:nodos.g_cejaD,cI:nodos.g_cejaI,p:nodos.g_pico,q:nodos.g_mandi,aD:nodos.g_alaD,aI:nodos.g_alaI,t:nodos.g_cola,fD:nodos.g_pataD,fI:nodos.g_pataI};
  for(const n of Object.values(N)){n.userData.p=n.position.clone();n.userData.r=n.rotation.clone();n.rotation.order='YXZ'}N.pl={D:[0,1,2,3,4].map(i=>nodos['g_plumaD'+i]),I:[0,1,2,3,4].map(i=>nodos['g_plumaI'+i])};N.cola=[0,1,2].map(i=>nodos['g_cola'+i]);r.visible=false;r.scale.setScalar(g.talla);g.listo=true}
export function posar(n){const p=PERCHAS[n];g.percha=n;g.pos.set(p[0],p[1],p[2]);m.gir.pon(p[3]);g.vuela=false;N.r.visible=true}
export const mira=(v,s=1.4)=>{objetivo=v?v.clone():null;obT=s;quieto=0;if(g.dormido>.5)despierta()};
const despierta=()=>{g.dormido=0;m.sq.v+=2.4;m.ojo.o=1};
export function grazna(f=1){m.pico.v+=16*f;m.sq.v+=3*f;m.pit.v-=5*f;m.ceja.v-=5;son.graznido(f,lim(g.pos.x/11,-1,1));anim(.26,k=>{m.pico.o=sin(k*PI)*.62},E.lin)}
export async function susto(){quieto=0;if(g.vuela)return;grazna();m.ala.o=.85;bate=1;const y0=g.pos.y;plumas(g.pos.clone().add(V(0,.9,0)),5);await anim(.42,k=>{g.pos.y=y0+sin(k*PI)*.62;pideSombra()},E.lin);g.pos.y=y0;m.ala.o=0;bate=0;aterriza(.7)}
const aterriza=f=>{m.sq.v-=6.5*f;m.pit.v+=3.5*f;m.cola.v+=6*f;son.patas(lim(g.pos.x/11,-1,1));if(g.percha&&grupos[g.percha])bota(g.percha,{q:-.9*f,x:(Math.random()-.5)*.3*f,z:(Math.random()-.5)*.4*f});pideSombra(.6)};
let ficha=0;
// Vuelo con anticipación, arco y frenada
export async function vuelaA(fin,{s=.85,arco=1.4,mirar=null,percha=null,antic=.13,frena=true}={}){const id=++ficha;const p0=g.pos.clone(),p1=fin.isVector3?fin:V(...PERCHAS[fin]);const dx=p1.x-p0.x,dz=p1.z-p0.z;if(!g.vuela){m.sq.o=-.2;m.ala.o=.25;m.gir.o=Math.atan2(dx,dz+.001)*.8;await anim(antic,()=>{},E.lin);if(id!==ficha)return false;m.sq.o=0;m.sq.v+=5;plumas(p0.clone().add(V(0,.7,0)),2);if(grupos[g.percha])bota(g.percha,{y:-.0,q:-.5})}
  g.vuela=true;g.percha=percha;m.ala.o=1;bate=1;m.pata.o=1;son.aleteo(s,lim(p0.x/11,-1,1));let ant=p0.clone();
  await anim(s,k=>{if(id!==ficha)return;const e=k<.5?2*k*k:1-(-2*k+2)**2/2;g.pos.lerpVectors(p0,p1,e);g.pos.y+=sin(e*PI)*arco;const v=g.pos.clone().sub(ant);ant.copy(g.pos);m.gir.o=lim(Math.atan2(dx,dz+.001),-1.5,1.5)*(1-e*.75)+(mirar??0)*e*.75;m.inc.o=frena&&k>.72?-.55:mix(.85,.35,k);m.rol.o=-lim(dx*.05,-.4,.4)*sin(k*PI);if(k>.8)m.pata.o=0;pideSombra()},E.lin);
  if(id!==ficha)return false;m.inc.o=0;m.rol.o=0;m.gir.o=mirar??0;if(percha){g.vuela=false;m.ala.o=0;bate=0;aterriza(1)}return true}
export async function irA(n){if(g.percha===n&&!g.vuela)return;const p=PERCHAS[n];return vuelaA(n,{percha:n,mirar:p[3],s:.62+Math.hypot(p[0]-g.pos.x,p[1]-g.pos.y)*.045,arco:.7+abs(p[0]-g.pos.x)*.09})}
export const toca=ray=>{if(!N.r?.visible)return null;return ray.intersectObject(N.c,true)[0]||null};
let caricia=0;export function acaricia(d){caricia=Math.min(1,caricia+d);quieto=0}
const gestos=[()=>{m.yaw.o=.9;return 1.1},()=>{m.yaw.o=-.9;return 1.1},()=>{m.rol.o=.42;return 1.2},()=>{m.sq.o=.09;m.ala.o=.45;bate=.25;return .6},()=>{m.yaw.o=1.5;m.pit.o=.55;m.pico.o=.2;return 1.5},()=>{m.ceja.o=.8;m.pit.o=-.2;return 1},()=>{m.sq.v+=3.4;return .5},()=>{m.pata.o=.5;m.rol.o=-.15;return .9}];
const w=V(),q=new THREE.Quaternion();
export function paso(dt,t,mx,my,activo){if(!g.listo||!N.r.visible)return;quieto+=dt;
  if(!g.vuela){if(objetivo&&(obT-=dt)>0){w.copy(objetivo).sub(g.pos).y-=1.4;m.yaw.o=lim(Math.atan2(w.x,Math.max(.4,w.z))-m.gir.x,-1.5,1.5);m.pit.o=lim(-Math.atan2(w.y,Math.hypot(w.x,w.z)),-.6,.7);m.ceja.o=.4}
    else if(activo){objetivo=null;prox-=dt;if(prox<0){if(g.dormido<.5){m.yaw.o=m.pit.o=m.rol.o=m.ceja.o=m.sq.o=m.ala.o=m.pico.o=m.pata.o=0;bate=0;if(Math.random()<.55){prox=gestos[Math.random()*gestos.length|0]()}else prox=1.2+Math.random()*2.4}else prox=2}
      else if(quieto<6&&m.yaw.o===0){m.yaw.x+=(mx*.75-m.gir.x*.7-m.yaw.x)*Math.min(1,dt*3.5);m.pit.x+=(my*.28-m.pit.x)*Math.min(1,dt*3.5)}}
    if(quieto>45&&g.dormido<.5){g.dormido=1;m.ojo.o=.06;m.pit.o=.5;m.yaw.o=.2;m.sq.o=-.05}}
  else quieto=0;
  caricia=Math.max(0,caricia-dt*.8);if((parp-=dt)<0){parp=1.6+Math.random()*3.6;if(g.dormido<.5)anim(.16,k=>{m.ojo.x=1-sin(k*PI)*.95},E.lin)}
  for(const k in m)if(m[k]!==m.ojo||g.dormido>.5||caricia>.2)m[k].paso(dt);if(g.dormido<.5&&caricia<.2&&m.ojo.x<.9&&parp>1.7&&m.ojo.o===1)m.ojo.x=Math.min(1,m.ojo.x+dt*8);
  fase+=dt*(bate>.6?19:24)*(bate?1:.0);const res=sin(t*(g.dormido>.5?1.3:2.3))*(g.dormido>.5?.022:.011),al=lim(m.ala.x,0,1.15),b=bate?sin(fase)*bate:0;
  N.r.position.copy(g.pos);if(g.vuela)N.r.position.y-=cos(fase)*.085*bate;N.r.rotation.set(0,m.gir.x,0);const s=m.sq.x+res;N.c.scale.set(1-s*.55,1+s,1-s*.55);
  N.c.position.y=N.c.userData.p.y+s*.34;N.c.rotation.set(m.inc.x+m.pit.x*.12,0,m.rol.x*.6);
  N.k.rotation.set(m.pit.x-m.inc.x*.75+(caricia>.2?-.28:0),m.yaw.x,m.rol.x*.7+(caricia>.2?sin(t*7)*.06:0));N.k.position.y=N.k.userData.p.y+m.sq.v*.006;N.k.position.z=N.k.userData.p.z-m.pit.v*.004;
  const oj=caricia>.2?.12:lim(m.ojo.x,.04,1.12);N.oD.scale.y=N.oI.scale.y=oj;const px=lim(m.yaw.v*.012+(m.yaw.o-m.yaw.x)*.05,-.045,.045);N.pD.position.x=N.pD.userData.p.x+px;N.pI.position.x=N.pI.userData.p.x+px;
  const ce=m.ceja.x+(1-oj)*-.5+m.pit.v*.01;N.cD.position.y=N.cD.userData.p.y+ce*.07;N.cI.position.y=N.cI.userData.p.y+ce*.07;N.cD.rotation.z=N.cD.userData.r.z*(1-ce*.8);N.cI.rotation.z=N.cI.userData.r.z*(1-ce*.8);
  const pc=Math.max(0,m.pico.x);N.p.rotation.x=-pc*.35;N.q.rotation.x=pc*.9;
  for(const[n,sg]of[['D',-1],['I',1]]){const A=n==='D'?N.aD:N.aI;const ab=al*1.62+b*.72*lim(al*1.4)+m.sq.v*.012;A.rotation.set(-al*.12,sg*(-.22*al-.9*(1-lim(al*1.5))),sg*Math.max(-.05,ab));A.scale.setScalar(1+.34*al);N.pl[n].forEach((p,i)=>{p.rotation.x=(i*.27-.2)*al+b*.05*i*al;p.rotation.z=sg*-b*.16*(i*.3+1)*al*.4})}
  N.t.rotation.x=.12+al*.75+m.cola.x*.3+cos(fase)*.12*bate;N.cola.forEach((p,i)=>p.rotation.z=(i-1)*(.16+al*.34+abs(m.cola.x)*.2));
  const pa=m.pata.x;for(const f of[N.fD,N.fI]){f.rotation.x=g.garra?pa*.15:pa*.85;f.position.y=f.userData.p.y}if(!g.vuela&&pa>.3&&!g.garra)N.fI.rotation.x=0;
  if(g.garra){g.garra.position.copy(N.r.position).add(w.set(0,g.garra.userData.colgar??-.95,.05));q.setFromEuler(new THREE.Euler(m.inc.x*.35-m.gir.v*.02,m.gir.x*.5,sin(fase*.5)*.035-m.gir.v*.045));g.garra.quaternion.copy(q).multiply(g.garra.userData.qg)}
  if(g.vuela||(LIGERO?abs(m.sq.v)>.6:abs(m.sq.v)>.12||abs(m.yaw.v)>.12||abs(m.ala.v)>.1))pideSombra(.05)}
