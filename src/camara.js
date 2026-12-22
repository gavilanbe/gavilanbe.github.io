import * as THREE from 'three';import {cam,tam} from './mundo.js';import {E,anim,mix,lim} from './util.js';
const FOV=26,T=Math.tan(FOV/2*Math.PI/180);cam.fov=FOV;
// Una toma: centro, orientación (giro, picado), caja que debe caber y en qué parte de la pantalla (NDC centro + fracción)
export const est={c:new THREE.Vector3(0,3,0),g:0,p:.1,d:30,sx:0,sy:0,px:0,py:0,par:1,golpe:0};let ficha=0,actual=null;
const resolver=t=>{const f=t();const{w,h,rw=1,rh=1}=f;const k=f.cubre?Math.min:Math.max;return{c:f.c,g:f.g||0,p:f.p||0,d:k(h/(2*T*rh),w/(2*T*tam.asp*rw))+(f.z||0),sx:f.cx||0,sy:f.cy||0,par:f.par??1}};
const aplica=r=>{est.c.copy(r.c);est.g=r.g;est.p=r.p;est.d=r.d;est.sx=r.sx;est.sy=r.sy;est.par=r.par};
export function corta(t){actual=t;ficha++;aplica(resolver(t))}
export function ir(t,s=1.2,e=E.entrasale){actual=t;const id=++ficha;const a={c:est.c.clone(),g:est.g,p:est.p,d:est.d,sx:est.sx,sy:est.sy,par:est.par};
  return anim(s,k=>{if(id!==ficha)return;const b=resolver(t);est.c.lerpVectors(a.c,b.c,k);est.g=mix(a.g,b.g,k);est.p=mix(a.p,b.p,k);est.d=Math.exp(mix(Math.log(a.d),Math.log(b.d),k));est.sx=mix(a.sx,b.sx,k);est.sy=mix(a.sy,b.sy,k);est.par=mix(a.par,b.par,k)},e)}
export const recolocar=()=>{if(actual)aplica(resolver(actual))};
const o=new THREE.Vector3();
export function pasoCamara(dt,mx,my,t){est.px+=(mx-est.px)*Math.min(1,dt*3.2);est.py+=(my-est.py)*Math.min(1,dt*3.2);est.golpe*=Math.exp(-dt*9);
  const g=est.g+est.px*.045*est.par+Math.sin(t*.23)*.006*est.par,p=est.p-est.py*.028*est.par+Math.sin(t*.31)*.003*est.par;o.set(Math.sin(g)*Math.cos(p),Math.sin(p),Math.cos(g)*Math.cos(p));
  cam.position.copy(est.c).addScaledVector(o,est.d);cam.up.set(0,1,0);cam.lookAt(est.c);if(est.golpe>.001){cam.position.y+=Math.sin(t*71)*est.golpe*.09;cam.position.x+=Math.sin(t*53)*est.golpe*.05}
  cam.near=Math.max(.2,est.d*.02);cam.updateProjectionMatrix();cam.projectionMatrix.elements[8]=-est.sx;cam.projectionMatrix.elements[9]=-est.sy;cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();cam.updateMatrixWorld()}
export const enCamara=(nx,ny,D,v)=>v.set((nx-est.sx)*D*T*tam.asp,(ny-est.sy)*D*T,-D);
