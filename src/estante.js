// El estante: una hilera de cartuchos colgada delante de la cámara que se pasa como una caja de discos.
import * as THREE from 'three';import {cam,escena,tam,TACTIL} from './mundo.js';import {hacerFicha,etis} from './objetos.js';import {enCamara} from './camara.js';import {Muelle,lim,mix,E,min,abs} from './util.js';import {son} from './sonido.js';
const g=new THREE.Group();cam.add(g);export const grupo=g;
export const estante={juegos:[],tipo:'cartucho',i:0,pos:new Muelle(0,130,21),vis:new Muelle(0,150,23),sobre:-1,fichas:new Map(),fuera:null,origen:null,arr:0};
const v=new THREE.Vector3(),a=new THREE.Vector3(),q=new THREE.Quaternion();let viejas=[];
export function llenar(js,tipoDe,i=0,origen=null){for(const f of estante.fichas.values())if(f!==estante.fuera){f.userData.cae=0;viejas.push(f)}estante.fichas.clear();estante.juegos=js;estante.tipoDe=tipoDe;estante.i=lim(i,0,js.length-1);estante.pos.pon(estante.i);estante.origen=origen;estante.t0=performance.now();estante.arr=0}
const suelta=f=>{f.removeFromParent();f.traverse(o=>{if(o.material?.map&&o.material.map.isCanvasTexture){o.material.map.dispose();etis.delete(o.material);o.material.dispose()}})};
export function mover(d){const n=lim(estante.i+d,0,estante.juegos.length-1);if(n===estante.i){estante.pos.v+=d*3.4;son.roce();return false}estante.i=n;estante.pos.o=n;son.paso(n%8);return true}
export const ponerIdx=n=>{n=lim(n,0,estante.juegos.length-1);if(n!==estante.i){estante.i=n;son.paso(n%8);return true}return false};
export const actual=()=>estante.fichas.get(estante.i);
export const marco=()=>tam.asp<.8?{ny:-.60,D:12,e:.74,nx:0}:{ny:-.60,D:12,e:.78,nx:.0};
export function pasoEstante(dt,mx,my){const S=estante;S.pos.paso(dt);S.vis.paso(dt);const{ny,nx,D,e}=marco();enCamara(nx,ny-(1-S.vis.x)*1.7,D,g.position);g.visible=S.vis.x>.01||viejas.length>0;const R=tam.asp<.8?3.6:Math.min(9,4+tam.asp*2.6);
  for(let i=0;i<S.juegos.length;i++){const d=i-S.pos.x,ad=abs(d);let f=S.fichas.get(i);if(ad>R){if(f&&f!==S.fuera){suelta(f);S.fichas.delete(i)}continue}
    if(!f){f=hacerFicha(S.juegos[i],S.tipoDe(S.juegos[i]));f.userData.i=i;f.userData.ent=new Muelle(0,95,15.5);f.userData.y=new Muelle(0,240,18);f.userData.esp=min(.42,abs(i-S.i)*.045);S.fichas.set(i,f);g.add(f);if(S.origen){f.userData.o=g.worldToLocal(S.origen.clone())}}
    if(ad<R-.4||i===S.i)f.userData.pintar();if(f===S.fuera)continue;const u=f.userData;if((performance.now()-S.t0)/1000>u.esp)u.ent.o=1;const n=u.ent.paso(dt);u.y.o=i===S.sobre&&i!==S.i?.2:0;u.y.paso(dt);
    const hu=u.tipo==='tarjeta'?1.22:1.62,c=min(ad,1),s=Math.sign(d),x=s*(ad<1?ad*hu:hu+(ad-1)*(u.tipo==='tarjeta'?.62:.74)),k=1-c;v.set(x*e,(k*.17+u.y.x)*e,(-c*.75-(ad>1?(ad-1)*.16:0)));const es=e*mix(.94,1.2,k)*(u.tipo==='tarjeta'?1.18:1);
    if(u.o)a.copy(u.o);else a.copy(v).add({x:0,y:-2.6,z:0});const m=lim(n,0,1.2);f.position.lerpVectors(a,v,m);if(u.o)f.position.y+=Math.sin(lim(n)*Math.PI)*.9;f.scale.setScalar(es*mix(u.o?.35:.9,1,lim(n)));
    f.rotation.set(-my*.13*k-.05,-s*c*.98+mx*.24*k+(1-n)*2.2*(u.o?1:0),S.pos.v*-.012*(1-k*.4))}
  for(let i=viejas.length;i--;){const f=viejas[i];f.userData.cae+=dt*9;f.position.y-=f.userData.cae*dt*3;f.rotation.z+=dt*.8*(i%2?1:-1);if(f.position.y<-3.4){suelta(f);viejas.splice(i,1)}}}
const ray=new THREE.Raycaster();const p2=new THREE.Vector2();
export function tocada(x,y){if(estante.vis.x<.5)return null;p2.set(x,y);ray.setFromCamera(p2,cam);let m=null,dz=1e9;for(const[i,f]of estante.fichas){if(f===estante.fuera)continue;const h=ray.intersectObject(f,true)[0];if(h&&h.distance<dz){dz=h.distance;m=i}}return m}
export function vuelve(f){ // de donde esté al estante otra vez
  estante.fuera=null;f.updateMatrixWorld(true);f.getWorldPosition(v);if(![...estante.fichas.values()].includes(f)){suelta(f);return}g.updateMatrixWorld(true);g.add(f);f.userData.o=g.worldToLocal(v.clone());f.userData.ent=new Muelle(0,70,14);f.userData.esp=0;f.quaternion.identity()}
