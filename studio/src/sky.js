// Desde la ventana de ORBIT. La misma calle tiene dos iluminaciones.
export function sky(night=false) {
  const c=document.createElement('canvas'), W=c.width=480, H=c.height=320
  const ctx=c.getContext('2d'), frame=ctx.createImageData(W,H), pixels=frame.data
  let seed=3137
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const int=(lo,hi)=>lo+Math.floor(rnd()*(hi-lo+1))
  const pick=a=>a[int(0,a.length-1)]
  const {min,max,round,abs,sin,sqrt,exp}=Math
  const sat=a=>min(1,max(0,a))
  function mix(a,b,t){
    t=sat(t)
    return (round((a>>16)*(1-t)+(b>>16)*t)<<16)|
      (round((a>>8&255)*(1-t)+(b>>8&255)*t)<<8)|round((a&255)*(1-t)+(b&255)*t)
  }
  function dot(x,y,col){
    x=round(x); y=round(y)
    if(x<0||x>=W||y<0||y>=H)return
    const i=4*(y*W+x)
    pixels[i]=col>>16; pixels[i+1]=col>>8&255; pixels[i+2]=col&255; pixels[i+3]=255
  }
  function get(x,y){
    const i=4*(round(y)*W+round(x))
    return pixels[i]<<16|pixels[i+1]<<8|pixels[i+2]
  }
  function box(x,y,w,h,col){
    const r=min(W,round(x+w)),b=min(H,round(y+h))
    for(let i=max(0,round(y));i<b;i++)
      for(let j=max(0,round(x));j<r;j++)dot(j,i,col)
  }
  function line(x,y,x1,y1,col){
    const n=max(1,abs(x1-x),abs(y1-y))
    for(let i=0;i<=n;i++)dot(x+(x1-x)*i/n,y+(y1-y)*i/n,col)
  }
  function oval(x,y,rx,ry,col){
    for(let i=-ry;i<=ry;i++) {
      const r=round(rx*sqrt(1-i*i/(ry+.25)**2))
      box(x-r,y+i,2*r+1,1,col)
    }
  }
  function stops(palette,t){
    for(let i=1;i<palette.length;i++){
      const [y0,a]=palette[i-1],[y1,b]=palette[i]
      if(t<=y1)return mix(a,b,(t-y0)/(y1-y0))
    }
    return palette[palette.length-1][1]
  }

  // Bóveda celeste, aureola y luz dispersa entre nubes.
  const X=288,Y=144,R=night?30:42
  const skyColors=night
    ?[[0,0x0a0c3f],[38,0x1e1e72],[104,0x3547a9],[150,0x4583c5],[193,0x88c8de],[220,0xa696e2]]
    :[[0,0x5d47c7],[43,0xac75dc],[88,0xf781c5],[126,0xff897f],[154,0xffa346],[190,0xffd568],[221,0xffac72]]
  for(let y=0;y<240;y++){
    const ambient=stops(skyColors,y)
    for(let x=0;x<W;x++){
      const dx=x-X,dy=y-Y,d=dx*dx+dy*dy
      let col=mix(ambient,night?0x76ceff:0xffbd83,
        (.41*exp(-d/24000)+.25*exp(-d/6500))*(night?.64:1))
      col=mix(col,night?0x9fe5ff:0xffed91,.8*exp(-d/(R*R*1.94)))
      if(d<=(R+.35)**2)col=night?mix(0xfffcf0,0xbfe9ff,(dy+R)/(2*R)):mix(0xffffee,0xffeb8f,(dy+R)/(R*2))
      dot(x,y,col)
    }
  }
  function star(x,y,bright){
    if((x-X)**2+(y-Y)**2<(R+7)**2)return
    const col=night?0xfcfaff:0xffecd4
    dot(x,y,mix(get(x,y),col,bright))
    if(bright>.89)for(const d of [-1,1]){
      dot(x+d,y,mix(get(x+d,y),col,.63))
      dot(x,y+d,mix(get(x,y+d),col,.72))
      dot(x,y+d*2,mix(get(x,y+d*2),col,.37))
    }
  }
  if(night) {
    for(let i=0;i<490;i++)star(int(2,477),int(2,167),rnd()**2*.96)
    for(const [x,y,r] of [[-13,-15,6],[-18,-9,4],[-5,-18,3],[-13,-4,4],[12,6,7],[20,12,4],[9,16,2],[-8,16,4],[-14,20,2]]){
      oval(X+x,Y+y,r,r,0xc0e5fa)
      oval(X+x,Y+y-1,r-1,r-1,0xccefff)
    }
    for(let i=0;i<50;i++){
      const x=181+i,y=round(43-i*.49)
      dot(x,y,mix(get(x,y),0xc0edff,(1-i/50)**1.5))
    }
    star(181,43,1)
  }else{
    for(let i=0;i<31;i++)star(int(4,470),int(2,72),rnd()*.85)
    for(const [x,y] of [[244,46],[175,16],[359,26]])star(x,y,.95)
  }

  // Cúmulos dibujados por perfiles. Las capas bajas recogen el color del horizonte.
  seed=371
  const low=night?[0x575fa5,0x737cc4,0x789dd4,0x97c6eb]:[0xff896b,0xffab7c,0xffca7c,0xffffb1]
  const high=night?[0x292964,0x3e428c,0x5057a7,0x6e8cd3]:[0x9656ae,0xc068ac,0xf088ac,0xffc6ac]
  function cloud(start,base,span,lobes,far=0){
    const colors=high.map((a,i)=>mix(a,low[i],(base-68)/95+far))
    let l=int(-2,2)
    for(let x=0;x<span;x++){
      let weight=0
      for(const [center,width,height] of lobes){
        const dist=(x-center)/width
        if(abs(dist)<1)weight=max(weight,height*sqrt(1-dist*dist))
      }
      if(weight<=0)continue
      if(rnd()<.48)l=round(l*.78+int(-1,1))
      const top=round(base-weight+l*.5)
      const floor=round(base+sin(x*.13)+sin(x*.035)*2+weight*.12)
      const fringe=round(floor-1.6-.055*weight+sin(x*.39))
      for(let y=top;y<=floor;y++){
        const edge=min(y-top,floor-y)
        const height=floor-y+1
        const stripe=height-abs(sin(x*.07+y*.04))*weight*.38-sin(.15*x)*2
        let band=y>=fringe?3:(stripe<2?2:stripe<9?1:0)
        if(edge<1&&y<floor-1)band=max(band,1)
        if(y<fringe&&x%2===y%2&&abs(stripe-2)<.65)band=2
        dot(start+x,y,colors[band])
      }
    }
    for(let i=0;i<span/11;i++){
      const x=int(start,start+span),y=base+int(3,10)
      box(x,y,int(3,24),1,pick([colors[2],colors[3]]))
    }
  }
  cloud(-20,63,179,[[13,37,29],[46,27,19],[68,23,11],[87,27,18],[107,23,14],[125,15,7],[143,20,3]])
  cloud(-36,82,180,[[19,40,41],[54,25,24],[69,32,14],[98,23,13],[117,16,9],[135,10,5],[150,18,3]],-.17)
  cloud(358,88,149,[[15,15,3],[29,14,7],[52,17,14],[72,19,21],[93,24,16],[105,28,30],[128,23,38],[146,30,31]],-.12)
  cloud(395,102,105,[[18,18,2],[34,21,6],[59,18,12],[82,21,21],[108,22,25]],-.13)
  cloud(-20,118,160,[[15,35,28],[46,16,13],[67,22,6],[94,20,6],[110,32,3]],.06)
  cloud(141,113,89,[[12,13,2],[31,21,5],[50,15,8],[66,12,5],[78,12,2]],.14)
  cloud(352,134,148,[[12,13,2],[32,19,6],[48,21,9],[70,12,8],[92,28,13],[118,24,20],[142,26,23]],0)
  cloud(120,147,145,[[23,23,6],[51,26,11],[78,18,6],[100,11,4],[113,32,2]],.05)
  for(const [x,y,w] of [[20,132,56],[81,136,35],[187,72,17],[128,80,54],[174,78,10],[298,92,55],[318,90,25],[332,94,38],[325,130,28],[212,142,24],[308,154,39],[301,157,25],[183,162,94],[213,166,35],[326,177,65],[92,154,38]]){
    const col=mix(high[3],low[3],(y-80)/94)
    box(x,y,w,1,col)
    if(w>32)box(x+int(3,9),y-1,round(w*.5),1,col)
  }
  // Una bandada, apenas silueteada.
  if(!night)for(const [x,y,d] of [[217,64,5],[229,70,3],[205,71,3],[193,75,2],[238,65,2],[338,110,3],[348,105,2]]){
    for(let j=-d;j<=d;j++)dot(x+j,y-round(Math.sin(Math.PI*abs(j)/(d*1.45))*d*.45),0x6b4179)
  }

  // Estribaciones en perspectiva atmosférica.
  seed=443
  function range(spine,color,glow) {
    let n=0
    for(let x=0,i=0;x<W;x++){
      if(x>spine[i+1][0])i++
      const [a,y0]=spine[i],[b,y1]=spine[i+1]
      n=n*.78+(rnd()-.5)*1.5
      const summit=round(y0+(y1-y0)*(x-a)/(b-a)+n+sin(x*.23)+sin(x*.64)*.42)
      const col=mix(color,glow,exp(-((x-X)**2)/8500))
      box(x,summit,1,242-summit,col)
      if(rnd()>.25)dot(x,summit,mix(col,night?0x8bc4ef:0xffbf89,.46))
    }
  }
  range([[0,119],[41,145],[69,138],[117,169],[161,148],[185,160],[208,157],[247,178],[284,185],[310,178],[323,164],[340,163],[360,143],[382,154],[402,146],[436,151],[469,126],[480,123]],
    night?0x5868b1:0xda708d,night?0x82acd6:0xffaa62)
  range([[0,151],[52,159],[94,181],[125,175],[143,164],[175,181],[220,176],[265,194],[285,197],[315,183],[332,179],[369,161],[384,162],[424,147],[451,160],[480,150]],
    night?0x343e8e:0x9b5797,night?0x6286c6:0xfc9071)
  range([[0,164],[29,160],[81,181],[113,173],[159,186],[183,181],[234,196],[262,193],[282,202],[315,198],[346,181],[368,181],[390,173],[414,174],[462,158],[480,171]],
    night?0x2d327a:0x794887,night?0x555db3:0xdc6e82)

  // Ciudad lejana. Un mástil de radio, luces de baliza y pequeñas azoteas.
  const light=night?[0xffebac,0xffbf7c,0xfff3c9,0x88cffa,0xc1eafe]:[0xfeb371,0xffde9d,0xf69a7f]
  for(let x=-3;x<W;){
    const w=int(4,11),y=int(180,198)+round(9*exp(-((x-X)**2)/5100))
    const col=mix(night?0x313875:0x824687,night?0x5067ac:0xf37f7e,.12+rnd()*.24+.6*exp(-((x-X)**2)/6200))
    box(x,y,w,44,col)
    box(x+1,y-int(1,4),2,5,col)
    for(let sx=x+1;sx<x+w;sx+=3)for(let sy=y+2;sy<215;sy+=3)
      { const level=rnd(),glass=pick(light); if(level<(night?.52:.16))dot(sx,sy,glass) }
    x+=w
  }
  function beacon(x,y){
    if(night)oval(x,y,2,2,0xa63d81)
    dot(x,y,night?0xff7850:0xff4647)
  }
  function tower(x,y){
    const steel=night?0x2a2a60:0xb74e67,rim=night?0xf08b7d:0xffbd7b
    box(x,y,1,79,steel)
    for(let j=0;j<21;j+=6)box(x,y+j,1,3,rim)
    for(let j=0;j<10;j++){
      const a=round((j/3.5)**2+1),b=round(((j+1)/3.5)**2+1),k=y+19+j*6
      for(const s of [-1,1]) {
        line(x+s*a,k,x+s*b,k+6,steel)
        line(x+s*a,k,x-s*b,k+6,j%4===0?rim:steel)
      }
    }
    for(const [k,r] of [[17,2],[27,3],[47,7],[52,6]]){
      box(x-r,y+k,r*2+1,3,steel)
      box(x-r,y+k+1,r*2+1,1,rim)
    }
    beacon(x,y)
  }
  tower(151,119)

  // Fachadas, antenas de televisión y cristales que reflejan el último sol.
  const trim=night?0x141943:0x362463,ink=night?0x090d2a:0x231b46
  const edge=night?0x40548d:0xab6082
  function aerial(x,y,h,col){
    line(x,y,x,y-h,col)
    line(x-7,y-h+5,x+6,y-h+2,col)
    for(let j=-6;j<=6;j+=4){
      const k=y-h+round(3.5-j/4)
      line(x+j-1,k-1,x+j+1,k+1,col)
    }
  }
  function block(x,y,w,hue,index) {
    const facade=mix(hue,night?0x3866a7:0xff9b7d,index===0?.12:.07)
    const bright=night?0x536bbb:index===0?0xff977d:0xcf7089
    box(x,y,w,H-y,hue)
    const side=round(.3*w)
    box(x<X?x+w-side:x,y,side,H-y,facade)
    box(x-1,y,w+2,2,trim)
    box(x-1,y-1,w+2,1,bright)
    if(rnd()<.7){
      const u=x+int(2,w-9)
      box(u,y-5,7,5,hue);box(u,y-6,7,1,bright)
    }
    if(rnd()<.46)aerial(x+int(2,w-2),y,int(10,23),hue)
    const step=index===0?5:8
    for(let j=5;j<min(60,H-y);j+=step+2){
      for(let i=x+2;i<x+w-step+1;i+=step){
        const col=pick(light),lit=rnd()<(night?.57:.19),reflection=rnd()*.38
        box(i-1,y+j-1,step-1,step-2,trim)
        box(i,y+j,step-2,step-3,lit?col:mix(facade,bright,reflection))
        if(step>5)box(i+2,y+j,1,step-3,hue)
      }
      if(index===1)box(x,y+j+6,w,1,trim)
    }
  }
  for(let x=-10;x<480;){
    const w=int(14,32)
    block(x,int(194,216),w,pick(night?[0x20215c,0x17205a,0x28275c]:[0x643978,0x523372,0x794183]),0)
    x+=w+int(0,4)
  }
  for(const [x,y,w] of [[-8,207,43],[45,188,42],[87,217,33],[149,212,39],[219,215,32],[265,228,37],[300,206,30],[344,215,46],[407,192,42],[462,205,27]]){
    block(x,y,w,pick(night?[0x191c4a,0x141846,0x292152]:[0x402c64,0x4d326b,0x593364]),1)
  }
  // Los tejados se solapan y se acercan hasta cubrir la base de la ventana.
  function house(x,y,w,h) {
    const wall=mix(trim,edge,.24+rnd()*.35)
    const rim=night?0x394780:0xbd6383
    box(x+4,y+h,w-8,H,wall)
    for(let j=0;j<h;j++){
      const k=round(j*.85)
      box(x+h-k,y+j,w-2*h+2*k,1,j%4===0?mix(trim,edge,.39):trim)
      box(x+h-k,y+j,round(k*2),1,mix(ink,trim,.54))
      if(j%4===0)box(x+h+k+1,y+j,w-2*h-2,1,mix(edge,trim,.6))
      if(j%2===1)dot(x+w-h+k-1,y+j,rim)
    }
    box(x+h-2,y-2,w-2*h+4,2,ink)
    box(x+h-1,y-3,w-2*h+2,1,rim)
    box(x-1,y+h,w+2,4,ink)
    for(let j=x+3;j<x+w-3;j+=4)dot(j,y+h,rim)
    for(let j=x+9;j<x+w-17;j+=22){
      const pane=pick(light),col=rnd()<(night?.7:.26)?pane:trim
      box(j-1,y+h+8,17,15,ink)
      box(j,y+h+9,15,13,col)
      box(j,y+h+9,15,3,mix(col,ink,.25))
      box(j+7,y+h+9,1,13,ink)
      box(j,y+h+12,15,1,ink)
      box(j-3,y+h+23,21,2,ink)
    }
    if(rnd()<.6)aerial(x+w-14,y,int(9,24),ink)
  }
  for(const h of [[-10,230,64,14],[65,220,72,13],[122,234,80,17],[198,243,57,12],[251,249,74,14],[320,233,54,10],[383,226,73,17],[453,237,50,12],[-14,265,87,18],[70,274,77,18],[145,263,104,19],[249,283,88,17],[337,264,83,15],[420,253,86,17]])house(...h)
  // Un tanque con escalera y tubería en la cubierta.
  box(350,204,3,12,trim);box(364,204,3,12,trim)
  box(349,192,19,17,trim);oval(358,192,9,2,trim);oval(358,209,9,2,trim)
  box(350,192,4,17,edge)
  for(let j=192;j<210;j+=5)box(349,j,19,1,ink)
  box(365,190,1,22,edge);box(369,190,1,22,edge)
  for(let j=190;j<210;j+=4)box(365,j,5,1,edge)

  // Cables combados sobre la calle y aisladores de cerámica.
  function cable(x,y,end,height,sag,col=ink,weight=1) {
    for(let i=x;i<=end;i++){
      const u=(i-x)/(end-x),j=y+u*(height-y)+4*u*(1-u)*sag
      box(i,j,1,weight,col)
    }
  }
  function pole(x,y,k){
    const r=k===1?3:2
    box(x-r,y,2*r,H,ink)
    box(x+r-1,y+1,1,H,mix(ink,edge,.62))
    box(x-r-1,y,2*r+2,3,ink)
    for(const h of [13,34,72]){
      const z=round(h*k),b=round((h===34?15:22)*k)
      box(x-b,y+z,2*b+1,2,ink)
      for(const s of [-1,1]){
        line(x+s*(b-4),y+z,x,y+z+10,ink)
        for(const a of [b-2,b-9]){
          const u=x+s*a
          box(u-1,y+z-5,3,4,ink)
          box(u-2,y+z-4,5,1,ink)
          dot(u,y+z-5,edge)
        }
      }
    }
    box(x-11,y+46,22,2,ink)
    for(const s of [-1,1]){
      box(x+s*9-4,y+41,9,19,ink)
      box(x+s*9-5,y+41,11,3,ink)
      box(x+s*9-3,y+45,1,13,trim)
      line(x+s*9,y+40,x+s*9,y+37,ink)
      line(x+s*9,y+37,x+s*3,y+35,ink)
    }
    for(let j=84;j<226;j+=19)box(x-r-1,y+j,2*r+2,2,ink)
  }
  cable(-1,19,111,85,9)
  cable(-1,28,105,85,10)
  cable(-1,58,98,106,11)
  cable(-1,102,71,85,5)
  cable(-1,114,71,104,6)
  cable(-1,162,71,145,6)
  cable(111,85,480,-20,22)
  cable(104,85,480,-1,24)
  cable(104,105,480,19,20)
  cable(91,145,416,199,27)
  cable(110,145,406,199,17)
  cable(110,147,425,202,23,ink,2)
  cable(406,154,480,120,4)
  cable(416,154,480,125,5)
  cable(410,168,480,150,3)
  cable(416,197,480,174,3,ink,2)
  pole(91,76,1)
  pole(420,148,.75)
  ctx.putImageData(frame,0,0)
  return c
}
