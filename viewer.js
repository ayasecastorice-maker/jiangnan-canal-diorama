(() => {
  'use strict';
  const T=THREE,canvas=document.querySelector('#world'),notice=document.querySelector('#notice');
  try{init();}catch(e){console.error(e);notice.hidden=false;
    notice.textContent=/WebGL|context/i.test(e.message)?'无法启动 WebGL，请启用硬件加速或在 Chrome、Edge 中打开。':'水巷加载中断，请重新打开场景。';}
  function init(){
    const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'});
    renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=.95;
    renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
    const scene=new T.Scene(),model=new T.Group();scene.add(model);model.name='汀桥水巷';
    const camera=new T.PerspectiveCamera(34,1,.065,250);
    dawnEnvironment(renderer,scene);scene.fog=new T.Fog(0xcdd5c6,53,151);
    const sky=new T.HemisphereLight(0xc3dbe9,0x817760,.65);scene.add(sky);
    const sun=new T.DirectionalLight(0xffe0b3,2.48);sun.position.set(-29,20,20);sun.target.position.set(0,1,0);scene.add(sun,sun.target);
    sun.castShadow=true;Object.assign(sun.shadow.camera,{left:-27.2,right:27.2,top:22.5,bottom:-22.5,near:1,far:87});
    sun.shadow.bias=-.00015;sun.shadow.normalBias=.018;sun.shadow.mapSize.setScalar(Math.min(4096,renderer.capabilities.maxTextureSize));
    const bounce=new T.DirectionalLight(0xc5dee6,.16);bounce.position.set(18,14,-21);scene.add(bounce);
    const h=createModelKit(model);buildMarket(h);buildCanalStone(h);buildCanalHouses(h);buildRiverLife(h);
    const section=new T.PlaneGeometry(7.30,.93),endMat=new T.MeshStandardMaterial({color:0x578777,roughness:.37});
    for(const s of [-1,1]){const end=new T.Mesh(section,endMat);end.rotation.y=s*Math.PI/2;end.position.set(s*21.91,-.386,0);model.add(end);}
    batchStaticMeshes(model);
    const toned=new Set();
    model.traverse(o=>{if(o.isMesh && !Array.isArray(o.material)){
      if(o.material.isMeshStandardMaterial&&!toned.has(o.material)){o.material.envMapIntensity*=o.material.roughness<.36?.76:.52;toned.add(o.material);}
      o.receiveShadow=true;if(!o.material.transparent || o.material.alphaTest>.15)o.castShadow=true;
    }});
    sun.shadow.autoUpdate=false;sun.shadow.needsUpdate=true;
    const water=createCanalWater(renderer);scene.add(water.mesh);
    const catcher=new T.Mesh(new T.PlaneGeometry(160,140),new T.ShadowMaterial({color:0x384d44,opacity:.085,depthWrite:false}));
    catcher.position.y=-1.558;catcher.rotation.x=-Math.PI/2;catcher.receiveShadow=true;scene.add(catcher);
    const lens=createInspectionLens(renderer),target=new T.Vector3(),ray=new T.Raycaster();
    const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
    let yaw=.40,pitch=.47,radius=57,moving=null,selected='all',dirty=true,auto=false,waves=!reduced.matches;
    const views={
      all:{target:[0,1.32,1.25],yaw:.58,pitch:.48,radius:61,span:51.5},
      bridge:{target:[-1.84,1.68,-.25],yaw:-1.42,pitch:.045,radius:8.85},
      boat:{target:[6.40,.85,1.49],yaw:2.21,pitch:.34,radius:7.65},
      tea:{target:[3.22,3.12,-5.21],yaw:-.23,pitch:.105,radius:7.2},
      market:{target:[2.37,2.52,8.32],yaw:.22,pitch:.21,radius:5.08},
      'bridge-detail':{target:[-3.56,3.13,0],yaw:-1.66,pitch:.055,radius:2.38,parent:'bridge'},
      'boat-detail':{target:[7.30,1.10,1.52],yaw:2.04,pitch:.16,radius:3.55,parent:'boat'},
      'tea-detail':{target:[4.10,2.37,-5.68],yaw:-.44,pitch:.27,radius:2.25,parent:'tea'},
      'market-detail':{target:[2.22,2.49,8.38],yaw:.82,pitch:.62,radius:1.85,parent:'market'}
    };
    const waveButton=document.querySelector('#waves'),orbitButton=document.querySelector('#orbit'),closeButton=document.querySelector('#close-view');
    function controls(){waveButton.setAttribute('aria-pressed',String(waves));orbitButton.setAttribute('aria-pressed',String(auto));
      const parent=views[selected]?.parent;
      closeButton.hidden=!parent&&!views[selected+'-detail'];closeButton.textContent=parent?'退回全貌':'看细部';
      document.querySelectorAll('[data-view]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.view===(parent||selected))));}
    function preset(name,snap=false){
      let v=views[name];if(!v)return;
      if(name==='all'&&camera.aspect<.8)v={...v,target:[1.1,1.32,-.45],yaw:.95,pitch:.66,span:51.5};
      if(name==='boat'&&camera.aspect<.8)v={...v,yaw:1.94,pitch:.40,radius:10.6};
      selected=name;auto=false;dirty=true;const point=new T.Vector3(...v.target);
      const fit=v.span?Math.max(v.radius,v.span/(2*Math.tan(T.MathUtils.degToRad(camera.fov/2))*camera.aspect)):v.radius;
      if(snap||reduced.matches){target.copy(point);yaw=v.yaw;pitch=v.pitch;radius=fit;moving=null;}
      else moving={progress:0,at:target.clone(),to:point,p0:pitch,p1:v.pitch,a0:yaw,da:Math.atan2(Math.sin(v.yaw-yaw),Math.cos(v.yaw-yaw)),r0:radius,r1:fit};
      controls();
    }
    function link(name){
      try{history.replaceState(null,'','#'+name);}catch(e){location.hash=name;}
    }
    const hash=()=>Object.prototype.hasOwnProperty.call(views,location.hash.slice(1))?location.hash.slice(1):'all';
    selected=hash();window.addEventListener('hashchange',()=>preset(hash()));
    document.querySelectorAll('[data-view]').forEach(b=>b.addEventListener('click',()=>{preset(b.dataset.view);link(b.dataset.view);}));
    closeButton.addEventListener('click',()=>{const name=views[selected]?.parent||selected+'-detail';if(views[name]){preset(name);link(name);}});
    waveButton.addEventListener('click',()=>{waves=!waves;dirty=true;controls();});
    orbitButton.addEventListener('click',()=>{auto=!auto;moving=null;selected=null;dirty=true;controls();});
    reduced.addEventListener('change',()=>{if(reduced.matches){waves=false;auto=false;dirty=true;controls();}});
    function resize(){
      const w=Math.max(1,canvas.clientWidth),h=Math.max(1,canvas.clientHeight);
      const ratio=Math.min(Math.max(devicePixelRatio||1,1.38),2.5,Math.sqrt(6600000/(w*h)));
      renderer.setDrawingBufferSize(w,h,ratio);water.resize(canvas.width,canvas.height);
      camera.aspect=w/h;camera.fov=w<720?39:34;camera.updateProjectionMatrix();if(selected)preset(selected,true);dirty=true;
    }
    window.addEventListener('resize',resize);resize();
    function position(){
      scene.fog.near=radius+21;scene.fog.far=radius+104;
      const horizontal=radius*Math.cos(pitch);
      camera.position.set(target.x+horizontal*Math.sin(yaw),Math.max(.23,target.y+radius*Math.sin(pitch)),target.z+horizontal*Math.cos(yaw));camera.lookAt(target);
    }
    function manual(){if(auto||moving||selected){auto=false;moving=null;selected=null;controls();}dirty=true;}
    function orbit(dx,dy){manual();yaw-=dx*.0054;pitch=T.MathUtils.clamp(pitch+dy*.0047,-.045,1.37);}
    function zoom(n){manual();radius=T.MathUtils.clamp(radius*n,.38,Math.max(110,93/camera.aspect));}
    function pan(dx,dy){manual();const step=2*radius*Math.tan(T.MathUtils.degToRad(camera.fov/2))/canvas.clientHeight;
      target.x+=(-Math.cos(yaw)*dx-Math.sin(yaw)*Math.sin(pitch)*dy)*step;
      target.z+=(Math.sin(yaw)*dx-Math.cos(yaw)*Math.sin(pitch)*dy)*step;
      target.y+=Math.cos(pitch)*dy*step;target.clamp(new T.Vector3(-24,.08,-14),new T.Vector3(24,11,14));}
    const pointers=new Map();canvas.addEventListener('contextmenu',e=>e.preventDefault());
    canvas.addEventListener('pointerdown',e=>{canvas.focus({preventScroll:true});canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,[e.clientX,e.clientY]);});
    canvas.addEventListener('pointermove',e=>{const p=pointers.get(e.pointerId);if(!p)return;
      const dx=e.clientX-p[0],dy=e.clientY-p[1];if(!dx&&!dy)return;
      if(pointers.size===2){
        const other=[...pointers].find(([id])=>id!==e.pointerId)[1];
        const prev=Math.hypot(p[0]-other[0],p[1]-other[1]),next=Math.hypot(e.clientX-other[0],e.clientY-other[1]);
        if(prev>4&&next>4)zoom(prev/next);pan(dx/2,dy/2);
      }else if(pointers.size===1){if((e.buttons&6)||e.shiftKey)pan(dx,dy);else orbit(dx,dy);}
      p[0]=e.clientX;p[1]=e.clientY;});
    for(const name of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(name,e=>pointers.delete(e.pointerId));
    canvas.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(T.MathUtils.clamp(e.deltaY*(e.deltaMode===1?14:1),-180,180)*.00145));},{passive:false});
    canvas.addEventListener('dblclick',e=>{
      const rect=canvas.getBoundingClientRect();ray.setFromCamera({x:(e.clientX-rect.left)/rect.width*2-1,y:1-(e.clientY-rect.top)/rect.height*2},camera);
      const hit=ray.intersectObject(model,true).find(i=>i.object.isMesh && i.object.material.opacity>.24);
      if(!hit)return;manual();const newR=Math.max(.46,Math.min(radius*.52,9.7));
      if(reduced.matches){target.copy(hit.point);radius=newR;}else moving={progress:0,at:target.clone(),to:hit.point.clone(),p0:pitch,p1:pitch,a0:yaw,da:0,r0:radius,r1:newR};
    });
    canvas.addEventListener('keydown',e=>{
      const actions={ArrowLeft:()=>orbit(-12,0),ArrowRight:()=>orbit(12,0),ArrowUp:()=>orbit(0,10),ArrowDown:()=>orbit(0,-10),'+':()=>zoom(.9),'=':()=>zoom(.9),'-':()=>zoom(1.1),Home:()=>{preset('all');link('all');}};
      if(actions[e.key]){e.preventDefault();actions[e.key]();}
    });
    canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();notice.hidden=false;notice.textContent='图形渲染已中断，刷新可重新打开水巷。';});
    let prev=performance.now(),first=true;
    function draw(now){
      const elapsed=Math.max(0,(now-prev)/1000),dt=Math.min(elapsed,.15);prev=now;
      if(moving){const m=moving;m.progress=Math.min(1,m.progress+elapsed/.86);const s=m.progress*m.progress*(3-2*m.progress);
        target.lerpVectors(m.at,m.to,s);yaw=m.a0+m.da*s;pitch=T.MathUtils.lerp(m.p0,m.p1,s);radius=T.MathUtils.lerp(m.r0,m.r1,s);
        if(m.progress===1)moving=null;dirty=true;
      }else if(auto){yaw+=dt*.10;dirty=true;}
      if(waves){water.update(dt);dirty=true;}
      if(dirty||first){position();if(lens&&radius<5.9)lens(scene,camera,radius);else renderer.render(scene,camera);dirty=false;}
      if(first){first=false;notice.hidden=true;document.documentElement.dataset.ready='true';}
    }
    controls();draw(prev);renderer.setAnimationLoop(draw);
  }
})();
