// Gavi y su compañero de siesta. Medidas en unidades del dormitorio, +Y arriba y +Z delante.
export function createPals(THREE) {
  const T = THREE, V=T.Vector3, PI=Math.PI, sin=Math.sin, cos=Math.cos
  const soft = new T.MeshStandardMaterial({vertexColors:true, roughness:.88, metalness:0})
  const pieces = new Map()
  function bone(parent,x=0,y=0,z=0,name=''){
    const b=new T.Group()
    b.position.set(x,y,z); b.name=name
    if(parent)parent.add(b)
    pieces.set(b,[])
    return b
  }
  // Pintar en los vértices permite fundir las piezas estáticas de cada articulación.
  function part(parent,geo,p,rotation,col){
    const xyz=geo.attributes.position, tint=new Float32Array(xyz.count*3)
    const v=new V(),norm=new V(), plain=typeof col!=='function'
    const base=plain?new T.Color(col):null
    for(let i=0;i<xyz.count;i++){
      v.fromBufferAttribute(xyz,i);norm.fromBufferAttribute(geo.attributes.normal,i)
      const pixel=plain?base:new T.Color(col(v,norm,i))
      const shade=.97+.075*norm.y-.17*Math.min(0,norm.y)**2
      tint.set([pixel.r*shade,pixel.g*shade,pixel.b*shade],3*i)
    }
    geo.setAttribute('color',new T.BufferAttribute(tint,3))
    if(rotation)geo.applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(...rotation)))
    geo.translate(...p)
    pieces.get(parent).push(geo)
  }
  function egg(parent,col,p,rad,rot=null,n=14){
    const geo=new T.SphereGeometry(1,n,Math.max(7,Math.round(n*.67)))
    geo.scale(...rad)
    part(parent,geo,p,rot,col)
  }
  function stroke(parent,col,path,r,segments=8,sides=6){
    const line=new T.CatmullRomCurve3(path.map(q=>new V(...q)))
    part(parent,new T.TubeGeometry(line,segments,r,sides,false),[0,0,0],null,col)
  }
  // Loftear secciones elípticas de abajo a arriba para esculpir orejas, plumas y pico.
  function form(parent,col,p,rings,rot=null,sides=16){
    const xyz=[],idx=[]
    rings.forEach(([y,x,z,rx,rz],j)=>{
      for(let i=0;i<sides;i++){
        const a=i*PI*2/sides
        xyz.push(x+rx*sin(a),y,z+rz*cos(a))
        if(j>0){
          const l=sides*(j-1),k=l+i,h=l+(i+1)%sides
          idx.push(k,h,k+sides,h,h+sides,k+sides)
        }
      }
    })
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));g.setIndex(idx);g.computeVertexNormals()
    part(parent,g,p,rot,col)
  }
  // Tiras de pelo que se estrechan en los extremos y reproducen la curvatura del pelaje.
  function marking(parent,col,at,steps=14){
    const xyz=[],idx=[]
    for(let i=0;i<=steps;i++){
      const t=i/steps
      for(let j=0;j<=4;j++){
        xyz.push(...at(t,(j/2-1)*Math.pow(Math.max(.003,sin(PI*t)),.53)))
        if(i&&j){const q=i*5+j;idx.push(q-6,q-1,q-5,q-1,q,q-5)}
      }
    }
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));g.setIndex(idx);g.computeVertexNormals()
    part(parent,g,[0,0,0],null,col)
  }
  function fuse(){
    for(const [b,parts] of pieces){
      if(!parts.length)continue
      const g=new T.BufferGeometry(),indices=[]
      let size=0
      for(const src of parts){
        for(let i=0;i<src.index.count;i++)indices.push(src.index.array[i]+size)
        size+=src.attributes.position.count
      }
      for(const attr of ['position','normal','color']){
        const all=new Float32Array(size*3)
        let at=0
        for(const src of parts){const buf=src.attributes[attr].array;all.set(buf,at);at+=buf.length}
        g.setAttribute(attr,new T.BufferAttribute(all,3))
      }
      g.setIndex(indices)
      const mesh=new T.Mesh(g,soft);mesh.name=b.name;mesh.castShadow=mesh.receiveShadow=true;b.add(mesh)
      for(const src of parts)src.dispose()
    }
    pieces.clear()
  }
  // Sombra suave de apoyo, sin imágenes externas ni texturas de lienzo.
  function contact(parent,x,z,w,d,opacity=.39){
    const vertices=[],colors=[],indices=[],n=32
    ;[[0,1],[.5,.87],[.73,.46],[.9,.13],[1,0]].forEach(([r,a],j)=>{
      for(let i=0;i<n;i++){
        const t=i*PI*2/n
        vertices.push(w*r*cos(t),0,d*r*sin(t));colors.push(.04,.013,.028,a*opacity)
        const k=(j-1)*n+i,h=(j-1)*n+(i+1)%n
        if(j)indices.push(k,k+n,h,h,k+n,h+n)
      }
    })
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
    g.setAttribute('color',new T.Float32BufferAttribute(colors,4));g.setIndex(indices)
    const blob=new T.Mesh(g,new T.MeshBasicMaterial({transparent:true,vertexColors:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}))
    blob.position.set(x,.009,z);parent.add(blob)
    return blob
  }
  const cream='#fff1cf', fur='#ff9b37', stripe='#c95620', dark='#361d22', peach='#ff9684'
  const cat=bone(null,0,0,0,'Siesta')
  const torso=bone(cat,.156,0,-.116,'Lomo'),head=bone(cat,-.36,.349,.16,'Cabeza del gato')
  const paws=bone(cat,-.356,0,.395,'Manitas')
  const tail=bone(cat,.534,.132,-.166,'Cola')
  contact(cat,.02,.025,.942,.643)
  contact(cat,-.339,.401,.49,.21,.45)
  egg(torso,fur,[0,.303,0],[.595,.316,.428],null,28)
  egg(torso,'#f3822a',[.335,.247,.053],[.267,.237,.28],null,19)
  egg(torso,cream,[-.105,.223,.172],[.364,.216,.268],null,20)
  // Rayas sobre el lomo que siguen su curvatura.
  for(const x of [-.213,-.036,.15,.317]){
    marking(torso,stripe,(t,u)=>{
      const a=-1.38+t*2.7,q=x+.039*sin(a)+u*.045
      const f=Math.sqrt(1-(q/.595)**2)
      return [q,.303+.321*f*cos(a),.434*f*sin(a)]
    })
  }
  egg(torso,cream,[-.467,.188,.161],[.216,.164,.223],null,18)
  for(const s of [-1,1])egg(torso,'#ff912a',[-.497+s*.157,.161,.265],[.118,.128,.202],[-.07,s*.13,0])
  egg(cat,cream,[.188,.104,.255],[.211,.098,.127],[0,-.12,0])
  for(const s of [-1,1]){
    egg(paws,'#e78229',[s*.171,.115,-.031],[.131,.103,.179],[0,s*.14,0])
    egg(paws,cream,[s*.18,.089,.059],[.137,.083,.132],null,18)
    for(const k of [-1,1])stroke(paws,'#d7ad83',[[s*.18+k*.033,.087,.187],[s*.18+k*.032,.121,.171],[s*.18+k*.032,.133,.16]],.005,4)
  }
  // Cola a bandas, enroscada junto a las patas.
  const path=new T.CatmullRomCurve3([[0,.054,0],[.151,.035,.15],[.156,.009,.359],[.036,-.006,.529],[-.164,-.009,.61],[-.321,.015,.626],[-.414,.065,.601]].map(q=>new V(...q)))
  const tube=new T.TubeGeometry(path,42,.098,12,false)
  part(tail, tube,[0,0,0],null,(_,n,i)=>{
    const t=tube.attributes.uv.getX(i)
    return t>.80?cream:(t+.044)% .208<.065?stripe:fur
  })
  egg(tail,cream,[-.414,.065,.601],[.098,.097,.098],null,14)
  egg(head,fur,[0,0,0],[.374,.321,.325],null,32)
  egg(head,cream,[0,-.117,.151],[.297,.166,.178],null,24)
  const ears=[],open=[],lids=[]
  for(const s of [-1,1]){
    const ear=bone(head,s*.229,.183,-.005,'Oreja')
    ears.push(ear)
    form(ear,fur,[0,0,0],[
      [-.095,0,0,.01,.01],[-.05,0,0,.138,.096],[.046,0,0,.134,.11],
      [.17,s*.041,0,.085,.081],[.241,s*.079,0,.04,.05],
      [.259,s*.081,0,.019,.022],[.264,s*.081,0,0,0]
    ])
    form(ear,peach,[0,0,.056],[
      [.004,0,.01,0,0],[.043,0,.032,.091,.022],[.084,s*.021,.035,.077,.022],
      [.172,s*.052,.014,.042,.022],[.209,s*.076,.007,0,0]
    ])
    const lid=bone(head,s*.162,.01,.293,'Párpado')
    lid.rotation.y=s*.48;lids.push(lid)
    stroke(lid,dark,[[-.067,.014,-.003],[-.031,-.01,.003],[0,-.014,.004],[.031,-.01,.003],[.067,.014,-.003]],.011)
    for(const k of [-1,1])egg(lid,dark,[k*.067,.014,-.003],[.011,.011,.011],null,8)
    const eye=bone(head,s*.162,.017,.293,'Ojo curioso')
    eye.rotation.y=s*.48;open.push(eye)
    egg(eye,dark,[0,0,.001],[.048,.065,.023])
    egg(eye,'#fffaf1',[-.012,.025,.021],[.013,.013,.005],null,8)
    egg(head,'#ffb989',[s*.215,-.053,.258],[.049,.022,.011],[0,s*.62,0])
    egg(head,'#fff3d3',[s*.068,-.065,.305],[.089,.066,.048])
    for(const k of [0,1]){
      const x=s*(.125+k*.005),y=-.07-k*.028
      stroke(head,'#fff6dc',[[x,y,.334],[s*.266,y+.007,.33],[s*.391,y+.034-k*.052,.315]],.005,6)
    }
    for(let i=0;i<2;i++){
      const y=.019-.077*i
      stroke(head,stripe,[[s*.368,y+.059,.035],[s*.343,y+.041,.132],[s*.299,y+.013,.191]],.018-i*.003)
    }
    stroke(head,dark,[[0,-.069,.355],[s*.022,-.091,.353],[s*.043,-.092,.349],[s*.061,-.081,.352]],.006)
  }
  for(const i of [-1,0,1]){
    const top=.267-Math.abs(i)*.036,bot=.109+Math.abs(i)*.033
    marking(head,stripe,(t,u)=>{
      const y=top*(1-t)+bot*t,x=i*(.107-.026*t)+u*.029
      const z=.325*Math.sqrt(1-(x/.374)**2-(y/.321)**2)
      return [x,y,z+.004]
    },9)
  }
  form(head,'#a34134',[0,-.048,.35],[[-.024,0,0,.003,.003],[.008,0,.003,.038,.018],[.018,0,0,.034,.014],[.021,0,0,0,0]])
  // Gavi. Plumas de fieltro, peto moteado, bufanda y patas de ave.
  const bird=bone(null,0,0,0,'Gavi'),lift=bone(bird,0,0,0,'Salto')
  const birdBody=bone(lift,0,.324,0,'Peto'),face=bone(lift,0,.653,.019,'Cabeza de Gavi')
  const scarf=bone(lift,0,.46,.017,'Pañuelo')
  const wings=[], birdEyes=[],birdShadow=contact(bird,0,.013,.416,.308,.5)
  const chocolate='#63352c',ginger='#a9572d',red='#f13331',yellow='#ffb52e',light='#fff2cf'
  egg(birdBody,ginger,[0,0,0],[.316,.289,.261],null,24)
  egg(birdBody,light,[0,-.031,.066],[.265,.232,.229],null,24)
  for(const [x,y,z] of [[-.102,-.019,.271],[.102,-.019,.271],[0,-.101,.273]]){
    for(const s of [-1,1])egg(birdBody,'#cf8f5c',[x+s*.015,y,z],[.013,.034,.013],[.05,x*3.1,-s*.66],10)
  }
  for(const s of [-1,1]){
    egg(lift,ginger,[s*.139,.111,.008],[.13,.098,.171])
    egg(lift,'#de7622',[s*.143,.063,.151],[.119,.061,.123])
    for(let i=-1;i<=1;i++)egg(lift,yellow,[s*.145+i*.066,.057,.215],[.055,.052,.091],[0,i*.16,0])
    const wing=bone(lift,s*.277,.422,-.004,'Ala')
    wings.push(wing)
    egg(wing,chocolate,[s*.07,-.127,.014],[.111,.189,.155],[.296,.08,s*.13],18)
    for(let j=0;j<3;j++){
      const x=.017+j*.059
      egg(wing,j===0?'#874027':j===1?'#995028':'#ba6534',[s*x,-.155+.018*j,.116-j*.021],[.05,.113,.053],[.27,.1,s*(.16+.1*j)])
    }
    for(const x of [.07,.134])egg(wing,'#ffc079',[s*x,-.09,.147-(x-.07)*.56],[.014,.034,.015],[0,0,s*.17],10)
    egg(birdBody,chocolate,[s*.059,-.19,-.254],[.082,.071,.213],[.05,-s*.23,0])
  }
  egg(scarf,'#ae172a',[0,-.015,0],[.324,.065,.309],null,26)
  egg(scarf,red,[0,.014,0],[.336,.068,.322],null,26)
  egg(scarf,'#ff4a30',[0,.006,.02],[.331,.043,.322],null,26)
  egg(scarf,red,[-.212,-.018,.235],[.081,.079,.077])
  egg(scarf,yellow,[-.226,-.012,.306],[.029,.029,.012])
  egg(scarf,'#d92b35',[-.237,-.096,.228],[.054,.129,.034],[.15,-.11,-.38])
  egg(scarf,red,[-.166,-.089,.265],[.048,.099,.037],[.16,-.05,.43])
  egg(face,'#8e472b',[0,0,0],[.379,.302,.317],null,30)
  egg(face,light,[0,-.082,.134],[.341,.182,.197],null,24)
  for(const s of [-1,1]){
    egg(face,cream,[s*.132,-.002,.156],[.204,.189,.16],[0,s*.1,-s*.07],22)
    egg(face,'#9b4726',[s*.155,.018,.294],[.111,.115,.029],[0,s*.348,0],20)
    const eye=bone(face,s*.155,.015,.311,'Ojo de Gavi')
    eye.rotation.y=s*.338;birdEyes.push(eye)
    egg(eye,'#271827',[0,0,0],[.092,.101,.034],null,20)
    egg(eye,'#593232',[0,-.048,.022],[.064,.035,.01],null,14)
    egg(eye,'#fffaff',[-.024,.033,.031],[.029,.031,.011],null,12)
    egg(eye,'#fdf5ec',[.037,-.021,.031],[.012,.012,.007],null,10)
    egg(face,'#ff9b80',[s*.222,-.084,.283],[.048,.023,.013],[0,s*.45,0])
    egg(face,light,[s*.222,.132,.209],[.119,.054,.072],[.1,s*.37,.39*s])
    egg(face,chocolate,[s*.106,.235,-.015],[.091,.114,.079],[-.6,.02,-s*.49])
  }
  egg(face,'#b96432',[0,.263,.004],[.09,.115,.086],[-.54,0,-.18])
  egg(face,'#ed7829',[0,-.088,.314],[.077,.047,.061],null,16)
  form(face,yellow,[0,0,0],[
    [-.14,0,.382,.004,.004],[-.105,0,.382,.042,.021],[-.066,0,.355,.084,.057],
    [-.033,0,.346,.092,.057],[-.001,0,.332,.075,.05],[.024,0,.314,.043,.029],[.03,0,.309,.001,.001]
  ])
  for(const s of [-1,1])egg(face,'#a9561e',[s*.032,-.014,.388],[.008,.011,.007],null,8)
  fuse()

  // Los clics se muestrean al inicio del fotograma siguiente, incluso si se acaba de pausar.
  let startCat=-100,startBird=-100,pendingCat=false,pendingBird=false
  const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)}
  function update(t){
    if(pendingCat){startCat=t;pendingCat=false}
    if(pendingBird){startBird=t;pendingBird=false}
    const elapsed=t-startCat,awake=smooth(elapsed/.32)*(1-smooth((elapsed-2.36)/.75))
    const yawning=smooth((elapsed-.24)/.54)*(1-smooth((elapsed-1.6)/.83))
    const breathing=sin(t*2.7)*(1-.68*awake)
    torso.scale.y=1+.031*breathing+.105*yawning
    torso.scale.x=1-.022*yawning
    paws.position.z=.395+.113*yawning
    head.position.y=.349+.007*breathing+.142*awake-.038*yawning
    head.position.z=.16+.03*yawning
    head.rotation.set(-.249-.148*awake+.012*breathing,.138+.249*awake*sin(elapsed*3.35),-.106+.172*awake)
    tail.rotation.set(-.041-.039*sin(t*2.1)-.127*awake,.018+.043*cos(t*1.72)+.129*yawning,0)
    const peek=awake*(1-.98*Math.exp(-((elapsed-1.61)**2)*130))
    for(let i=0;i<2;i++){
      const s=i===0?-1:1
      ears[i].rotation.z=s*(-.04-.134*awake+.162*Math.pow(Math.max(0,cos(t*1.43+i*2.33)),48))
      open[i].visible=peek>.09;open[i].scale.y=Math.max(.01,peek)
      lids[i].visible=peek<=.09
    }
    const jump=t-startBird,bounce=Math.max(0,1-jump/1.26)
    const height=.263*bounce*Math.abs(sin(jump*PI/.489))
    const blink=Math.exp(-1000*((t%4.5)-2.51)**2)+Math.exp(-1000*((t%7.9)-3.36)**2)
    birdShadow.material.opacity=1-.65*height/.263
    lift.position.y=height
    lift.scale.y=1+.009*sin(t*2.1)+.056*bounce*sin(jump*13)
    face.rotation.set(-.095+.043*sin(t*2.1)-.14*bounce,.095*sin(t*.71)-.085,.06*cos(t*1.1)+.144*bounce)
    for(let i=0;i<2;i++){
      birdEyes[i].scale.y=Math.max(.065,1-.956*blink)
      wings[i].rotation.z=(i?-1:1)*(-.057-.036*sin(t*2.1)-bounce*(1.9+.74*sin(jump*24)))
    }
    scarf.rotation.z=.034*sin(t*1.89)+height*.38
  }
  update(0)
  return {cat,bird,update,wake(){pendingCat=true},chirp(){pendingBird=true}}
}
