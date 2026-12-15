import * as T from 'three'
import {mergeGeometries,mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js'

const pi=Math.PI, clamp=T.MathUtils.clamp
export const finishes=[
  ['Polar','#f4f4fc','#c3c4d4'],['Grafito','#343648','#20202c'],['Mandarina','#ff582d','#bd321b'],
  ['Menta','#74e6c6','#33ac9f'],['Lavanda','#b59aff','#7f6ccc']
]
// Perfiles de inyección con radios distintos para el contorno y para el canto.
function outline(w,h,r) {
  const sh=new T.Shape(), x=w/2,y=h/2
  r=Math.max(.001,Math.min(x,y,r))
  sh.moveTo(-x+r,-y); sh.lineTo(x-r,-y); sh.absarc(x-r,-y+r,r,-pi/2,0)
  sh.lineTo(x,y-r); sh.absarc(x-r,y-r,r,0,pi/2)
  sh.lineTo(-x+r,y); sh.absarc(-x+r,y-r,r,pi/2,pi)
  sh.lineTo(-x,-y+r); sh.absarc(-x+r,-y+r,r,pi,pi*1.5)
  return sh
}
function mold(shape,z,b) {
  let geom=new T.ExtrudeGeometry(shape,{depth:z-2*b,bevelEnabled:b>0,bevelThickness:b,bevelSize:b,bevelSegments:6,curveSegments:9})
  geom.translate(0,0,b-z/2);geom.deleteAttribute('normal'); geom.deleteAttribute('uv')
  geom=mergeVertices(geom,.0001);geom.computeVertexNormals()
  return geom
}
function texture(w,h,paint) {
  const c=document.createElement('canvas'); c.width=w;c.height=h
  paint(c.getContext('2d'),w,h)
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4; return t
}
function stamp(c,x,y,size,color) {
  c.save(); c.translate(x,y); c.scale(size,size);c.rotate(-.43);c.fillStyle=c.strokeStyle=color
  c.beginPath();c.arc(0,0,.42,0,pi*2);c.fill()
  c.lineWidth=.066;c.beginPath();c.ellipse(0,0,.74,.19,0,0,pi*2);c.stroke()
  c.globalCompositeOperation='destination-out';c.beginPath();c.ellipse(0,-.076,.465,.17,0,.3,pi-.3);c.stroke();c.restore()
}
// Un ciclorama HDR sintetizado localmente. Las ventanas se reflejan en el plástico y el cristal.
// Las seis ventanas son separables. Cada eje se calcula una sola vez,
// y la misma iluminación se reutiliza en los demás contextos WebGL.
const wHDR=512,hHDR=256
let studio
function studioData(){
  const w=wHDR,h=hHDR,data=new Uint16Array(w*h*4)
  const axis=(n,c,s)=>Float32Array.from({length:n},(_,i)=>Math.exp(-Math.pow((i/n-c)/s,10)))
  const panels=[[.86,.74,.12,.08,4.2],[.17,.62,.045,.18,2.4],[.31,.43,.018,.28,2.2],
    [.58,.52,.06,.22,1.3],[.05,.4,.08,.008,1.9],[.77,.15,.13,.025,.9]]
    .map(([x,y,a,b,p])=>({u:axis(w,x,a),v:axis(h,y,b),p}))
  for(let y=0;y<h;y++){
    const v=y/h,base=.1+.32*v+.32*v*v*v
    for(let x=0;x<w;x++){
      const i=(y*w+x)*4
      let l=base
      for(let j=0;j<panels.length;j++){
        const a=panels[j]
        l+=a.p*a.u[x]*a.v[y]
      }
      data[i]=T.DataUtils.toHalfFloat(.97*l)
      data[i+1]=T.DataUtils.toHalfFloat(l)
      data[i+2]=T.DataUtils.toHalfFloat(1.13*l)
      data[i+3]=0x3c00
    }
  }
  return data
}
export function lightbox(renderer,scene){
  const w=wHDR,h=hHDR,data=studio??=studioData()
  const hdr=new T.DataTexture(data,w,h,T.RGBAFormat,T.HalfFloatType)
  hdr.mapping=T.EquirectangularReflectionMapping; hdr.needsUpdate=true
  const pm=new T.PMREMGenerator(renderer)
  scene.environment=pm.fromEquirectangular(hdr).texture; scene.environmentIntensity=.62; pm.dispose();hdr.dispose()
}
export function createConsole(canvas,command){
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(26,1,.1,65)
  const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'low-power'})
  renderer.setClearColor(0,0)
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  lightbox(renderer,scene)
  function light(color,p,x,y,z){const l=new T.DirectionalLight(color,p);l.position.set(x,y,z);scene.add(l)}
  light(0xfffaf4,1.65,-4,8,7);light(0xe4eaff,.39,4,0,3);light(0xe4e4ff,2.25,4,4,-3)
  light(0xffcaba,.34,-4,-1,-3)
  function add(p,o,x=0,y=0,z=0){o.position.set(x,y,z);p.add(o);return o}
  const group=(p,...args)=>add(p,new T.Group(),...args)
  const mesh=(p,g,m,...args)=>add(p,new T.Mesh(g,m),...args)
  const std=(color,roughness=.38,metalness=.08,extras={})=>new T.MeshStandardMaterial({color,roughness,metalness,...extras})
  const flat=(color,opts={})=>new T.MeshBasicMaterial({color,...opts})
  const root=group(scene),body=group(root),cart=group(root,0,1.52,-.035)
  const front=std('#f4f4fc',.37,.13), back=std('#c3c4d4',.43,.2), trim=std('#636274',.32,.56),
    pitch=std(0x10111c,.6,0), black=std('#232330',.35,.17),key=std('#343342',.36,.1),
    rubber=std(0x282837,.78,0),steel=std(0xb7bacb,.3,.76), bead=std(0x504d64,.28,.32),
    print=flat(0x636074),scarlet=std(0xff5322,.24,.14), cartridge=std(0xc0ec38,.34,.12)
  // Micrograno del polímero
  let seed=244
  const grain=texture(256,256,(c,w,h)=>{
    const im=c.createImageData(w,h)
    for(let j=0;j<im.data.length;j+=4){
      seed=(Math.imul(seed,1664525)+1013904223)>>>0
      im.data[j]=im.data[j+1]=im.data[j+2]=seed>>>24;im.data[j+3]=255
    }
    c.putImageData(im,0,0)
  })
  grain.wrapS=grain.wrapT=T.RepeatWrapping;grain.repeat.set(3.2,1.55)
  front.bumpMap=grain;front.bumpScale=.003
  const geomCache=new Map()
  function slab(p,w,h,d,r,b,m,x=0,y=0,z=0){
    const id=[w,h,d,r,b].join()
    if(!geomCache.has(id)){
      const g=mold(outline(w-b*2,h-b*2,r-b),d,b)
      const xy=g.attributes.position,arr=[]
      for(let i=0;i<xy.count;i++)arr.push(xy.getX(i)/w+.5,xy.getY(i)/h+.5)
      g.setAttribute('uv',new T.Float32BufferAttribute(arr,2))
      geomCache.set(id,g)
    }
    return mesh(p,geomCache.get(id),m,x,y,z)
  }
  function disk(p,r,d,m,x,y,z,r2=r){
    const g=new T.CylinderGeometry(r,r2,d,48);g.rotateX(pi/2)
    return mesh(p,g,m,x,y,z)
  }
  function ring(p,r,b,m,x,y,z){return mesh(p,new T.TorusGeometry(r,b,10,64),m,x,y,z)}
  function plane(p,w,h,m,x,y,z){return mesh(p,new T.PlaneGeometry(w,h),m,x,y,z)}
  const ao=texture(256,256,c=>{
    const g=c.createRadialGradient(128,128,26,128,128,128)
    for(const [x,a] of [[0,1],[.35,.8],[.53,.48],[.73,.11],[1,0]])g.addColorStop(x,'rgba(13,9,38,'+a+')')
    c.fillStyle=g;c.fillRect(0,0,256,256)
  })
  function shadow(p,x,y,z,w,h,k){return plane(p,w,h,flat(0xffffff,{transparent:true,opacity:k,map:ao,depthWrite:false}),x,y,z)}
  function decal(p,w,h,t,x,y,z,color=0xffffff){
    return plane(p,w,h,flat(color,{transparent:true,map:t,depthWrite:false}),x,y,z)
  }
  function glyph(p,text,w,h,x,y,z,size=73,color='#fff',weight=800){
    const t=texture(Math.round(w/h*128),128,(c,W,H)=>{
      c.fillStyle=color;c.textAlign='center';c.textBaseline='middle'
      c.font=weight+' '+size+'px Arial, sans-serif';c.fillText(text,W/2,H*.54)
    })
    return decal(p,w,h,t,x,y,z)
  }
  const hot=[]
  function button(obj,name,movable=true){obj.userData.control=name;if(movable)obj.userData.home=obj.position.z;hot.push(obj);return obj}
  // Tres piezas de carcasa y junta central.
  slab(body,9.04,3.98,.49,.98,.216,back,0,0,-.218)
  slab(body,9.016,3.966,.16,.967,.044,trim,0,0,-.008)
  slab(body,9.032,3.976,.105,.967,.026,pitch,0,0,.021)
  slab(body,9.08,4.02,.428,.985,.19,front,0,0,.26)
  // Pantalla laminada, reborde de goma, bisel de cristal.
  slab(body,5.38,3.674,.097,.326,.047,back,0,0,.453)
  slab(body,5.32,3.61,.12,.298,.05,pitch,0,0,.488)
  const glass=std(0x0a0a13,.17,.22,{envMapIntensity:.35})
  slab(body,5.27,3.56,.076,.277,.034,glass,0,0,.528)
  slab(body,4.946,3.086,.034,.114,.015,flat(0x070712),0,.049,.563)
  const display=texture(960,600,(c,w,h)=>{c.fillStyle='#11111d';c.fillRect(0,0,w,h)})
  const screen=button(plane(body,4.86,3.0375,flat(0xffffff,{map:display,alphaTest:.46}),0,.05,.585),'play',false)
  const shine=texture(960,600,(c,w,h)=>{
    c.beginPath();c.roundRect(0,0,w,h,18);c.clip()
    let g=c.createLinearGradient(0,0,w,h*.65)
    ;[[0,.24],[.24,.02],[.32,.1],[.321,0],[.65,.015],[.98,.065]].forEach(([v,a])=>g.addColorStop(v,'rgba(255,255,255,'+a+')'))
    c.fillStyle=g;c.fillRect(0,0,w,h)
    for(let i=1;i<h;i+=4){c.fillStyle='rgba(20,12,39,.047)';c.fillRect(0,i,w,1)}
  })
  decal(body,4.86,3.0375,shine,0,.05,.588)
  const logo=texture(832,128,(c,w,h)=>{
    stamp(c,79,64,100,'#fff');c.font='italic 1000 113px Arial, sans-serif';c.fillStyle='white';c.translate(174,108);c.scale(1.7,1);c.fillText('ORBIT',0,0)
  })
  decal(body,.91,.14,logo,0,-1.62,.572,0xe1e0f3)
  const led=flat('#83ffcf')
  disk(body,.031,.01,led,2.31,-1.61,.572)
  const flare=decal(body,.29,.26,texture(128,128,c=>{
    const g=c.createRadialGradient(64,64,2,64,64,64);g.addColorStop(0,'#83fff4');g.addColorStop(1,'#00ffac00')
    c.fillStyle=g;c.fillRect(0,0,128,128)
  }),2.31,-1.61,.58)
  // Gatillos superiores y controles de volumen
  for(const s of [-1,1]){
    slab(body,1.2,.295,.58,.135,.102,pitch,s*3.409,1.91,-.071)
    slab(body,1.12,.249,.46,.115,.08,key,s*3.395,1.996,-.045)
    slab(body,.56,.11,.14,.05,.043,s===1?scarlet:trim,s*2.15,2.011,.2)
    for(let j=0;j<5;j++)slab(body,.043,.19,.015,.02,.005,trim,s*3.37+(j-2)*.08,2.01,.188)
  }
  // Joysticks con guardapolvo, superficie cóncava y tres anillos de agarre.
  const sticks=[]
  function stick(x,y,id){
    shadow(body,x+.04,y-.105,.478,1.73,1.64,.77)
    disk(body,.542,.055,back,x,y,.482,.583)
    ring(body,.503,.046,trim,x,y,.512)
    disk(body,.494,.056,pitch,x,y,.514)
    ring(body,.41,.026,rubber,x,y,.534)
    disk(body,.237,.16,black,x,y,.62,.405)
    const o=button(group(root,x,y,.69),id);sticks.push(o)
    const profile=[[0,0],[.353,0],[.387,.018],[.413,.054],[.428,.109],[.428,.149],[.412,.18],[.389,.20],[.34,.213],[.31,.204],[.265,.18],[.18,.172],[0,.168]]
    const g=new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),64);g.rotateX(pi/2)
    mesh(o,g,rubber)
    for(let i=0;i<3;i++)ring(o,.422-i*.005,.008,key,0,0,.115+i*.028)
    ring(o,.319,.008,key,0,0,.206)
    disk(o,.256,.004,rubber,0,0,.178)
    for(let i=0;i<38;i++){
      const a=i/38*pi*2
      disk(o,.008,.003,key,Math.cos(a)*.363,Math.sin(a)*.363,.21)
    }
  }
  stick(-3.549,.746,'prev');stick(3.549,-.799,'next')
  // Cruceta de una sola pieza con cuatro zonas clicables.
  const px=-3.536,py=-.654
  shadow(body,px+.03,py-.079,.477,1.72,1.72,.76)
  disk(body,.65,.023,back,px,py,.473,.68)
  disk(body,.622,.022,trim,px,py,.482)
  disk(body,.602,.025,pitch,px,py,.49)
  let a=.153,b=.532
  const plus=new T.Shape([[-a,b],[a,b],[a,a],[b,a],[b,-a],[a,-a],[a,-b],[-a,-b],[-a,-a],[-b,-a],[-b,a],[-a,a]].map(v=>new T.Vector2(...v)))
  const pad=mesh(body,mold(plus,.168,.044),bead,px,py,.591)
  disk(body,.107,.002,black,px,py,.676)
  for(let i=0;i<4;i++){
    const angle=i*pi/2,x=px-Math.sin(angle)*.382,y=py+Math.cos(angle)*.382
    const tri=new T.Shape([[-.069,-.046],[.069,-.046],[0,.048]].map(v=>new T.Vector2(...v)))
    mesh(body,new T.ShapeGeometry(tri),black,x,y,.679).rotation.z=angle
    button(plane(body,.365,.365,flat(0,{visible:false}),x,y,.69),['catalog','prev','random','next'][i],false)
  }
  // Botones de acción de resina, con letra tampografiada.
  const buttons=[]
  for(const [i,label,col,action] of [[0,'X',0x6481ff,'info'],[1,'Y',0xffb518,'random'],[2,'B',0x19c79d,'fav'],[3,'A',0xff4923,'play']]){
    const x=3.538-Math.sin(i*pi/2)*.466,y=.643+Math.cos(i*pi/2)*.473
    shadow(body,x+.028,y-.076,.479,.827,.827,.85)
    disk(body,.288,.038,back,x,y,.488,.313);disk(body,.26,.034,pitch,x,y,.513,.274)
    const o=button(group(root,x,y,.531),action);buttons.push(o)
    const m=std(col,.222,.12)
    disk(o,.227,.122,m,0,0,.032,.236)
    ring(o,.181,.045,m,0,0,.088)
    disk(o,.183,.042,m,0,0,.11)
    glyph(o,label,.275,.25,0,0,.136,107,'#ffffff',900)
  }
  // Ranuras de altavoz, función, tornillería.
  for(const s of [-1,1]){
    for(let j=0;j<6;j++){
      const x=s*3.55+(j-2.5)*.117,y=-1.52
      slab(body,.068,.207,.026,.034,.012,back,x,y,.478).rotation.z=-.29
      slab(body,.046,.179,.015,.022,.006,pitch,x,y,.493).rotation.z=-.29
    }
    const x=3.105*s
    shadow(body,x,1.54,.48,.65,.32,.6)
    slab(body,.421,.166,.064,.083,.026,trim,x,1.57,.496)
    const fn=button(group(root,x,1.57,.538),s>0?'play':'inspect')
    slab(fn,.352,.122,.098,.061,.04,black)
    const printLabel=glyph(body,s>0?'START':'SELECT',.56,.143,x+.526*s,1.57,.479,80,'#fff',700)
    printLabel.material.color=print.color
    for(let i=0;i<2;i++)disk(body,.022,.012,trim,s*(4.28+i*.078),.02,.476)
  }
  // El canto inferior incluye USB-C, salida de audio y tornillos.
  const base=group(body,0,-2.002,.175);base.rotation.x=pi/2
  slab(base,.55,.18,.036,.089,.015,steel)
  slab(base,.474,.136,.021,.065,.01,pitch,0,0,.022)
  slab(base,.32,.027,.014,.013,.005,trim,0,0,.035)
  disk(base,.112,.032,trim,1.75,0,0);disk(base,.082,.026,pitch,1.75,0,.016)
  for(let i=0;i<10;i++)slab(base,.045,.114,.022,.02,.007,trim,-2+i*.108,0,.01)
  const rear=group(body);rear.rotation.y=pi
  for(const s of [-1,1]){
    slab(rear,1.52,3.28,.37,.747,.18,back,s*3.53,0,.468)
    for(let j=0;j<11;j++)slab(rear,.038,1.14,.015,.017,.007,trim,s*3.53+(j-5)*.075,-.18,.655)
    for(const sy of [-1,1]){
      disk(rear,.075,.015,trim,2.57*s,sy*1.665,.468);disk(rear,.05,.014,steel,2.57*s,sy*1.665,.478)
      for(let j=0;j<2;j++)slab(rear,.063,.014,.009,.006,.003,pitch,2.57*s,sy*1.665,.487).rotation.z=j*pi/2+.24
    }
    for(let j=0;j<8;j++)slab(rear,.068,.435,.017,.033,.007,pitch,s*1.72+(j-3.5)*.119,1.33,.463)
  }
  slab(rear,4.43,2.087,.039,.216,.019,trim,0,-.29,.462)
  slab(rear,4.375,2.04,.04,.205,.018,back,0,-.29,.47)
  decal(rear,2.09,.322,logo,0,-.164,.493,0x353545)
  glyph(rear,'G A V I L A N B E    •    O R B I T    /    O B – 0 1',3,.145,0,-.63,.495,80,'#3c3b4e')
  for(let i=0;i<16;i++)slab(rear,.066,.148,.016,.03,.004,trim,(i-7.5)*.119,-1.626,.468)
  // Ranura, cartucho extraíble y contactos.
  slab(body,2.38,.22,.52,.107,.07,back,0,1.94,-.04)
  slab(body,2.25,.17,.438,.08,.044,pitch,0,1.998,-.042)
  const gamePak=button(slab(cart,2.106,1.736,.325,.141,.064,cartridge),'eject',false)
  const cartDark=std(0x768e1f,.42),gold=std(0xffbb48,.32,.75)
  for(const s of [-1,1]) {
    const face=group(cart);face.rotation.y=s>0?0:pi
    for(let i=0;i<4;i++){
      slab(face,.297,.026,.023,.012,.007,cartDark,-.789,.736-.051*i,.166)
      slab(face,.297,.026,.023,.012,.007,cartDark,.789,.736-.051*i,.166)
    }
    slab(face,1.119,.229,.027,.081,.013,cartDark,0,.65,.167)
    decal(face,.799,.123,logo,0,.648,.183,0xffffff)
    slab(face,1.86,.943,.021,.053,.01,cartDark,0,-.036,.165)
    if(s<0)glyph(face,'GAVILANBE   •   GAME PAK',1.72,.18,0,0,.177,83,'white')
    else plane(face,1.772,.861,screen.material,0,-.036,.18)
  }
  for(let i=0;i<19;i++)slab(cart,.069,.174,.017,.017,.007,gold,(i-9)*.088,-.743,.161)
  // Agrupa la geometría rígida por material; las piezas móviles conservan su propio pivote.
  function batch(parent){
    parent.updateWorldMatrix(true,true);const inv=parent.matrixWorld.clone().invert(),bags=new Map()
    parent.traverse(o=>{
      if(!o.isMesh||o.material.transparent||o.userData.control||!o.material.visible)return
      if(!bags.has(o.material))bags.set(o.material,[])
      bags.get(o.material).push(o)
    })
    for(const [m,meshes] of bags){
      if(meshes.length<2)continue
      const shapes=meshes.map(o=>{
        const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()
        if(!m.bumpMap)g.deleteAttribute('uv')
        g.applyMatrix4(inv.clone().multiply(o.matrixWorld));o.removeFromParent();return g
      })
      const merged=mergeGeometries(shapes)
      mesh(parent,merged,m)
      shapes.forEach(s=>s.dispose())
    }
  }
  ;[body,...sticks,cart].forEach(batch)

  // Cambio de juego. Cada carga lleva un identificador para descartar respuestas antiguas.
  let current=null,cardImage=null,pending=-1,inserted=true,step=0,flight=null,lit=false,resumeAt=0
  let frame=0,visible=true,last=0,inspect=false,cssW=0,cssH=0
  const queue=()=>{if(!frame&&visible&&!document.hidden)frame=requestAnimationFrame(loop)}
  function showImage(){
    const t=display.image,c=t.getContext('2d'),w=t.width,h=t.height
    c.clearRect(0,0,w,h);c.save();c.beginPath();c.roundRect(0,0,w,h,18);c.clip()
    c.fillStyle='#0c0b15';c.fillRect(0,0,w,h)
    if(cardImage){
      const iw=cardImage.naturalWidth,ih=cardImage.naturalHeight,ratio=iw/ih
      const scale=ratio>2||ratio<1.22?Math.min(w/iw,h/ih):Math.max(w/iw,h/ih)
      c.drawImage(cardImage,(w-iw*scale)/2,(h-ih*scale)/2,iw*scale,ih*scale)
    }else{
      c.fillStyle='#fff';c.font='bold 54px Arial';c.textAlign='center';c.fillText(current.label,w/2,h/2)
    }
    c.restore();display.needsUpdate=true
    const base=window.EDITIONS[current.model].plastic;cartridge.color.set(base);cartDark.color.set(base).multiplyScalar(.45)
    queue()
  }
  function select(game,snap=false){
    if(!inspect)reset()
    current=game;const token=++step,img=new Image();cardImage=null
    img.onload=()=>{if(step===token){cardImage=img;if(pending!==token)showImage()}}
    img.src=game.thumb
    if(reduced.matches||snap){
      inserted=true;lit=true;flight=null;cart.position.y=1.52;pending=-1;showImage();queue();return
    }
    pending=token;inserted=true;lit=false
    flight={start:performance.now(),from:cart.position.y,type:'change'}
    queue()
  }
  function eject(){
    inserted=!inserted; lit=false
    if(pending!==-1){pending=-1;showImage()}
    flight={start:performance.now(),from:cart.position.y,type:inserted?'in':'out'}
    queue()
  }
  function finish(i){
    const [,f,b]=finishes[i];front.color.set(f);back.color.set(b)
    print.color.set(i===1?'#dadbec':'#413f56');queue()
  }
  let targetX=0,targetY=0,rotX=0,rotY=0,cursor=[0,0],drag=null,impact=0,zoom=1,feedback=null
  const ray=new T.Raycaster(),uv=new T.Vector2()
  function hit(e){
    const b=canvas.getBoundingClientRect()
    uv.set((e.clientX-b.left)/b.width*2-1,-(e.clientY-b.top)/b.height*2+1)
    if(!b.width||!b.height)return
    ray.setFromCamera(uv,camera)
    let o=ray.intersectObjects(hot,true)[0]
    if(!o||(!o.object.isMesh))return
    if(Math.cos(rotY)*Math.cos(rotX-.22)<.14&&o.object!==gamePak)return
    o=o.object;while(o&&!o.userData.control)o=o.parent
    return o
  }
  function reset(){
    targetX=targetY=0;cursor=[0,0];resumeAt=0;zoom=1;queue()
  }
  canvas.addEventListener('pointerdown',e=>{
    if(e.button!==0||drag)return
    canvas.setPointerCapture(e.pointerId)
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,a:rotX,b:rotY,hit:hit(e),moved:false};queue()
  })
  canvas.addEventListener('pointermove',e=>{
    if(drag){
      if(e.pointerId!==drag.id)return
      let dx=e.clientX-drag.x,dy=e.clientY-drag.y
      if(Math.hypot(dx,dy)>5)drag.moved=true
      if(drag.moved){
        targetY=drag.b+dx/Math.max(270,cssW)*5.1;targetX=clamp(drag.a+dy/cssH*2.7,-1.34,1.56)
        canvas.style.cursor='grabbing'
      }
    }else if(e.pointerType==='mouse'){
      const over=hit(e);canvas.style.cursor=over?'pointer':'grab'
      cursor=[uv.x,uv.y]
    }
    queue()
  })
  canvas.addEventListener('pointerleave',()=>{cursor=[0,0];queue()})
  function up(e){
    if(!drag||drag.id!==e.pointerId)return
    const d=drag;drag=null
    canvas.style.cursor='grab'
    if(!d.moved&&d.hit&&e.type!=='pointercancel'){
      const {control,home}=d.hit.userData
      if(home!==undefined){if(feedback)feedback.obj.position.z=feedback.obj.userData.home;feedback={obj:d.hit,t:performance.now()}}
      if(control==='eject'||(!inserted&&control==='play')){eject();command(inserted?'inserted':'ejected')}
      else command(control)
    }
    resumeAt=performance.now()+820;queue()
  }
  canvas.addEventListener('pointerup',up);canvas.addEventListener('pointercancel',up)
  camera.position.set(0,0,18)
  function resize(){
    const w=canvas.clientWidth,h=canvas.clientHeight
    if(w<2||h<2){visible=false;return}
    visible=true;cssW=w;cssH=h
    renderer.setPixelRatio(Math.min(2.1,Math.max(1.3,devicePixelRatio),1800/w))
    renderer.setSize(w,h,false);camera.aspect=w/h
    camera.fov=360/pi*Math.atan(Math.max(6.11,9.94/camera.aspect)/36)
    camera.updateProjectionMatrix();queue()
  }
  const ro=new ResizeObserver(resize);ro.observe(canvas)
  document.addEventListener('visibilitychange',queue)
  const ease=t=>1-(1-t)**3
  function loop(now){
    frame=0
    if(!visible||document.hidden)return
    const quiet=reduced.matches
    const dt=Math.min(.09,Math.max(.001,(now-last)/1000))
    if(dt<.031&&!drag&&!flight&&!feedback&&Math.abs(targetX-rotX)+Math.abs(targetY-rotY)<.005){queue();return}
    last=now
    const t=quiet?0:now/1000
    if(!drag&&!inspect&&now>=resumeAt){targetX=targetY=0}
    const k=quiet?1:1-Math.exp(-dt*(drag?22:7.8))
    rotX+=(targetX-rotX)*k;rotY+=(targetY-rotY)*k
    if(flight){
      const v=quiet?1:clamp((now-flight.start)/(flight.type==='change'?665:390),0,1)
      if(flight.type==='change'){
        const peak=3.48
        if(v<.46){
          cart.position.y=flight.from+(peak-flight.from)*ease(v/.46)
          cart.rotation.y=Math.pow(v/.46,2)*pi/2
        }else{
          if(pending!==-1){pending=-1;showImage()}
          const p=(v-.46)/.54
          cart.rotation.y=-pi/2*(1-p)**4
          cart.position.y=peak-(peak-1.52)*p**2
        }
      }else{
        cart.position.y=flight.from+((inserted?1.52:3.09)-flight.from)*ease(v);cart.rotation.y=0
      }
      if(v>=1){
        lit=inserted;flight=null;impact=inserted&&!quiet?1:0
      }
    }
    if(feedback){
      const {obj,t}=feedback,f=clamp((now-t)/155,0,1)
      obj.position.z=obj.userData.home-.067*Math.sin(f*pi)
      if(f>=1)feedback=null
    }
    impact*=Math.exp(-dt*12)
    screen.visible=lit;flare.visible=lit;led.color.set(lit?'#67ffd1':'#ff6633')
    let tx=(inspect?-.12:-.341)+rotX+(quiet?0:-cursor[1]*.052+Math.sin(t*.69)*.013)
    let ty=(inspect?.10:.334)+rotY+(quiet?0:cursor[0]*.083+Math.sin(t*.48)*.018)
    let tz=(inspect?.025:.26)+Math.sin(t*.72)*.007
    root.rotation.order='ZXY'
    root.rotation.x+=(tx-root.rotation.x)*k;root.rotation.y+=(ty-root.rotation.y)*k
    root.rotation.z+=(tz-root.rotation.z)*k
    if(quiet||!root.userData.ready){root.rotation.set(tx,ty,tz,'ZXY');root.userData.ready=true}
    let sc=(!inserted?.768:inspect?.944:1)*zoom
    root.scale.setScalar(root.scale.x+(sc-root.scale.x)*k)
    root.position.x=inspect?.03:.149
    root.position.y+=((inserted?.067:-.63)+Math.sin(t*1.27)*.036-impact*.089-root.position.y)*k
    renderer.render(scene,camera)
    if(!quiet||flight||feedback||drag)queue()
  }
  resize()
  return {select,finish,reset,press(action){
      const o=buttons.find(b=>b.userData.control===action)||sticks.find(b=>b.userData.control===action)
      if(!o||reduced.matches)return
      if(feedback)feedback.obj.position.z=feedback.obj.userData.home
      feedback={obj:o,t:performance.now()};queue()
    },focus(v){inspect=v;reset();resize()},flip(){targetY+=pi;targetX=0;queue()},eject,
    get inserted(){return inserted},
    pause(paused){if(paused)visible=false;else resize()}}
}
