import * as T from 'three'
import {mergeGeometries,mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js'
import {pi,mat,unlit,node,box,cylinder,panel,tex} from './kit.js'

// Dos mitades con hombros escalonados, muescas de agarre y contactos retranqueados.
function profile(d,b){
 const s=new T.Shape()
 s.moveTo(-.504,-.443);s.lineTo(.504,-.443)
 s.quadraticCurveTo(.56,-.443,.56,-.393);s.lineTo(.56,.284)
 s.quadraticCurveTo(.56,.337,.513,.337);s.lineTo(.482,.337)
 s.lineTo(.482,.407);s.quadraticCurveTo(.482,.459,.418,.46)
 s.quadraticCurveTo(0,.49,-.418,.46);s.quadraticCurveTo(-.482,.459,-.482,.407)
 s.lineTo(-.482,.337);s.lineTo(-.513,.337);s.quadraticCurveTo(-.56,.337,-.56,.284)
 s.lineTo(-.56,-.393);s.quadraticCurveTo(-.56,-.443,-.504,-.443)
 let g=new T.ExtrudeGeometry(s,{depth:d-2*b,bevelSegments:4,bevelSize:b,bevelThickness:b,curveSegments:6})
 g.translate(0,0,b-d/2);g.deleteAttribute('normal');g.deleteAttribute('uv')
 g=mergeVertices(g,.00001);g.computeVertexNormals();return g
}
const shells=[profile(.108,.032),profile(.139,.033),profile(.024,.011)]
const moulds=new Map()
function shell(parent,m,j,z){
 const o=new T.Mesh(shells[j],m);o.position.z=z;parent.add(o);o.castShadow=o.receiveShadow=true
}
function batch(root,key){
 const groups=new Map()
 for(const o of root.children){
  if(!o.isMesh||o.material.map)continue
  if(!groups.has(o.material))groups.set(o.material,[])
  groups.get(o.material).push(o)
 }
 let index=0
 for(const [m,list] of groups){
  if(list.length<2)continue
  const name=key+'-'+index++
  if(!moulds.has(name)){
   const gs=list.map(o=>{
    o.updateMatrix()
    const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()
    g.applyMatrix4(o.matrix);g.deleteAttribute('uv');return g
   })
   moulds.set(name,mergeGeometries(gs));gs.forEach(g=>g.dispose())
  }
  root.remove(...list)
  const merged=new T.Mesh(moulds.get(name),m)
  merged.castShadow=merged.receiveShadow=true;root.add(merged)
 }
}
export function cartLabel(c,game,img,foil=false){
 const e=game.edition
 c.save();c.clearRect(0,0,800,540)
 c.fillStyle='#15132a';c.beginPath();c.roundRect(0,0,800,540,27);c.fill();c.clip()
 if(img?.width){
  const scale=Math.max(800/img.width,470/img.height),w=img.width*scale,h=img.height*scale
  c.drawImage(img,(800-w)/2,(470-h)/2,w,h)
 }
 const shade=c.createLinearGradient(0,316,0,470)
 shade.addColorStop(0,'#0000');shade.addColorStop(1,'#0e07183d')
 c.fillStyle=shade;c.fillRect(0,316,800,154)
 if(game.new){
  c.save();c.translate(705,58);c.rotate(.095)
  c.beginPath();c.roundRect(-81,-28,162,56,13)
  c.lineWidth=7;c.strokeStyle='#331829';c.stroke();c.fillStyle='#ffcd48';c.fill()
  c.font='900 35px Arial';c.fillStyle='#331829';c.textAlign='center';c.fillText('NUEVO',0,13,141)
  c.restore()
 }
 c.fillStyle=e.plastic;c.fillRect(0,467,800,6)
 c.font='900 italic 46px Arial';c.fillStyle='#fff9e7';c.fillText(game.label.toUpperCase(),23,521,572)
 c.textAlign='right';c.font='bold 34px Arial';c.fillStyle=e.dark?'#fff5b4':e.studio
 c.fillText(game.wip?'WIP':game.type==='terminal'?'>_':'G 64',771,518,154)
 if(foil){
  const grad=c.createLinearGradient(0,0,780,340)
  for(const [x,a] of [[0,.21],[.23,0],[.57,0],[.58,.14],[.76,0],[.78,.09],[.81,0],[1,.15]])grad.addColorStop(x,'rgba(255,244,218,'+a+')')
  c.fillStyle=grad;c.fillRect(0,0,800,540)
 }
 c.restore()
}
// En la portátil queda a la vista el lomo de la ilustración. El título se
// imprime arriba de la etiqueta, justo debajo de la placa numerada.
function portablePrint(c,game,img){
 const e=game.edition
 c.save();c.clearRect(0,0,800,540)
 c.fillStyle='#141028';c.beginPath();c.roundRect(0,0,800,540,23);c.fill();c.clip()
 if(img?.width){
  const w=img.naturalWidth||img.width,h=img.naturalHeight||img.height
  const s=Math.min(800/w,432/h)
  c.drawImage(img,0,0,800,540)
  c.fillStyle='#100921af';c.fillRect(0,0,800,540)
  c.drawImage(img,(800-w*s)*.5,102+(432-h*s)*.5,w*s,h*s)
 }
 const shade=c.createLinearGradient(0,0,800,86)
 shade.addColorStop(0,'#1d1735');shade.addColorStop(.64,'#211731ed');shade.addColorStop(1,'#0e07183b')
 c.fillStyle=shade;c.fillRect(0,0,800,96)
 c.fillStyle=e.plastic;c.fillRect(0,94,800,8)
 c.fillStyle='#fff9e2';c.font='900 62px Bricolage, Arial';c.textBaseline='middle'
 c.fillText(game.caption,22,50,643)
 c.fillStyle=e.studio;c.font='italic 900 60px Arial';c.textAlign='right'
 c.fillText('64',775,50,90)
 c.restore()
}
let sharedGlaze
export function gamePack(scene,art,display=false,portable=false){
 const g=node(scene),plastic=new T.MeshPhysicalMaterial({color:0xffffff,roughness:.36,metalness:.065,clearcoat:.32,clearcoatRoughness:.29}),
  lip=mat(0xffffff,{roughness:.38}),bevel=mat(0xffffff,{roughness:.28,metalness:.2}),dark=mat(0xffffff,{roughness:.59}),
  screw=mat(0xf6d9ac,{metalness:.49,roughness:.27})
 shell(g,lip,0,-.077);shell(g,dark,2,-.019);shell(g,plastic,1,.05)
 // Placa serigrafiada del modelo y número en tinta clara.
 box(g,dark,0,.382,.123,.697,.156,.021,.01)
 box(g,0x211c35,0,.382,.136,.672,.139,.016,.008)
 // En la vitrina se ven hasta dos docenas de miniaturas a la vez.
 // El cartucho de la mano y el visor conservan la impresión completa.
 const printTexture=(w,h)=>display?tex(w/2,h/2,c=>c.scale(.5,.5)):tex(w,h,()=>{})
 const stamp=printTexture(576,116)
 panel(g,unlit(stamp,{alphaTest:.45}),0,.382,.147,.664,.135)
 for(let s of [-1,1]){
  for(let i=0;i<4;i++){
   box(g,lip,.424*s,.326+i*.037,.122,.125,.02,.012,.005,1)
   box(g,bevel,.424*s,.318+i*.037,.126,.118,.008,.01,.003,1)
  }
  box(g,lip,.541*s,-.022,.119,.047,.556,.028,.013)
  box(g,bevel,.544*s,-.023,.131,.026,.519,.019,.009)
  cylinder(g,dark,s*.523,-.373,.123,.041,.041,.012,16).rotation.x=pi/2
  cylinder(g,screw,s*.523,-.373,.134,.03,.03,.01,16).rotation.x=pi/2
  for(let j=0;j<2;j++)box(g,0x443545,s*.523,-.373,.141,.04,.008,.003).rotation.z=s*.62+pi*j/2
 }
 box(g,dark,0,-.053,.116,1.005,.698,.03,.014)
 box(g,lip,0,-.053,.127,.985,.679,.013,.006)
 const sticker=printTexture(800,540)
 panel(g,unlit(sticker,{alphaTest:.46}),0,-.053,.136,.968,.653)
 const stripe=sharedGlaze??=tex(512,320,(c,w,h)=>{
  const grad=c.createLinearGradient(0,0,w,h*.48)
  for(const [x,a] of [[0,.22],[.27,0],[.55,0],[.56,.16],[.73,0],[.76,.12],[.78,0],[1,.14]])grad.addColorStop(x,'rgba(255,251,238,'+a+')')
  c.fillStyle=grad;c.beginPath();c.roundRect(0,0,w,h,18);c.fill()
 })
 const gloss=panel(g,unlit(stripe,{transparent:true,opacity:.6,depthWrite:false}),0,-.053,.137,.968,.653)
 for(let j=0;j<3;j++)box(g,bevel,0,-.411-j*.013,.12,.111-j*.034,.012,.009,.004,1)
 let flash
 if(portable){
  const film=tex(512,256,(c,w,h)=>{
   const a=c.createLinearGradient(0,0,w,h*.55)
   for(const [x,v] of [[0,0],[.24,0],[.41,.4],[.44,.78],[.49,.1],[.51,.44],[.67,0],[1,0]])a.addColorStop(x,'rgba(255,255,255,'+v+')')
   c.fillStyle=a;c.fillRect(0,0,w,h)
  })
  film.wrapS=T.ClampToEdgeWrapping;film.repeat.x=.51
  const prism=tex(512,256,(c,w,h)=>{
   const a=c.createLinearGradient(0,0,w,h*.55)
   for(const [x,v] of [[0,'#0000'],[.16,'#0000'],[.28,'#9061ff85'],[.34,'#3ac5ff70'],[.394,'#afffde90'],[.426,'#fff9accc'],[.47,'#ff836946'],[.51,'#ff67eb94'],[.56,'#83ecff4d'],[.69,'#0000'],[1,'#0000']])a.addColorStop(x,v)
   c.fillStyle=a;c.fillRect(0,0,w,h)
  })
  prism.repeat.x=.51
  flash=panel(g,unlit(film,{transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending}),0,-.053,.14,.966,.649)
  flash.userData.film=film;flash.userData.prism=prism
  // Las dos guías inferiores dejan ver los contactos al levantar la pieza.
  box(g,0x211c35,0,-.472,-.002,.86,.021,.162,.01)
  box(g,0x0b0b16,0,-.48,-.001,.804,.009,.12,.004)
  for(let i=0;i<19;i++)box(g,screw,(i-9)*.04,-.486,.01,.024,.004,.079)
  for(const s of [-1,1]){
   box(g,bevel,s*.511,.285,.122,.082,.009,.011,.003,1)
   box(g,dark,s*.512,-.322,.124,.082,.009,.012,.003,1)
  }
 }
 let backplate
 if(!display){
  const back=node(g);back.rotation.y=pi
  box(back,dark,0,.042,.131,.998,.631,.027,.013)
  backplate=tex(512,320,(c,w,h)=>{
   c.fillStyle='#25233b';c.fillRect(0,0,w,h)
   c.fillStyle='#ffefc0';c.font='italic 1000 70px Arial';c.fillText('gavilanbe 64',31,90,440)
  })
  panel(back,unlit(backplate),0,.043,.146,.942,.591)
  box(back,0x212037,0,-.389,.135,.884,.119,.013)
  for(let i=0;i<17;i++)box(back,0xe29d3c,(i-8)*.047,-.389,.144,.029,.084,.013)
  batch(back,'back')
 }
 batch(g,portable?'mobileFront':'front')
 let selected=null
 g.visible=false
 function print(game){
  const m=game.edition,img=art[game.name]?.image
  if(selected===game.name&&sticker.userData.loaded===(img?.width?img:null))return
  if(flash)flash.material.map=m.mat.irid?flash.userData.prism:flash.userData.film
  plastic.color.set(m.plastic)
  plastic.metalness=m.mat.metal?.55:m.mat.irid?.29:.066
  plastic.roughness=Math.max(.24,m.mat.rough||.38);plastic.clearcoat=m.mat.coat||.38
  plastic.emissive.copy(plastic.color).multiplyScalar(m.mat.glow?.27:.1)
  lip.color.copy(plastic.color).multiplyScalar(.47)
  bevel.color.copy(plastic.color).lerp(new T.Color(0xffffff),.15)
  dark.color.copy(plastic.color).multiplyScalar(.16)
  const c=stamp.image.getContext('2d')
  c.clearRect(0,0,576,116);c.fillStyle='#1c1730';c.beginPath();c.roundRect(0,0,576,116,26);c.fill()
  c.fillStyle=m.dark?'#fff3c9':m.studio
  c.beginPath();c.roundRect(9,8,147,100,18);c.fill()
  c.fillStyle='#1b1229';c.font='900 83px Arial';c.textAlign='center';c.fillText(game.serial,82,88,133)
  c.fillStyle='#fff5da'
  if(game.secondary){
   c.font='900 48px Arial'
   c.fillText(m.model.toUpperCase(),363,51,376)
   c.fillStyle=game.secondary.studio
   c.fillText('+ '+game.secondary.model.toUpperCase(),363,99,376)
  }else{
   c.font='900 69px Arial';c.fillText(m.model.toUpperCase(),363,84,376)
  }
  if(backplate){
   const rear=backplate.image.getContext('2d')
   rear.fillStyle='#25233b';rear.fillRect(0,105,512,215)
   rear.fillStyle='#fff5d5';rear.font='bold 22px monospace'
   rear.fillText(game.label.toUpperCase(),35,133,438)
   rear.fillStyle=m.dark?'#ffe9a7':m.studio
   rear.fillRect(35,153,442,5)
   for(let i=0;i<53;i++)rear.fillRect(35+i*6,186,1+(i*i+Number(game.serial)*i)%5,62)
   rear.font='900 65px Arial';rear.textAlign='right';rear.fillText(game.serial,478,240,97)
   rear.textAlign='left';rear.font='bold 22px monospace'
   rear.fillText('G64  /  '+game.modelLabel.toUpperCase()+'  /  '+game.serial,35,288,430)
   backplate.needsUpdate=true
  }
  stamp.needsUpdate=true
  if(portable)portablePrint(sticker.image.getContext('2d'),game,img)
  else cartLabel(sticker.image.getContext('2d'),game,img)
  sticker.needsUpdate=true;sticker.userData.loaded=img?.width?img:null;selected=game.name
 }
 return {g,print,gloss,flash,update(s){
   if(!s){g.visible=false;return}
   g.visible=true;print(s.game)
   g.position.copy(s.o.position);g.quaternion.copy(s.o.quaternion);g.scale.copy(s.o.scale)
   gloss.material.opacity=.53+Math.abs(g.quaternion.y)*.45
  }}
}
