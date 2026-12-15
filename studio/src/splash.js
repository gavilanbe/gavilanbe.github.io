// Atardecer de la colección. Se rasterizan una vez los planos ilustrados.
// Los reflejos, las órbitas y el agua conservan movimiento independiente.
export function titleArt(){
 const {sin,cos,PI}=Math
 let seed=73
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 let g
 function paint(fn){
  const c=document.createElement('canvas')
  c.width=1352;c.height=872
  g=c.getContext('2d');g.translate(36,36);g.lineCap='round'
  fn()
  return c
 }
 const stops=(grad,colors)=>{colors.forEach((s,i)=>grad.addColorStop(i/(colors.length-1),s));return grad}
 const grad=(y,h,...colors)=>stops(g.createLinearGradient(0,y,0,y+h),colors)
 function ellipse(x,y,w,h,color,line=0){
  g.beginPath();g.ellipse(x,y,w,h,0,0,2*PI)
  if(line){g.lineWidth=line;g.strokeStyle=color;g.stroke()}
  else{g.fillStyle=color;g.fill()}
 }
 function glow(x,y,w,color){
  ellipse(x,y,w,w,stops(g.createRadialGradient(x,y,0,x,y,w),[color,color.slice(0,7)+'00']))
 }
 function path(d,c,line=0){
  const p=new Path2D(d)
  if(line){g.strokeStyle=c;g.lineWidth=line;g.stroke(p)}
  else{g.fillStyle=c;g.fill(p)}
 }
 function flare(x,y,s,c){
  g.save();g.translate(x,y);g.scale(s,s)
  path('M0 -1 Q.1 -.08 .78 0Q.09 .08 0 1Q-.1 .1 -.78 0Q-.09 -.1 0 -1Z',c)
  g.restore()
 }
 function planet(x,y,r,colors,ring=false){
  g.save();g.translate(x,y);g.rotate(-.35)
  glow(0,0,r*1.6,colors[1]+'55')
  if(ring){
   for(const [k,l,c] of [[1.94,15,'#af74ff'],[1.79,4,'#ffd9ba'],[2.12,2,'#f3adc1'],[2.18,1,'#ffb8a6']])ellipse(0,0,k*r,k*r*.18,c,l)
  }
  g.save();ellipse(0,0,r,r,grad(-r,r*1.85,...colors));g.clip()
  for(let i=0;i<32;i++){
   const h=(random()-.54)*r*1.96
   ellipse(-r*.36,h,r*1.8,random()*7,i%3?'#420b8318':'#fff1c21c')
  }
  const shade=stops(g.createRadialGradient(r*.56,-r*.63,r*.07,r*.47,-r*.51,1.58*r),['#fffbd37a','#ffbeb100','#1e115899'])
  ellipse(0,0,r,r,shade)
  ellipse(0,0,r,r,'#ffd3c488',5)
  g.restore()
  if(ring){
   for(const [k,l,c] of [[1.94,15,'#ffd0ac'],[1.79,4,'#ffe7ce'],[2.12,2,'#ffb9b1'],[2.18,1,'#fff2e3']]){
    g.beginPath();g.ellipse(0,0,k*r,k*r*.18,0,0,PI);g.lineWidth=l;g.strokeStyle=c;g.stroke()
   }
   flare(1.48*r,.21*r,16,'#fff9c9')
  }
  g.restore()
 }
 const stars=Array.from({length:47},()=>[random()*1280,random()*425,3+random()*9,random()*7])
 let shape=0,sky
 function skyLayer(ratio){return paint(()=>{
  g.fillStyle=grad(-36,721,'#110e48','#2a2883','#5454c8','#975fd3','#ff859b','#ffca8c')
  g.fillRect(-36,-36,1352,874)
  glow(696,580,382,'#ffc399d9')
  // Velo de polvo al otro lado de la órbita.
  for(let i=0;i<670;i++){
   const x=random()*1352-36,y=403-.26*x+(random()+random()-1)*128
   ellipse(x,y,random()*1.5,.9,'#98aaff55')
  }
  for(let i=0;i<240;i++){
   const x=random()*1352-36,y=random()*451-36,s=random()**3*2.35+.48
   ellipse(x,y,s,s,i%2?'#fffbd998':'#d7f0ffbd')
   if(s>2.3)glow(x,y,s*6,'#7cbaff60')
  }
  g.save();g.translate(536,401);g.rotate(-.37)
  ellipse(0,0,926,242,'#ffc5ff42',1.8)
  ellipse(0,0,926,259,'#ffd9fb26',1)
  g.restore()
  const orb=(x,y,r,palette,ring)=>{
   g.save();g.translate(x,y);g.scale(1,1/ratio)
   planet(0,0,r,palette,ring);g.restore()
  }
  orb(242,146,91,['#fff0b0','#ff857a','#b657c6','#51238a'],true)
  orb(1087,116,48,['#bafff9','#419bf8','#3a2aa1'])
  orb(970,170,13,['#fff5b4','#fb685b','#903673'])
  for(let i=0;i<6;i++)flare([104,364,566,733,875,1184][i],[229,76,138,66,119,62][i],7+i*2,'#fffcec')
  ellipse(650,636,130,130,grad(506,133,'#fffee0','#ffcf81'))
  glow(648,603,189,'#fff5a488')
  for(let i=0;i<32;i++){
   const x=random()*1390-65,y=438+random()*154
   for(let j=0;j<6;j++){
    const r=14+random()*32
    ellipse(x+j*24,y-r/5,r*1.35,r*.47,i%2?'#ffdab029':'#ffa6b238')
   }
   ellipse(x+41,y+8,69+random()*63,2,'#ffebc26e')
  }
  // Cuatro cadenas de islas recortadas en la bruma.
  for(let j=0;j<4;j++){
   const y=542+j*24
   let d='M-40 700'
   for(let i=0;i<31;i++){
    const x=i*47-45,h=y+sin(i*.28)*14-random()*(15+Math.abs(637-x)*.12)
    d+=' L'+x+' '+h+' q14 -8 19 -3l12 9'
   }
   path(d+'V700Z',['#b357a24d','#82469666','#5838868f','#423385b8'][j])
  }
  g.fillStyle=grad(603,242,'#ffcca5','#d882ca','#7550c3','#393899','#211c58')
  g.fillRect(-36,603,1352,239)
  for(let i=0;i<590;i++){
   const x=random()*1352-36,y=random()**2*225,s=1+y/122
   ellipse(x,605+y,random()*17*s,.6+random()*1.31,Math.abs(650-x)<(42+random()*113)*s?'#ffe9b680':i%2?'#c9e6ff47':'#38147447')
  }
 })}
 const cliffs=paint(()=>{
  function island(x,y,k,mirror){
   g.save();g.translate(x,y);g.scale(mirror*k,k)
   const d='M-106 0 Q12 -23 135 -4 L182 2 L179 29 L155 32 L152 77 L134 89 L121 156 L94 183 L75 125 L64 143 L36 114 L15 185 L-39 225 L-81 144Z'
   path(d,grad(0,214,'#6643a5','#312869','#1a1548'))
   path('M92 0h80l-6 28-23-1-18 83-6-57-14 3Z','#af5cb3')
   path('M-100 7L97 11 80 94 32 71 8 139-37 152Z','#2e1f65')
   for(let i=0;i<15;i++){
    const u=random()*180-24
    ellipse(u,-14,19+random()*15,14+random()*31,'#412775')
    ellipse(u,-24,18,18,i%2?'#426196':'#1c697e')
    ellipse(u+6,-34,11,9,i%2?'#6aabaf':'#36b4aa')
   }
   path('M-56 -17Q75 -7 173 -12L191 0Q182 11 128 8L4 13Z','#1e7887')
   path('M-60 -15Q46 -9 167 -18L188 -5Q101 6 -50 -3Z','#57d4ae')
   path('M89 -9Q135 -17 168 -15L191 -4Q141 0 89 -9Z','#ffdf9a')
   for(let i=0;i<7;i++){
    const u=random()*117,h=random()*91+24
    path('M'+u+' 6 q-12 23 0 '+h,'#26939a',3)
    for(let j=0;j<4;j++)ellipse(u-5+random()*5,10+random()*h,4,8,'#3cb89f')
   }
   path('M103 -7Q120 28 93 257L143 269Q122 112 139 -10Z',grad(-10,275,'#c2fff0','#5bffe8','#82c7ff9a','#73eaff00'))
   path('M107 -7Q119 14 104 185L115 130L122 -8Z','#e4ffffaf')
   if(mirror<0){
    // Puerta de piedra con cristal en suspensión.
    for(const u of [16,74]){
     g.fillStyle='#463574';g.fillRect(u,-103,21,89)
     g.fillStyle='#ffc69e';g.fillRect(u,-103,4,89)
    }
    path('M2 -110L111 -110 102 -94 9 -94Z','#302056')
    path('M2 -114H111V-107H2Z','#ffc0a6')
    glow(55,-57,61,'#53ffefee')
    path('M55 -86L69 -56 55 -30 42 -56Z','#d4fff7')
    path('M55 -86V-30L42 -56Z','#53ffdd')
   }
   g.restore()
  }
  island(1034,539,.46,-1);island(239,578,.33,1)
  island(0,475,1,1);island(1281,453,1.04,-1)
  for(let i=0;i<47;i++){
   const x=i%2?random()*244:1280-random()*261
   const y=725+random()*100+Math.min(x,1280-x)*.27,r=18+random()*64
   ellipse(x,y,r,r,'#25164e')
   ellipse(x,y-8,r*.8,r*.8,i%2?'#322667':'#17406b')
   for(let j=0;j<7;j++){
    const a=random()*6
    ellipse(x+r*cos(a)*.69,y-r*.56+sin(a)*r*.23,13,9,j%2?'#176a79':'#3869a0')
   }
   if(i%3===0)flare(x,y-r*.9,9,'#fdd0b1')
  }
 })
 return (ctx,t,px,py,ratio)=>{
  if(!sky||Math.abs(shape-ratio)>.06){
   shape=ratio;seed=97;sky=skyLayer(ratio)
  }
  g=ctx;g.save();g.scale(1,ratio)
  g.drawImage(sky,-36-px*6,-36+py*3)
  for(const [x,y,r,p] of stars)flare(x,y,r*(.54+.46*sin(t*2+p)),'#fff8cd')
  for(let i=0;i<3;i++){
   const a=(t*.22+i*.37)%1,x=1260-1130*a,y=28+i*43+235*a
   if(a>.68)continue
   g.globalAlpha=sin(a*PI/.68)
   path('M'+x+' '+y+'l104-24-84 23Z','#eaf7ff9e')
   flare(x,y,7,'#fffcea')
  }
  g.globalAlpha=1
  for(let i=1;i<49;i++){
   const x=655+sin(i*137)*((i%5)*55+88),y=609+(i*61)%208
   const v=sin(i*45+t*2.4)
   if(v>0)ellipse(x+v*15,y,v*22,v*2,'#fff6cece')
   if(v>.55&&i%3===0)flare(x,y,9*(v-.55)*2,'#fff6dd')
  }
  const dx=-px*17,dy=py*9+sin(t)*3
  g.translate(dx,dy);g.drawImage(cliffs,-36,-36)
  for(let i=0;i<32;i++){
   const k=i%2===0,stream=(t*.69+i*.137)%1
   const x=(k?118:1156)+sin(i*523)*13,y=(k?478:457)+stream*211
   ellipse(x,y,1.5,sin(stream*PI)*(9+i%9),'#dcfffead')
  }
  g.restore()
 }
}
