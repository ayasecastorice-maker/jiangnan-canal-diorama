function createCanalWater(renderer){
  const shared=`
    uniform float waterTime;
    // Choppy local wind waves slide through a slower longitudinal swell.
    float surface(vec2 p){
      float t=waterTime*.62,bend=.42*sin(p.x*.81+p.y*.36);
      p+=vec2(.32*sin(p.y*.71+.19*t)+.13*cos(p.x*.91),.38*sin(p.x*.65-p.y*.22+.11*t));
      return .011*sin(1.72*p.x+.91*p.y+t)+.0065*sin(2.41*p.y-.86*p.x-t*.73)
        +.0042*sin(4.91*p.x-2.34*p.y+t*1.41+bend)+.0019*sin(8.11*p.y+3.25*p.x-t*1.57);
    }
  `;
  const base=THREE.Reflector.ReflectorShader;
  const shader={uniforms:{...base.uniforms,waterTime:{value:0},inverseResolution:{value:new THREE.Vector2(1/1600,1/1000)}},
    vertexShader:`varying vec4 vMirror; varying vec3 vRiver; uniform mat4 textureMatrix;`+shared+`
    void main(){
      vec3 pt=position;
      vRiver=(modelMatrix*vec4(position,1.)).xyz;pt.z+=surface(vRiver.xz);vRiver.y+=pt.z;
      vMirror=textureMatrix*vec4(position,1.);
      gl_Position=projectionMatrix*modelViewMatrix*vec4(pt,1.);
    }`,
    fragmentShader:`varying vec4 vMirror; varying vec3 vRiver;
      uniform sampler2D tDiffuse; uniform vec2 inverseResolution;`+shared+`
      float ring(vec2 p,vec2 center,float offset){
        vec2 d=(p-center)*vec2(1.,1.09);
        float r=length(d),age=mod(waterTime+offset,4.8);
        return sin((r-age*.34)*44.)*exp(-pow((r-age*.34)*5.7,2.))*(1.-smoothstep(.8,1.48,r))*smoothstep(.0,.10,age);
      }
      void main(){
        vec2 p=vRiver.xz;float t=waterTime*.62;
        float footprint=clamp(length(fwidth(p)),.001,1.);
        float micro=1.-smoothstep(.022,.145,footprint);
        vec2 grad=vec2(surface(p+vec2(.014,0))-surface(p-vec2(.014,0)),surface(p+vec2(0,.014))-surface(p-vec2(0,.014)))/.028;
        grad+=micro*vec2(.014*cos(17.*p.x+7.*p.y+t*2.3+sin(p.y*1.8)),.011*sin(22.*p.y-9.*p.x-t*2.8));
        vec2 bow1=vec2(8.92,1.67),bow2=vec2(-9.13,-1.73);
        grad+=.023*normalize(p-bow1+vec2(.001))*ring(p,bow1,1.5)+.016*normalize(p-bow2+vec2(.001))*ring(p,bow2,2.74);
        vec3 normal=normalize(vec3(-grad.x,1.,-grad.y)),eye=normalize(cameraPosition-vRiver);
        float nv=clamp(dot(normal,eye),.006,1.);
        vec3 ray=reflect(-eye,normal),flatRay=reflect(-eye,vec3(0.,1.,0.));
        vec3 dv=mat3(viewMatrix)*(ray-flatRay);
        vec2 uv=vMirror.xy/vMirror.w+vec2(dv.x,-dv.y)*(.22+.08*nv);
        vec2 delta=inverseResolution*(1.0+2.2*(1.-micro));
        vec2 lo=delta*2.,hi=vec2(1.)-lo;
        vec3 refl=texture2D(tDiffuse,clamp(uv,lo,hi)).rgb*.52;
        refl+=.12*(texture2D(tDiffuse,clamp(uv+delta,lo,hi)).rgb+texture2D(tDiffuse,clamp(uv-delta,lo,hi)).rgb
                    +texture2D(tDiffuse,clamp(uv+vec2(delta.x,-delta.y),lo,hi)).rgb+texture2D(tDiffuse,clamp(uv+vec2(-delta.x,delta.y),lo,hi)).rgb);
        float shoal=smoothstep(2.46,3.66,abs(p.y));
        float shade=exp(-pow((p.x+2.)/1.95,2.))*.57+.24*shoal;
        vec3 deep=mix(vec3(.059,.145,.123),vec3(.16,.214,.148),shoal)*(1.-shade*.69);
        deep+=.006*sin(p.x*3.7+p.y*5.6+sin(p.y*.9));
        float reflection=.22+.73*pow(1.-nv,3.2)+.08*shoal;
        float sheen=pow(max(dot(ray,normalize(vec3(-.72,.54,.42))),0.),260.)*.47;
        gl_FragColor=vec4(mix(deep,refl,clamp(reflection,.0,.98))+vec3(.93,.69,.38)*sheen,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`};
  const water=new THREE.Reflector(new THREE.PlaneGeometry(43.83,7.34,320,56),{textureWidth:640,textureHeight:400,clipBias:.001,multisample:0,shader});
  water.name='清晨河面';water.rotation.x=-Math.PI/2;water.position.y=.08;
  const normalRender=water.onBeforeRender,view=new THREE.Matrix4(),proj=new THREE.Matrix4(),rt=water.getRenderTarget();
  let dirty=true;
  water.onBeforeRender=function(r,s,cam,...rest){
    if(dirty||!view.equals(cam.matrixWorld)||!proj.equals(cam.projectionMatrix)){
      normalRender.call(this,r,s,cam,...rest);dirty=false;view.copy(cam.matrixWorld);proj.copy(cam.projectionMatrix);
    }
  };
  return {mesh:water,update(dt){water.material.uniforms.waterTime.value+=dt;},resize(w,h){
    const scale=Math.min(1.1,Math.min(renderer.capabilities.maxTextureSize,2880)/Math.max(w,h));
    const x=Math.max(64,Math.round(w*scale)),y=Math.max(64,Math.round(h*scale));
    rt.setSize(x,y);water.material.uniforms.inverseResolution.value.set(1/x,1/y);dirty=true;
  }};
}

function dawnEnvironment(renderer,scene){
  const T=THREE,w=768,h=384,rgba=new Uint16Array(w*h*4),sun=new T.Vector3(-.72,.54,.42).normalize();
  const skyHigh=[.32,.56,.78],horizon=[.89,.92,.89],low=[.51,.58,.56];
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const phi=(x/w-.5)*Math.PI*2,elev=(y/h-.5)*Math.PI;
    const vy=Math.sin(elev),horizontal=Math.cos(elev),vx=Math.cos(phi)*horizontal,vz=Math.sin(phi)*horizontal;
    const solar=Math.max(0,vx*sun.x+vy*sun.y+vz*sun.z);
    const t=Math.min(1,Math.abs(vy)*1.7),end=vy>0?skyHigh:low;
    const distant=.053+.022*Math.sin(phi*5.+1.77)+.016*Math.sin(phi*11.-.55)+.006*Math.sin(phi*24.);
    const near=.023+.012*Math.sin(phi*7.4)+.006*Math.cos(phi*17.)+.003*Math.sin(phi*39.);
    const land=(1-T.MathUtils.smoothstep(vy,distant-.003,distant+.003))*Math.exp(-Math.max(0,distant-vy)*13);
    const woods=(1-T.MathUtils.smoothstep(vy,near-.003,near+.003))*Math.exp(-Math.max(0,near-vy)*18);
    const glow=.33*Math.pow(solar,12)+6.0*Math.pow(solar,1900);
    const idx=(y*w+x)*4;
    for(let k=0;k<3;k++)rgba[idx+k]=T.DataUtils.toHalfFloat(horizon[k]*(1-t)+end[k]*t+glow*[1,.72,.39][k]-land*[.25,.17,.12][k]-woods*[.29,.22,.16][k]);
    rgba[idx+3]=T.DataUtils.toHalfFloat(1);
  }
  const tex=new T.DataTexture(rgba,w,h,T.RGBAFormat,T.HalfFloatType);tex.mapping=T.EquirectangularReflectionMapping;
  tex.magFilter=tex.minFilter=T.LinearFilter;tex.needsUpdate=true;scene.background=tex;scene.backgroundIntensity=.85;
  const pm=new T.PMREMGenerator(renderer);scene.environment=pm.fromEquirectangular(tex).texture;pm.dispose();
}
