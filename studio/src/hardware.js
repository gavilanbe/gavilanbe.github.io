import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js'

// El eje +Z mira al jugador. La transformada del cartucho y los conectores es local.
export function hardware(THREE) {
  const T = THREE, PI = Math.PI
  const desk = new T.Group(), pad = new T.Group()
  desk.name = 'gavilanbe 64 • Sobremesa'
  pad.name = 'gavilanbe 64 • Mando'
  const V = (x, y, z) => new T.Vector3(x, y, z)
  const slot = V(0, .905, -.166), cables = [], jack = V(0, .155, -.6)
  // El grano va a escala de la pieza. No altera el tono del plástico bajo la
  // luz, solo dispersa los reflejos en el ABS fino y la goma de los apoyos.
  let seed=641991
  const samples = new Uint8Array(256*256*4)
  for(let i=0;i<samples.length;i+=4){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0
    samples[i]=seed>>>24
    samples[i+1]=205+(seed>>>24)%51
    samples[i+2]=samples[i+3]=255
  }
  const grain=new T.DataTexture(samples,256,256,T.RGBAFormat)
  grain.generateMipmaps=true
  grain.wrapS=grain.wrapT=T.RepeatWrapping
  grain.magFilter=T.LinearFilter
  grain.minFilter=T.LinearMipmapLinearFilter
  grain.needsUpdate=true
  const polymer = (color, roughness=.41, metalness=.05, glow=.05) =>
    new T.MeshStandardMaterial({ color, roughness, metalness, emissive:color, emissiveIntensity:glow,envMapIntensity:.7 })
  function enamel(color,roughness=.23,coat=.45) {
    return new T.MeshPhysicalMaterial({color,roughness,metalness:.08,clearcoat:coat,clearcoatRoughness:.2,
      envMapIntensity:.54,emissive:color,emissiveIntensity:.065})
  }
  const ink = polymer(0x17142e,.48), dark = polymer(0x09081b,.61), graphite = polymer(0x3e3959,.41)
  const blue = enamel(0x5c42e2,.39,.2), edge = polymer(0x42319e,.48), lilac = enamel(0x826df4,.28,.33)
  const flank=enamel(0x6449e7,.34,.23), piano=enamel(0x100f27,.22,.38)
  const shell = enamel(0xffefd8,.43,.22), bone = polymer(0xc5b6b5,.46), rubber = polymer(0x2d293f,.74)
  const silver = polymer(0xa6a3c1,.28,.44), champagne = polymer(0xffd371,.33,.31)
  const coral = enamel(0xff511e,.23,.55), red = enamel(0xef3957)
  const lemon = enamel(0xffb91b), aqua = enamel(0x02c7a6), sky = enamel(0x367eff)
  for(const m of [blue,edge,flank,lilac,shell,rubber]){
    m.bumpMap=m.roughnessMap=grain
    m.bumpScale=m===rubber?.009:.0024
  }
  const lit = new T.MeshBasicMaterial({color:0x72ffd4})
  const mesh = (parent, geometry, material, x=0, y=0, z=0) => {
    if(material.bumpMap){
      const ps=geometry.attributes.position,uv=[]
      for(let i=0;i<ps.count;i++){
        const x=ps.getX(i), y=ps.getY(i), z=ps.getZ(i)
        uv.push(x-.71*y,z+.64*y)
      }
      geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    }
    const obj = new T.Mesh(geometry,material)
    obj.position.set(x,y,z)
    parent.add(obj)
    return obj
  }
  const box = (p,m,x,y,z,w,h,d) => mesh(p,new T.BoxGeometry(w,h,d),m,x,y,z)
  const disc = (p,m,x,y,z,r,h,rb=r,seg=28) => mesh(p,new T.CylinderGeometry(r,rb,h,seg),m,x,y,z)
  const ring = (p,m,x,y,z,r,t,front=false) => {
    const obj = mesh(p,new T.TorusGeometry(r,t,6,30),m,x,y,z)
    if(!front)obj.rotation.x=-PI/2
    return obj
  }
  const pin = (p,m,x,y,z,r,h,rBack=r,seg=30) => {
    const o = disc(p,m,x,y,z,r,h,rBack,seg)
    o.rotation.x=PI/2
    return o
  }
  // Loft circular en las esquinas de cada carcasa. La sección transversal es
  // independiente del radio en planta, incluida la suave panza del frontal.
  function loft(p,m,x,y,z,levels,n=7) {
    const points=[], normals=[], idx=[], stride=(n+1)*4
    levels.forEach(([h,w,d,r,offset=0],j)=>{
      const prev=levels[Math.max(0,j-1)], next=levels[Math.min(levels.length-1,j+1)]
      const top=j===levels.length-1, bottom=!j
      for(let q=0;q<4;q++)for(let k=0;k<=n;k++){
        const angle=(q+k/n)*PI/2, a=Math.cos(angle), b=Math.sin(angle)
        const sx=q===0||q===3?1:-1, sz=q<=1?1:-1
        points.push(sx*(w/2-r)+r*a,h,sz*(d/2-r)+r*b+offset)
        const i=j*stride+q*(n+1)+k, l=j*stride+(q*(n+1)+k+1)%stride
        if(!top) idx.push(i,i+stride,l, l,i+stride,l+stride)
        if(top||bottom)normals.push(0,top?1:-1,0)
        else {
          const slope = (i1,i2)=>{
            const dr=i2[3]-i1[3]
            const drx=(i2[1]-i1[1])/2-dr, drz=(i2[2]-i1[2])/2-dr
            return Math.atan2(dr+drx*Math.abs(a)+drz*Math.abs(b)+((i2[4]||0)-(i1[4]||0))*b, i2[0]-i1[0])
          }
          const ang=(slope(prev,levels[j])+slope(levels[j],next))*.5
          normals.push(Math.cos(ang)*a,-Math.sin(ang),Math.cos(ang)*b)
        }
      }
    })
    for(const side of [0,1]){
      const row=side*(levels.length-1), center=points.length/3, base=row*stride
      points.push(0,levels[row][0],levels[row][4]||0); normals.push(0,side?1:-1,0)
      for(let k=0;k<stride;k++) {
        const a=base+k,b=base+(k+1)%stride
        idx.push(center,side?b:a,side?a:b)
      }
    }
    const geo=new T.BufferGeometry()
    geo.setIndex(idx)
    geo.setAttribute('position',new T.Float32BufferAttribute(points,3))
    geo.setAttribute('normal',new T.Float32BufferAttribute(normals,3))
    return mesh(p,geo,m,x,y,z)
  }
  function round(p,m,x,y,z,w,h,d,r,b=Math.min(h*.36,r*.47),n=5) {
    const profile=[]
    for(const dir of [-1,1])for(let i=0;i<4;i++){
      const a=PI/6*(dir>0?i:3-i)
      const delta=b*(1-Math.cos(a))
      profile.push([dir*(h/2-b+b*Math.sin(a)), w-2*delta,d-2*delta,Math.max(.0001,r-delta)])
    }
    return loft(p,m,x,y,z,profile,n)
  }
  const tex=(w,h,draw)=>{
    const canvas=document.createElement('canvas')
    canvas.width=w;canvas.height=h
    draw(canvas.getContext('2d'),w,h)
    const map=new T.CanvasTexture(canvas)
    map.colorSpace=T.SRGBColorSpace
    map.anisotropy=4
    return map
  }
  const sprite=(map,opacity=1,extra={})=>new T.MeshBasicMaterial({map,transparent:true,opacity,depthWrite:false,...extra})
  const decal=(p,m,x,y,z,w,h,rot=-PI/2)=>{
    const a=mesh(p,new T.PlaneGeometry(w,h),m,x,y,z)
    a.rotation.x=rot
    return a
  }
  const shadeMap=tex(128,128,c=>{
    const g=c.createRadialGradient(64,64,5,64,64,64)
    for(const [k,a] of [[0,1],[.42,.84],[.58,.51],[.72,.23],[.88,.047],[1,0]])g.addColorStop(k,'rgba(22,10,47,'+a+')')
    c.fillStyle=g;c.fillRect(0,0,128,128)
  })
  const shade=sprite(shadeMap,.63), contact=sprite(shadeMap,.9)
  const shadow=(p,x,y,z,w,d,m=shade)=>decal(p,m,x,y,z,w,d)
  const inkText=(s,col='#fff2dd',height=81,w=384)=>sprite(tex(w,128,(c,W,H)=>{
    c.fillStyle=col;c.textAlign='center';c.textBaseline='middle'
    c.font='900 '+height+'px Arial, sans-serif';c.fillText(s,W/2,H*.54,W*.96)
  }))
  // Emblema impreso, guardado en un solo atlas pequeño para ambas piezas.
  const wordmark=sprite(tex(768,158,(c,w,h)=>{
    c.transform(1,0,-.17,1,25,0)
    const colors=['#ff6632','#ffbc28','#1acbaa','#5982ff']
    for(let i=0;i<4;i++){
      c.fillStyle=colors[i]
      c.beginPath();c.roundRect(11+i*23,36,19,88,7);c.fill()
    }
    c.font='1000 115px Arial, sans-serif'
    c.lineJoin='round';c.lineWidth=7;c.fillStyle=c.strokeStyle='#fcf1d8'
    c.strokeText('gavilanbe',122,111,438);c.fillText('gavilanbe',122,111,438)
    c.font='1000 155px Arial, sans-serif'
    c.fillStyle=c.strokeStyle='#ff923e';c.lineWidth=4
    c.strokeText('64',577,129,160);c.fillText('64',577,129,160)
  }))
  // Controles independientes en sus propios pivotes; cada pulsador conserva
  // recorrido, punto de reposo y tope aunque comparta una acción con otro.
  const movable=[],targets={unit:[],pad:[]},accents=[]
  function part(parent,name,x=0,y=0,z=0) {
    const node=new T.Group()
    node.name=name;node.position.set(x,y,z);parent.add(node);movable.push(node)
    return node
  }
  const key=part(desk,'POWER'),reset=part(desk,'RESET')
  const faceKeys=[]
  const marker=(p,action,x,y,z,r)=>{
    const light=new T.MeshBasicMaterial({color:0xffe399,transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending})
    const rim=ring(p,light,x,y,z,r,r*.061)
    rim.renderOrder=5;rim.visible=false
    rim.raycast=()=>{}
    accents.push({action,rim})
  }
  function zone(type,action,x,z,r,minY){
    targets[type].push({action,x,z,r,minY})
  }
  function hit(type,pos){
    let best=1,action
    for(const k of targets[type]||[]){
      if(pos.y<k.minY)continue
      const d=((pos.x-k.x)**2+(pos.z-k.z)**2)/(k.r*k.r)
      if(d<best){best=d;action=k.action}
    }
    return action
  }
  // Zócalo de goma, fondo retraído, junta y tapa superior inyectada.
  for(const s of [-1,1])for(const v of [-1,1]){
    const x=.934*s,z=.559*v
    shadow(desk,x,.001,z,.45,.406,contact)
    disc(desk,rubber,x,.031,z,.101,.062,.092)
    ring(desk,ink,x,.018,z,.094,.007)
    disc(desk,silver,x,.059,z,.116,.024,.102)
    disc(desk,ink,x,.082,z,.131,.034,.114)
  }
  loft(desk,rubber,0,0,0,[
    [.063,1.951,1.235,.162],[.068,2.104,1.364,.177],
    [.099,2.154,1.388,.211],[.142,2.179,1.417,.201],[.152,2.09,1.39,.18]
  ])
  loft(desk,shell,0,0,0,[
    [.103,2.098,1.366,.197],[.111,2.183,1.409,.197],[.14,2.284,1.494,.204],
    [.205,2.371,1.576,.223],[.243,2.399,1.591,.228],[.257,2.379,1.583,.222],
    [.263,2.33,1.559,.213]
  ])
  round(desk,ink,0,.257,0,2.355,.079,1.566,.228,.012)
  round(desk,champagne,0,.257,0,2.365,.014,1.578,.229,.005)
  loft(desk,blue,0,0,0,[
    [.277,2.292,1.525,.227],[.283,2.388,1.588,.242],[.305,2.449,1.646,.259],
    [.328,2.452,1.65,.255],[.399,2.449,1.65,.252],[.439,2.406,1.615,.229],
    [.461,2.332,1.563,.211],[.47,2.208,1.498,.208],[.472,2.14,1.399,.196]
  ],10)
  // Los hombros se estrechan detrás, abrazando la cúpula del cartucho.
  // El filo de la junta oscura queda visible incluso con la carcasa marfil.
  const labelIris=inkText('POWER'),labelReset=inkText('RESET')
  for(const s of [-1,1]){
    const x=s*.952
    for(let j=0;j<12;j++){
      const z=-.437+j*.064
      box(desk,ink,1.224*s,.356,z,.009,.071,.032)
      box(desk,lilac,1.229*s,.323,z,.003,.006,.031)
    }
    for(let j=0;j<3;j++){
      box(desk,j===0?coral:j===1?lemon:shell,s*1.225,.356,.417-j*.048,.006,.061,.029).rotation.x=.34
    }
    round(desk,ink,x,.456,-.019,.507,.064,1.407,.194,.024,8)
    loft(desk,flank,x,0,-.015,[
      [.462,.423,1.356,.161],[.48,.481,1.371,.184],
      [.513,.481,1.324,.184,-.011],[.558,.456,1.254,.161,-.01],
      [.582,.422,1.184,.152,-.007],[.591,.369,1.123,.133,-.005],
      [.593,.316,1.07,.102,-.007]
    ],8)
    // Toma de aire trasera inclinada con siete lamas dobles.
    round(desk,edge,x,.592,-.344,.269,.012,.383,.075,.005)
    round(desk,ink,x,.596,-.344,.235,.011,.351,.062,.004)
    for(let j=0;j<7;j++){
      const z=-.496+j*.05
      const w=j===0||j===6?.199:.244
      round(desk,shell,x,.609,z,w,.03,.028,.011,.009,2).rotation.x=.36
      box(desk,bone,x,.623,z+.003,w-.028,.003,.006)
    }
    round(desk,piano,x,.596,.429,.327,.012,.107,.052,.004)
    decal(desk,s===-1?labelIris:labelReset,x,.605,.431,.289,.083)
    // Dos cortes finos y un testigo de color al frente de cada hombro.
    for(let j=0;j<3;j++)round(desk,j===0?coral:j===1?lemon:shell,x,.593,-.07+j*.022,.192,.005,.012,.005,.002,2)
  }
  const z0=slot.z
  shadow(desk,0,.474,0,1.934,1.534,contact)
  // Aro de carga de dos piezas, con una luz que recorre la guía del cartucho.
  function oval(m,y,r,h,ratio=.83,bottom=r){
    const o=disc(desk,m,0,y,z0,r,h,bottom,96);o.scale.z=ratio;return o
  }
  function line(m,y,r,w,ratio=.83){
    const o=mesh(desk,new T.TorusGeometry(r,w,9,92),m,0,y,z0)
    o.rotation.x=-PI/2;o.scale.y=ratio
    return o
  }
  oval(ink,.478,.735,.061,.874,.744)
  oval(edge,.51,.728,.055,.874,.737)
  oval(flank,.542,.71,.041,.874,.728)
  oval(shell,.565,.686,.043,.874,.71)
  oval(shell,.598,.661,.035,.874,.686)
  line(bone,.611,.649,.014,.874)
  oval(shell,.621,.633,.015,.874,.657)
  line(ink,.629,.576,.01)
  line(bone,.629,.548,.005)
  for(const u of [-1,1]){
    for(let i=0;i<5;i++){
      const m=[coral,lemon,aqua,sky,piano][i]
      const a=PI*.5+u*(.51+i*.087)
      const part=mesh(desk,new T.TorusGeometry(.564,.014,7,9,.058),m,0,.633,z0)
      part.rotation.x=-PI/2;part.rotation.y=0
      part.geometry.rotateZ(a);part.scale.y=.83
    }
  }
  round(desk,bone,0,.623,z0,1.421,.079,.477,.17,.034)
  round(desk,piano,0,.653,z0,1.383,.042,.442,.165,.018)
  const strip=new T.MeshBasicMaterial({color:0x75ffcb})
  round(desk,strip,0,.673,z0,1.315,.017,.386,.088,.007)
  round(desk,dark,0,.681,z0,1.278,.018,.349,.075,.007)
  const flaps=[]
  for(const s of [-1,1]){
    const v=part(desk,'Persiana',0,.695,z0+s*.14)
    round(v,graphite,0,0,-s*.069,1.19,.014,.135,.021,.005)
    flaps.push(v)
    for(let k=0;k<4;k++)box(desk,bone,s*(.337+k*.044),.63,z0+.303,.019,.004,.064)
  }
  // Pestillo mecánico accesible incluso con el mando desconectado.
  const lever=part(desk,'Eject',0,.641,z0+.31)
  round(desk,ink,0,.631,z0+.31,.586,.028,.147,.072,.013)
  round(lever,edge,0,.014,0,.541,.052,.127,.06,.021)
  round(lever,flank,0,.033,0,.518,.032,.119,.052,.012)
  const arrows=sprite(tex(512,94,c=>{
    c.fillStyle='#ffefd6'
    for(const x of [51,461]){
      c.beginPath();c.moveTo(x,10);c.lineTo(x-32,59);c.lineTo(x+32,59);c.fill()
      c.fillRect(x-32,68,64,10)
    }
    c.textAlign='center';c.font='900 72px Arial, sans-serif';c.fillText('EJECT',256,73,262)
  }))
  decal(lever,arrows,0,.051,0,.441,.081)
  zone('unit','remove',0,z0+.31,.151,.621)
  for(const f of [-1,1])zone('unit','remove',f*.156,z0+.31,.126,.62)
  const leverGlow=sprite(shadeMap,0,{color:0xffe26b,blending:T.AdditiveBlending})
  const glint=decal(lever,leverGlow,0,.052,0,.727,.252)
  glint.raycast=()=>{}
  // Escudo de la marca en una faceta frontal inclinada, con perfil de aluminio.
  loft(desk,flank,0,0,.423,[
    [.453,1.563,.624,.211],[.481,1.531,.587,.195],
    [.522,1.461,.514,.17,-.03],[.562,1.401,.376,.139,-.086],
    [.57,1.303,.298,.128,-.094]
  ],8)
  const shield=part(desk,'Distintivo',0,.565,.476)
  shield.rotation.x=.308
  round(shield,edge,0,0,0,1.253,.071,.375,.145,.029)
  round(shield,champagne,0,.033,0,1.196,.021,.331,.143,.01)
  round(shield,piano,0,.045,0,1.171,.021,.311,.133,.008)
  decal(shield,wordmark,0,.057,0,1.052,.216)
  for(const s of [-1,1]) {
    const x=s*.952,z=.187
    shadow(desk,x+.007,.595,z+.023,.468,.457)
    disc(desk,lilac,x,.596,z,.174,.017,.19)
    disc(desk,ink,x,.606,z,.15,.02,.168)
    ring(desk,x<0?coral:shell,x,.614,z,.154,.006)
    marker(desk,s<0?'power':'restart',x,.62,z,.157)
    zone('unit',s<0?'power':'restart',x,z,.207,.548)
    const p=s<0?key:reset,h=s<0?.662:.65,r=s<0?.134:.117
    disc(p,s<0?red:edge,x,h-.019,z,r,.067,r+.005)
    disc(p,s<0?coral:lemon,x,h+.013,z,r-.009,.021,r)
    ring(p,s<0?coral:lemon,x,h+.015,z,r-.012,.009)
    if(s<0){
      const onIcon=sprite(tex(128,128,c=>{
        c.strokeStyle='#fff7e2';c.lineWidth=13;c.lineCap='round'
        c.beginPath();c.arc(64,69,46,-.92,PI+.92);c.stroke()
        c.beginPath();c.moveTo(64,9);c.lineTo(64,61);c.stroke()
      }))
      decal(p,onIcon,x,h+.0256,z,.143,.143)
    }else{
      const resetIcon=sprite(tex(128,128,c=>{
        c.lineWidth=13;c.strokeStyle=c.fillStyle='#584791';c.lineCap='round'
        c.beginPath();c.arc(64,64,45,-PI*.81,PI*.95);c.stroke()
        c.beginPath();c.moveTo(8,19);c.lineTo(48,50);c.lineTo(7,61);c.fill()
      }))
      decal(p,resetIcon,x,h+.0256,z,.128,.128)
    }
  }
  // Cuatro puertos circulares y el conector del primer mando.
  const fascia=(m,z,w,h,d,r,b)=>{round(desk,m,0,.282,z,w,d,h,r,b).rotation.x=PI/2}
  fascia(ink,.801,2.136,.302,.073,.145,.024)
  fascia(bone,.826,2.11,.291,.043,.141,.016)
  fascia(piano,.84,2.077,.257,.031,.125,.013)
  // Costillas centrales de plástico y marcas de identificación de jugador.
  for(const s of [-1,1]){
    for(let j=0;j<3;j++)round(desk,graphite,s*(.434+.053*j),.28,.857,.021,.008,.102,.01,.003,2).rotation.x=PI/2
    pin(desk,silver,s*.949,.282,.859,.031,.011,.033,16)
    box(desk,ink,s*.949,.282,.866,.033,.007,.004).rotation.z=s*.48
  }
  const labels=sprite(tex(1536,92,(c,w,h)=>{
    c.textAlign='center';c.fillStyle='#ffeaca';c.font='900 57px Arial, sans-serif'
    for(let i=0;i<4;i++){
      c.fillText(String(i+1), (i+.5)*w/4,66)
    }
  }))
  decal(desk,labels,0,.445,.829,1.944,.075,-.45)
  for(let i=0;i<4;i++){
    const x=(i-1.5)*.486,y=.278
    round(desk,flank,x,.438,.811,.134,.023,.078,.038,.009,3).rotation.x=PI/2-.45
    decal(desk,shade,x+.012,y-.016,.858,.38,.28,0)
    pin(desk,ink,x,y,.854,.121,.032,.136)
    pin(desk,[coral,lemon,aqua,sky][i],x,y,.871,.116,.005,.122)
    box(desk,[coral,lemon,aqua,sky][i],x,.396,.877,.052,.009,.017)
    pin(desk,graphite,x,y,.872,.108,.023,.118)
    ring(desk,[coral,lemon,aqua,sky][i],x,y,.882,.103,.013,true)
    pin(desk,rubber,x,y,.885,.087,.013,.092)
    pin(desk,dark,x,y,.892,.07,.004)
    for(let j=-1;j<2;j++)pin(desk,champagne,x+j*.038,y,.895,.009,.004,.01,8)
    box(desk,bone,x,y-.078,.892,.042,.022,.016)
    if(i===0){
      pin(desk,ink,x,y,.93,.096,.119,.087)
      pin(desk,graphite,x,y,.991,.082,.022,.096)
      pin(desk,coral,x,y,.986,.095,.011,.096)
      for(let j=0;j<4;j++)ring(desk,graphite,x,y,.933+j*.017,.094,.005,true)
      pin(desk,rubber,x,y,1.048,.037,.103,.067)
      for(let j=0;j<4;j++)ring(desk,ink,x,y,1.019+j*.021,.058-j*.006,.006,true)
    }
    cables.push(V(x,y,i===0?1.091:.897))
  }
  round(desk,ink,0,.279,.863,.163,.016,.065,.028,.007).rotation.x=PI/2
  round(desk,lit,0,.279,.876,.126,.015,.037,.017,.006).rotation.x=PI/2
  const halo=sprite(tex(128,128,c=>{
    const g=c.createRadialGradient(64,64,4,64,64,63)
    g.addColorStop(0,'#62ffe9');g.addColorStop(.26,'#1cf4cb99');g.addColorStop(1,'#29ffb900')
    c.fillStyle=g;c.fillRect(0,0,128,128)
  }),.78,{blending:T.AdditiveBlending})
  const ledHalo=decal(desk,halo,0,.279,.893,.38,.245,0)
  // Peines de la toma posterior y pequeñas patas.
  for(let k=0;k<11;k++)box(desk,ink,(k-5)*.064,.368,-.825,.031,.069,.004)
  for(const s of [-1,1]){
    box(desk,graphite,s*.655,.377,-.825,.246,.124,.027)
    box(desk,dark,s*.655,.377,-.844,.225,.093,.017)
  }
  // Mando de dos empuñaduras. Una única curva cerrada deriva las dos
  // carcasas, el perfil de goma y la fina junta entre ambas.
  const contour = new T.Shape()
  contour.moveTo(0,.375)
  contour.bezierCurveTo(.189,.375,.327,.414,.484,.413)
  contour.bezierCurveTo(.693,.421,.767,.293,.785,.102)
  contour.bezierCurveTo(.808,-.135,.835,-.535,.68,-.575)
  contour.bezierCurveTo(.542,-.607,.501,-.388,.476,-.283)
  contour.bezierCurveTo(.42,-.19,.344,-.159,.24,-.216)
  contour.bezierCurveTo(.143,-.261,.174,-.508,0,-.508)
  contour.bezierCurveTo(-.174,-.508,-.143,-.261,-.24,-.216)
  contour.bezierCurveTo(-.344,-.159,-.42,-.19,-.476,-.283)
  contour.bezierCurveTo(-.501,-.388,-.542,-.607,-.68,-.575)
  contour.bezierCurveTo(-.835,-.535,-.808,-.135,-.785,.102)
  contour.bezierCurveTo(-.767,.293,-.693,.421,-.484,.413)
  contour.bezierCurveTo(-.327,.414,-.189,.375,0,.375)
  function mold(p,m,shape,h,bevel,x,y,z,bevelSize=bevel,segments=5){
    let g=new T.ExtrudeGeometry(shape,{depth:h-2*bevel,bevelEnabled:true,bevelThickness:bevel,bevelSize,bevelSegments:segments,curveSegments:7})
    g.translate(0,0,bevel-h/2);g.rotateX(-PI/2);g.deleteAttribute('normal');g.deleteAttribute('uv')
    g=mergeVertices(g,.00001);g.computeVertexNormals()
    return mesh(p,g,m,x,y,z)
  }
  mold(pad,edge,contour,.148,.073,0,.074,0,.036)
  mold(pad,ink,contour,.047,.022,0,.141,0,.047,3)
  mold(pad,shell,contour,.14,.069,0,.218,0,.066)
  for(const s of [-1,1]){
    const x=s*.511
    round(pad,graphite,x,.169,-.453,.368,.136,.128,.053,.041).rotation.y=-s*.12
    round(pad,flank,x,.174,-.476,.339,.126,.101,.048,.036).rotation.y=-s*.12
    for(let i=0;i<5;i++)box(pad,lilac,s*(.441+.037*i),.239,-.475,.014,.006,.055)
    // Goma microtexturada insertada en el lomo de cada empuñadura.
    const grip=part(pad,'Agarre',s*.655,.288,.342)
    grip.rotation.y=-s*.235
    round(grip,bone,0,-.013,0,.211,.045,.295,.103,.02,8)
    round(grip,flank,0,-.008,0,.191,.047,.278,.093,.021,8)
    for(let i=0;i<6;i++) {
      const o=round(grip,edge,0,.0145,(i-2.5)*.032,.128-Math.abs(i-2.5)*.012,.01,.015,.007,.004,2)
      o.rotation.y=s*.15
    }
    const bead=round(grip,coral,0,.015,-.113,.069,.005,.012,.006,.002,2)
    bead.rotation.y=s*.15
    // Gatillos de apoyo.
    round(pad,rubber,s*.61,.047,.278,.176,.088,.36,.078,.043).rotation.y=-s*.28
  }
  pin(pad,ink,0,.155,-.43,.072,.089)
  pin(pad,rubber,0,.155,-.526,.057,.149,.032)
  for(let i=0;i<5;i++)ring(pad,graphite,0,.155,-.485-.023*i,.055-i*.004,.004,true)
  const sticks=[]
  function stick(x,z,size,m,top,accent,action) {
    shadow(pad,x+.009,.29,z+.035,.566*size,.553*size)
    disc(pad,bone,x,.294,z,.161*size,.014,.184*size)
    disc(pad,graphite,x,.304,z,.156*size,.017,.162*size)
    ring(pad,accent,x,.311,z,.146*size,.009*size)
    disc(pad,dark,x,.315,z,.131*size,.014)
    disc(pad,ink,x,.329,z,.069*size,.04,.109*size)
    marker(pad,action,x,.318,z,.148*size)
    zone('pad',action,x,z,.201*size,.275)
    const p=part(pad,'Analógico '+action,x,.331,z)
    sticks.push(p)
    p.scale.setScalar(size)
    disc(p,graphite,0,.022,0,.051,.081,.071)
    const profile=[[0,0],[.084,0],[.115,.018],[.126,.044],[.126,.058],[.116,.073],[.091,.08],[.055,.065],[0,.06]]
    const g=new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),36)
    mesh(p,g,m,0,.045,0)
    for(let i=0;i<2;i++)ring(p,m,0,.088+i*.014,0,.126,.004)
    ring(p,top,0,.123,0,.089,.006)
    disc(p,top,0,.111,0,.061,.004)
    for(let i=0;i<28;i++){
      const a=i/28*PI*2
      disc(p,top,.104*Math.sin(a),.120,.104*Math.cos(a),.004,.003,.006,6)
    }
  }
  stick(-.537,-.145,1.04,rubber,graphite,lilac,'prev')
  stick(.022,.19,.827,lemon,champagne,ink,'next')
  for(let i=0;i<4;i++)round(pad,[coral,lemon,aqua,sky][i],-.068+i*.041,.293,.407,.031,.011,.063,.014,.005).rotation.y=-.3
  const cx=-.222,cz=.058,a=.038,b=.113
  const rocker=part(pad,'Cruceta',cx,.322,cz)
  shadow(pad,cx+.008,.29,cz+.016,.418,.397)
  disc(pad,bone,cx,.29,cz,.146,.011,.158)
  disc(pad,graphite,cx,.298,cz,.136,.01,.145)
  const cross=new T.Shape([[-a,b],[a,b],[a,a],[b,a],[b,-a],[a,-a],[a,-b],[-a,-b],[-a,-a],[-b,-a],[-b,a],[-a,a]].map(v=>new T.Vector2(...v)))
  mold(rocker,ink,cross,.057,.012,0,0,0,.012,3)
  disc(rocker,graphite,0,.029,0,.026,.002)
  for(let i=0;i<4;i++){
    const angle=i*PI/2
    const tip=mesh(rocker,new T.ConeGeometry(.019,.003,3),silver,Math.sin(angle)*.083,.031,-Math.cos(angle)*.083)
    tip.rotation.y=angle+PI
  }
  for(const s of [-1,1]) {
    const action=s<0?'prev':'next'
    zone('pad',action,cx+s*.063,cz,.115,.272)
    marker(pad,action,cx+s*.087,.311,cz,.049)
  }
  // Botones fundidos en dos colores, letra encima de la tapa móvil.
  for(const [x,z,r,m,name,action] of [
    [.542,-.294,.07,sky,'X','info'], [.396,-.157,.071,lemon,'Y','random'],
    [.688,-.144,.075,aqua,'B','fav'], [.529,.002,.088,coral,'A','play']
  ]){
    const p=part(pad,name,x,.319,z)
    faceKeys.push({p,action})
    shadow(pad,x+.005,.289,z+.017,4.24*r,4.24*r)
    disc(pad,bone,x,.294,z,r+.016,.013,r+.023)
    disc(pad,ink,x,.302,z,r+.009,.012,r+.015)
    marker(pad,action,x,.309,z,r+.01)
    zone('pad',action,x,z,r+.043,.269)
    disc(p,m,0,.002,0,r,.034,r+.003)
    ring(p,m,0,.018,0,r-.013,.012)
    disc(p,m,0,.025,0,r-.014,.012)
    decal(p,inkText(name,'#fffff0',96,128),0,.0325,0,r*1.35,r*1.35)
  }
  round(pad,piano,0,.293,-.291,.352,.019,.098,.047,.007)
  decal(pad,wordmark,0,.304,-.291,.301,.062)
  disc(pad,bone,0,.297,-.093,.078,.018,.089)
  disc(pad,ink,0,.304,-.093,.071,.016)
  const start=part(pad,'START',0,.322,-.093)
  disc(start,red,0,0,0,.05,.024,.059)
  ring(start,red,0,.008,0,.049,.006)
  zone('pad','play',0,-.093,.093,.271)
  marker(pad,'play',0,.313,-.093,.061)
  decal(pad,inkText('START','#3d305f',79),0,.29,.012,.132,.047)
  for(const s of [-1,1]){
    const bolt=disc(pad,graphite,.174*s,.29,-.176,.015,.006,.018,12)
    bolt.rotation.y=s*.34
    box(pad,bone,.174*s,.294,-.176,.019,.002,.003)
  }

  // Los subgrupos fijos se envían en lotes por acabado. La tapa de encendido
  // conserva su origen local para poder bajar al pulsarla.
  function batch(p) {
    const groups=new Map()
    for(const obj of [...p.children]){
      if(!obj.isMesh||obj===ledHalo||obj.renderOrder===5)continue
      const m=obj.material
      if(!groups.has(m))groups.set(m,[])
      groups.get(m).push(obj)
    }
    for(const [m,meshes] of groups) {
      let obj=meshes[0]
      if(meshes.length>1){
        const geos=meshes.map(o=>{
          o.updateMatrix()
          const source=o.geometry,g=source.index?source.toNonIndexed():source
          g.applyMatrix4(o.matrix)
          if(!m.map&&!m.bumpMap)g.deleteAttribute('uv')
          if(g!==source)source.dispose()
          p.remove(o)
          return g
        })
        obj=mesh(p,mergeGeometries(geos),m)
        geos.forEach(g=>g.dispose())
      }
      obj.castShadow=!m.transparent
      obj.receiveShadow=!m.transparent
      if(m===shade||m===contact){obj.renderOrder=1;obj.raycast=()=>{}}
      else if(m.transparent)obj.renderOrder=2
    }
  }
  for(const obj of [desk,pad,...movable])batch(obj)
  ledHalo.renderOrder=3;ledHalo.raycast=()=>{}
  const pulses=new Map()
  let active=true,door=1,lastT=0,highlight,occupied=true
  const glowColor=new T.Color(0x75ffce)
  function loading(placed,hex){
    occupied=placed
    if(hex)glowColor.set(hex).lerp(new T.Color(0xffffff),.25)
  }
  const fine=['remove','power','restart','play','fav','random','info','prev','next']
  function hover(action) { highlight=fine.includes(action)?action:undefined }
  function press(action) {
    if(!fine.includes(action))return
    pulses.set(action,{start:null,value:0})
  }
  function power(on){
    active=Boolean(on)
    lit.color.setHex(active?0x79ffdb:0x5c2539)
    ledHalo.visible=active
    if(!lastT)key.position.y=active?-.014:0
  }
  function setColor(hex){
    const base=new T.Color(hex)
    const bright=base.getHSL({}).l>.65
    for(const [m,h] of [
      [blue,base],
      [edge,base.clone().multiplyScalar(.47)],
      [flank,base.clone().lerp(new T.Color(0xffecfb),.035)],
      [lilac,base.clone().lerp(new T.Color(0xffebff),.173)]
    ]){
      m.color.copy(h);m.emissive.copy(h)
    }
    for(const text of [arrows,labels])text.color.setHex(bright?0x3c2948:0xffffff)
  }
  // Carrera corta, retención y retorno amortiguado con un leve rebote. Cada
  // tecla tiene su propio reloj para que se puedan encadenar varias entradas.
  function update(t){
    const dt=t>0?Math.min(.075,Math.max(0,t-lastT)):0
    lastT=t
    for(const [id,p] of pulses) {
      p.start??=t
      const x=t-p.start
      if(!t||x>.475){pulses.delete(id);continue}
      const u=Math.max(0,x-.107)
      p.value=x<.059?Math.sin((x/.059)*PI*.5):Math.exp(-u*15)*(Math.cos(u*39)+.385*Math.sin(u*39))
    }
    const strength=k=>pulses.get(k)?.value||0
    const sample=1-Math.exp(-dt*21)
    const rest=active?-.014:0
    key.position.y=t?key.position.y+(rest-.034*strength('power')-key.position.y)*sample:rest
    reset.position.y=-.039*strength('restart')
    start.position.y=.322-.017*strength('play')
    for(const {p,action} of faceKeys)p.position.y=.319-.029*strength(action)
    const left=strength('prev'),right=strength('next')
    sticks[0].rotation.z=.34*left
    sticks[1].rotation.z=-.33*right
    rocker.rotation.z=.194*(left-right)
    door=t?door+((occupied?1:0)-door)*sample:occupied?1:0
    lever.position.y=.641-.029*strength('remove')
    leverGlow.opacity=highlight==='remove'?1:0
    strip.color.copy(glowColor).multiplyScalar(active?1.38+strength('play'):occupied?.09:.54+.34*Math.cos(5*t))
    if(!occupied)strip.color.setRGB(1,.57,.07).multiplyScalar(.98+.5*Math.cos(t*6))
    flaps[0].rotation.x=door*1.45
    flaps[1].rotation.x=-door*1.45
    for(const {action,rim} of accents){
      const target=Math.max(highlight===action ? .78 : 0,Math.max(0,strength(action)))
      const m=rim.material
      m.opacity=t?m.opacity+(target-m.opacity)*sample:target
      rim.visible=m.opacity>.019
    }
    if(active)halo.opacity=.71+.09*Math.sin(t*2.53)+.17*strength('power')
  }
  power(true)
  return {console:desk,pad,slot,cables,jack,power,loading,setColor,update,press,hover,hit}
}
