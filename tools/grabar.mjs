// Graba metraje real de cada juego web para las pantallas del escritorio.
// node tools/grabar.mjs pc|movil lote/total [nombre,nombre]
import {chromium} from 'playwright';import fs from 'fs';import path from 'path';import {spawn} from 'child_process';
const [modo='pc',lote='0/1',solo='']=process.argv.slice(2);const [i0,n]=lote.split('/').map(Number);
const movil=modo==='movil';const T=+process.env.T||12000,CONC=+process.env.CONC||3;
const juegos=JSON.parse(fs.readFileSync('data/games.json')).filter(g=>g.play&&(!solo||solo.split(',').includes(g.name))).filter((_,i)=>i%n===i0);
const tmp='tmp/grab-'+modo;fs.mkdirSync(tmp,{recursive:true});
const b=await chromium.launch({channel:undefined,args:['--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist','--mute-audio','--autoplay-policy=no-user-gesture-required']});
const W=movil?390:1120,H=movil?693:700;
const ff=a=>new Promise(r=>spawn('ffmpeg',['-y','-loglevel','error',...a],{stdio:'inherit'}).on('close',r));
async function uno(g){
  const c=await b.newContext({viewport:{width:W,height:H},deviceScaleFactor:movil?1.5:1,isMobile:movil,hasTouch:movil,locale:'es-ES',
    ...(movil?{userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1'}:{})});
  const p=await c.newPage();
  await p.addInitScript(()=>{const o=EventTarget.prototype.addEventListener;window.__l={};EventTarget.prototype.addEventListener=function(t,...a){window.__l[t]=(window.__l[t]||0)+1;return o.call(this,t,...a)}});
  const err=[];p.on('pageerror',e=>err.push(e.message.slice(0,80)));p.on('dialog',d=>d.dismiss().catch(()=>{}));
  const s=await c.newCDPSession(p);const fr=[];
  const inf={name:g.name};
  try{
    await p.goto(g.play,{waitUntil:'load',timeout:20000}).catch(()=>{});await p.waitForTimeout(2200);
    s.on('Page.screencastFrame',f=>{fr.push([f.metadata.timestamp,f.data]);s.send('Page.screencastFrameAck',{sessionId:f.sessionId}).catch(()=>{})});
    await s.send('Page.startScreencast',{format:'jpeg',quality:88,maxWidth:W*(movil?1.5:1)|0,maxHeight:H*(movil?1.5:1)|0,everyNthFrame:2});
    const t0=Date.now();const K=['ArrowRight','ArrowUp','ArrowRight','Space','ArrowDown','ArrowLeft','KeyZ','KeyX','Enter'];let k=0;
    const toque=(x,y)=>(movil?p.touchscreen.tap(x,y):p.mouse.click(x,y)).catch(()=>{});
    while(Date.now()-t0<T){
      const t=Date.now()-t0;
      if(t<5200){ // cruzar título
        const btn=await p.evaluate(()=>{const e=[...document.querySelectorAll('button,a,[role=button]')].filter(e=>{const r=e.getBoundingClientRect();return r.width>20&&r.height>14&&r.top>=0&&r.bottom<=innerHeight&&/jug|empez|comenz|start|play|nueva|entrar|continuar|aventura|new game|begin|toca/i.test(e.textContent)&&!/github|código|instal/i.test(e.textContent)&&!(e.href&&!e.href.startsWith(location.href.split('#')[0]))})[0];if(!e)return null;const r=e.getBoundingClientRect();return[r.x+r.width/2,r.y+r.height/2]}).catch(()=>null);
        if(btn)await toque(...btn);else{await toque(W/2,H/2);await p.keyboard.press('Enter').catch(()=>{});}
        await p.waitForTimeout(700);
      }else{const key=K[k++%K.length];await p.keyboard.down(key).catch(()=>{});await p.waitForTimeout(key.startsWith('Arrow')?520:90);await p.keyboard.up(key).catch(()=>{});if(k%5===0)await toque(W*(.35+.3*((k*37)%10)/10),H*.55);}
    }
    await s.send('Page.stopScreencast').catch(()=>{});
    Object.assign(inf,await p.evaluate(()=>({l:window.__l,sw:document.documentElement.scrollWidth,iw:innerWidth,sh:document.documentElement.scrollHeight})).catch(()=>({})));
    if(fr.length<3){const j=await p.screenshot({type:'jpeg',quality:88});fr.length=0;fr.push([0,j.toString('base64')],[7,j.toString('base64')])}
    const fin=fr.at(-1)[0],ini=Math.max(fr[0][0],fin-6.4);const d=`${tmp}/${g.name}`;fs.rmSync(d,{recursive:true,force:true});fs.mkdirSync(d,{recursive:true});
    const sel=fr.filter(f=>f[0]>=ini);let lst='';sel.forEach((f,i)=>{fs.writeFileSync(`${d}/${i}.jpg`,Buffer.from(f[1],'base64'));const dur=Math.max(.01,(sel[i+1]?.[0]??f[0]+.05)-f[0]);lst+=`file '${i}.jpg'\nduration ${dur.toFixed(4)}\n`});
    fs.writeFileSync(`${d}/l.txt`,lst);const vf=movil?'scale=360:640:force_original_aspect_ratio=increase,crop=360:640,fps=20':'scale=640:400:force_original_aspect_ratio=increase,crop=640:400,fps=20';
    await ff(['-f','concat','-safe','0','-i',`${d}/l.txt`,'-vf',vf,'-t','6','-c:v','libx264','-profile:v','main','-pix_fmt','yuv420p','-crf','28','-preset','slow','-movflags','+faststart','-an',`public/media/${modo}/${g.name}.mp4`]);
    fs.copyFileSync(`${d}/${sel.length>>1}.jpg`,`${tmp}/${g.name}.jpg`);inf.fr=sel.length;fs.rmSync(d,{recursive:true,force:true});
  }catch(e){inf.err=e.message.slice(0,120)}
  inf.pe=err.slice(0,2);await c.close().catch(()=>{});fs.writeFileSync(`${tmp}/${g.name}.json`,JSON.stringify(inf));
}
const q=[...juegos];await Promise.all(Array.from({length:CONC},async()=>{while(q.length)await uno(q.shift())}));
console.log(modo,lote,'ok',juegos.length);await b.close();process.exit(0);
