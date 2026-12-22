export const {PI,sin,cos,abs,min,max,exp,hypot,floor,round}=Math;
export const lim=(x,a=0,b=1)=>x<a?a:x>b?b:x,mix=(a,b,t)=>a+(b-a)*t;
export const paso=(a,b,x)=>{const t=lim((x-a)/(b-a));return t*t*(3-2*t)};
export const E={sale:t=>1-(1-t)**3,sale5:t=>1-(1-t)**5,entra:t=>t*t*t,entrasale:t=>t<.5?4*t*t*t:1-(-2*t+2)**3/2,atras:t=>1+2.4*(t-1)**3+1.4*(t-1)**2,lin:t=>t};
export class Muelle{constructor(v=0,k=170,c=20){this.x=this.o=v;this.v=0;this.k=k;this.c=c}
  paso(dt){let n=Math.ceil(dt/.008);const h=dt/n;while(n--){this.v+=((this.o-this.x)*this.k-this.v*this.c)*h;this.x+=this.v*h}return this.x}
  pon(v){this.x=this.o=v;this.v=0}}
// Secuencias con async/await sobre el reloj del bucle
const vivas=new Set();
export const anim=(s,f,e=E.entrasale)=>new Promise(r=>{const a={t:0,s,f,e,r};vivas.add(a);f(e(0),0)});
export const espera=s=>anim(s,()=>{},E.lin);
export function avanzar(dt){for(const a of[...vivas]){a.t=min(a.s,a.t+dt);a.f(a.e(a.s?a.t/a.s:1),a.t);if(a.t>=a.s){vivas.delete(a);a.r()}}}

// Pausa de impacto: el mundo casi se para un instante
export const tiempo={lento:0};
