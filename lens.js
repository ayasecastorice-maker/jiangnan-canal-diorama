/* A close-focusing lens for inspecting leaves and stone. Depth is in scene metres. */
function createInspectionLens(renderer){
  if(!renderer.capabilities.isWebGL2 || !renderer.extensions.has('EXT_color_buffer_float'))return null;
  const target=new THREE.WebGLRenderTarget(1,1,{type:THREE.HalfFloatType,samples:Math.min(4,renderer.capabilities.maxSamples)});
  target.depthTexture=new THREE.DepthTexture(1,1,THREE.UnsignedIntType);
  const screen=new THREE.Scene(),camera2D=new THREE.OrthographicCamera(-1,1,1,-1,0,1);
  const params={plate:{value:target.texture},depthPlate:{value:target.depthTexture},
    texel:{value:new THREE.Vector2()},clipPlanes:{value:new THREE.Vector2()},
    focus:{value:2},aperture:{value:0}};
  const material=new THREE.ShaderMaterial({uniforms:params,depthTest:false,depthWrite:false,
    vertexShader:'varying vec2 vUv; void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader:`
      uniform sampler2D plate,depthPlate;
      uniform vec2 texel,clipPlanes;
      uniform float focus,aperture;
      varying vec2 vUv;
      float cameraDepth(vec2 uv){
        float z=texture2D(depthPlate,uv).r;
        return clipPlanes.x*clipPlanes.y / (clipPlanes.y-(clipPlanes.y-clipPlanes.x)*z);
      }
      void main(){
        float depth=cameraDepth(vUv);
        float blur=min(8.5,aperture*abs(1./depth-1./focus));
        vec4 c=texture2D(plate,vUv);
        if(blur>.53){
          vec4 total=c;float weight=1.;
          for(int i=0;i<22;i++){
            float j=float(i)+.5;
            vec2 offset=vec2(cos(j*2.399963),sin(j*2.399963))*sqrt(j/22.)*blur;
            vec2 uv=clamp(vUv+texel*offset,vec2(0.),vec2(1.));
            float other=cameraDepth(uv);
            // Reject a foreground obstruction while gathering the distant background.
            float w=smoothstep(-.13,.0,(other-depth)/max(depth,.2));
            total+=texture2D(plate,uv)*w;weight+=w;
          }
          c=mix(c,total/weight,smoothstep(.53,1.25,blur));
        }
        gl_FragColor=vec4(c.rgb/max(c.a,.0001),c.a);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        gl_FragColor.rgb*=c.a;
      }`});
  screen.add(new THREE.Mesh(new THREE.PlaneGeometry(2,2),material));
  return function renderClose(scene,camera,radius){
    const w=renderer.domElement.width,h=renderer.domElement.height;
    target.setSize(w,h);params.texel.value.set(1/w,1/h);
    params.focus.value=radius;params.clipPlanes.value.set(camera.near,camera.far);
    params.aperture.value=Math.min(h/830,1.85)*10.0*(1.-THREE.MathUtils.smoothstep(radius,3.,6.));
    renderer.setRenderTarget(target);renderer.render(scene,camera);
    renderer.setRenderTarget(null);renderer.render(screen,camera2D);
  };
}
