import * as THREE from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import {HDRLoader} from 'three/examples/jsm/loaders/HDRLoader.js';
import ESC from './luz.json';import GR from './grupos.json';
import {lim,mix,PI,paso,Muelle} from './util.js';
export const B=import.meta.env.BASE_URL;
export const TACTIL=matchMedia('(pointer:coarse)').matches;
const Q=new URLSearchParams(location.search);
export const LIGERO=TACTIL||Q.has('ligero');
export const lienzo=document.getElementById('lienzo');
export const R=new THREE.WebGLRenderer({canvas:lienzo,antialias:false,powerPreference:'high-performance',stencil:false,depth:false});
R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;R.shadowMap.autoUpdate=false;R.toneMapping=THREE.NoToneMapping;R.info.autoReset=false;
export const escena=new THREE.Scene();escena.background=new THREE.Color('#0c1c1f');
export const cam=new THREE.PerspectiveCamera(26,1,.5,120);escena.add(cam);

// ── Estado de luz: dia ↔ noche y el brillo de cada pantalla, mezclado en el sombreador
export const luz={intro:0,noche:0,tele:0,pc:0,cTele:new THREE.Color(1,1,1),cPc:new THREE.Color(1,1,1)};
const U={uDia:{value:null},uFlexo:{value:null},uLetrero:{value:null},uExtra:{value:null},uP:{value:new THREE.Vector4(1,0,0,0)},uT:{value:new THREE.Vector3()},uC:{value:new THREE.Vector3()},uTecla:{value:new Float32Array(80)},uG:{value:Array.from({length:28},()=>new THREE.Vector4())},uGz:{value:new Float32Array(28)},uGp:{value:Array.from({length:28},()=>new THREE.Vector3())}};
export const teclas=U.uTecla.value;

const MAT={pared:['#F0CEA8',.95],friso:['#1F474B',.42,0,.12],mesa:['#ffffff',.6,0,.12],canto:['#ffffff',.6],hueso:['#E9DDC6',.46],hueso2:['#CFC1A6',.52],noche:['#1D2442',.40,0,.12],negro:['#0D0F16',.6],bisel:['#14161F',.28,0,.5],brasa:['#E23A20',.26,0,.75],brasa2:['#A92A17',.5],ambar:['#F5A00F',.32,0,.45],ambar2:['#C97C08',.5],pizarra:['#4A5F8F',.42],abedul:['#ffffff',.52,0,.12],contrachapado:['#ffffff',.7],cromo:['#D8DADF',.13,1],laton:['#D9A052',.24,1],acero:['#8C919D',.34,1],goma:['#1B1D25',.8],hoja:['#2E5E3C',.32,0,.45],hoja2:['#4F7F48',.5],tallo:['#6B7F45',.6],tierra:['#33241B',1],papel:['#F2EBDB',.92],barro:['#B9593A',.78],tecla:['#EDE3CF',.5],tecla2:['#3F5482',.5],tecla3:['#E23A20',.46],letrero:['#E23A20',.3,0,.6],tapete:['#1F2847',.95],lapiz:['#F5A00F',.5],cafe:['#2A1509',.1,0,.7],calco:['#ffffff',.5],vidrio:['#070914',.05,0,1],plastico:['#ffffff',.36,0,.4],etiqueta:['#ffffff',.42,0,.3]};
const gl=new THREE.TextureLoader();const tex=(u,srgb=true)=>new Promise((r,j)=>gl.load(B+'mundo/'+u,t=>{t.flipY=false;t.colorSpace=srgb?THREE.SRGBColorSpace:THREE.NoColorSpace;t.anisotropy=8;r(t)},undefined,j));
const grano=(()=>{const n=128,h=new Float32Array(n*n);for(let i=0;i<h.length;i++)h[i]=Math.random();const s=new Float32Array(n*n);for(let y=0;y<n;y++)for(let x=0;x<n;x++){let a=0;for(let j=-1;j<2;j++)for(let i=-1;i<2;i++)a+=h[((y+j+n)%n)*n+(x+i+n)%n];s[y*n+x]=a/9}
  const d=new Uint8Array(n*n*4);for(let y=0;y<n;y++)for(let x=0;x<n;x++){const k=(y*n+x)*4,dx=s[y*n+(x+1)%n]-s[y*n+(x+n-1)%n],dy=s[((y+1)%n)*n+x]-s[((y+n-1)%n)*n+x];d[k]=128-dx*220;d[k+1]=128-dy*220;d[k+2]=255;d[k+3]=255}
  const t=new THREE.DataTexture(d,n,n);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(9,9);t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.anisotropy=4;t.needsUpdate=true;return t})();
// Lo que se mueve no tiene luz horneada: recibe el entorno con más fuerza de noche
const din=new Set();export const dinamico=(m,noche=2.6)=>{din.add(m);m.userData.kn=noche;m.envMap=escena.environment;return m};
const cache={};const mapas={},normales={},rugosas={};
export function material(n,extra){const k='d:'+n;if(!extra&&cache[k])return cache[k];const[c,r,m=0,b=0]=MAT[n]||MAT.hueso;
  const o={name:n||'x',color:c,roughness:r,metalness:m,...extra};if(mapas[n])o.map=mapas[n];if(rugosas[n])o.roughnessMap=rugosas[n];if(normales[n]){o.normalMap=normales[n];o.normalScale=new THREE.Vector2(.7,.7)}else if(!m&&!['papel','tierra','vidrio','calco'].includes(n)){o.normalMap=grano;o.normalScale=new THREE.Vector2(.05,.05)}if(n==='calco'){o.transparent=true;o.depthWrite=false;o.polygonOffset=true;o.polygonOffsetFactor=-2;o.polygonOffsetUnits=-2}
  const x=(b&&!LIGERO)?new THREE.MeshPhysicalMaterial({...o,clearcoat:b,clearcoatRoughness:.22}):new THREE.MeshStandardMaterial(o);if(n==='pared')x.color.multiplyScalar(2.35);if(!extra){cache[k]=x;dinamico(x)}return x}
const TROZO=`
  #define P4(q) ((q)*(q)*(q)*(q))
  vec3 lu=P4(texture2D(uDia,vLightMapUv).rgb)*uP.x+P4(texture2D(uFlexo,vLightMapUv).rgb)*uP.y+P4(texture2D(uLetrero,vLightMapUv).rgb)*uP.z;
  vec3 ex=P4(texture2D(uExtra,vLightMapUv).rgb);lu+=ex.r*uT+ex.g*uC;
  #if defined(RE_IndirectDiffuse)
    irradiance+=lu*PI;
  #endif
  #if defined(USE_ENVMAP)&&defined(RE_IndirectSpecular)
    float oc=mix(.12,1.,smoothstep(.12,.9,ex.b));
    radiance+=getIBLRadiance(geometryViewDir,geometryNormal,material.roughness)*oc;
    #ifdef USE_CLEARCOAT
      clearcoatRadiance+=getIBLRadiance(geometryViewDir,geometryClearcoatNormal,material.clearcoatRoughness)*oc;
    #endif
  #endif`;
// Cuánto refleja cada material el cuarto: el metal y el lacado viven de esto
const REFL={laton:2.3,cromo:1.7,acero:1.8,brasa:1.15,noche:1.5,ambar:1.3,hueso:1.15,mesa:1.2,friso:1.2,bisel:1.8,hoja:1.6};
function fijo(n){const k='f:'+n;if(cache[k])return cache[k];const m=material(n,{});m.lightMap=nada;
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);s.vertexShader=conGrupos(s.vertexShader);
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D uDia,uFlexo,uLetrero,uExtra;uniform vec4 uP;uniform vec3 uT,uC;').replace('#include <lights_fragment_maps>',TROZO.replaceAll('*oc','*oc*'+(REFL[n]||1).toFixed(2)))
      .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n#ifdef USE_NORMALMAP\nroughnessFactor=clamp(roughnessFactor*(.93+.22*abs(texture2D(normalMap,vNormalMapUv*.043).r-.5)*4.),.04,1.);\n#endif')};
  m.customProgramCacheKey=()=>'fijo3'+(REFL[n]||1);return cache[k]=m}
// Cada aparato es un grupo: puede botar, ladearse y aplastarse aunque toda la mesa sea una sola malla
const conGrupos=v=>v.replace('#include <common>','#include <common>\nattribute vec4 aTecla;uniform float uTecla[80];uniform vec4 uG[28];uniform vec3 uGp[28];uniform float uGz[28];').replace('#include <begin_vertex>',`#include <begin_vertex>
  int kt=int(aTecla.r*255.+.5);if(kt>0&&kt<80)transformed.y-=uTecla[kt]*.075;int kg=int(aTecla.g*255.+.5);if(kg>0&&kg<28){vec4 G=uG[kg];vec3 q=transformed-uGp[kg];q.y*=1.+G.w;q.xz*=1.-G.w*.5;q+=cross(vec3(G.y,0.,G.z),q);transformed=uGp[kg]+q+vec3(0.,G.x,uGz[kg]);}`);
const matSombra=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking});matSombra.onBeforeCompile=s=>{Object.assign(s.uniforms,U);s.vertexShader=conGrupos(s.vertexShader)};
export const grupos={};for(const[n,g]of Object.entries(GR)){const p=new THREE.Vector3(g.p[0],g.p[2],-g.p[1]);U.uGp.value[g.i].copy(p);grupos[n]={n,i:g.i,p,s:g.s,y:new Muelle(0,320,15),tx:new Muelle(0,260,13),tz:new Muelle(0,260,13),q:new Muelle(0,420,17),z:new Muelle(0,130,15),caja:new THREE.Box3(),nodos:[],cola:[]}}
export const teclaPos=[];
const mg=new THREE.Matrix4(),ma=new THREE.Matrix4(),mb=new THREE.Matrix4();
export function bota(n,{y=0,x=0,z=0,q=0,en=0}={}){const g=grupos[n];if(!g)return;if(en>0)g.cola.push([en,{y,x,z,q}]);else{g.y.v+=y;g.tx.v+=x;g.tz.v+=z;g.q.v+=q}}
// Un golpe en la mesa: la onda llega antes a lo cercano
export function golpeMesa(x,z,f=1,menos=''){for(const g of Object.values(grupos)){if(g.n===menos||g.n.startsWith('placa')||g.n==='reloj')continue;const dx=g.p.x-x,dz=g.p.z-z,d=Math.hypot(dx,dz);bota(g.n,{y:2.1*f/(1+d*.16),x:(dz/(d+1))*.5*f/(1+d*.2)*(Math.random()*.6+.7),z:-(dx/(d+1))*.5*f/(1+d*.2)*(Math.random()*.6+.7),q:-1.1*f/(1+d*.3),en:.012+d*.018})}pideSombra(1.2)}
export function pasoGrupos(dt){let vivo=false;for(const g of Object.values(grupos)){for(let i=g.cola.length;i--;){const c=g.cola[i];if((c[0]-=dt)<=0){g.cola.splice(i,1);bota(g.n,c[1])}}
  const e=Math.abs(g.y.v)+Math.abs(g.tx.v)+Math.abs(g.tz.v)+Math.abs(g.q.v)+Math.abs(g.y.x)+Math.abs(g.tx.x)+Math.abs(g.q.x)+Math.abs(g.z.x)+Math.abs(g.z.v)+Math.abs(g.z.o);const u=U.uG.value[g.i];if(e<.0012){if(u.x||u.y||u.z||u.w||U.uGz.value[g.i]){U.uGz.value[g.i]=0;g.z.pon(0);u.set(0,0,0,0);g.y.pon(0);g.tx.pon(0);g.tz.pon(0);g.q.pon(0);for(const o of g.nodos){o.n.matrix.copy(o.m);o.n.matrixWorldNeedsUpdate=true}vivo=true}continue}
  if(e-Math.abs(g.z.x)-Math.abs(g.z.o)>.0012||Math.abs(g.z.o-g.z.x)>.001)vivo=true;g.z.paso(dt);if(g.z.x<0){g.z.x=0;g.z.v*=-.3}U.uGz.value[g.i]=g.z.x;g.y.paso(dt);if(g.y.x<0){g.y.x*=-.35;g.y.v=Math.abs(g.y.v)*.42}g.tx.paso(dt);g.tz.paso(dt);g.q.paso(dt);u.set(g.y.x,g.tx.x,g.tz.x,g.q.x);
  if(g.nodos.length){mg.makeTranslation(g.p.x,g.p.y+g.y.x,g.p.z+g.z.x);ma.set(1,-g.tz.x,0,0,g.tz.x,1,-g.tx.x,0,0,g.tx.x,1,0,0,0,0,1);mg.multiply(ma);ma.makeScale(1-g.q.x*.5,1+g.q.x,1-g.q.x*.5);mg.multiply(ma);mb.makeTranslation(-g.p.x,-g.p.y,-g.p.z);mg.multiply(mb);for(const o of g.nodos){o.n.matrix.multiplyMatrices(mg,o.m);o.n.matrixWorldNeedsUpdate=true}}}
  if(vivo)pideSombra(.05)}

export const nodos={};export const fijos=new THREE.Group();export const sueltos=new THREE.Group();escena.add(fijos,sueltos);
export const piezas={};
// Sol por la ventana y flexo: las únicas luces en tiempo real (dan sombra a lo que se mueve)
const SOL=new THREE.Vector3(.62,-.5,-.62).normalize();
export const sol=new THREE.DirectionalLight('#ffdcae',5.5);sol.position.copy(SOL).multiplyScalar(-24).add(new THREE.Vector3(0,3,0));sol.target.position.set(0,3,0);escena.add(sol,sol.target);
sol.castShadow=true;{const s=sol.shadow,c=s.camera;s.mapSize.setScalar(LIGERO?2048:4096);c.left=-15;c.right=15;c.top=11;c.bottom=-11;c.near=1;c.far=48;s.bias=-.0006;s.normalBias=.035;s.radius=2}
export const flexo=new THREE.SpotLight('#ffbe82',0,40,59*PI/180,.62,2);escena.add(flexo,flexo.target);flexo.castShadow=true;{const s=flexo.shadow;s.mapSize.setScalar(LIGERO?1024:2048);s.camera.near=.6;s.camera.far=30;s.bias=-.0012;s.normalBias=.03;s.radius=3}
export const ventana=new THREE.Group();escena.add(ventana);
{const c=new THREE.Vector3(-2.2,3.6,-2).addScaledVector(SOL,-22);const m=new THREE.MeshBasicMaterial({colorWrite:false,depthWrite:false,side:THREE.DoubleSide});
  const p=(x0,x1,y0,y1)=>{const g=new THREE.PlaneGeometry(x1-x0,y1-y0);g.translate((x0+x1)/2,(y0+y1)/2,0);const q=new THREE.Mesh(g,m);q.castShadow=true;q.frustumCulled=false;ventana.add(q)};const W=7.4,H=4.4,G=60;
  p(-G,-W,-G,G);p(W,G,-G,G);p(-W,W,H,G);p(-W,W,-G,-H);for(const x of[-W/3,W/3])p(x-.22,x+.22,-H,H);p(-W,W,-.18,.18);ventana.position.copy(c);ventana.lookAt(c.clone().add(SOL));}
// La sombra de un gavilán que cruza la ventana de vez en cuando
export const ave=new THREE.Group();{const m=new THREE.MeshBasicMaterial({colorWrite:false,depthWrite:false,side:THREE.DoubleSide});const f=(pts)=>{const s=new THREE.Shape(pts.map(p=>new THREE.Vector2(...p)));const q=new THREE.Mesh(new THREE.ShapeGeometry(s),m);q.castShadow=true;q.frustumCulled=false;return q};
  const ala=[[0,.42],[.5,.62],[1.05,.6],[1.6,.36],[2.0,.02],[1.72,-.04],[1.66,-.2],[1.4,-.14],[1.3,-.32],[1.05,-.2],[.9,-.36],[.6,-.24],[0,-.3]];const a=f(ala),b=f(ala.map(([x,y])=>[-x,y]).reverse());const c=f([[0,1.0],[.16,.84],[.22,.4],[.2,-.4],[.13,-.8],[.3,-1.75],[-.3,-1.75],[-.13,-.8],[-.2,-.4],[-.22,.4],[-.16,.84]]);ave.add(a,b,c);ave.userData={a,b};ave.visible=false;ventana.add(ave);ave.position.z=6}

export const entornos={};
// La luz del momento se carga primero; la otra, en cuanto la escena está lista
const nada=new THREE.DataTexture(new Uint8Array([0,0,0,255]),1,1);nada.channel=1;nada.needsUpdate=true;U.uDia.value=U.uFlexo.value=U.uLetrero.value=nada;let hdr;const pide={};
export const asegura=n=>pide[n>.5?1:0]??=(n>.5?Promise.all([tex('flexo-2048.webp',false),tex('letrero-2048.webp',false),new Promise(r=>{const m=()=>hdr?r(hdr('noche')):setTimeout(m,20);m()})]).then(([f,l,e])=>{for(const x of[f,l]){x.channel=1;R.initTexture(x)}U.uFlexo.value=f;U.uLetrero.value=l;entornos.noche=e}):tex(`dia-${resolucion()}.webp`,false).then(d=>{d.channel=1;R.initTexture(d);U.uDia.value=d}));
const resolucion=()=>LIGERO||Q.has('ligero')||Q.has('b')?2048:Math.min(4096,R.capabilities.maxTextureSize);
export async function cargar(av){let h=0;const N=14,t=p=>p.then(x=>{av(++h/N);return x});
  const L=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);const pm=new THREE.PMREMGenerator(R);hdr=n=>new HDRLoader().loadAsync(B+`mundo/entorno-${n}.hdr`).then(x=>{const{width:w,height:h,data:d}=x.image,c=d.slice(),q=w/4;for(let y=0;y<h;y++)for(let i=0;i<w;i++){const a=(y*w+i)*4,b=(y*w+(i+q)%w)*4;d[a]=c[b];d[a+1]=c[b+1];d[a+2]=c[b+2]}x.mapping=THREE.EquirectangularReflectionMapping;const e=pm.fromEquirectangular(x).texture;x.dispose();return e});
  const [d,f,l,e,mm,mn,mr,mab,mc,my,myn,cal,g,p,gv,ed,en]=await Promise.all([t(asegura(luz.noche)),0,0,t(tex('extra-2048.webp',false)),t(tex('t_mesa.webp')),t(tex('t_mesa_n.webp',false)),t(tex('t_mesa_r.webp',false)),t(tex('t_abedul.webp')),t(tex('t_contra.webp')),t(tex('t_yeso.webp')),t(tex('t_yeso_n.webp',false)),t(tex('calcos.webp')),t(L.loadAsync(B+'mundo/escena.glb')),t(L.loadAsync(B+'mundo/piezas.glb')),t(L.loadAsync(B+'mundo/gavilan.glb')),t(hdr('dia')),0]);
  U.uExtra.value=e;for(const x of[mm,mn,mr,mab,mc,my,myn])x.wrapS=x.wrapT=THREE.RepeatWrapping;mapas.mesa=mapas.canto=mm;normales.mesa=normales.canto=mn;rugosas.mesa=rugosas.canto=mr;mapas.pared=my;normales.pared=myn;mapas.calco=cal;mapas.abedul=mab;mapas.contrachapado=mc;entornos.dia=ed;escena.environment=ed;
  const est=[];g.scene.updateMatrixWorld(true);g.scene.traverse(o=>{if(o.isMesh){let q=o,s=false;while(q){if(q.name==='estatico'||q.name==='calcos')s=true;q=q.parent}if(s)est.push(o)}});
  for(const o of est){const geo=o.geometry;suelta(geo,o.matrixWorld);o.position.set(0,0,0);o.quaternion.identity();o.scale.set(1,1,1);geo.setAttribute('aTecla',geo.attributes.color);geo.deleteAttribute('color');o.material=fijo(o.material.name);const nm=o.material.name;o.castShadow=nm!=='pared'&&nm!=='calco';o.receiveShadow=true;o.customDepthMaterial=matSombra;if(nm==='calco')o.renderOrder=2;medirGrupos(geo,o);o.matrixAutoUpdate=false;o.updateMatrix()}
  g.scene.traverse(o=>{if(o.name)nodos[o.name]=o;if(o.isMesh&&!est.includes(o)){o.material=material(o.material.name);o.castShadow=o.receiveShadow=true}});
  // las teclas necesitan hundirse también en la sombra: no se nota, se ahorra
  const s0=nodos.estatico,s1=nodos.calcos;for(const s of[s0,s1])s.traverse(o=>{if(!est.includes(o)){o.position.set(0,0,0);o.quaternion.identity();o.scale.set(1,1,1)}});fijos.add(s0,s1);for(const c of[...g.scene.children])if(c!==s0&&c!==s1)sueltos.add(c);
  for(const gr of Object.values(grupos))for(const n of gr.s){const o=nodos[n];if(!o)continue;o.updateMatrix();o.matrixAutoUpdate=false;gr.nodos.push({n:o,m:o.matrix.clone()})}for(const t of teclaPos)if(t)t.p.divideScalar(t.n);
  nodos.gavilan=gv.scene.getObjectByName('gavilan');gv.scene.traverse(o=>{if(o.name)nodos[o.name]=o;if(o.isMesh){o.material=material(o.material.name);o.castShadow=o.receiveShadow=true}});escena.add(nodos.gavilan);
  p.scene.traverse(o=>{if(o.isMesh)o.userData.mat=o.material.name});for(const c of p.scene.children)piezas[c.name]=c;
  const b=nodos.bombilla;b.castShadow=false;b.material=new THREE.MeshBasicMaterial({color:'#e9e2d2'});const pb=b.getWorldPosition(new THREE.Vector3());const dir=new THREE.Vector3(-.62,-.77,.16).normalize();flexo.position.copy(pb).addScaledVector(dir,.45);flexo.target.position.copy(pb).addScaledVector(dir,8);
  luzYa()}

// La malla viene comprimida en enteros: se pasa a unidades del mundo para que grupos y teclas se muevan a su escala
function suelta(g,m){for(const n of['position','normal']){const a=g.attributes[n],f=new Float32Array(a.count*3);for(let i=0;i<a.count;i++){f[i*3]=a.getX(i);f[i*3+1]=a.getY(i);f[i*3+2]=a.getZ(i)}g.setAttribute(n,new THREE.BufferAttribute(f,3))}g.applyMatrix4(m)}
const vq=new THREE.Vector3();const porI=Object.fromEntries(Object.values(grupos).map(g=>[g.i,g]));
function medirGrupos(geo,o){const p=geo.attributes.position,c=geo.attributes.aTecla;for(let i=0;i<p.count;i++){const k=Math.round(c.getY(i)*255),t=Math.round(c.getX(i)*255);if(!k&&!t)continue;vq.fromBufferAttribute(p,i);porI[k]?.caja.expandByPoint(vq);if(t){const q=teclaPos[t]??={p:new THREE.Vector3(),n:0};q.p.add(vq);q.n++}}}
const cd=new THREE.Color('#e9e2d2'),cn=new THREE.Color('#ffd7a0').multiplyScalar(5);
export function luzYa(){const n=luz.intro?0:luz.noche,d=1-n;U.uP.value.set(d*ESC.dia,n*ESC.flexo*1.4,n*ESC.letrero*1.15,0);
  const kT=luz.tele*mix(.30,.55,n)*ESC.tele*.55,kP=luz.pc*mix(.3,.55,n)*ESC.pc*.9;U.uT.value.set(luz.cTele.r,luz.cTele.g,luz.cTele.b).multiplyScalar(kT);U.uC.value.set(luz.cPc.r,luz.cPc.g,luz.cPc.b).multiplyScalar(kP);
  const dia=n<.5;sol.visible=dia;flexo.visible=!dia;sol.intensity=(luz.intro?2.3:4.7)*Math.max(0,1-2*n);flexo.intensity=105*Math.max(0,2*n-1);
  if(entornos.dia){escena.environment=(n>.5&&entornos.noche)||entornos.dia;escena.environmentIntensity=mix(.25,1,Math.abs(n-.5)*2)*(n>.5?1.25:1);const ei=escena.environmentIntensity;for(const m of din){m.envMap=escena.environment;m.envMapIntensity=n>.5?ei*m.userData.kn:ei}}
  if(nodos.bombilla)nodos.bombilla.material.color.lerpColors(cd,cn,n)}
// ── Interfaz: su propia escena con luz de estudio, siempre legible sea de día o de noche
export const ui=new THREE.Scene();export const camUI=new THREE.PerspectiveCamera(26,1,1,40);
export const clave=new THREE.DirectionalLight('#fff1dc',2.5);clave.position.set(-4.5,7,1);clave.target.position.set(0,-.6,-12);ui.add(clave,clave.target,new THREE.HemisphereLight('#dfe8ff','#a07a55',.75));
clave.castShadow=true;{const s=clave.shadow,c=s.camera;s.mapSize.setScalar(LIGERO?1024:2048);c.left=-7;c.right=7;c.top=5.5;c.bottom=-5.5;c.near=2;c.far=26;s.bias=-.0008;s.normalBias=.02;s.radius=4}
export const enUI=new Set();export const paraUI=(m,f=1)=>{m.envMap=entornos.dia;m.envMapIntensity=.8*f;return m};
let sombraHasta=0;export const pideSombra=(s=.1)=>{sombraHasta=Math.max(sombraHasta,performance.now()+s*1000)};
export const tocaSombra=()=>{if(performance.now()<sombraHasta)R.shadowMap.needsUpdate=true};

// ── Salida: HDR + destello suave + color
const tri=new THREE.BufferGeometry();tri.setAttribute('position',new THREE.BufferAttribute(new Float32Array([-1,-1,0,3,-1,0,-1,3,0]),3));
const V='varying vec2 v;void main(){v=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}';const oc=new THREE.OrthographicCamera(-1,1,1,-1,0,1);
const pase=(f,u)=>{const m=new THREE.ShaderMaterial({vertexShader:V,fragmentShader:f,uniforms:u,depthTest:false,depthWrite:false});const s=new THREE.Scene();const q=new THREE.Mesh(tri,m);q.frustumCulled=false;s.add(q);return{m,s,u,ver(t){R.setRenderTarget(t);R.render(s,oc)}}};
const baja=pase(`varying vec2 v;uniform sampler2D t;uniform vec2 p;uniform float um;void main(){vec3 c=vec3(0.);for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){float w=(i==0?2.:1.)*(j==0?2.:1.);vec3 s=min(max(texture2D(t,v+vec2(i,j)*p).rgb,0.),vec3(12.));if(um>0.){float l=max(s.r,max(s.g,s.b));s*=smoothstep(um,um+.9,l);}c+=s*w;}gl_FragColor=vec4(c/16.,1.);}`,{t:{value:null},p:{value:new THREE.Vector2()},um:{value:0}});
const sube=pase(`varying vec2 v;uniform sampler2D t,b;uniform vec2 p;void main(){vec3 c=vec3(0.);for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){float w=(i==0?2.:1.)*(j==0?2.:1.);c+=texture2D(t,v+vec2(i,j)*p).rgb*w;}gl_FragColor=vec4(texture2D(b,v).rgb+c/16.*.85,1.);}`,{t:{value:null},b:{value:null},p:{value:new THREE.Vector2()}});
export const lente={foco:26,fuerza:20};
const dof=pase(`varying vec2 v;uniform sampler2D t,z;uniform vec2 p,nf;uniform float foco,K,mx;
  float lz(vec2 q){float d=texture2D(z,q).r;return nf.x*nf.y/(nf.y-d*(nf.y-nf.x));}
  float co(float d){return clamp((1.-foco/d)*K,-mx,mx);}
  void main(){float d=lz(v),c=abs(co(d));vec3 s=min(texture2D(t,v).rgb,vec3(10.));float n=1.,r=.9;float a=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)*6.283;
    for(int i=0;i<NT;i++){a+=2.39996;r=mx*sqrt((float(i)+.7)/float(NT));vec2 q=v+vec2(cos(a),sin(a))*p*r;float e=lz(q),g=abs(co(e));if(e>d)g=min(g,c*2.);float m=smoothstep(r-1.2,r+1.2,g);s+=mix(s/n,min(texture2D(t,q).rgb,vec3(10.)),m);n+=1.;}
    gl_FragColor=vec4(s/n,c);}`.replaceAll('NT',LIGERO?'20':'34'),{t:{value:null},z:{value:null},p:{value:new THREE.Vector2()},nf:{value:new THREE.Vector2()},foco:{value:20},K:{value:20},mx:{value:10}});
export const fin=pase(`varying vec2 v;uniform sampler2D t,b,df,iu;uniform float k,vi,ti,ab,fo,osc;uniform vec2 r;
  vec3 mundo(vec2 q){vec2 e=1.6/r;vec4 d=(texture2D(df,q)*2.+texture2D(df,q+vec2(e.x,e.y))+texture2D(df,q+vec2(-e.x,e.y))+texture2D(df,q+vec2(e.x,-e.y))+texture2D(df,q-e))/6.;return mix(texture2D(t,q).rgb,d.rgb,smoothstep(.6,2.2,d.a));}
  vec3 neutro(vec3 c){float s=.8-.04,d=.15;float x=min(c.r,min(c.g,c.b));float o=x<.08?x-6.25*x*x:.04;c-=o;float p=max(c.r,max(c.g,c.b));if(p<s)return c;float q=1.-s;float n=1.-q*q/(p+q-s);c*=n/p;float g=1.-1./(d*(p-n)+1.);return mix(c,vec3(n),g);}
  float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
  void main(){vec2 q=v-.5;vec3 c;if(ab>.001){vec2 o=q*ab;c=vec3(mundo(v+o).r,mundo(v).g,mundo(v-o).b);}else c=mundo(v);c=max(c,0.);c+=texture2D(b,v).rgb*k;
  c*=1.-vi*smoothstep(.25,1.05,length(q*vec2(1.15,1.)*1.35));c*=1.-osc*(.24+.46*smoothstep(.62,.0,v.y)+.42*smoothstep(.52,.12,v.x)*step(1.,r.x/r.y));vec4 ui=texture2D(iu,v);c=c*(1.-ui.a)+ui.rgb;c=neutro(c*1.06);float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,1.09);c=mix(c,c*c*(3.-2.*c),.16);c*=1.-fo;
  c=mix(c*12.92,1.055*pow(max(c,0.),vec3(1./2.4))-.055,step(.0031308,c));c+=(h(v*r+ti)-.5)*.014;gl_FragColor=vec4(c,1.);}`,{t:{value:null},b:{value:null},k:{value:.1},vi:{value:.34},ti:{value:0},ab:{value:0},fo:{value:0},osc:{value:0},df:{value:null},iu:{value:null},r:{value:new THREE.Vector2()}});
let rt,rd,ru,niv=[],sub=[];export const uiVisible={v:true};export const tam={w:1,h:1,pr:1,asp:1};let escalaR=1;
export function medir(){tam.w=innerWidth;tam.h=innerHeight;tam.asp=tam.w/tam.h;tam.pr=Math.min(devicePixelRatio||1,LIGERO?2:2)*escalaR;R.setPixelRatio(tam.pr);R.setSize(tam.w,tam.h,false);const W=Math.round(tam.w*tam.pr),H=Math.round(tam.h*tam.pr);
  rt?.dispose();rt?.depthTexture?.dispose();rd?.dispose();ru?.dispose();[...niv,...sub].forEach(x=>x.dispose());const o={type:THREE.HalfFloatType,depthBuffer:false};rt=new THREE.WebGLRenderTarget(W,H,{type:THREE.HalfFloatType,samples:4,depthTexture:new THREE.DepthTexture(W,H,THREE.UnsignedIntType)});rd=new THREE.WebGLRenderTarget(W>>1,H>>1,o);ru=new THREE.WebGLRenderTarget(W,H,{type:THREE.HalfFloatType,samples:4});camUI.aspect=tam.asp;camUI.updateProjectionMatrix();niv=[];sub=[];let w=W,h=H;for(let i=0;i<(LIGERO?4:6);i++){w=Math.max(2,w>>1);h=Math.max(2,h>>1);niv.push(new THREE.WebGLRenderTarget(w,h,o));sub.push(new THREE.WebGLRenderTarget(w,h,o))}fin.u.r.value.set(W,H);cam.aspect=tam.asp}
let huella=0;const suma=(o,h)=>{if(!o.visible)return h;const p=o.position,r=o.rotation,s=o.scale;h+=p.x*3.1+p.y*7.7+p.z*5.3+r.x*11.9+r.y*13.7+r.z*17.3+s.x*2.3+s.y*1.7+o.id*.01;for(const c of o.children)h=suma(c,h);return h};
const seMueve=()=>{const h=suma(ui,0),m=Math.abs(h-huella)>.0004;huella=h;return m};
export function pintar(t){R.info.reset();tocaSombra();const mu=uiVisible.v&&seMueve();R.setRenderTarget(rt);R.setClearAlpha(1);R.render(escena,cam);const sm=R.shadowMap.needsUpdate;R.setRenderTarget(ru);R.setClearColor(0,0);R.clear();R.shadowMap.needsUpdate=mu;if(uiVisible.v)R.render(ui,camUI);R.shadowMap.needsUpdate=sm;R.setClearAlpha(1);
  dof.u.t.value=rt.texture;dof.u.z.value=rt.depthTexture;dof.u.p.value.set(1/rt.width,1/rt.height);dof.u.nf.value.set(cam.near,cam.far);dof.u.foco.value=lente.foco;const ks=rt.height/810;dof.u.K.value=lente.fuerza*ks;dof.u.mx.value=9*ks;dof.ver(rd);fin.u.df.value=rd.texture;fin.u.iu.value=ru.texture;let a=rt;niv.forEach((n,i)=>{baja.u.t.value=a.texture;baja.u.p.value.set(1/a.width,1/a.height);baja.u.um.value=i?0:1.15;baja.ver(n);a=n});
  let s=niv.at(-1);for(let i=niv.length-2;i>=0;i--){sube.u.t.value=s.texture;sube.u.b.value=niv[i].texture;sube.u.p.value.set(1/s.width,1/s.height);sube.ver(sub[i]);s=sub[i]}
  fin.u.t.value=rt.texture;fin.u.b.value=s.texture;fin.u.ti.value=t%10;fin.ver(null)}
// Baja resolución solo si hace falta
// Resolución según lo que aguante el equipo: baja si no llega y vuelve a subir si sobra, sin quedarse oscilando
let ac=0,nf=0,bien=0,techo=1;export function vigilar(dt){if(dt>.12)return;ac+=dt;nf++;if(ac<1.6)return;const f=nf/ac;ac=nf=0;if(f<43&&escalaR>.55){techo=Math.max(.55,escalaR*.86);escalaR=techo;bien=-99;medir()}else if(f>56&&escalaR<techo){if(++bien>3){bien=0;escalaR=Math.min(techo,escalaR/.86);medir()}}}
// Un fotograma de prueba con todo a la vista en cada luz: los programas quedan compilados antes de empezar
export async function calienta(extra){const n0=luz.noche,i0=luz.intro;luz.intro=0;const oc=[];escena.traverse(o=>{if(!o.visible&&o!==sol&&o!==flexo){oc.push(o);o.visible=true}});const uo=[];ui.traverse(o=>{if(!o.visible){uo.push(o);o.visible=true}});const fc=[];for(const r of[escena,ui])r.traverse(o=>{if(o.isMesh&&o.frustumCulled){fc.push(o);o.frustumCulled=false}});
  for(const n of[n0>.5?0:1,n0>.5?1:0]){luz.noche=n;luzYa();await Promise.all([R.compileAsync(escena,cam),R.compileAsync(ui,camUI)]);R.shadowMap.needsUpdate=true;pintar(0);await new Promise(r=>setTimeout(r,0))}
  for(const o of[...oc,...uo])o.visible=false;for(const o of fc)o.frustumCulled=true;luz.noche=n0;luz.intro=i0;luzYa()}
