import {frontCount} from './collection.js'
import atlas from '../shelf.json'
import * as T from 'three'
import {cartLabel} from './pack.js'
import {pi,vec,choice,rand,mat,unlit,node,box,ball,cylinder,wire,rod,panel,ground,glow,hoop,shadow,bulb,tex,label,bake,timber,star,radial} from './kit.js'

export function shelves(scene,games,art,action,furniture,cover){
 const rack=node(scene,4.795,0,-2.61);rack.rotation.y=-.312
 const frame=node(rack)
 const wood=0xb05732,light=0xb35e38,edge=0x672b24,ink=0x261730,brass=0xffac49
 const bookcase=mat(timber('#93432d',3)),W=6.371
 const ids=Object.keys(window.EDITIONS).filter(id=>games.some(g=>g.model===id))
 const rows=ids.length,level=5.025/rows,H=rows*level+.815
 shadow(frame,0,.009,0,9.85,3.8,.85)
 box(frame,0x381a2d,0,H/2,-.37,W,H,.14)
 for(const s of [-1,1]){
  box(frame,wood,s*W/2,H/2,0,.141,H,.94,.037)
  box(frame,light,s*W/2,H/2,.447,.113,H,.071,.02)
 }
 box(frame,edge,0,.376,.05,W,.707,.972,.031)
 for(let j=0;j<3;j++){
  const x=(j-1)*W/3
  box(frame,bookcase,x,.399,.487,W/3-.055,.561,.167,.047)
  box(frame,brass,x,.462,.621,.564,.087,.168,.034)
 }
 const shade=unlit(tex(16,128,c=>{const g=c.createLinearGradient(0,0,0,128)
  g.addColorStop(0,'#1c0c25e9');g.addColorStop(.64,'#53213953');g.addColorStop(1,'#0c001dba');c.fillStyle=g;c.fillRect(0,0,16,128)}))
 for(let i=0;i<=rows;i++){
  const y=.753+i*level
  box(frame,wood,0,y,.031,W,.052,.928)
  box(frame,bookcase,0,y,.479,W,.073,.065,.016)
  box(frame,0xfda45a,0,y+.021,.511,W,.014,.01)
  box(frame,edge,0,y-.029,.51,W,.015,.013)
  if(i<rows)panel(frame,shade,0,y+level/2,-.292,W,level-.052)
 }
 box(frame,bookcase,0,H,.0,W+.366,.188,1.129,.048)
 box(frame,0xffb05a,0,H+.072,.523,W+.339,.041,.046,.017)
 // Iluminación bajo las baldas.
 const strip=unlit(0xffca71)
 for(let i=1;i<=rows;i++){
  const y=.753+i*level
  box(frame,strip,0,y-.038,.442,W,.016,.026)
 }
 // Radiocasete con altavoces metálicos, trofeo y planta.
 const radio=node(rack,.414,H+.094,.01)
 box(radio,ink,0,.362,0,1.765,.733,.6,.092)
 box(radio,0x63506e,0,.36,.279,1.693,.669,.116,.033)
 for(let s of [-1,1]){
  cylinder(radio,ink,s*.555,.334,.347,.279,.279,.081).rotation.x=pi/2
  for(let i=0;i<4;i++)hoop(radio,i===3?0xffbe6f:0x58526a,s*.555,.334,.387,.096+i*.05,.01).rotation.x=0
  ball(radio,0x2d233a,s*.555,.334,.395,.116,.116,.056)
 }
 box(radio,ink,0,.292,.377,.468,.302,.038)
 box(radio,light,0,.304,.397,.316,.145,.028)
 for(let s of [-1,1])ball(radio,ink,s*.097,.297,.41,.035)
 const meters=[]
 for(let i=0;i<8;i++){
  box(radio,i===2?0xf05728:0xbb9fb3,-.266+i*.075,.75,.19,.058,.068,.134,.009)
  meters.push(box(radio,unlit(i<6?0xffce48:0xff6751),-.18+i*.052,.556,.35,.038,.071,.034))
 }
 wire(radio,ink,[[-.651,.699,0],[-.65,.982,.0],[-.55,1.045,0],[.55,1.045,0],[.65,.982,0],[.65,.69,0]],.04)
 bake(radio);action(radio,'radio','Radiocasete')
 const trophy=node(frame,-1.465,H+.1,-.027)
 box(trophy,ink,0,.084,0,.766,.181,.516,.046)
 box(trophy,brass,0,.092,.259,.387,.08,.019)
 const yellow=mat(0xffc124,{roughness:.27,metalness:.22,emissive:0x682b00})
 cylinder(trophy,yellow,0,.335,0,.057,.127,.369)
 cylinder(trophy,yellow,0,.684,0,.349,.124,.456)
 for(let s of [-1,1])hoop(trophy,yellow,s*.277,.706,0,.161,.032)
 hoop(trophy,yellow,0,.917,0,.348,.039).rotation.x=pi/2
 furniture.plant(frame,2.769,H+.096,.064,.874,0x31a6aa)
 for(let j=0;j<7;j++){
  const x=3.176+.077*Math.sin(j),y=H+.165-.138*j,z=.559+.06*Math.cos(j)
  ball(frame,j%2?0x438645:0x76a52c,x,y,z,.139,.074,.115,9).rotation.z=j
 }
 for(let j=0;j<4;j++)box(frame,[0x356374,0xffb242,0xf26a38,0x7552c1][j],-2.835+j*.183,H+.409,0,.174,.575+rand()*.176,.457,.018).rotation.z=j===3?-.104:0
 bake(frame)
 // Los objetos originales conservan la selección por rayo. Las carcasas
 // comparten geometría y material por balda en una única llamada por color.
 const batches=[],slots=new Map(),storage=node(rack)
 // Un solo plano de etiquetas por balda. Los cuatro vértices de cada pieza
 // siguen su carcasa en el vuelo sin volver a dibujar el resto del estante.
 const vertex=vec()
 function labelBatch(items,sheet){
  const geom=new T.BufferGeometry(),indices=[],uv=[]
  const positions=new T.BufferAttribute(new Float32Array(items.length*12),3)
  geom.setAttribute('position',positions.setUsage(T.DynamicDrawUsage))
  for(const [j,item] of items.entries()){
   const {spine,t}=item
   const face=new T.PlaneGeometry(spine?.197:1.155,spine?.942:.953)
   if(spine)face.rotateY(-pi/2).translate(-.586,0,0)
   else face.translate(0,0,.114)
   item.corners=face.attributes.position
   const l=(t.x+1)/sheet.image.width,r=(t.x+t.w-1)/sheet.image.width
   const top=1-5/sheet.image.height,bottom=5/sheet.image.height
   uv.push(l,top,r,top,l,bottom,r,bottom)
   const i=j*4;indices.push(i,i+2,i+1,i+2,i+3,i+1)
  }
  geom.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geom.setIndex(indices)
  const batch=new T.Mesh(geom,unlit(sheet,{alphaTest:.45}))
  batch.frustumCulled=false;scene.add(batch)
  return positions
 }
 function sync(){
  for(const {mesh,items,labels} of batches){
   let dirty=false
   for(let j=0;j<items.length;j++){
    const slot=items[j],o=slot.o
    if(slot.hidden===!o.visible&&slot.lastOffset===slot.offset&&slot.atRest&&o.scale.x===slot.scale)continue
    slot.hidden=!o.visible;slot.lastOffset=slot.offset;slot.atRest=o.scale.x===slot.scale
    o.updateMatrix()
    const matrix=o.visible?o.matrix:empty
    mesh.setMatrixAt(j,matrix)
    for(let i=0;i<4;i++){
     vertex.fromBufferAttribute(slot.corners,i).applyMatrix4(matrix)
     labels.setXYZ(4*j+i,vertex.x,vertex.y,vertex.z)
    }
    dirty=true
   }
   if(dirty)mesh.instanceMatrix.needsUpdate=labels.needsUpdate=true
  }
 }
 const empty=new T.Matrix4().makeScale(0,0,0)
 const plate=mat(0xffcf76,{roughness:.36,metalness:.4})
 function paint(t,w,h,draw){
  const c=t.sheet.image.getContext('2d')
  c.save();c.translate(t.x,4);c.scale(t.w/w,(t.sheet.image.height-8)/h)
  c.beginPath();c.rect(0,0,w,h);c.clip();draw(c,w,h);c.restore()
  t.sheet.needsUpdate=true
 }
 function print(g,t,img=art[g.name]?.image){
  paint(t,400,326,(c,w,h)=>{
   c.clearRect(0,0,w,h);c.fillStyle=g.edition.plastic
   c.beginPath();c.roundRect(0,0,w,h,17);c.fill();c.save();c.clip()
   const wash=c.createLinearGradient(0,0,45,h)
   wash.addColorStop(0,'#fffaea76');wash.addColorStop(.21,'#fff6dd18');wash.addColorStop(.9,'#30122c12');wash.addColorStop(1,'#29132b66')
   c.fillStyle=wash;c.fillRect(0,0,w,h)
   for(const x of [18,314])for(let i=0;i<4;i++){
    c.fillStyle='#28042455';c.fillRect(x,15+i*11,68,6);c.fillStyle='#fff9ce88';c.fillRect(x,21+i*11,68,2)
   }
   c.fillStyle='#201431';c.beginPath();c.roundRect(92,7,216,54,10);c.fill()
   c.font='900 30px Arial';c.fillStyle='#fff3c6';c.textAlign='center'
   c.fillText(g.serial+'  '+g.edition.model.toUpperCase(),200,44,198)
   c.translate(25,65);c.scale(350/800,238/540);cartLabel(c,g,img,true);c.restore()
  })
 }
 ids.forEach((id,row)=>{
  const line=games.filter(g=>g.model===id),n=line.length,e=line[0].edition
  const y=.753+(rows-row-.5)*level,x0=-2.514
  const color=mat(e.plastic,{emissive:e.plastic,emissiveIntensity:.23,roughness:.38})
  const face=tex(320,133,c=>{
   const w=640,h=266;c.scale(.5,.5)
   c.fillStyle=e.plastic;c.beginPath();c.roundRect(0,0,w,h,30);c.fill()
   c.fillStyle=e.dark?'#fff5cf':'#20142d';c.font='900 123px Arial';c.textAlign='center'
   c.fillText(e.model,320,135,550);c.font='bold 72px monospace'
   c.fillText(line[0].serial+' – '+line[n-1].serial,320,224,502)
  })
  const badge=node(rack,x0,y,.409)
  box(badge,edge,0,0,-.08,1.278,level-.057,.301,.02)
  box(badge,plate,0,0,.066,1.201,.494,.075,.035)
  box(badge,ink,0,0,.102,1.167,.463,.03,.013)
  panel(badge,unlit(face,{alphaTest:.5}),0,0,.122,1.122,.428)
  action(badge,'model',e.model+' · '+n+' cartuchos');badge.userData.model=id
  box(storage,wood,-1.84,y,.071,.074,level-.049,.884,.016)
  box(storage,unlit(e.plastic),.644,y-level*.5+.002,.519,4.987,.027,.014)
  const front=frontCount(n),spines=n-front
  const fw=176,sw=36
  const sheet=tex(fw*front+sw*spines,146,()=>{})
  const step=Math.min(.718,(4.97-spines*.141)/front),depth=.536
  for(let col=0;col<n;col++){
   const game=line[col],spine=col>=front
   const x=-1.786+(spine?front*step+(col-front+.5)*.141:(col+.5)*step)
   const spot=node(rack,x,y-.016,spine?.143:.304),o=node(scene)
   spot.rotation.x=spine?0:-.086
   if(spine)spot.rotation.y=pi/2
   const shell=box(o,color,0,0,0,1.169,.966,.224,.051,1)
   shell.castShadow=false;shell.visible=false
   const t={sheet,x:spine?fw*front+sw*(col-front):col*fw,w:spine?sw:fw}
   if(!spine)print(game,t)
   else{
    paint(t,88,384,(c,w,h)=>{
     c.fillStyle=e.plastic;c.fillRect(0,0,w,h)
     c.fillStyle='#221730';c.fillRect(7,14,74,332)
     c.fillStyle='#fff4cc';c.font='900 53px Arial';c.textAlign='center';c.fillText(game.serial,44,70,70)
     c.save();c.translate(30,209);c.rotate(-pi/2);c.font='bold 38px Arial';c.fillText(game.label.toUpperCase(),0,26,232);c.restore()
     c.fillStyle='#30152766';c.fillRect(9,355,70,10)
    })
   }
   action(o,'game',game.display);o.userData.slug=game.name
   spot.updateWorldMatrix(true,false)
   const position=spot.getWorldPosition(vec()),rotation=spot.getWorldQuaternion(new T.Quaternion())
   o.position.copy(position);o.quaternion.copy(rotation);o.scale.setScalar(depth)
   slots.set(game.name,{o,position,rotation,game,t,offset:0,spot,scale:depth,spine})
  }
  const items=line.map(game=>slots.get(game.name))
  const batch=new T.InstancedMesh(items[0].o.children[0].geometry,color,n)
  batch.receiveShadow=true;batch.frustumCulled=false
  batch.instanceMatrix.setUsage(T.DynamicDrawUsage)
  batches.push({mesh:batch,items,labels:labelBatch(items,sheet)});scene.add(batch)
  if(n<7){
   // Álbumes de guías y cajas de repuesto junto a las series cortas.
   const colors=[0xf1ad40,0x337880,0xe66a53,0x4b396f,0x38284a,0xffd18c]
   const x1=-1.786+n*step
   for(let j=0;j<3;j++){
    const x=x1+.507,z=.097+j*.029
    box(storage,colors[(row+j)%6],x,y-.206+j*.154,z,.83,.15,.544,.018).rotation.y=.055*(j-1)
    box(storage,0xf2daac,x,y-.206+j*.154,z+.276,.751,.079,.014)
   }
   if(n<5){
    for(let j=0;j<6;j++){
     const x=3.022-j*.184,h=.504-.04*Math.sin(j)
     box(storage,colors[(row+j)%6],x,y-.279+h/2,.143,.171,h,.514,.015).rotation.z=j===5?.145:0
     for(let k=0;k<2;k++)box(storage,0xffcb71,x,y+.095+k*.043,.405,.148,.019,.01)
    }
    const x=(x1+2.945)/2
    if(row===0){
     ball(storage,0xffc239,x,y-.038,.17,.253,.227,.221)
     for(const side of [-1,1]){ball(storage,ink,x+side*.084,y-.013,.382,.018,.039,.018);ball(storage,0xff7059,x+side*.157,y-.074,.341,.044,.024,.024)}
    }else{
     cylinder(storage,0xf2914e,x,y-.179,.193,.206,.158,.2)
     ball(storage,0x5ca86c,x,y+.044,.188,.146,.204,.122)
     for(let j of [-1,1])ball(storage,0x94c358,x+j*.165,y+.043,.195,.068,.126,.069).rotation.z=-j*.58
    }
   }
  }
 })
 // La miniatura compuesta solo sirve para el plano general. Si se añade
 // otro título a data.js o falla la descarga, se usa su miniatura suelta.
 const pending=[]
 for(const s of slots.values())if(!s.spine){
  const i=atlas.keys.indexOf(s.game.preview)
  if(i<0)cover(s.game)
  else pending.push([s,i])
 }
 if(pending.length){
  const image=new Image(),{width:w,height:h,columns:n}=atlas
  image.decoding='async'
  image.onload=()=>{
   const tile=document.createElement('canvas');tile.width=w;tile.height=h
   const c=tile.getContext('2d')
   for(const [s,i] of pending){
    if(art[s.game.name].image?.width)continue
    c.drawImage(image,(i%n)*w,Math.floor(i/n)*h,w,h,0,0,w,h)
    print(s.game,s.t,tile)
   }
  }
  image.onerror=()=>{for(const [s] of pending)cover(s.game)}
  image.src=atlas.url
 }
 bake(storage)
 const reserved=node(scene)
 const indicator=unlit(0xffdd52)
 box(reserved,indicator,0,0,0,1.15,.924,.043,.018)
 box(reserved,ink,0,0,.031,1.033,.821,.041,.018)
 const activeLabel=tex(384,278,(c,w,h)=>{
  c.fillStyle='#ffdc59';c.textAlign='center';c.font='bold 60px Arial'
  c.fillText('EN',w/2,104);c.fillText('CONSOLA',w/2,189,355)
 })
 panel(reserved,unlit(activeLabel,{alphaTest:.4}),0,0,.06,.98,.786)
 action(reserved,'unit','Ver el cartucho en la consola')
 reserved.visible=false
 return {slots,sync,rack,center:rack.localToWorld(vec(0,.753+level*rows*.5,.34)),top:H,rows,
  reserve(game){
   reserved.visible=!!game
   if(!game)return
   const s=slots.get(game.name)
   reserved.position.copy(s.position);reserved.quaternion.copy(rack.quaternion)
   reserved.scale.set(s.spine?.1:.53,.53,.53)
   reserved.position.addScaledVector(vec(0,0,1).applyQuaternion(rack.quaternion),s.spine?.303:.025)
  },
  redraw(game){const slot=slots.get(game.name);if(slot&&!slot.spine)print(game,slot.t)},
  update(t,on){
   indicator.color.setRGB(1,.67+.15*Math.sin(t*3),.062)
   meters.forEach((v,j)=>{v.scale.y=on?1.09+.79*Math.sin(t*(7+j%3)+j*3.1):.49})
  }}
}
