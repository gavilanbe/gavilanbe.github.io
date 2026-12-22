// El estante: los juegos de pie en una balda de madera, delante de la cámara. Se pasan, se cogen y se arrancan de su sitio.
import * as THREE from 'three';import {cam,ui,camUI,tam,material,paraUI,TACTIL,piezas} from './mundo.js';import {hacerFicha,etis} from './objetos.js';import {est as CAM} from './camara.js';import {Muelle,anim,lim,mix,E,min,abs} from './util.js';import {son} from './sonido.js';
const g=new THREE.Group();ui.add(g);export const grupo=g;const T=Math.tan(13*Math.PI/180);export const DU=12;
export const estante={juegos:[],i:0,pos:new Muelle(0,150,23),vis:new Muelle(0,150,21),sobre:-1,fichas:new Map(),fuera:null,mano:null};
const v=new THREE.Vector3(),a=new THREE.Vector3();let viejas=[];
const clave=(j,t)=>j.id+':'+t;
export function llenar(js,tipoDe,i=0,origen=null){const S=estante;i=lim(i,0,Math.max(0,js.length-1));const salto=i-S.pos.x;const nuevas=new Map();js.forEach((j,k)=>{const c=clave(j,tipoDe(j)),f=S.fichas.get(c);if(f){f.userData.i=k;f.userData.ix.x+=salto;f.userData.ix.o=k;nuevas.set(c,f);S.fichas.delete(c)}});
  for(const f of S.fichas.values())if(f!==S.fuera){f.userData.cae=1.5+Math.random()*2;f.userData.gi=(Math.random()-.5)*3;viejas.push(f)}S.fichas=nuevas;S.juegos=js;S.tipoDe=tipoDe;S.i=i;S.pos.pon(i);S.origen=origen;S.t0=performance.now()}
const suelta=f=>{f.removeFromParent();f.traverse(o=>{if(o.material?.map&&o.material.map.isCanvasTexture){o.material.map.dispose();etis.delete(o.material);o.material.dispose()}})};
export function mover(d){const S=estante,n=lim(S.i+d,0,S.juegos.length-1);if(n===S.i){S.pos.v+=d*5;son.tope();return false}S.i=n;S.pos.o=n;son.paso(n%8,abs(S.pos.v));return true}
export const ponerIdx=n=>{const S=estante;n=lim(n,0,S.juegos.length-1);if(n!==S.i){S.i=n;son.paso(n%8,abs(S.pos.v));return true}return false};
export const ficha=i=>{const j=estante.juegos[i];return j&&estante.fichas.get(clave(j,estante.tipoDe(j)))};export const actual=()=>ficha(estante.i);
// Colocación en píxeles: main.js dice dónde va la balda y cuánto miden las fichas
export const sitio={y:0,alto:200,cx:0};
const px=()=>2*DU*T/tam.h;
export const aUI=(x,y,z=-DU,o=v)=>{const k=-z*2*T/tam.h;return o.set((x-tam.w/2)*k,-(y-tam.h/2)*k,z)};
let balda,ranuraM;export function hacerBalda(){const m=paraUI(material('abedul',{}),1.05);balda=new THREE.Group();const c=new THREE.Mesh(new THREE.BoxGeometry(1,1,1),m);c.receiveShadow=true;c.castShadow=true;const uv=c.geometry.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*3.2,uv.getY(i)*.16);const f=new THREE.Mesh(new THREE.BoxGeometry(1,1,1),paraUI(material('contrachapado',{}),.35));f.material.color.set('#3a2412');ranuraM=f;balda.add(c,f);balda.userData.c=c;g.add(balda)}
export function pasoEstante(dt,mx,my,t){const S=estante;S.pos.paso(dt);S.vis.paso(dt);const u=px(),e=sitio.alto*u/1.86,base=aUI(sitio.cx||tam.w/2,sitio.y).clone();base.y-=(1-S.vis.x)*sitio.alto*u*2.4;g.position.copy(base);g.visible=S.vis.x>.01||viejas.length>0;
  const an=tam.w*u*1.15,hb=Math.max(1,(tam.h-sitio.y+30)*u);balda.userData.c.scale.set(an,hb,1.5);balda.userData.c.position.set(tam.w/2*u-(sitio.cx||tam.w/2)*u,-hb/2+.06*e,0);ranuraM.scale.set(an,.02,.42*e);ranuraM.position.set(balda.userData.c.position.x,.055*e,-.02);
  const R=min(9,tam.w*u/e/2/.98+1.6),vel=S.pos.v;
  S.juegos.forEach((j,i)=>{const c=clave(j,S.tipoDe(j));let f=S.fichas.get(c);const ix=f?f.userData.ix.x:i,d0=ix-S.pos.x;if(abs(d0)>R+1&&abs(i-S.pos.x)>R){if(f&&f!==S.fuera&&f!==S.mano?.f){suelta(f);S.fichas.delete(c)}return}
    if(!f){f=hacerFicha(j,S.tipoDe(j),true);Object.assign(f.userData,{i,ix:new Muelle(i,95,17),ent:new Muelle(0,110,14),y:new Muelle(0,260,17),bal:new Muelle(0,60,6.5),esp:min(.4,abs(i-S.i)*.04)});S.fichas.set(c,f);g.add(f)}
    const q=f.userData;if(abs(d0)<R-.6||i===S.i)q.pintar();q.ix.o=i;q.ix.paso(dt);if(f===S.fuera||f===S.mano?.f)return;if((performance.now()-S.t0)/1000>q.esp)q.ent.o=1;const n=q.ent.paso(dt);
    const d=q.ix.x-S.pos.x,ad=abs(d),s=Math.sign(d),tj=q.tipo==='tarjeta',h0=tj?1.16:1.66,gap=tj?.98:1.32,k1=min(ad,1),x=s*(ad<1?ad*h0:h0+(ad-1)*gap),k=1-k1;
    q.y.o=i===S.sobre&&i!==S.i?.24:0;q.y.paso(dt);q.bal.o=lim(vel*.02,-.22,.22);q.bal.v+=lim(vel,-9,9)*dt*(Math.random()*.4);q.bal.paso(dt);
    const es=e*mix(1,1.13,k)*(tj?1.34:1)*(q.tipo==='disquete'?1.05:1),alt=q.tipo==='cartucho'?.9:q.tipo==='disquete'?.775:.6;const tw=(1-lim(n))*-2.3;
    let ox=x*e,ov=0,oe=1,og=0;if(S.origen&&n<.999){const o=aUI(S.origen.x,S.origen.y,-DU,a);g.worldToLocal(o);const k=lim(n);ox=mix(o.x+s*.2*e,x*e,k);ov=mix(o.y-.7*e,0,k)-tw*e+Math.sin(k*Math.PI)*1.15*e;oe=mix(.42,1,k);og=(1-k)*(i%2?1.3:-1.3)}
    f.position.set(ox,ov+alt*es+(k*.05+q.y.x)*e+tw*e+Math.max(0,n-1)*.5*e,-.12+k*.5-(ad>1?(ad-1)*.03:0));f.scale.setScalar(es*oe);
    f.rotation.set(og*.8-my*.1*k-.02-q.y.x*.25,-s*k1*.36+mx*.26*k,q.bal.x*(1-k*.3)+(1-lim(n))*.5*(i%2?1:-1))});
  // la que llevas en la mano: cuelga del puntero y se balancea con su inercia
  const M=S.mano;if(M){const f=M.f,q=f.userData;aUI(M.x,M.y,-DU+1.6,a);g.worldToLocal(a);const ax=(a.x-f.position.x)*190-M.v.x*20,ay=(a.y-f.position.y)*190-M.v.y*20;M.v.x+=ax*dt;M.v.y+=ay*dt;f.position.x+=M.v.x*dt;f.position.y+=M.v.y*dt;f.position.z+=(1.6-f.position.z)*min(1,dt*12);const es=e*mix(1.1,M.iman?.86:1.0,M.k=min(1,(M.k||0)+dt*4));f.scale.setScalar(f.scale.x+(es*(q.tipo==='tarjeta'?1.25:1)-f.scale.x)*min(1,dt*10));
    M.rz.o=lim(-M.v.x*.034,-.6,.6);M.rx.o=lim(M.v.y*.03,-.5,.5);M.rz.paso(dt);M.rx.paso(dt);f.rotation.set(M.rx.x,M.v.x*.012,M.rz.x)}
  for(let i=viejas.length;i--;){const f=viejas[i],q=f.userData;q.cae-=dt*22;f.position.y+=q.cae*dt;f.rotation.z+=q.gi*dt;f.rotation.x+=q.gi*dt*.6;f.position.z+=dt*1.2;if(f.position.y<-4){suelta(f);viejas.splice(i,1)}}}
export function coge(x,y){const S=estante,f=actual();if(!f)return null;S.mano={f,x,y,v:new THREE.Vector3(),rz:new Muelle(f.rotation.z,120,9),rx:new Muelle(f.rotation.x,120,9),k:0,iman:false};return f}
export function deja(){const S=estante,M=S.mano;if(!M)return;S.mano=null;const f=M.f,p=f.position.clone(),r=f.rotation.clone(),s=f.scale.x;S.fuera=f;return anim(.34,k=>{const e=sitio.alto*px()/1.86;f.position.set(mix(p.x,0,k),mix(p.y,.95*e*1.13,k)+Math.sin(k*Math.PI)*.35,mix(p.z,.38,k));f.rotation.set(r.x*(1-k),r.y*(1-k),r.z*(1-k)+Math.sin(k*9)*.1*(1-k));f.scale.setScalar(mix(s,e*1.13,k))},E.entrasale).then(()=>{if(S.fuera===f)S.fuera=null;f.userData.y.v=-3;f.userData.bal.v=2;son.madera()})}
const ray=new THREE.Raycaster(),p2=new THREE.Vector2();
export function tocada(x,y){if(estante.vis.x<.5)return null;p2.set(x,y);ray.setFromCamera(p2,camUI);let m=null,dz=1e9;for(const f of estante.fichas.values()){if(f===estante.fuera)continue;const h=ray.intersectObject(f,true)[0];if(h&&h.distance<dz){dz=h.distance;m=f.userData.i}}return m}
// De la escena de interfaz al escritorio, en el mismo punto de la pantalla
const qm=new THREE.Matrix4();
export function alMundo(f,destino,prof){f.updateWorldMatrix(true,false);const p=new THREE.Vector3(),q=new THREE.Quaternion(),s=new THREE.Vector3();f.matrixWorld.decompose(p,q,s);const D=-p.z,r=prof?prof/D:1;p.multiplyScalar(r);s.multiplyScalar(r);const Z=-p.z;p.x-=CAM.sx*Z*T*tam.asp;p.y-=CAM.sy*Z*T;cam.updateMatrixWorld();destino.add(f);f.position.copy(p).applyMatrix4(cam.matrixWorld);f.quaternion.copy(cam.quaternion).multiply(q);f.scale.copy(s);return f}
export function vuelve(f){const S=estante;S.fuera=null;if(![...S.fichas.values()].includes(f)){suelta(f);return}f.updateWorldMatrix(true,false);g.add(f);f.quaternion.identity();f.userData.ent.pon(1);f.userData.esp=0;f.userData.y.v=-2.4;f.userData.bal.v=2.4}
export const enPantalla=(p,o=new THREE.Vector3())=>{o.copy(p).project(cam);return{x:(o.x+1)/2*tam.w,y:(1-o.y)/2*tam.h}};

const fan=new THREE.Object3D();export function destino(f){const e=sitio.alto*px()/1.86,t=f.userData.tipo,es=e*1.13*(t==='tarjeta'?1.34:t==='disquete'?1.05:1),alt=t==='cartucho'?.9:t==='disquete'?.775:.6,pr=DU/es;g.updateWorldMatrix(true,false);const p=new THREE.Vector3(0,alt*es+.05*e,.38);p.applyMatrix4(g.matrixWorld);const D=-p.z,r=pr/D;p.multiplyScalar(r);const Z=-p.z;p.x-=CAM.sx*Z*T*tam.asp;p.y-=CAM.sy*Z*T;cam.updateMatrixWorld();return{p:p.applyMatrix4(cam.matrixWorld),q:cam.quaternion,s:es*r}}
