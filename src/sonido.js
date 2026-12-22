// Todo el sonido se sintetiza aquí: madera, plástico, muelle, tubo de imagen y disquetera.
let C,bus,rev,ruidoB,mudo=localStorage.getItem('gb-mudo')==='1';
export const estaMudo=()=>mudo;
export function silenciar(v){mudo=v;localStorage.setItem('gb-mudo',v?'1':'0');if(bus)bus.gain.setTargetAtTime(v?0:.85,C.currentTime,.03)}
export function despertar(){
  if(C){if(C.state!=='running')C.resume();return C}
  C=new (window.AudioContext||window.webkitAudioContext)();const lim=C.createDynamicsCompressor();lim.threshold.value=-10;lim.ratio.value=8;lim.attack.value=.002;lim.release.value=.12;
  const suave=C.createBiquadFilter();suave.type='highshelf';suave.frequency.value=5200;suave.gain.value=-7;bus=C.createGain();bus.gain.value=mudo?0:.85;bus.connect(suave).connect(lim).connect(C.destination);
  const n=C.sampleRate*1.3|0,ir=C.createBuffer(2,n,C.sampleRate);for(let c=0;c<2;c++){const d=ir.getChannelData(c);let l=0;for(let i=0;i<n;i++){const t=i/n;l+=((Math.random()*2-1)-l)*(.5-.42*t);d[i]=l*Math.pow(1-t,3.4)}}
  rev=C.createConvolver();rev.buffer=ir;const rg=C.createGain();rg.gain.value=.5;rev.connect(rg).connect(bus);
  ruidoB=C.createBuffer(1,C.sampleRate*2,C.sampleRate);const r=ruidoB.getChannelData(0);for(let i=0;i<r.length;i++)r[i]=Math.random()*2-1;return C}
document.addEventListener('visibilitychange',()=>{if(C)document.hidden?C.suspend():C.resume()});
const vivo=()=>C&&C.state==='running'&&!mudo;
const sal=(g,pan=0,ec=.15)=>{const p=C.createStereoPanner();p.pan.value=Math.max(-1,Math.min(1,pan));g.connect(p);p.connect(bus);if(ec){const e=C.createGain();e.gain.value=ec;p.connect(e).connect(rev)}};
function seno(f,t,v,d,{f2,tipo='sine',pan,ec,at=.001}={}){const o=C.createOscillator(),g=C.createGain();o.type=tipo;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+at);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);sal(g,pan,ec);o.start(t);o.stop(t+d+.02)}
function ruido(t,v,d,f,q=1,{f2,tipo='bandpass',pan,ec,at=.001}={}){const s=C.createBufferSource(),b=C.createBiquadFilter(),g=C.createGain();s.buffer=ruidoB;s.loop=true;b.type=tipo;b.frequency.setValueAtTime(f,t);if(f2)b.frequency.exponentialRampToValueAtTime(f2,t+d);b.Q.value=q;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+at);g.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(b).connect(g);sal(g,pan,ec);s.start(t,Math.random());s.stop(t+d+.02)}
const N=m=>440*2**((m-69)/12);
// G A V I L A N B E → sol la re' si re la fa# si mi'
export const MOTIVO=[67,69,74,71,62,69,66,71,76];
export const son={
  bloque(i,v=1,pan=0){if(!vivo())return;const t=C.currentTime,f=N(MOTIVO[i]-12);seno(f,t,.42*v,.5,{pan,ec:.3});seno(f*3.93,t,.09*v,.16,{pan});seno(f*9.1,t,.03*v,.05,{pan});seno(95,t,.4*v,.09,{f2:55,pan});ruido(t,.22*v,.03,1500,.8,{pan})},
  encaje(v=1,pan=0){if(!vivo())return;const t=C.currentTime;seno(170,t,.35*v,.1,{f2:70,pan});ruido(t,.25*v,.025,1900,1.2,{pan});ruido(t+.028,.16*v,.03,900,1.4,{pan})},
  acorde(){if(!vivo())return;const t=C.currentTime;[43,55,62,66,69,74].forEach((m,i)=>{const f=N(m);seno(f,t+i*.022,.17,2.6,{ec:.7});seno(f*2,t+i*.022,.05,1.3,{ec:.5});seno(f*3.93,t+i*.022,.03,.25)});seno(70,t,.6,.35,{f2:38});ruido(t,.3,.12,300,.6)},
  paso(k=0,pan=0){if(!vivo())return;const t=C.currentTime;ruido(t,.13,.02,1700+k*60,2.2,{pan});seno(310+k*18,t,.09,.04,{f2:200,pan})},
  roce(pan=0){if(!vivo())return;const t=C.currentTime;ruido(t,.035,.05,1400,1.5,{pan})},
  coge(){if(!vivo())return;const t=C.currentTime;ruido(t,.10,.22,500,.9,{f2:1900,at:.06});seno(220,t,.09,.12,{f2:340})},
  mete(){if(!vivo())return;const t=C.currentTime;ruido(t,.16,.11,900,1,{f2:380,at:.03});seno(120,t+.11,.6,.14,{f2:52});ruido(t+.11,.42,.03,1500,.9);ruido(t+.15,.22,.03,2300,1.8);seno(640,t+.15,.05,.05)},
  saca(){if(!vivo())return;const t=C.currentTime;ruido(t,.3,.03,1700,1);seno(150,t,.35,.12,{f2:320});ruido(t+.05,.12,.2,500,1,{f2:1300,at:.05})},
  tubo(){if(!vivo())return;const t=C.currentTime;seno(58,t,.55,.4,{f2:44});ruido(t,.16,.5,240,.6,{ec:.3});ruido(t+.03,.05,.7,2600,.7,{f2:900,at:.05});seno(196,t+.1,.05,.8,{at:.2})},
  apaga(){if(!vivo())return;const t=C.currentTime;seno(420,t,.12,.28,{f2:45});ruido(t,.12,.05,900,1)},
  canal(){if(!vivo())return;const t=C.currentTime;ruido(t,.055,.13,1700,.5);seno(130,t,.14,.05,{f2:90});ruido(t,.13,.015,1300,2)},
  tecla(pan=-.4){if(!vivo())return;const t=C.currentTime;const k=Math.random();ruido(t,.09+.05*k,.018,1500+500*k,1.6,{pan,ec:.05});seno(150+40*k,t,.09,.035,{f2:100,pan,ec:.05});ruido(t+.05,.035,.012,2100,2,{pan,ec:.05})},
  disquetera(){if(!vivo())return;const t=C.currentTime;ruido(t,.3,.03,1200,1,{pan:-.4});seno(110,t,.4,.1,{f2:60,pan:-.4});for(let i=0;i<9;i++){const u=t+.18+i*.075+(i>4?.09:0);seno(i%3?92:118,u,.1,.05,{tipo:'triangle',pan:-.4});ruido(u,.05,.03,700,2,{pan:-.4})}},
  cajon(ab=1,pan=0){if(!vivo())return;const t=C.currentTime;ruido(t,.16,.32,ab?320:700,.8,{f2:ab?850:260,at:.04,pan});if(ab)ruido(t+.29,.2,.03,900,1.3,{pan});else{seno(120,t+.24,.5,.13,{f2:60,pan});ruido(t+.24,.25,.03,1100,1,{pan})}},
  viento(v=1){if(!vivo())return;const t=C.currentTime;ruido(t,.13*v,.75,240,.7,{f2:760,at:.3,ec:.3})},
  luz(on){if(!vivo())return;const t=C.currentTime;ruido(t,.28,.018,1900,1.6,{pan:.6});seno(on?260:190,t,.13,.04,{pan:.6});ruido(t+.05,.09,.015,1300,2,{pan:.6})},
  boton(){if(!vivo())return;const t=C.currentTime;seno(230,t,.18,.06,{f2:150});ruido(t,.13,.018,1500,1.4);seno(N(67),t+.02,.07,.16,{ec:.3})},
};
