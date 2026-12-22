import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {CARA,LETRAS,NOMBRE,COL} from './marca.js';import {aplanar} from './trazos.js';
import {material,piezas,B,LIGERO,dinamico,luz,paraUI} from './mundo.js';import {MODELOS,lista} from './datos.js';import {Muelle} from './util.js';

// ───── Bloques del logo
const S=.0104,mats={};
const lacado=(c,r=.36)=>mats[c+r]||(mats[c+r]=dinamico(LIGERO?new THREE.MeshStandardMaterial({color:c,roughness:r}):new THREE.MeshPhysicalMaterial({color:c,roughness:r,clearcoat:.45,clearcoatRoughness:.2}),3));
const forma=ps=>{const v=ps.map(p=>p.map(([x,y])=>new THREE.Vector2((x-50)*S,(50-y)*S)));const s=new THREE.Shape(v[0]);s.holes=v.slice(1).map(p=>new THREE.Path(p));return s};
const lamina=(ps,alto,c,z,b=.008)=>{const g=new THREE.ExtrudeGeometry(forma(ps),{depth:alto-b,bevelEnabled:true,bevelThickness:b,bevelSize:b,bevelOffset:-b,bevelSegments:2,curveSegments:4});g.translate(0,0,z);const m=new THREE.Mesh(g,lacado(c));m.castShadow=m.receiveShadow=true;return m};
const FONDO=[COL.noche,COL.ambar,COL.brasa,COL.hueso,COL.noche,COL.pizarra,COL.ambar,COL.brasa,COL.noche];
export const bloques=[];export const pupilas=[];export const parpados=[];
export function hacerBloques(){const cuerpo=new RoundedBoxGeometry(1.14,1.14,.34,6,.085);
  [...NOMBRE].forEach((l,i)=>{const g=new THREE.Group();const c=new THREE.Mesh(cuerpo,lacado(CARA[i].f));c.castShadow=c.receiveShadow=true;g.add(c);
    if(i===3||i===5){const ojo=new THREE.Group();const e=i===3?x=>x:x=>100-x;const mir=ps=>i===3?ps:ps.map(p=>p.map(([x,y])=>[100-x,y]).reverse());
      ojo.add(lamina(mir(aplanar('M2 0L100 60V62A50 50 0 0 1 2 50Z')),.02,COL.ambar,.168));
      const pu=lamina(mir(aplanar('M35 38a25 25 0 1 0 50 0a25 25 0 1 0 -50 0Z')),.02,COL.noche,.186);const br=lamina(mir(aplanar('M52 27a5 5 0 1 0 10 0a5 5 0 1 0 -10 0Z')).map(p=>p.map(([x,y])=>[x,y+19])),.006,COL.hueso,.205,.002);pu.add(br);ojo.add(pu);pupilas.push(pu);g.add(ojo);
      const cj=lamina(mir(aplanar('M1 0H100V60Z')),.05,COL.noche,.17,.014);g.add(cj);parpados.push({ojo,ceja:cj})}
    else CARA[i].c.forEach(([c,d],k)=>aplanar(d).forEach(p=>g.add(lamina([p],.03+.01*k,c,.168))));
    const r=new THREE.Group();r.rotation.y=Math.PI;const f=FONDO[i],t=[COL.ambar,COL.hueso].includes(f)?COL.noche:COL.hueso;r.add(lamina(aplanar('M10 0H90A10 10 0 0 1 100 10V90A10 10 0 0 1 90 100H10A10 10 0 0 1 0 90V10A10 10 0 0 1 10 0Z'),.012,f,.168,.004));
    const w=LETRAS[l][0],e=.7;r.add(lamina(aplanar(LETRAS[l][1]).map(p=>p.map(([x,y])=>[50+(x-w/2)*e,50+(y-50)*e])),.055,t,.178,.012));g.add(r);
    g.userData={i,y:new Muelle(0,260,17)};bloques.push(g)});return bloques}
export function mirar(x,y){pupilas.forEach((p,k)=>{p.position.x+=(x*.10-p.position.x)*.18;p.position.y+=(y*.06-p.position.y)*.18})}
let prox=3,cierre=0;export function parpadear(dt){prox-=dt;if(prox<0){prox=2.2+Math.random()*4;cierre=.17}cierre=Math.max(0,cierre-dt);const k=cierre>0?Math.sin(cierre/.17*Math.PI):0;parpados.forEach(p=>{p.ceja.position.y=-k*.5;p.ojo.scale.y=1-k*.72;p.ojo.position.y=-k*.08})}

// ───── Cajones
export const cajones=[];
export function hacerCajones(raiz){const cuerpo=piezas.cajon.children[0];const tapa=new RoundedBoxGeometry(.94,.72,.1,2,.03);
  MODELOS.forEach((m,i)=>{const g=new THREE.Group(),c=i%3,r=2-(i/3|0);g.position.set(-.75+(c-1)*1.27,.3+.15+.635+r*1.27,1.3);const b=cuerpo.clone();b.material=material(cuerpo.userData.mat);b.castShadow=b.receiveShadow=true;b.position.z-=.16;g.add(b);
    const n=lista({tipo:'modelo',id:m.id}).length,im=new THREE.InstancedMesh(tapa,plastico(m),n),M=new THREE.Matrix4();const sep=Math.min(.15,2.5/n);for(let k=0;k<n;k++){M.makeRotationX(-.16+((k*7)%5)*.012);M.setPosition(((k*13)%7-3)*.004,-.06+((k*5)%4)*.012,-.42-k*sep);im.setMatrixAt(k,M)}im.castShadow=im.receiveShadow=true;g.add(im);
    const pe=new THREE.Mesh(new THREE.PlaneGeometry(1.56,.56),dinamico(new THREE.MeshStandardMaterial({roughness:.8,side:THREE.DoubleSide,alphaTest:.5}),4));pe.position.set(0,.2,-.24);pe.castShadow=true;pe.visible=false;g.add(pe);
    g.userData={i,m,z0:1.3,ab:new Muelle(0,150,14),as:new Muelle(0,210,14),pe,n};raiz.add(g);cajones.push(g)})}

// ───── Cartuchos, disquetes y tarjetas
export async function pintaPestanas(){await document.fonts.load('900 40px Archivo');for(const c of cajones){const{m,n,pe}=c.userData,cv=document.createElement('canvas');cv.width=468;cv.height=168;const x=cv.getContext('2d');x.fillStyle=m.c;x.beginPath();x.roundRect(0,0,468,190,34);x.fill();x.fillStyle=m.t;x.textBaseline='middle';x.font='900 66px Archivo';x.fontStretch='expanded';let s=66;while(x.measureText(m.n).width>318)x.font=`900 ${--s}px Archivo`;x.fillText(m.n,30,80);x.textAlign='right';x.globalAlpha=.7;x.font='800 54px Archivo';x.fillText(n,440,80);const t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;pe.material.map=t;pe.material.needsUpdate=true}}
const pl={};
export function plastico(m){if(pl[m.id])return pl[m.id];const o={color:m.c,roughness:m.oro?.28:.34,metalness:m.oro?.75:0};return pl[m.id]=dinamico(LIGERO?new THREE.MeshStandardMaterial(o):new THREE.MeshPhysicalMaterial({...o,clearcoat:.55,clearcoatRoughness:.2,...(m.iris?{iridescence:1,iridescenceIOR:1.5,iridescenceThicknessRange:[180,520]}:{})}),5)}
const pu={};const plasticoUI=(m,osc)=>pu[m.id+(osc?'2':'')]??=(()=>{const x=paraUI(plastico(m).clone(),osc?.7:1.1);if(osc){x.color.multiplyScalar(.42);x.roughness=.5}return x})();const mu={};const matUI=n=>mu[n]??=paraUI(material(n,{}),1);
const fund={};
function fundir(n){if(fund[n])return fund[n];const por={};const raiz=piezas[n];raiz.updateMatrixWorld(true);const inv=raiz.matrixWorld.clone().invert();raiz.traverse(o=>{if(!o.isMesh)return;const g=new THREE.BufferGeometry();for(const a of['position','normal','uv']){const s=o.geometry.attributes[a];if(!s)continue;const k=s.itemSize,d=new Float32Array(s.count*k);for(let i=0;i<s.count;i++)for(let j=0;j<k;j++)d[i*k+j]=s.getComponent(i,j);g.setAttribute(a,new THREE.BufferAttribute(d,k))}if(!g.attributes.uv)g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(g.attributes.position.count*2),2));g.setIndex(o.geometry.index?new THREE.BufferAttribute(new Uint32Array(o.geometry.index.array),1):null);g.applyMatrix4(inv.clone().multiply(o.matrixWorld));(por[o.userData.mat]??=[]).push(g)});
  return fund[n]=Object.entries(por).map(([m,gs])=>({m,g:mergeGeometries(gs)}))}
export const etis=new Set();export const luzEtiquetas=()=>{for(const m of etis){}};
const FMT={cartucho:[640,589,'consola'],disquete:[640,503,'pc'],tarjeta:[520,600,'portatil']};
const vacia=new THREE.DataTexture(new Uint8Array([60,66,88,255]),1,1);vacia.colorSpace=THREE.SRGBColorSpace;vacia.needsUpdate=true;
export const fotos={};
function arte(j){const c=document.createElement('canvas');c.width=640;c.height=400;const x=c.getContext('2d');x.fillStyle=COL.noche;x.fillRect(0,0,640,400);x.fillStyle=j.mod.c;for(let i=0;i<5;i++){x.beginPath();const y=i*84;x.moveTo(640,y);x.lineTo(300+i*46,y);x.lineTo(332+i*46,y+44);x.lineTo(640,y+44);x.fill()}
  let s=96;const p=j.titulo.toUpperCase().split(' ');const f=()=>{x.font=`900 ${s}px Archivo`;x.fontStretch='expanded'};f();while(Math.max(...p.map(w=>x.measureText(w).width))>560)s-=3,f();x.lineJoin='round';x.lineWidth=22;x.strokeStyle=COL.noche;x.fillStyle=COL.hueso;p.forEach((w,i)=>{const y=372-(p.length-1-i)*s*.95;x.strokeText(w,36,y);x.fillText(w,36,y)});return c}
export const caratula=j=>carats[j.id]??=new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>document.fonts.load('900 40px Archivo').then(()=>r(arte(j)));i.src=B+`portadas/${j.id}.webp`});const carats={};
export const foto=j=>fotos[j.id]??=j.arte?document.fonts.load('900 40px Archivo').then(()=>arte(j)):new Promise((r,x)=>{const i=new Image();i.onload=()=>r(i);i.onerror=x;i.src=B+j.foto});
async function pintarEtiqueta(j,tipo,mat){const[w,h]=FMT[tipo];const img=await caratula(j).catch(()=>null);await document.fonts.load('900 40px Archivo');const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');const banda=tipo==='tarjeta'?150:138,H=h-banda;
  x.fillStyle=COL.noche;x.fillRect(0,0,w,h);if(img){const k=Math.max(w/img.width,H/img.height);x.imageSmoothingQuality='high';x.drawImage(img,(w-img.width*k)/2,(H-img.height*k)/2,img.width*k,img.height*k)}
  x.fillStyle=COL.hueso;x.fillRect(0,H,w,banda);x.fillStyle=j.mod.c;x.fillRect(0,H,w,12);
  x.fillStyle=COL.noche;x.textBaseline='alphabetic';let s=74;const tx=j.titulo.toUpperCase();const f=()=>{x.font=`900 ${s}px Archivo`;x.fontStretch='expanded'};f();while(x.measureText(tx).width>w-56&&s>26){s-=2;f()}x.fillText(tx,28,H+30+s*.74+(66-s*.74)/2-2);
  x.font='700 25px Archivo';x.fontStretch='normal';x.globalAlpha=.85;x.fillText(j.modelo,28,h-20);x.textAlign='right';x.fillText('GAVILANBE',w-28,h-20);
  const t=new THREE.CanvasTexture(c);t.flipY=false;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;mat.map=t;mat.needsUpdate=true}
export function hacerFicha(j,tipo){const g=new THREE.Group();const et=paraUI(new THREE.MeshStandardMaterial({map:vacia,roughness:.38,side:THREE.DoubleSide}),.9);etis.add(et);for(const{m,g:ge}of fundir(tipo)){const q=new THREE.Mesh(ge,m==='plastico'?plasticoUI(j.mod):m==='plastico2'?plasticoUI(j.mod,1):m==='etiqueta'?et:matUI(m));q.castShadow=m.startsWith('plastico')||m==='cromo';q.receiveShadow=m!=='etiqueta';g.add(q)}
  // en Blender miran a +z (arriba): aquí se levantan
  const i=new THREE.Group();i.rotation.x=Math.PI/2;i.add(...g.children);const f=new THREE.Group();f.add(i);f.userData={j,tipo,pintada:false,pintar(){if(this.pintada)return;this.pintada=true;pintarEtiqueta(j,tipo,et)}};return f}

// ───── Cajones grandes de la mesa: caja de abedul llena de juegos, detrás de cada frente
export const gavetas={};
export function hacerGavetas(raiz,grupos,TIPOS){const tapa=new RoundedBoxGeometry(.92,.7,.12,2,.03);for(const[n,w]of[['pc',5.7],['todos',5.7],['consola',5.7],['portatil',4.6]]){const G=grupos['placa_'+n],g=new THREE.Group();const m=material('abedul'),W=w-.5,D=3.2,H=2.9;const c=(a,b,d,x,y,z)=>{const q=new THREE.Mesh(new THREE.BoxGeometry(a,b,d),m);q.position.set(x,y,z);q.castShadow=q.receiveShadow=true;g.add(q)};c(.1,H,D,-W/2,0,0);c(.1,H,D,W/2,0,0);c(W,.1,D,0,-H/2,0);
    const js=lista({tipo:n}),cols=n==='portatil'?4:5,filas=9,M=new THREE.Matrix4(),im=new THREE.InstancedMesh(tapa,material('hueso',{color:'#ffffff'}),cols*filas),col=new THREE.Color();for(let i=0;i<cols*filas;i++){const a=i%cols,b=i/cols|0,j=js[(a*7+b*3)%js.length];M.makeRotationX(-.2+((i*7)%5)*.03);M.setPosition((a-(cols-1)/2)*(W-.35)/cols,H/2-.42+((i*5)%4)*.035,D/2-.35-b*.32);im.setMatrixAt(i,M);im.setColorAt(i,col.set(j.mod.c))}im.castShadow=im.receiveShadow=true;g.add(im);
    g.position.set(G.p.x,G.p.y-1.52,4-.15-D/2);g.userData={G,z0:4-.15-D/2};g.visible=false;raiz.add(g);gavetas[n]=g}}
export function pasoGavetas(){for(const g of Object.values(gavetas)){const z=g.userData.G.z.x;g.visible=z>.02;g.position.z=g.userData.z0+z}}
