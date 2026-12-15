import * as T from 'three'

// Pase de lente. La oclusión usa una nube de puntos en espacio de vista.
// El foco acompaña al objeto durante un cambio de cámara o de cartucho.
export function optics(renderer,camera,economy){
 const smp=renderer.extensions.has('EXT_color_buffer_float')
 const rt=new T.WebGLRenderTarget(1,1,{depthTexture:new T.DepthTexture(1,1,T.UnsignedIntType),
   type:smp?T.HalfFloatType:T.UnsignedByteType,samples:smp&&!economy?Math.min(renderer.capabilities.maxSamples,2):0})
 const output=new T.Scene(),lens=new T.OrthographicCamera(-1,1,1,-1,0,1)
 const uniforms={frame:{value:rt.texture},depth:{value:rt.depthTexture},texel:{value:new T.Vector2()},projection:{value:new T.Vector2()},
   focus:{value:12},aperture:{value:.3},night:{value:0},glint:{value:0},nearFar:{value:new T.Vector2(camera.near,camera.far)}}
 const material=new T.ShaderMaterial({defines:{TAPS:economy?3:6},depthWrite:false,depthTest:false,uniforms,
  vertexShader:'varying vec2 v;void main(){v=uv; gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:`
    uniform sampler2D frame,depth;
    uniform vec2 texel,projection,nearFar;
    uniform float focus,aperture,night,glint;
    varying vec2 v;
    float zAt(vec2 tc){
      float z=texture2D(depth,tc).x;
      return nearFar.x*nearFar.y/(nearFar.y-z*(nearFar.y-nearFar.x));
    }
    vec3 loc(vec2 uv,float z){return vec3((uv-.5)*projection*z,-z);}
    float noise(vec2 p){return fract(52.982*.99996*fract(dot(p,vec2(.06711056,.00583715))));}
    void main(){
      vec2 uv=v;
      float z=zAt(uv);
      vec3 P=loc(uv,z);
      vec3 dx=dFdx(P),dy=dFdy(P);
      vec3 N=normalize(cross(dx,dy));
      vec3 center=texture2D(frame,uv).rgb;
      float strength=min(1.,abs(z-focus)/max(.001,abs(z))*1.6);
      float coc=pow(strength,1.3)*aperture;
      vec2 dir=vec2(.932,.362);
      const mat2 rotor=mat2(-.73737,.67549,-.67549,-.73737);
      float occ=0.;
      float weight=1.;
      vec3 light=vec3(0.);
      vec3 color=center;
      float rnd=noise(gl_FragCoord.xy);
      vec2 pixel=texel*min(1.95,.00118/texel.y);
      for(int i=0;i<TAPS;i++){
        float f=(float(i)+.51)/float(TAPS);
        dir=rotor*dir;
        vec2 st=uv+dir*texel*(1.9+f*f*clamp(.19/(projection.y*texel.y*z),6.,40.));
        vec3 Q=loc(st,zAt(st));
        vec3 D=Q-P;
        float len=length(D);
        occ+=clamp(dot(N,D)/(len+.0008)-.115,0.,1.)*(1.-smoothstep(.0,.56,len));
        vec2 offset=dir*pixel*sqrt(f);
        if(coc>.36){
          vec2 tmp=uv+offset*coc;
          float d=zAt(tmp);
          float w=smoothstep(.22,.91,strength*2.)*smoothstep(-2.,-.05,d-z);
          color+=texture2D(frame,tmp).rgb*w;
          weight+=w;
        }
        vec3 bright=texture2D(frame,uv+dir*pixel*(1.2+f*f*16.)).rgb;
        light+=max(bright-.78,vec3(0.))*(1.-.49*f);
      }
      color/=weight;
      color*=1.-min(.46,occ*(2.028/float(TAPS)));
      color+=light*(.276/float(TAPS));
      color=max(color-vec3(.006,.007,.004),vec3(.0));
      // Curva suave de altas luces y contraste de sombras
      color=(color*(1.54*color+.457))/(color*(1.35*color+.62)+.395);
      float lum=dot(color,vec3(.2126,.7152,.0722));
      color=mix(vec3(lum),color,1.137);
      color+=vec3(.004,.001,.011)*pow(max(0.,1.-lum),3.);
      color*=1.-.214*pow(length((uv-.5)*1.45),2.);
      color=mix(color,vec3(1.,.945,.794),glint);
      color+=.005*(rnd-.5);
      gl_FragColor=vec4(max(vec3(0.),color),1.);
      #include <colorspace_fragment>
    }
  `})
 const quad=new T.Mesh(new T.PlaneGeometry(2,2),material);quad.frustumCulled=false;output.add(quad)
 return {
  async warm(scene){
   // La sala se pinta en espacio lineal y la lente en el lienzo final.
   // Compilar con el destino equivocado crearía dos familias de programas.
   const post=renderer.compileAsync(output,lens)
   let models
   try{
    renderer.setRenderTarget(rt)
    models=renderer.compileAsync(scene,camera)
   }finally{renderer.setRenderTarget(null)}
   await Promise.all([post,models])
  },
  resize(){const s=renderer.getDrawingBufferSize(new T.Vector2());rt.setSize(s.x,s.y);uniforms.texel.value.set(1/s.x,1/s.y)},
  paint(scene,f,a,flash){
   const inv=2*Math.tan(camera.fov*Math.PI/360)
   uniforms.projection.value.set(inv*camera.aspect,inv)
   uniforms.focus.value=f;uniforms.aperture.value=a;uniforms.glint.value=flash
   renderer.setRenderTarget(rt);renderer.render(scene,camera)
   renderer.setRenderTarget(null);renderer.render(output,lens)
  }
 }
}
