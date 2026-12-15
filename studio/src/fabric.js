import {box,ball,mat,mesh,node,tex,wire,star} from './kit.js'

// La tela se dibuja en plano. Los mismos parámetros recorren la superficie, los
// pespuntes y el cordón de cada borde al caer sobre los cantos del colchón.
export function createBedding(THREE,bed) {
  const T=THREE,pi=Math.PI,tau=pi*2,{sin,cos,abs,exp,sqrt,pow}=Math
  const clamp=x=>Math.min(1,Math.max(0,x)),smooth=x=>clamp(x)**2*(3-2*clamp(x))
  const bell=(v,width)=>exp(-((v/width)**2))
  let state=157331
  const random=()=>((state=(1664525*state+1013904223)>>>0)/4294967296)
  const palette=['#ffda82','#feeec4','#ffd470','#d9cfff','#ff9985']
  const navy=0x433790, lilac=0xc4a4fd, gold=0xffac41, ivory=0xffe6bc
  function stitch(c,col,width,dash=[]){
    c.strokeStyle=col;c.lineWidth=width;c.setLineDash(dash);c.stroke();c.setLineDash([])
  }
  function line(c,x,y,u,v,col,width,dash=[]){
    c.beginPath();c.moveTo(x,y);c.lineTo(u,v);stitch(c,col,width,dash)
  }
  function weave(c,w,h){
    // Trama de hilo cruzado más franjas de brillo de las hebras.
    c.fillStyle='#ffecc10c'
    for(let i=0;i<w;i+=4)c.fillRect(i,0,1,h)
    c.fillStyle='#2308470c'
    for(let j=0;j<h;j+=3)c.fillRect(0,j,w,1)
    for(let i=0;i<19500;i++){
      c.fillStyle=i%2?'#ffffff16':'#200d3522'
      c.fillRect(random()*w,random()*h,random()*3+1,1.5)
    }
  }
  function patch(c,x,y,r,fill,mode,rot){
    c.save();c.translate(x,y);c.rotate(rot);c.lineCap='round';c.lineJoin='round'
    if(mode===0){
      // Media luna, trazada con dos arcos y el interior de la tela a la vista.
      const a=.935
      c.beginPath();c.arc(0,0,r,-a,a,true)
      c.bezierCurveTo(-.51*r,.88*r,-.51*r,-.88*r,r*cos(a),-r*sin(a))
      c.closePath();c.fillStyle=fill;c.fill()
      stitch(c,'#fdb44f',3);stitch(c,'#fff2bb',1.8,[4,5])
      star(c,r*.45,0,r*.31,4,'#fff1c6',.08)
    }else{
      star(c,0,0,r,mode,fill);c.closePath()
      stitch(c,fill,r*.14)
      if(r>22)stitch(c,'#ffffffa8',1.55,[3.5,4])
    }
    c.restore()
  }
  const cover=tex(1536,1536,(c,w,h)=>{
    const dye=c.createLinearGradient(0,0,w*.45,h)
    dye.addColorStop(0,'#6865d4');dye.addColorStop(.63,'#5650bd');dye.addColorStop(1,'#43389d')
    c.fillStyle=dye;c.fillRect(0,0,w,h)
    for(let j=0;j<8;j++){
      for(let i=0;i<8;i++){
        const x=75+i*201+(j%2)*87+(random()-.5)*43,y=83+j*180+random()*54
        const moon=(i+j*3)%6===1
        patch(c,x,y,moon?53:30+random()*21,moon?'#ffd25c':palette[(i*3+j)%5],moon?0:((j+i)%3?5:4),random()*.81-.38)
        patch(c,x+65,y+57,10+random()*7,'#eee4ff',4,.1)
        if((i+j)%3===1){
          line(c,x+64,y+58,x+41,y+88,'#fff5b798',1.8,[5,6])
          line(c,x+41,y+88,x+86,y+103,'#fff5b798',1.8,[5,6])
          for(const [a,b] of [[41,88],[86,103]]){c.beginPath();c.arc(x+a,y+b,4,0,tau);c.fillStyle='#fff5ae';c.fill()}
        }
      }
    }
    for(let i=0;i<370;i++){
      c.fillStyle=i%3?'#fff5cfb7':'#dea4e8'
      c.beginPath();c.arc(random()*w,random()*h,1.4+random()*2.9,0,tau);c.fill()
    }
    // Acolchado en rombos, con una costura discreta que coincide con el relieve.
    for(let i=-6;i<=12;i++)for(const d of [-1,1]){
      const x=i*w/6
      line(c,x,0,x+d*w,h,'#2013641b',4)
      line(c,x+2,0,x+2+d*w,h,'#f8eaff48',1.7,[5,6])
    }
    for(const [offset,width,col] of [[0,70,'#7f71dc'],[53,13,'#fff0c8'],[80,8,'#f79696'],[101,4,'#dcc4ff']]){
      c.fillStyle=col;c.fillRect(0,h-offset-width,w,width)
    }
    for(const x of [17,w-17])line(c,x,0,x,h,'#e1cfff',3,[8,5])
    line(c,0,h-19,w,h-19,'#ecdaff',3,[8,5])
    weave(c,w,h)
  })
  const cuffMap=tex(1024,256,(c,w,h)=>{
    c.fillStyle='#aaa0ff';c.fillRect(0,0,w,h)
    for(let i=0;i<17;i++){
      patch(c,29+i*62,128,i%2?7:13,i%2?'#ffdab3':'#f9e6cd',4,.07)
    }
    for(const [y,col,k] of [[56,'#6653c3',8],[66,'#ffe6c0',3],[169,'#fff3d4',6],[177,'#8273d6',4]])line(c,0,y,w,y,col,k)
    for(const y of [81,196])line(c,0,y,w,y,'#fff5c3',2,[5,4])
    weave(c,w,h)
  })
  // Malla paramétrica con color de oclusión en el reverso de los pliegues.
  function sheet(group,surface,cols,rows,material,reverse=false){
    const xyz=[],uv=[],rgb=[],idx=[]
    for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
      const u=i/cols,v=j/rows,[x,y,z,shade=1]=surface(u,v)
      xyz.push(x,y,z);uv.push(u,1-v);rgb.push(shade,shade,shade)
      if(i&&j){
        const q=j*(cols+1)+i,l=q-cols-2
        if(reverse)idx.push(l,l+1,q-1,q-1,l+1,q)
        else idx.push(l,q-1,l+1,q-1,q,l+1)
      }
    }
    const geo=new T.BufferGeometry()
    geo.setIndex(idx);geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
    geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));geo.computeVertexNormals()
    const o=mesh(group,geo,material,0,0,0)
    return o
  }
  function piping(group,fn,color,r,n=86){
    const line=Array.from({length:n+1},(_,i)=>fn(i/n).slice(0,3))
    const strip=wire(group,color,line,r,n,6)
    strip.castShadow=false;return strip
  }
  // Sábana inferior y colchón, todavía visibles contra el cabecero.
  box(bed,0xeccba9,0,.861,0,3.89,.566,5.78,.221,3)
  box(bed,ivory,0,1.067,-2.015,3.935,.202,1.667,.097,3)
  for(const s of [-1,1]){
    piping(bed,t=>[1.965*s,1.076+.008*sin(12*t),-2.70+1.29*t],0xd18f80,.016,24)
  }
  const ox=2.76,oz=3.575,start=-1.52
  const clothMat=mat(cover,{side:T.DoubleSide,roughness:.98,vertexColors:true,bumpMap:cover,bumpScale:.0018})
  function quilt(u,v){
    const flatX=(2*u-1)*ox,flatZ=start+v*(oz-start),s=Math.sign(flatX)
    const ax=abs(flatX),ex=Math.max(0,ax-1.727),ez=Math.max(0,flatZ-2.589)
    const rx=.332,rz=.443
    const downX=ex/rx,downZ=ez/rz
    const alongX=Math.min(pi/2,downX),alongZ=Math.min(pi/2,downZ)
    const dx=rx*(1-cos(alongX))+Math.max(0,ex-rx*pi/2)
    const dz=rz*(1-cos(alongZ))+Math.max(0,ez-rz*pi/2)
    const fall=pow(dx**4+dz**4,.25),hangX=smooth(downX*.81),hangZ=smooth(downZ*.78)
    const corner=hangX*hangZ,fold=sin(9*(ex-ez)+s*.97)
    let x=s*(Math.min(ax,1.727)+rx*sin(alongX)),z=Math.min(2.589,flatZ)+rz*sin(alongZ)
    // Pliegues verticales de anchura desigual y puntas redondeadas.
    x+=s*hangX*(.045*cos(4.4*flatZ+s)+.032*sin(9.4*flatZ+ex*1.52)+.037*ex+.020*sin(17.1*flatZ))
    z+=hangZ*(.063*sin(5.3*flatX+.61)+.031*sin(9.5*flatX-ez*1.7)+.033*ez+.071)
    x+=s*corner*(.076+.067*fold+.092*(ex-ez))
    z+=corner*(.064+.065*fold-.094*(ex-ez))
    const upper=1-smooth(v/.23)
    z+=upper*(.118*sin(1.7*flatX)+.061*cos(3.2*flatX+.5))
    const seam=abs(sin(pi*6*(u+v))*sin(pi*6*(u-v)))
    const tuck=.058*pow(seam,.55)
    const crease=(
      .092*cos(4.65*x+z*2.9)*bell(z+.15,1.39)
      +.032*sin(8.69*x-4.1*z)*bell(x+.84,1.14)
      +.014*cos(10.39*x-9.16*z)
      +.074*sin(z*2.7+.23)*sin(x*2.6-.61)
      +.12*bell(x+.38*z+.38,.54)*bell(z-.48,1.18)
    )
    const paw=exp(-(pow(abs(x-1.045)/.93,4)+pow(abs(z-2.08)/.63,4)))
    const dip=1-paw
    const wave=hangX*(.071*sin(flatZ*3.1+s*.75)+.041*sin(6.7*flatZ))
      +hangZ*(.072*cos(3.29*flatX-.53)+.062*sin(6.9*flatX))
    const y=1.38+dip*(.014+tuck+crease*(1-.66*smooth(fall/.4)))-fall+wave
    return [x,y,z,1-.10*(1-seam)-paw*.29-.115*smooth(fall/.64)-.18*upper]
  }
  sheet(bed,quilt,102,100,clothMat)
  piping(bed,t=>quilt(t,1),lilac,.031,118)
  for(const u of [0,1])piping(bed,t=>quilt(u,t),navy,.032,104)
  // Vuelta del edredón. Una sección elíptica continua se enrolla sobre la cara principal.
  const cuff=(u,v)=>{
    const [x,y,z]=quilt(u,.057)
    const a=pi*(1.105-1.22*v)
    const side=smooth((abs(2*u-1)-.62)/.28)
    const bulge=sin(tau*3*u+.36)
    const edge=quilt(u,.121)
    const curl=.166+.018*bulge
    const base=Math.max(y,edge[1],quilt(u,.094)[1],quilt(u,.028)[1])+.048
    return [x+Math.sign(x)*side*(.093+curl*sin(a)),base+curl*sin(a)*(1-side)+.017*bulge,
      z+.342*cos(a)+.045*sin(tau*u*1.81+1.24),.83+.17*sin(a)]
  }
  sheet(bed,cuff,96,24,mat(cuffMap,{roughness:.99,side:T.DoubleSide,vertexColors:true}))
  piping(bed,t=>cuff(t,.862),ivory,.024,90)
  piping(bed,t=>cuff(t,.153),0x6a53c4,.015,90)
  // Almohadas infladas con esquinas y pinzas. El vivo sigue la línea del ecuador.
  const thread=tex(512,512,(c,w,h)=>{
    c.fillStyle='#fffef6';c.fillRect(0,0,w,h);weave(c,w,h)
    for(let x=14;x<w-10;x+=32)line(c,x,0,x,h,'#b9657030',4)
    for(let x of [48,463])line(c,x,0,x,h,'#82395754',2,[4,4])
  })
  function pillow(x,y,z,w,h,d,color,trim,rotation){
    const p=node(bed,x,y,z);p.rotation.set(...rotation)
    const material=mat(thread,{color,side:T.DoubleSide,roughness:.99,vertexColors:true})
    function pillowFace(u,v,sign){
      const a=2*u-1,b=2*v-1,corner=a*a*b*b
      const edgeX=.96+.063*b*b,edgeZ=.95+.077*a*a
      const round=pow(Math.max(0,(1-a*a)*(1-b*b)),.365)
      const crease=.14*bell(abs(a)-.77,.16)*sin(11*b+3*a)+.11*bell(abs(b)-.82,.18)*sin(16*a-5*b)
      const r=round*(1+crease)
      return [a*edgeX*w*.5,sign*r*h*.5+.053*corner+.02*sin(a*3.5+b),b*edgeZ*d*.5,.93+.07*round]
    }
    for(const s of [-1,1])sheet(p,(u,v)=>pillowFace(u,v,s),25,17,material,s<0)
    for(const side of [0,1]){
      piping(p,t=>pillowFace(t,side,1),trim,.022,30)
      piping(p,t=>pillowFace(side,t,1),trim,.022,24)
    }
  }
  pillow(-.891,1.402,-2.17,1.86,.634,1.188,0xffedcd,0xffb285,[.29,.047,.067])
  pillow(.865,1.359,-2.113,1.815,.474,1.192,0xfcb0a9,0xe67d8b,[.216,-.073,-.034])
  pillow(.823,1.796,-2.232,1.641,.557,1.072,0xffe6b1,0xf2a783,[.364,-.105,.041])

  // Cojín de estrella de cinco puntas. Las dos caras tienen relleno curvo y se
  // encuentran en un festón de hilo naranja, con una carita bordada al frente.
  const buddy=node(bed,-.521,1.973,-1.639)
  buddy.rotation.set(-.262,.51,-.128)
  const starCloth=mat(0xffbf32,{roughness:.98,vertexColors:true,side:T.DoubleSide})
  function puff(u,v,sign){
    const a=tau*u,r=.549+.127*cos(a*5)-.021*cos(a*10)
    const x=sin(a)*v*r,y=cos(a)*v*r
    const z=sign*.226*pow(1-v*v*((r/.584)**2*(1-v*v)+v*v),.52)
    return [x,y,z,1-.21*v*v]
  }
  for(const s of [-1,1])sheet(buddy,(u,v)=>puff(u,v,s),70,14,starCloth,s>0)
  piping(buddy,t=>puff(t,1,1),gold,.024,90)
  for(const side of [-1,1]){
    ball(buddy,0x462133,side*.138,.021,.214,.033,.059,.019,12)
    ball(buddy,0xfff0cc,side*.139-.006,.041,.231,.009,.012,.007,8)
    ball(buddy,0xfa7156,side*.222,-.064,.205,.058,.032,.019,12).rotation.y=side*.19
  }
  wire(buddy,0x67322c,[[-.072,-.044,.225],[-.042,-.081,.225],[0,-.092,.225],[.042,-.081,.225],[.072,-.044,.225]],.013,11,8)
  return bed
}
