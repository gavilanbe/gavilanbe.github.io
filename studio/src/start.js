import {titleArt} from './splash.js'
const clamp=x=>Math.min(1,Math.max(0,x))
function spring(x){return x<=0?0:1-Math.exp(-7*x)*Math.cos(11*x)}
function rounded(c,x,y,w,h,r,color){
 c.fillStyle=color;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()
}
export function startScreen(){
 const art=titleArt()
 const layer=document.createElement('canvas');layer.width=1280;layer.height=800
 const c=layer.getContext('2d')
 function glyph(char,size,accent){
  const canvas=document.createElement('canvas');canvas.width=360;canvas.height=380
  const p=canvas.getContext('2d')
  p.textAlign='center';p.textBaseline='alphabetic';p.lineJoin='round'
  p.font=size+'px Titan, "Arial Black",Arial'
  const grad=p.createLinearGradient(0,231-size*.79,0,234)
  const pal=accent?['#ffb554','#ff663a','#fb5029','#e73624']:['#fff2a1','#ffdc56','#ffc13d','#ffac30']
  for(let i=0;i<4;i++)grad.addColorStop([0,.53,.54,1][i],pal[i])
  for(let i=22;i>=0;i-=2){
   p.strokeStyle='#1b1240';p.lineWidth=26;p.strokeText(char,180,228+i)
  }
  for(let i=16;i>0;i-=2){p.fillStyle=accent?'#b32c37':'#dd5927';p.fillText(char,180,228+i)}
  p.fillStyle=accent?'#ffe08f':'#fffbe0';p.fillText(char,180,223)
  p.fillStyle=grad;p.fillText(char,180,230)
  return [canvas,p.measureText(char).width-size*.048]
 }
 let letters
 function layout(){letters=[...'gavilanbe64'].map((l,i)=>glyph(l,i<9?196:249,i>8))}
 layout();if(!document.fonts.check('185px Titan'))document.fonts.load('185px Titan').then(layout)
 return (ctx,t,px,py,down,portrait=false)=>{
  // Se adapta el lienzo al formato de la pantalla LCD.
  const h=portrait?Math.max(685,Math.round(1280*ctx.canvas.height/ctx.canvas.width)):800
  if(layer.height!==h)layer.height=h
  art(c,t,px,py,h/800)
  c.save()
  const w=letters.reduce((n,x)=>n+x[1],0)+18
  c.translate(640+px*13,h*.43375+Math.sin(t*2.35)*6-py*11)
  c.rotate(-.05);c.scale(1090/w,1090/w);c.transform(1,0,-.076,1,0,0)
  let x=-w/2
  for(let j=0;j<letters.length;j++){
   let [picture,width]=letters[j],v=spring((t-.036*j)*1.46)
   if(j===9)x+=18
   c.save();c.translate(x+width/2,-184*(1-v)+3*Math.sin(t*3.1+j*.74));c.scale(v,v)
   c.drawImage(picture,-180,-228);c.restore();x+=width
  }
  c.restore()
  c.save();c.translate(640,h*.5675);c.globalAlpha=clamp((t-.56)*5)
  if(portrait)c.scale(1.17,1.17)
  c.font='800 29px Jakarta,Arial';c.letterSpacing='4px';c.textAlign='center';c.lineJoin='round';c.lineWidth=8;c.strokeStyle='#34235c'
  c.strokeText('LA COLECCIÓN EN CARTUCHO',0,0)
  c.fillStyle='#fffeec';c.fillText('LA COLECCIÓN EN CARTUCHO',0,0);c.restore()
  const s=spring((t-.72)*1.38)
  c.save();c.translate(640,h*.69375+(down?10:4*Math.sin(t*4.31)));const size=s*(portrait?Math.min(h/800,1.41):1);c.scale(size,size)
  const surface=c.createLinearGradient(0,-50,0,50)
  surface.addColorStop(0,'#fffef3');surface.addColorStop(1,'#ffecbe')
  rounded(c,-194,-53,388,118,60,'#27194e')
  rounded(c,-187,-46,374,103,54,'#cf663c')
  rounded(c,-187,-46,374,93,47,surface)
  rounded(c,-171,-34,70,69,34,'#f94d32')
  c.fillStyle='#fff9dc';c.beginPath();c.moveTo(-143,-16);c.lineTo(-117,0);c.lineTo(-143,17);c.fill()
  c.fillStyle='#211540';c.font='800 45px Bricolage,Arial';c.textAlign='center';c.fillText('Pulsa START',31,16,243)
  c.restore()
  if(portrait){ctx.drawImage(layer,0,0,ctx.canvas.width,ctx.canvas.height);return}
  ctx.save();ctx.clearRect(0,0,1024,640);ctx.beginPath();ctx.roundRect(0,0,1024,640,68);ctx.clip()
  ctx.drawImage(layer,0,0,1024,640);ctx.restore()
 }
}
