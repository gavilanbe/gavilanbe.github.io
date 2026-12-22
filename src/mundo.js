import * as THREE from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import {HDRLoader} from 'three/examples/jsm/loaders/HDRLoader.js';
import ESC from './luz.json';
import {lim,mix,PI,paso} from './util.js';
export const B=import.meta.env.BASE_URL;
export const TACTIL=matchMedia('(pointer:coarse)').matches;
const Q=new URLSearchParams(location.search);
export const LIGERO=TACTIL||Q.has('ligero');
export const lienzo=document.getElementById('lienzo');
export const R=new THREE.WebGLRenderer({canvas:lienzo,antialias:false,powerPreference:'high-performance',stencil:false,depth:false});
R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;R.shadowMap.autoUpdate=false;R.toneMapping=THREE.NoToneMapping;R.info.autoReset=false;
export const escena=new THREE.Scene();escena.background=new THREE.Color('#31456f');
export const cam=new THREE.PerspectiveCamera(26,1,.5,120);escena.add(cam);

// ── Estado de luz: dia ↔ noche y el brillo de cada pantalla, mezclado en el sombreador
export const luz={intro:0,noche:0,tele:0,pc:0,cTele:new THREE.Color(1,1,1),cPc:new THREE.Color(1,1,1)};
const U={uDia:{value:null},uFlexo:{value:null},uLetrero:{value:null},uExtra:{value:null},uP:{value:new THREE.Vector4(1,0,0,0)},uT:{value:new THREE.Vector3()},uC:{value:new THREE.Vector3()},uTecla:{value:new Float32Array(80)}};
export const teclas=U.uTecla.value;

const MAT={pared:['#5E7BB0',.95],mesa:['#ffffff',.55,0,.1],canto:['#E9DCC2',.5],hueso:['#EFE4D0',.4,0,.3],hueso2:['#D9CBB2',.5],noche:['#1C2340',.4,0,.2],negro:['#11131C',.5],bisel:['#1A1C27',.26,0,.6],brasa:['#EE4527',.32,0,.6],brasa2:['#C93318',.45,0,.2],ambar:['#FFAA10',.32,0,.5],pizarra:['#4A5F8F',.4,0,.2],abedul:['#ffffff',.52,0,.15],contrachapado:['#ffffff',.7],cromo:['#D8DADF',.2,1],laton:['#D9A648',.27,1],acero:['#8C919D',.36,1],goma:['#23252E',.75],hoja:['#3F7D50',.45,0,.25],hoja2:['#8DB05A',.5,0,.2],tierra:['#3A2A20',1],papel:['#F6F0E2',.9],tecla:['#F2E9D8',.48,0,.15],tecla2:['#4A5F8F',.48,0,.15],tecla3:['#F2482B',.48,0,.15],letrero:['#F6EDDC',.45,0,.25],tapete:['#26305A',.95],lapiz:['#FFAE12',.5],plastico:['#ffffff',.36,0,.4],etiqueta:['#ffffff',.42,0,.3]};
const gl=new THREE.TextureLoader();const tex=(u,srgb=true)=>new Promise((r,j)=>gl.load(B+'mundo/'+u,t=>{t.flipY=false;t.colorSpace=srgb?THREE.SRGBColorSpace:THREE.NoColorSpace;t.anisotropy=8;r(t)},undefined,j));
const grano=(()=>{const n=128,h=new Float32Array(n*n);for(let i=0;i<h.length;i++)h[i]=Math.random();const s=new Float32Array(n*n);for(let y=0;y<n;y++)for(let x=0;x<n;x++){let a=0;for(let j=-1;j<2;j++)for(let i=-1;i<2;i++)a+=h[((y+j+n)%n)*n+(x+i+n)%n];s[y*n+x]=a/9}
  const d=new Uint8Array(n*n*4);for(let y=0;y<n;y++)for(let x=0;x<n;x++){const k=(y*n+x)*4,dx=s[y*n+(x+1)%n]-s[y*n+(x+n-1)%n],dy=s[((y+1)%n)*n+x]-s[((y+n-1)%n)*n+x];d[k]=128-dx*220;d[k+1]=128-dy*220;d[k+2]=255;d[k+3]=255}
  const t=new THREE.DataTexture(d,n,n);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(9,9);t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.anisotropy=4;t.needsUpdate=true;return t})();
// Lo que se mueve no tiene luz horneada: recibe el entorno con más fuerza de noche
const din=new Set();export const dinamico=(m,noche=2.6)=>{din.add(m);m.userData.kn=noche;m.envMap=escena.environment;return m};
const cache={};const mapas={};
export function material(n,extra){const k='d:'+n;if(!extra&&cache[k])return cache[k];const[c,r,m=0,b=0]=MAT[n]||MAT.hueso;
  const o={name:n||'x',color:c,roughness:r,metalness:m,...extra};if(mapas[n])o.map=mapas[n];if(!m&&!['pared','papel','tierra'].includes(n)){o.normalMap=grano;o.normalScale=new THREE.Vector2(.16,.16)}
  const x=(b&&!LIGERO)?new THREE.MeshPhysicalMaterial({...o,clearcoat:b,clearcoatRoughness:.22}):new THREE.MeshStandardMaterial(o);if(!extra){cache[k]=x;dinamico(x)}return x}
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
function fijo(n){const k='f:'+n;if(cache[k])return cache[k];const m=material(n,{});m.lightMap=U.uDia.value;m.lightMap.channel=1;
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 aTecla;uniform float uTecla[80];').replace('#include <begin_vertex>','#include <begin_vertex>\nint kt=int(aTecla.r*255.+.5);if(kt>0&&kt<80)transformed.y-=uTecla[kt]*.075;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D uDia,uFlexo,uLetrero,uExtra;uniform vec4 uP;uniform vec3 uT,uC;').replace('#include <lights_fragment_maps>',TROZO)};
  m.customProgramCacheKey=()=>'fijo';return cache[k]=m}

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
export async function cargar(av){const res=LIGERO?2048:(Q.has('ligero')||Q.has('b')?2048:Math.min(4096,R.capabilities.maxTextureSize));let h=0;const N=11,t=p=>p.then(x=>{av(++h/N);return x});
  const L=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);const pm=new THREE.PMREMGenerator(R);const hdr=n=>new HDRLoader().loadAsync(B+`mundo/entorno-${n}.hdr`).then(x=>{const{width:w,height:h,data:d}=x.image,c=d.slice(),q=w/4;for(let y=0;y<h;y++)for(let i=0;i<w;i++){const a=(y*w+i)*4,b=(y*w+(i+q)%w)*4;d[a]=c[b];d[a+1]=c[b+1];d[a+2]=c[b+2]}x.mapping=THREE.EquirectangularReflectionMapping;const e=pm.fromEquirectangular(x).texture;x.dispose();return e});
  const [d,f,l,e,mm,ma,mc,g,p,ed,en]=await Promise.all([t(tex(`dia-${res}.webp`,false)),t(tex('flexo-2048.webp',false)),t(tex('letrero-2048.webp',false)),t(tex('extra-2048.webp',false)),t(tex('t_mesa.webp')),t(tex('t_abedul.webp')),t(tex('t_contra.webp')),t(L.loadAsync(B+'mundo/escena.glb')),t(L.loadAsync(B+'mundo/piezas.glb')),t(hdr('dia')),t(hdr('noche'))]);
  U.uDia.value=d;U.uFlexo.value=f;U.uLetrero.value=l;U.uExtra.value=e;for(const x of[mm,ma,mc])x.wrapS=x.wrapT=THREE.RepeatWrapping;mapas.mesa=mm;mapas.abedul=ma;mapas.contrachapado=mc;entornos.dia=ed;entornos.noche=en;escena.environment=ed;
  const est=[];g.scene.updateMatrixWorld(true);g.scene.traverse(o=>{if(o.isMesh){let q=o,s=false;while(q){if(q.name==='estatico')s=true;q=q.parent}if(s)est.push(o)}});
  for(const o of est){const geo=o.geometry;geo.setAttribute('aTecla',geo.attributes.color);geo.deleteAttribute('color');o.material=fijo(o.material.name);o.castShadow=o.material.name!=='pared';o.receiveShadow=true;o.matrixAutoUpdate=false;o.updateMatrix()}
  g.scene.traverse(o=>{if(o.name)nodos[o.name]=o;if(o.isMesh&&!est.includes(o)){o.material=material(o.material.name);o.castShadow=o.receiveShadow=true}});
  // las teclas necesitan hundirse también en la sombra: no se nota, se ahorra
  const s0=nodos.estatico;fijos.add(s0);for(const c of[...g.scene.children])if(c!==s0)sueltos.add(c);
  p.scene.traverse(o=>{if(o.isMesh)o.userData.mat=o.material.name});for(const c of p.scene.children)piezas[c.name]=c;
  const b=nodos.bombilla;b.castShadow=false;b.material=new THREE.MeshBasicMaterial({color:'#e9e2d2'});const pb=b.getWorldPosition(new THREE.Vector3());const dir=new THREE.Vector3(-.62,-.77,.16).normalize();flexo.position.copy(pb).addScaledVector(dir,.45);flexo.target.position.copy(pb).addScaledVector(dir,8);
  luzYa()}

const cd=new THREE.Color('#e9e2d2'),cn=new THREE.Color('#ffd7a0').multiplyScalar(5);
export function luzYa(){const n=luz.intro?0:luz.noche,d=1-n;U.uP.value.set(d*ESC.dia,n*ESC.flexo*1.0,n*ESC.letrero*.8,0);
  const kT=luz.tele*mix(.30,.55,n)*ESC.tele*.55,kP=luz.pc*mix(.3,.55,n)*ESC.pc*.9;U.uT.value.set(luz.cTele.r,luz.cTele.g,luz.cTele.b).multiplyScalar(kT);U.uC.value.set(luz.cPc.r,luz.cPc.g,luz.cPc.b).multiplyScalar(kP);
  sol.intensity=(luz.intro?2.3:4.7)*d;flexo.intensity=100*n;sol.visible=d>.01;flexo.visible=n>.01;
  if(entornos.dia){escena.environment=n>.5?entornos.noche:entornos.dia;escena.environmentIntensity=mix(.25,1,Math.abs(n-.5)*2)*(n>.5?1.25:1);const ei=escena.environmentIntensity;for(const m of din){m.envMap=escena.environment;m.envMapIntensity=n>.5?ei*m.userData.kn:ei}}
  if(nodos.bombilla)nodos.bombilla.material.color.lerpColors(cd,cn,n)}
let sombraHasta=0;export const pideSombra=(s=.1)=>{sombraHasta=Math.max(sombraHasta,performance.now()+s*1000)};
export const tocaSombra=()=>{if(performance.now()<sombraHasta)R.shadowMap.needsUpdate=true};

// ── Salida: HDR + destello suave + color
const tri=new THREE.BufferGeometry();tri.setAttribute('position',new THREE.BufferAttribute(new Float32Array([-1,-1,0,3,-1,0,-1,3,0]),3));
const V='varying vec2 v;void main(){v=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}';const oc=new THREE.OrthographicCamera(-1,1,1,-1,0,1);
const pase=(f,u)=>{const m=new THREE.ShaderMaterial({vertexShader:V,fragmentShader:f,uniforms:u,depthTest:false,depthWrite:false});const s=new THREE.Scene();const q=new THREE.Mesh(tri,m);q.frustumCulled=false;s.add(q);return{m,s,u,ver(t){R.setRenderTarget(t);R.render(s,oc)}}};
const baja=pase(`varying vec2 v;uniform sampler2D t;uniform vec2 p;uniform float um;void main(){vec3 c=vec3(0.);for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){float w=(i==0?2.:1.)*(j==0?2.:1.);vec3 s=min(max(texture2D(t,v+vec2(i,j)*p).rgb,0.),vec3(12.));if(um>0.){float l=max(s.r,max(s.g,s.b));s*=smoothstep(um,um+.9,l);}c+=s*w;}gl_FragColor=vec4(c/16.,1.);}`,{t:{value:null},p:{value:new THREE.Vector2()},um:{value:0}});
const sube=pase(`varying vec2 v;uniform sampler2D t,b;uniform vec2 p;void main(){vec3 c=vec3(0.);for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){float w=(i==0?2.:1.)*(j==0?2.:1.);c+=texture2D(t,v+vec2(i,j)*p).rgb*w;}gl_FragColor=vec4(texture2D(b,v).rgb+c/16.*.85,1.);}`,{t:{value:null},b:{value:null},p:{value:new THREE.Vector2()}});
export const fin=pase(`varying vec2 v;uniform sampler2D t,b;uniform float k,vi,ti,ab,fo;uniform vec2 r;
  vec3 neutro(vec3 c){float s=.8-.04,d=.15;float x=min(c.r,min(c.g,c.b));float o=x<.08?x-6.25*x*x:.04;c-=o;float p=max(c.r,max(c.g,c.b));if(p<s)return c;float q=1.-s;float n=1.-q*q/(p+q-s);c*=n/p;float g=1.-1./(d*(p-n)+1.);return mix(c,vec3(n),g);}
  float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
  void main(){vec2 q=v-.5;vec3 c;if(ab>.001){vec2 o=q*ab;c=vec3(texture2D(t,v+o).r,texture2D(t,v).g,texture2D(t,v-o).b);}else c=texture2D(t,v).rgb;c=max(c,0.);c+=texture2D(b,v).rgb*k;
  c*=1.-vi*smoothstep(.25,1.05,length(q*vec2(1.15,1.)*1.35));c=neutro(c*1.06);float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,1.09);c=mix(c,c*c*(3.-2.*c),.16);c*=1.-fo;
  c=mix(c*12.92,1.055*pow(max(c,0.),vec3(1./2.4))-.055,step(.0031308,c));c+=(h(v*r+ti)-.5)*.014;gl_FragColor=vec4(c,1.);}`,{t:{value:null},b:{value:null},k:{value:.1},vi:{value:.34},ti:{value:0},ab:{value:0},fo:{value:0},r:{value:new THREE.Vector2()}});
let rt,niv=[],sub=[];export const tam={w:1,h:1,pr:1,asp:1};let escalaR=1;
export function medir(){tam.w=innerWidth;tam.h=innerHeight;tam.asp=tam.w/tam.h;tam.pr=Math.min(devicePixelRatio||1,LIGERO?2:2)*escalaR;R.setPixelRatio(tam.pr);R.setSize(tam.w,tam.h,false);const W=Math.round(tam.w*tam.pr),H=Math.round(tam.h*tam.pr);
  rt?.dispose();[...niv,...sub].forEach(x=>x.dispose());const o={type:THREE.HalfFloatType,depthBuffer:false};rt=new THREE.WebGLRenderTarget(W,H,{type:THREE.HalfFloatType,samples:4});niv=[];sub=[];let w=W,h=H;for(let i=0;i<(LIGERO?4:6);i++){w=Math.max(2,w>>1);h=Math.max(2,h>>1);niv.push(new THREE.WebGLRenderTarget(w,h,o));sub.push(new THREE.WebGLRenderTarget(w,h,o))}fin.u.r.value.set(W,H);cam.aspect=tam.asp}
export function pintar(t){R.info.reset();tocaSombra();R.setRenderTarget(rt);R.render(escena,cam);let a=rt;niv.forEach((n,i)=>{baja.u.t.value=a.texture;baja.u.p.value.set(1/a.width,1/a.height);baja.u.um.value=i?0:1.15;baja.ver(n);a=n});
  let s=niv.at(-1);for(let i=niv.length-2;i>=0;i--){sube.u.t.value=s.texture;sube.u.b.value=niv[i].texture;sube.u.p.value.set(1/s.width,1/s.height);sube.ver(sub[i]);s=sub[i]}
  fin.u.t.value=rt.texture;fin.u.b.value=s.texture;fin.u.ti.value=t%10;fin.ver(null)}
// Baja resolución solo si hace falta
let ac=0,nf=0;export function vigilar(dt){if(dt>.2)return;ac+=dt;nf++;if(ac>1.6){const f=nf/ac;ac=nf=0;if(f<43&&escalaR>.55){escalaR*=.86;medir()}}}
