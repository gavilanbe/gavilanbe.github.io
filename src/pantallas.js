import * as THREE from 'three';
import {B,nodos,luz,LIGERO,teclas} from './mundo.js';import {foto} from './objetos.js';import {CARA,COL} from './marca.js';import {lim,mix} from './util.js';import {son} from './sonido.js';
const V=`varying vec2 u;varying vec3 n,vv;void main(){u=uv;vec4 p=modelViewMatrix*vec4(position,1.);vv=-p.xyz;n=normalMatrix*normal;gl_Position=projectionMatrix*p;}`;
// tubo=1 → televisor o monitor; tubo=0 → cristal líquido de la portátil
const F=`varying vec2 u;varying vec3 n,vv;uniform sampler2D a,b;uniform float va,vb,k,ruido,enc,t,tubo,giro,br;uniform vec2 px;
 float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
 vec3 dec(vec3 c,float v){return v>.5?mix(c/12.92,pow((c+.055)/1.055,vec3(2.4)),step(.04045,c)):c;}
 vec3 lee(vec2 q){return mix(dec(texture2D(a,q).rgb,va),dec(texture2D(b,q).rgb,vb),k);}
 void main(){vec2 q=u;if(giro>.5)q=vec2(u.y,1.-u.x);q.y=1.-q.y;vec2 q0=q;
  float ab=tubo*smoothstep(0.,.35,enc),hz=mix(1.,mix(.004,1.,smoothstep(.25,1.,enc)),tubo),wx=mix(1.,smoothstep(0.,.3,enc),tubo);
  vec2 z=vec2((q.x-.5)/max(wx,.001)+.5,(q.y-.5)/hz+.5);float den=step(0.,z.x)*step(z.x,1.)*step(0.,z.y)*step(z.y,1.);
  float r=ruido;z.x+=(h(vec2(floor(z.y*90.),floor(t*30.)))-.5)*.05*r;z.y=fract(z.y+r*.25*step(.6,h(vec2(floor(t*14.),2.))));
  vec2 w=vec2(z.x,z.y);vec3 c;float d=.0011*tubo*(1.+r*6.);c=vec3(lee(w+vec2(d,0.)).r,lee(w).g,lee(w-vec2(d,0.)).b);
  float g=h(floor(w*vec2(320.,200.))+floor(t*30.));c=mix(c,vec3(g)*vec3(.8,.9,1.),r*.85);
  if(tubo>.5){float s=.5+.5*sin(w.y*px.y*3.14159);float f=lim(1.-fwidth(w.y)*px.y*.7);c*=mix(1.,.8+.32*s,f);float m=mod(gl_FragCoord.x,3.);c*=1.+f*.07*vec3(m<1.?1.:-.5,m>=1.&&m<2.?1.:-.5,m>=2.?1.:-.5);c*=1.06-.22*smoothstep(.3,.78,length(q0-.5));}
  c*=den*mix(smoothstep(0.,1.,enc),1.+3.*(1.-smoothstep(.2,.9,enc)),tubo)*step(.001,enc)*br;
  vec3 nn=normalize(n),e=normalize(vv);float fr=pow(1.-max(dot(nn,e),0.),3.);vec3 rf=reflect(-e,nn);float vx=smoothstep(.5,.56,rf.x+.55*u.x-.1+rf.y*.3)*(1.-smoothstep(.72,.78,rf.x+.55*u.x-.1+rf.y*.3));c+=(.012+.05*fr)*vec3(.75,.85,1.)+vx*.018*smoothstep(.2,1.,u.y);
  gl_FragColor=vec4(c+vec3(.006,.007,.011),1.);}`.replace('lim(1.','max(0.,1.');
const negro=new THREE.DataTexture(new Uint8Array([8,9,14,255]),1,1);negro.needsUpdate=true;
const muestra=document.createElement('canvas');muestra.width=muestra.height=4;const mx=muestra.getContext('2d',{willReadFrequently:true});
class Pantalla{constructor(n,tubo,lineas){this.u={a:{value:negro},b:{value:negro},va:{value:0},vb:{value:0},k:{value:1},ruido:{value:0},enc:{value:0},t:{value:0},tubo:{value:tubo},giro:{value:0},br:{value:1},px:{value:new THREE.Vector2(lineas*1.6,lineas)}};
    const m=nodos[n];m.material=new THREE.ShaderMaterial({vertexShader:V,fragmentShader:F,uniforms:this.u});m.castShadow=false;this.malla=m;this.on=0;this.col=new THREE.Color(.5,.5,.5);this.meta=new THREE.Color(.5,.5,.5);
    this.vid=[0,1].map(()=>{const v=document.createElement('video');v.muted=true;v.loop=true;v.playsInline=true;v.preload='auto';v.crossOrigin='anonymous';const t=new THREE.VideoTexture(v);t.colorSpace=THREE.SRGBColorSpace;t.generateMipmaps=false;return{v,t}});this.iv=0;this.tx={};this.clave='';this.nm=0}
  encender(v){this.on=v}
  async poner(j,vertical=false,salto=true){const c=j.id+(vertical?'v':'');if(c===this.clave)return;this.clave=c;if(salto)this.u.ruido.value=1;const src=vertical?j.videoM:j.video;
    this.vid[this.iv].v.pause();
    const img=await foto(j).catch(()=>null);if(this.clave!==c||!img)return;let t=this.tx[c];if(!t){t=this.tx[c]=new THREE.Texture(vertical?recorte(img):img);t.flipY=true;t.colorSpace=THREE.SRGBColorSpace;t.needsUpdate=true}
    this.u.a.value=this.u.b.value;this.u.va.value=this.u.vb.value;this.u.b.value=t;this.u.vb.value=0;this.u.k.value=1;this.fuente=img;
    if(src){this.iv^=1;const o=this.vid[this.iv];o.v.src=B+src;o.v.oncanplay=()=>{if(this.clave===c){this.u.b.value=o.t;this.u.vb.value=1;this.fuente=o.v}o.v.oncanplay=null};o.v.play().catch(()=>{})}}
  lienzo(tex,cv){this.clave='lienzo';this.vid[this.iv].v.pause();this.u.b.value=tex;this.u.vb.value=0;this.fuente=cv}
  parar(p){const v=this.vid[this.iv].v;if(p)v.pause();else if(this.fuente===v)v.play().catch(()=>{})}
  paso(dt,t){const u=this.u;u.t.value=t%50;u.enc.value+=(this.on-u.enc.value)*Math.min(1,dt*(this.on?5:9));if(Math.abs(this.on-u.enc.value)<.002)u.enc.value=this.on;u.ruido.value=Math.max(0,u.ruido.value-dt*4.2);
    this.nm-=dt;if(this.nm<0&&this.on&&this.fuente){this.nm=.14;try{mx.drawImage(this.fuente,0,0,4,4);const d=mx.getImageData(0,0,4,4).data;let r=0,g=0,b=0;for(let i=0;i<64;i+=4){r+=d[i];g+=d[i+1];b+=d[i+2]}this.meta.setRGB(r/4080,g/4080,b/4080,THREE.SRGBColorSpace);const l=(this.meta.r+this.meta.g+this.meta.b)/3;this.meta.r=mix(l,this.meta.r,1.5);this.meta.g=mix(l,this.meta.g,1.5);this.meta.b=mix(l,this.meta.b,1.5);this.meta.r=Math.max(0,this.meta.r);this.meta.g=Math.max(0,this.meta.g);this.meta.b=Math.max(0,this.meta.b)}catch{}}
    this.col.lerp(this.meta,Math.min(1,dt*7))}}
const recorte=img=>{const c=document.createElement('canvas');c.width=360;c.height=612;const x=c.getContext('2d');const g=x.createLinearGradient(0,0,0,612);g.addColorStop(0,'#1C2340');g.addColorStop(1,'#2c3761');x.fillStyle=g;x.fillRect(0,0,360,612);x.filter='blur(18px)';x.drawImage(img,-310,0,980,612);x.filter='none';x.drawImage(img,0,193,360,225);return c};
export let tele,pc,por;
// ───── Terminal del PC
const W=1040,H=684;const cv=document.createElement('canvas');cv.width=W;cv.height=H;const x=cv.getContext('2d');let ct;
export const term={j:null,t:0,lin:[],img:null,ult:-1,n0:0};const MONO='ui-monospace,SFMono-Regular,Menlo,Consolas,monospace';
const cara=(X,Y,s)=>{CARA.forEach((c,i)=>{x.save();x.translate(X+(i%3)*106*s,Y+(i/3|0)*106*s);x.scale(s,s);x.beginPath();x.roundRect(0,0,100,100,9);x.fillStyle=c.f;x.fill();x.clip();for(const[k,d]of c.c){x.fillStyle=k;x.fill(new Path2D(d))}x.restore()})};
export function comandosDe(j){return[`git clone ${j.repo}`,`cd ${j.repo.split('/').pop()}`,...j.cmd]}
export async function terminal(j){term.j=j;term.t=0;term.n0=0;term.img=null;pc.u.ruido.value=.6;term.lin=j?comandosDe(j):[];if(j)term.img=await foto(j).catch(()=>null)}
let teclaT=0;const sueltas=[];
export function pulsaTecla(i=1+Math.random()*52|0,ms=90){teclas[i]=1;sueltas.push([i,performance.now()+ms])}
function pintaPC(t,dt){x.fillStyle='#0E1326';x.fillRect(0,0,W,H);
  if(!term.j){const s=1.05,w=312*s,X=Math.abs((t*70)%(2*(W-w))-(W-w)),Y=Math.abs((t*52)%(2*(H-w))-(H-w));cara(X,Y,s);return}
  term.t+=dt;const cps=95,fs=30;x.textBaseline='alphabetic';x.font=`600 ${fs}px ${MONO}`;const cab=Math.floor((W-126)/x.measureText('m').width);
  let n=Math.max(0,(term.t-.3)*cps);const total=term.lin.reduce((a,l)=>a+l.length+6,0);const vis=Math.min(n,total);
  if(n<total&&(vis|0)!==term.n0){term.n0=vis|0;if(performance.now()>teclaT){teclaT=performance.now()+58;pulsaTecla();son.tecla()}}
  let y=58;for(const l of term.lin){if(n<=0)break;x.fillStyle=COL.ambar;x.fillText('›',40,y);x.fillStyle=COL.hueso;const s=l.slice(0,n|0);let r='';const tr=[''];for(const w of s.split(/(?<=[ /])/)){if((tr.at(-1)+w).trimEnd().length>cab)tr.push('');tr[tr.length-1]+=w}tr.forEach((q,i)=>{x.fillText(q,76,y);r=q;if(i<tr.length-1)y+=fs*1.3});if(n<l.length+6&&(t*2.4%1<.6||n<l.length)){x.fillStyle=COL.ambar;x.fillRect(80+x.measureText(r).width,y-fs*.78,fs*.55,fs)}n-=l.length+6;y+=fs*1.5}
  if(term.img&&n>0){const q=lim((term.t-.3-total/cps)/.5),Y=y-fs*.6,h=H-Y-36,k=Math.min((W-80)/term.img.width,h/term.img.height),w=term.img.width*k,hh=term.img.height*k,X=40;const f=Math.ceil(q*24)/24;x.save();x.beginPath();x.rect(X,Y,w,hh*f);x.clip();x.drawImage(term.img,X,Y,w,hh);x.restore();if(f<1){x.fillStyle=COL.ambar;x.fillRect(X,Y+hh*f,w,4)}
    if(w<W-300){x.globalAlpha=q;x.fillStyle=COL.hueso;x.font='900 40px Archivo';envuelve(term.j.titulo,X+w+28,Y+36,W-X-w-66,42);x.globalAlpha=1}}}
const envuelve=(s,X,Y,w,lh)=>{let l='';for(const p of s.split(' ')){if(x.measureText(l+p).width>w&&l){x.fillText(l,X,Y);l='';Y+=lh}l+=p+' '}x.fillText(l,X,Y)};
export function hacerPantallas(){tele=new Pantalla('tv_pantalla',1,210);pc=new Pantalla('pc_pantalla',1,228);por=new Pantalla('por_pantalla',0,300);ct=new THREE.CanvasTexture(cv);ct.colorSpace=THREE.SRGBColorSpace;ct.generateMipmaps=false;ct.minFilter=THREE.LinearFilter;pc.lienzo(ct,cv)}
let fr=0;const ON=new THREE.Color('#A9D62F').multiplyScalar(2.2);const led={};
const pon=(n,c,v)=>{const o=nodos[n];if(!o)return;const m=led[n]??=(o.material=new THREE.MeshBasicMaterial({color:'#14161f'}));m.color.set('#14161f').lerp(c,v)};const cPC=new THREE.Color('#FFAA10').multiplyScalar(2),cR=new THREE.Color('#FF4B2B').multiplyScalar(2.2);
export function pasoPantallas(dt,t,est){tele.paso(dt,t);pc.paso(dt,t);por.paso(dt,t);fr+=dt;if(pc.on&&fr>1/30&&(est.v!=='ver'||est.ap==='pc')){pintaPC(t,fr);fr=0;ct.needsUpdate=true}
  const ahora=performance.now();for(let i=sueltas.length;i--;)if(sueltas[i][1]<ahora){teclas[sueltas[i][0]]=0;sueltas.splice(i,1)}
  luz.tele=tele.u.enc.value*(1+.6*tele.u.ruido.value);luz.pc=pc.u.enc.value;luz.cTele.copy(tele.col);luz.cPc.copy(pc.col).lerp(new THREE.Color(.25,.3,.5),.4);
  pon('tv_led',cR,tele.on*.8);pon('con_led',est.dentro?ON:cR,est.dentro?1:.55);pon('pc_led',cPC,pc.on*(term.j&&term.t<3?(Math.sin(t*38)>0?1:.1):.6));pon('por_led',ON,por.on)}
