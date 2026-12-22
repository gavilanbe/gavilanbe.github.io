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
  paso(k=0,vel=0,pan=0){if(!vivo())return;const t=C.currentTime,q=Math.min(1,vel/14);ruido(t,.10,.017,1250+k*40+q*500,1.8,{pan});seno(215+k*9+q*60,t,.17,.05,{f2:128,pan});ruido(t+.018,.05,.016,820,1.6,{pan})},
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
  cajonito(i=0){if(!vivo())return;const t=C.currentTime;ruido(t,.09,.11,420,.8,{f2:760,at:.02});seno(190+i*11,t+.07,.11,.05,{f2:130});ruido(t+.1,.05,.05,1500,.6,{at:.01})},
  viento(v=1){if(!vivo())return;const t=C.currentTime;ruido(t,.13*v,.75,240,.7,{f2:760,at:.3,ec:.3})},
  luz(on){if(!vivo())return;const t=C.currentTime;ruido(t,.28,.018,1900,1.6,{pan:.6});seno(on?260:190,t,.13,.04,{pan:.6});ruido(t+.05,.09,.015,1300,2,{pan:.6})},
  nota(i=0,pan=0){if(!vivo())return;const t=C.currentTime,f=N([57,60,62,64,67,69,72,74,76][i%9]);seno(f,t,.34,.55,{ec:.3,pan});seno(f*3.93,t,.07,.10,{pan});ruido(t,.09,.012,900,1.4,{pan})},
  sello(){if(!vivo())return;const t=C.currentTime;seno(96,t,.42,.09,{f2:56,pan:-.35});ruido(t,.20,.03,620,.9,{pan:-.35,ec:.06});ruido(t+.10,.05,.04,1500,.8,{pan:-.35})},
  gaveta(ab=1,pan=0){if(!vivo())return;const t=C.currentTime;ruido(t,.17,ab?.26:.20,ab?300:460,.7,{f2:ab?620:260,at:.05,pan,ec:.06});seno(ab?88:74,t+(ab?.24:.19),.34,.10,{f2:50,pan});ruido(t+(ab?.24:.19),.13,.03,520,1,{pan})},
  roza(){if(!vivo())return;const t=C.currentTime;ruido(t,.028,.02,1300,1.6,{ec:.04})},
  pulsa(){if(!vivo())return;const t=C.currentTime,k=Math.random();ruido(t,.16,.016,1350+350*k,1.5,{ec:.08});seno(175+30*k,t,.2,.045,{f2:95,ec:.05});ruido(t+.022,.13,.02,820,1.6,{ec:.06})},
  suelta(){if(!vivo())return;const t=C.currentTime;ruido(t,.07,.014,1900,1.8,{ec:.05});seno(240,t,.06,.03,{f2:170})},
  papel(){if(!vivo())return;const t=C.currentTime;ruido(t,.075,.13,1500,.5,{f2:2600,at:.03,ec:.08,pan:-.35});ruido(t+.07,.06,.05,900,.8,{pan:-.35,ec:.05})},
  tope(){if(!vivo())return;const t=C.currentTime;seno(120,t,.3,.08,{f2:66});ruido(t,.1,.02,700,1.4)},
  madera(v=1,pan=0){if(!vivo())return;const t=C.currentTime;seno(205,t,.26*v,.07,{f2:120,pan});ruido(t,.16*v,.022,950,1.5,{pan});seno(410,t,.05*v,.05,{pan})},
  graznido(f=1,pan=0){if(!vivo())return;const t=C.currentTime;for(const[u,a,b,v]of[[0,900,1320,1],[.09,1180,760,.8]]){const o=C.createOscillator(),q=C.createOscillator(),qa=C.createGain(),b1=C.createBiquadFilter(),g=C.createGain();o.type='sawtooth';o.frequency.setValueAtTime(a,t+u);o.frequency.exponentialRampToValueAtTime(b,t+u+.12);q.frequency.value=88;qa.gain.value=150;q.connect(qa).connect(o.frequency);b1.type='bandpass';b1.frequency.value=1500;b1.Q.value=1.6;g.gain.setValueAtTime(0,t+u);g.gain.linearRampToValueAtTime(.085*f*v,t+u+.014);g.gain.exponentialRampToValueAtTime(.0001,t+u+.15);o.connect(b1).connect(g);sal(g,pan,.18);o.start(t+u);q.start(t+u);o.stop(t+u+.17);q.stop(t+u+.17)}},
  aleteo(s=.8,pan=0){if(!vivo())return;const t=C.currentTime,n=Math.max(2,s*6|0);for(let i=0;i<n;i++)ruido(t+i*s/n,.10*(1-i/n*.4),.09,330,.8,{f2:720,at:.03,pan,ec:.12})},
  patas(pan=0){if(!vivo())return;const t=C.currentTime;for(const u of[0,.035]){ruido(t+u,.10,.015,1500,2,{pan});seno(260,t+u,.07,.03,{f2:170,pan})}},
  hoja(pan=-.7){if(!vivo())return;const t=C.currentTime;for(let i=0;i<5;i++)ruido(t+i*.045+Math.random()*.02,.05,.07,1900+Math.random()*700,.7,{at:.02,pan})},
  taza(pan=.1){if(!vivo())return;const t=C.currentTime;for(const[k,v,d]of[[1180,.10,.5],[1950,.05,.32],[2870,.02,.2]])seno(k,t,v,d,{pan,ec:.2});ruido(t,.08,.012,1700,2,{pan})},
  lapices(pan=.1){if(!vivo())return;const t=C.currentTime;for(let i=0;i<4;i++){seno(620+Math.random()*380,t+i*.04,.06,.05,{pan});ruido(t+i*.04,.06,.012,1500,2,{pan})}},
  reloj(){if(!vivo())return;const t=C.currentTime;[74,71,69,62].forEach((m,i)=>seno(N(m),t+i*.19,.12,1.1,{ec:.4,pan:-.8}))},
  iman(){if(!vivo())return;const t=C.currentTime;seno(150,t,.14,.09,{f2:230});ruido(t,.09,.018,1200,1.6)},
  trampilla(){if(!vivo())return;const t=C.currentTime;ruido(t,.12,.03,650,1.5,{pan:.3});seno(170,t+.02,.12,.06,{f2:120,pan:.3})},
  boton(){if(!vivo())return;const t=C.currentTime;seno(230,t,.18,.06,{f2:150});ruido(t,.13,.018,1500,1.4);seno(N(67),t+.02,.07,.16,{ec:.3})},
};
