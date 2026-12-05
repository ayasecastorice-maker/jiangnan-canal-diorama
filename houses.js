/* Jiangnan waterfront houses. Roofs, lattice joinery and shop fittings share
   reusable prototypes, while each tile has its own position and fired colour. */
function buildCanalHouses(h) {
  const T=THREE, PI=Math.PI,TAU=PI*2;
  const root=new T.Group();root.name='水巷民居与沿河铺面';h.add(root);
  let seed=193525;
  function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}
  const range=(a,b)=>a+(b-a)*rand(),pick=a=>a[Math.floor(rand()*a.length)];
  const plasterTones=['#f1ede1','#ece9db','#efe9d7','#e2dfd4','#ebe5d9'];
  const woodTones=['#614736','#6a4b34','#503d32','#775337','#5b453b'];
  const tileTones=['#53605e','#596563','#475354','#616a65','#505b5b','#5c6561','#535a58','#59615d'];
  const brickTones=['#88918a','#7d8582','#8e948b','#7f8781','#93968b'];
  const canvas=document.createElement('canvas');
  function painted(size,draw){
    const c=canvas.cloneNode(false);c.width=c.height=size;
    const ctx=c.getContext('2d');draw(ctx,size);
    const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;
    tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=8;return tex;
  }
  function grain(ctx,n,level,spread){
    const im=ctx.createImageData(n,n);
    for(let i=0;i<im.data.length;i+=4){
      const k=Math.floor(level+(rand()-.5)*spread);
      im.data[i]=k;im.data[i+1]=k;im.data[i+2]=k;im.data[i+3]=255;
    }
    ctx.putImageData(im,0,0);
  }
  const limeMap=painted(512,(g,n)=>{
    grain(g,n,240,19);
    for(let i=0;i<500;i++){
      const x=rand()*n,y=rand()*n,r=range(2,52);
      const spot=g.createRadialGradient(x,y,0,x,y,r);
      spot.addColorStop(0,'rgba(112,107,90,'+range(.016,.075)+')');spot.addColorStop(1,'rgba(185,173,140,0)');
      g.fillStyle=spot;g.fillRect(x-r,y-r,r*2,r*2);
    }
    for(let i=0;i<28;i++){
      let x=rand()*n,y=rand()*n;g.beginPath();g.moveTo(x,y);
      for(let j=0;j<5;j++){x+=range(-2,2);y+=range(.7,3);g.lineTo(x,y);}
      g.lineWidth=.45;g.strokeStyle='rgba(93,90,76,.28)';g.stroke();
    }
  });
  const grainMap=painted(256,(g,n)=>{
    grain(g,n,241,19);
    for(let i=0;i<730;i++){
      const x=rand()*n,y=range(-35,n),l=range(4,104);
      g.beginPath();g.moveTo(x,y);g.bezierCurveTo(x+1.8,y+l*.25,x-1.4,y+l*.68,x+.4,y+l);
      g.lineWidth=range(.25,1.1);g.strokeStyle='rgba(62,55,42,'+range(.05,.22)+')';g.stroke();
    }
  });
  const clayMap=painted(192,(g,n)=>{
    grain(g,n,239,26);
    for(let i=0;i<240;i++){
      g.fillStyle='rgba(228,212,172,'+range(.035,.13)+')';
      g.fillRect(rand()*n,rand()*n,range(.8,2.4),range(.5,1.8));
    }
  });
  const m=(opt={})=>new T.MeshStandardMaterial({color:0xffffff,roughness:.78,...opt});
  const lime=m({map:limeMap,bumpMap:limeMap,bumpScale:.015,roughness:.9});
  lime.onBeforeCompile=s=>{
    s.vertexShader='varying vec3 housePoint;\n'+s.vertexShader;
    s.vertexShader=s.vertexShader.replace('#include <worldpos_vertex>',`
      #include <worldpos_vertex>
      vec4 houseP=vec4(transformed,1.);
      #ifdef USE_INSTANCING
        houseP=instanceMatrix*houseP;
      #endif
      housePoint=(modelMatrix*houseP).xyz;
    `);
    s.fragmentShader='varying vec3 housePoint;\n'+s.fragmentShader;
    s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`
      #include <map_fragment>
      float splashes=sin(housePoint.x*5.5+housePoint.z*1.55)*.05+cos(housePoint.z*8.2-housePoint.x*2.5)*.04;
      float wetSkirt=1.-smoothstep(1.66,2.18,housePoint.y+splashes);
      diffuseColor.rgb*=mix(vec3(1.),vec3(.57,.64,.59),wetSkirt*.75);
    `);
  };
  const timber=m({map:grainMap,bumpMap:grainMap,bumpScale:.013,roughness:.66});
  const clay=m({map:clayMap,bumpMap:clayMap,bumpScale:.0029,roughness:.53});
  const stone=m({map:limeMap,bumpMap:clayMap,bumpScale:.01,roughness:.60});
  const unglazed=m({roughness:.7}),silk=m({roughness:.82,side:T.DoubleSide});
  const darkGlass=m({roughness:.23,metalness:.19}),brass=m({roughness:.36,metalness:.65});
  const pottery=m({roughness:.20,metalness:.025}),interior=m({roughness:.91});
  const paper=m({roughness:.86,emissive:0x967444,emissiveIntensity:.105});
  const amber=m({roughness:.68,emissive:0xc34f18,emissiveIntensity:.16});
  const lanternPrint=painted(512,(g,n)=>{
    g.fillStyle='#ad4d36';g.fillRect(0,0,n,n);
    for(let i=0;i<16;i++){
      const left=i*n/16,grad=g.createLinearGradient(left,0,left+n/16,0);
      grad.addColorStop(0,'rgba(66,39,26,.22)');grad.addColorStop(.48,'rgba(226,147,92,.16)');grad.addColorStop(1,'rgba(80,43,27,.08)');
      g.fillStyle=grad;g.fillRect(left,0,n/16,n);
    }
    for(let i=0;i<512;i++){
      const y=i+.4*Math.sin(i*3.15);g.strokeStyle=i%3?'rgba(242,194,142,.055)':'rgba(72,37,25,.07)';
      g.beginPath();g.moveTo(0,y);g.bezierCurveTo(165,y+1,330,y-1,512,y);g.stroke();
    }
    g.fillStyle='#d6ac6e';for(const y of [47,54,447,455])g.fillRect(0,y,n,3);
    g.font='bold 117px "KaiTi","STKaiti","SimSun",serif';g.textBaseline='middle';g.textAlign='center';
    for(const u of [64,320]){
      g.strokeStyle='#d7ac70';g.lineWidth=3;g.beginPath();g.ellipse(u,249,59,97,0,0,TAU);g.stroke();
      g.fillStyle='#e6c28c';g.fillText('茶',u,253,87);
    }
  });
  const printedSilk=m({map:lanternPrint,roughness:.76,emissive:0x84371c,emissiveIntensity:.07});
  const cube=new T.BoxGeometry(),beamGeo=new T.CylinderGeometry(1,1,1,10);
  const batches=new Map(), transform=new T.Object3D(),base=new T.Matrix4();
  const vec=new T.Vector3(),axis=new T.Vector3(0,1,0),quat=new T.Quaternion(),combined=new T.Matrix4();
  const colors=new Map();
  function tint(col){if(!colors.has(col))colors.set(col,new T.Color(col));return colors.get(col);}
  function place(geo,mat,col,x,y,z,sx,sy,sz,rx=0,ry=0,rz=0,q=null){
    transform.position.set(x,y,z);transform.scale.set(sx,sy,sz);
    if(q)transform.quaternion.copy(q);else transform.rotation.set(rx,ry,rz,'YXZ');
    transform.updateMatrix();combined.multiplyMatrices(base,transform.matrix);
    const k=geo.id+'-'+mat.id;
    if(!batches.has(k))batches.set(k,{geo,mat,matrices:[],colors:[]});
    const b=batches.get(k);b.matrices.push(combined.clone());b.colors.push(tint(col));
  }
  const box=(x,y,z,w,ht,d,col,mat=timber,rx=0,ry=0,rz=0)=>place(cube,mat,col,x,y,z,w,ht,d,rx,ry,rz);
  function rod(a,b,r,col,mat=timber){
    vec.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]);const len=vec.length();
    quat.setFromUnitVectors(axis,vec.multiplyScalar(1/len));
    place(beamGeo,mat,col,(a[0]+b[0])*.5,(a[1]+b[1])*.5,(a[2]+b[2])*.5,r,len,r,0,0,0,quat);
  }
  function lathe(profile,n=24){return new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),n);}
  const wineJar=lathe([[0,0],[.57,0],[.71,.05],[.92,.33],[1,.61],[.97,.77],[.70,.90],[.47,.94],[.47,.98],[.57,.99],[.57,1.04],[.45,1.04],[.43,.945]],28);
  const bowl=lathe([[0,0],[.30,0],[.31,.08],[.46,.11],[.85,.59],[1,.95],[.98,1],[.90,.91],[.66,.42],[.23,.14],[0,.13]],22);
  const pot=lathe([[0,0],[.57,0],[.65,.08],[.83,.71],[1,.75],[1,.91],[.90,.95],[.79,.86],[.77,.68]],20);
  const leaf=new T.SphereGeometry(1,9,6);
  const lantern=lathe(Array.from({length:29},(_,j)=>{
    const t=j/28;return [(Math.sin(PI*t)**.47*.68+.33)*(1+.033*Math.cos(t*TAU*11)),t];
  }),28);
  const lanternSpline=new T.CatmullRomCurve3(Array.from({length:21},(_,i)=>{
    const t=i/20;return new T.Vector3(.43*(.33+.68*Math.sin(PI*t)**.47)+.002,.90*t,0);
  }));
  const caneRib=new T.TubeGeometry(lanternSpline,27,.005,6,false);
  const cylinderCache=new Map();
  function cylinder(n=16){
    if(!cylinderCache.has(n))cylinderCache.set(n,new T.CylinderGeometry(1,1,1,n));
    return cylinderCache.get(n);
  }
  function drum(x,y,z,r,ht,col,mat=timber,n=20){place(cylinder(n),mat,col,x,y,z,r,ht,r);}
  function textFace(text,fg,bg,vertical=false){
    const c=canvas.cloneNode(false);c.width=vertical?168:900;c.height=vertical?640:220;
    const g=c.getContext('2d');g.fillStyle=bg;g.fillRect(0,0,c.width,c.height);
    g.strokeStyle=fg;g.lineWidth=3;g.globalAlpha=.70;g.strokeRect(9,9,c.width-18,c.height-18);g.globalAlpha=1;
    g.textAlign='center';g.textBaseline='middle';g.fillStyle=fg;
    if(vertical){
      const chars=[...text];g.font='bold 100px "KaiTi","STKaiti","SimSun",serif';
      chars.forEach((c,i)=>g.fillText(c,84,60+(i+.5)*520/chars.length,124));
    }else{
      g.font='bold 134px "KaiTi","STKaiti","SimSun",serif';
      [...text].forEach((c,i)=>g.fillText(c,88+(i+.5)*724/[...text].length,114,160));
    }
    const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8;
    return m({map:tex,side:T.DoubleSide,roughness:.72});
  }
  const face=new T.PlaneGeometry(1,1);
  const contactMap=painted(96,(g,n)=>{
    const r=g.createRadialGradient(n*.5,n*.5,0,n*.5,n*.5,n*.5);
    for(const [t,alpha] of [[0,.78],[.38,.65],[.64,.39],[.81,.12],[1,0]])r.addColorStop(t,'rgba(39,33,25,'+alpha+')');
    g.fillStyle=r;g.fillRect(0,0,n,n);
  });
  const contactInk=new T.MeshBasicMaterial({map:contactMap,transparent:true,opacity:.63,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1});
  function contact(x,y,z,w,d){place(face,contactInk,0xffffff,x,y+.0008,z,w,d,1,-PI*.5);}
  function plaque(txt,x,y,z,w,ht,bg='#342f28',fg='#e6ca8b'){
    box(x,y,z,w+.08,ht+.08,.10,'#624635');
    place(face,textFace(txt,fg,bg,ht>w),0xffffff,x,y,z+.054,w,ht,1);
  }
  function lanternAt(x,y,z,size,light=false,teahouse=false){
    rod([x,y+.35*size,z],[x,y+.85*size,z],.017,'#382f29');
    place(lantern,teahouse?printedSilk:amber,teahouse?0xffffff:light?'#e1ba80':'#ae4935',x,y-size*.61,z,size*.43,size*.90,size*.43);
    for(const yy of [y-size*.60,y+size*.30])drum(x,yy,z,size*.17,size*.055,'#705336',brass);
    if(teahouse){
      for(let j=0;j<12;j++)place(caneRib,timber,'#9c6440',x,y-size*.61,z,size,size,size,0,TAU*j/12);
      for(const mid of [-.613,.296])for(const off of [-.017,.017])
        drum(x,y+size*(mid+off),z,size*.178,size*.014,'#b19a68',brass);
      for(let j=0;j<3;j++)place(leaf,brass,j===1?'#b28d57':'#774828',x,y-size*(.665+j*.035),z,
        size*.032,size*.034,size*.032);
      for(let k=0;k<18;k++){
        const a=TAU*k/18,drop=size*(1.05+.043*Math.sin(k*1.73));
        rod([x+.009*Math.cos(a),y-size*.795,z+.009*Math.sin(a)],
            [x+.019*Math.cos(a)+.006,y-drop,z+.019*Math.sin(a)],.0029,k%3?'#b26739':'#c69354',silk);
      }
    }
    rod([x,y-size*.62,z],[x,y-size*.81,z],.012,'#967547');
    for(let k=0;k<7;k++){const a=TAU*k/7;rod([x,y-size*.81,z],[x+.033*size*Math.cos(a),y-size*1.02,z+.033*size*Math.sin(a)],.009,'#aa6436');}
  }
  // Individual hollow pan and cover tiles. A fired lip overlaps the previous tile,
  // with an underside visible from the eaves and gently warped longitudinal edges.
  function tileMesh(cap){
    const n=cap?8:7,m=3,p=[],uv=[],idx=[];
    for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
      const a=i/n,t=j/m,angle=(a-.5)*PI*(cap?.92:.76);
      const x=Math.sin(angle)/Math.sin(PI*.5*(cap?.92:.76))*.5*(.85+.15*t);
      const y=cap?.46*Math.cos(angle):.18*(1-Math.cos(angle));
      p.push(x,y+.039*t*t+(t>.95?.024:0),t-.5);uv.push(a,t);
    }
    for(let j=0;j<m;j++)for(let i=0;i<n;i++){
      const k=j*(n+1)+i;idx.push(k,k+n+1,k+1,k+1,k+n+1,k+n+2);
    }
    const strip=(ids,flip)=>{
      const b=p.length/3;
      for(const k of ids){
        p.push(p[k*3],p[k*3+1],p[k*3+2],p[k*3]*.989,p[k*3+1]-.055,p[k*3+2]-.001);
        uv.push(0,0,1,1);
      }
      for(let i=0;i<ids.length-1;i++){
        const a=b+i*2;
        if(flip)idx.push(a,a+2,a+1,a+1,a+2,a+3);
        else idx.push(a,a+1,a+2,a+2,a+1,a+3);
      }
    };
    strip(Array.from({length:n+1},(_,i)=>m*(n+1)+i),false);
    strip(Array.from({length:m+1},(_,j)=>j*(n+1)),false);
    strip(Array.from({length:m+1},(_,j)=>j*(n+1)+n),true);
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();return g;
  }
  const pan=tileMesh(false),cap=tileMesh(true);
  // A drip tile projects below the pan at the river-facing eaves. Its ceramic
  // tongue throws water away from the fascia and has a distinct silhouette.
  const dripShape=new T.Shape();
  dripShape.moveTo(-.44,.08);dripShape.lineTo(.44,.08);dripShape.lineTo(.41,-.09);
  dripShape.quadraticCurveTo(.29,-.19,.16,-.20);dripShape.lineTo(0,-.37);
  dripShape.lineTo(-.16,-.20);dripShape.quadraticCurveTo(-.29,-.19,-.41,-.09);dripShape.closePath();
  const dripTile=new T.ExtrudeGeometry(dripShape,{depth:.081,bevelEnabled:true,bevelSize:.012,bevelThickness:.011,bevelSegments:1,curveSegments:2});
  const ridgePiece=lathe([[.93,-.50],[.96,-.44],[.91,-.39],[.86,.37],[1,.42],[1,.49],[.89,.50]],14);
  function roofPlane(cx,zEave,yEave,width,run,rise,back,accent=1){
    const sg=back?-1:1,side=back?PI:0,cols=Math.max(4,Math.round(width/.220)),rows=Math.max(2,Math.round(run/.275));
    const dx=width/cols,d=run/rows;
    const curve=t=>rise*(.66*t+.34*t*t);
    const wing=x=>.115*Math.pow(Math.min(1,Math.abs(x)/(width*.50)),7)*accent;
    for(let i=0;i<cols;i++){
      const xx=-width*.5+(i+.5)*dx;
      for(let row=0;row<rows;row++){
        const t=(row+.5)/rows,zz=zEave-sg*t*run;
        const y=yEave+curve(t)+wing(xx)*(1-t)*.86;
        const pitch=Math.atan((rise/run)*(.66+.68*t)),slant=d/Math.cos(pitch)*1.105;
        const shift=(i%4-1.5)*.0015;
        place(pan,clay,pick(tileTones),cx+xx,y+shift,zz,dx*1.008,dx,slant,pitch,side);
        const capColor=pick(tileTones);
        place(cap,clay,capColor,cx+xx-.493*dx,y+.028+shift,zz+d*.018,dx*.61,dx*.68,slant*1.009,pitch,side);
      }
      if(!back && (accent<.6 || width>5.75))
        place(dripTile,clay,'#606b66',cx+xx,yEave+wing(xx)*.86+.005,zEave+.006,dx,dx,dx,0,side);
      if(i%2===0){
        const start=[cx+xx,yEave-.09+wing(xx),zEave-sg*.06];
        const end=[cx+xx,yEave+rise-.15,zEave-sg*run];
        rod(start,end,.040,'#584d3b'); 
      }
    }
    // Thin longitudinal roof boards follow each change of pitch behind the clay.
    for(let j=0;j<5;j++){
      const a=j/5,b=(j+1)/5,pitch=Math.atan2(curve(b)-curve(a),run/5);
      box(cx,yEave+(curve(a)+curve(b))*.5-.051,zEave-sg*(a+b)*run*.5,width-.025,.084,run/5/Math.cos(pitch)+.012,'#505149',timber,pitch,side);
      if(accent>.7)for(const end of [-1,1]){
        const xx=end*(width*.5-.036),rakePitch=Math.atan2(curve(b)-curve(a)-(b-a)*wing(xx)*.86,run/5);
        const mid=(a+b)*.5,yy=yEave+(curve(a)+curve(b))*.5+wing(xx)*(1-mid)*.86;
        box(cx+xx,yy-.099,zEave-sg*mid*run,.090,.198,run/5/Math.cos(rakePitch)+.016,'#4e5147',timber,rakePitch,side);
        box(cx+xx,yy+.005,zEave-sg*mid*run,.107,.044,run/5/Math.cos(rakePitch)+.024,'#646b62',clay,rakePitch,side);
      }
    }
    box(cx,yEave-.113,zEave-sg*.084,width,.105,.104,'#574b3b');
  }
  const gables=new Map();
  function polygon(points,thickness){
    const shape=new T.Shape();points.forEach((p,i)=>i?shape.lineTo(...p):shape.moveTo(...p));shape.closePath();
    const geo=new T.ExtrudeGeometry(shape,{depth:thickness,bevelEnabled:false,curveSegments:3});
    // Shape x points inward along -Z; shape y is vertical; extrusion runs along X.
    geo.rotateY(PI/2);return geo;
  }
  function gable(x,depth,eave,rise,horse,wallColor,low=.14){
    const high=eave+rise,span=depth,run=span*.5+.405;
    // The roof springs from an overhanging eave, so its underside is already
    // higher than eave level at the wall. Fit the gable to the actual curved rake.
    const slope=Array.from({length:11},(_,i)=>{
      const fraction=i/10,t=(.405+span*Math.min(fraction,1-fraction))/run;
      return [fraction*span,eave+rise*(.66*t+.34*t*t)+.035];
    });
    const shoulder=eave+rise*.32,middle=eave+rise*.73;
    const pts=horse?[[0,low],[0,shoulder],[.13*span,shoulder],[.13*span,middle],[.34*span,middle],
      [.34*span,high+.21],[.65*span,high+.21],[.65*span,middle],[.85*span,middle],[.85*span,shoulder],[span,shoulder],[span,low]]
      :[[0,low],...slope,[span,low]];
    const key=JSON.stringify(pts);
    if(!gables.has(key))gables.set(key,polygon(pts,.155));
    place(gables.get(key),lime,wallColor,x,0,0,1,1,1);
    if(horse){
      const fill=[[0,eave-.065],...slope,[span,eave-.065]];
      const fillKey=JSON.stringify(fill);
      if(!gables.has(fillKey))gables.set(fillKey,polygon(fill,.145));
      place(gables.get(fillKey),lime,wallColor,x+.004,0,0,1,1,1);
      for(let i=1;i<pts.length-2;i++){
        const p=pts[i],q=pts[i+1];if(Math.abs(p[1]-q[1])>.001)continue;
        box(x+.076,p[1]+.025,-(p[0]+q[0])*.5,.28,.08,q[0]-p[0]+.105,'#65706b',clay);
        box(x+.076,p[1]+.078,-(p[0]+q[0])*.5,.235,.043,q[0]-p[0]+.11,'#44504e',clay);
      }
    }
    const faceX=x+(x>0?.159:-.004);
    frame(faceX,eave+.31,-depth*.50,(x>0?1:-1)*PI*.5,()=>{
      const fan=(horse?.94:.70)*Math.min(1,depth/3.6);
      // A recessed-looking brick-framed attic grille gives a white gable its scale.
      box(0,0,.010,fan,.32,.023,'#746f60',stone);
      box(0,0,.026,fan-.12,.219,.022,'#484c43',unglazed);
      for(const s of [-1,1])box(s*(fan*.5-.03),0,.041,.054,.306,.033,'#9c9885',stone);
      for(let j=0;j<4;j++)box((j-1.5)*fan*.19,0,.051,.026,.207,.039,'#8c8978',stone);
      box(0,-.183,.049,fan+.102,.056,.133,'#939281',stone);
    });
  }
  function frame(x,y,z,angle,draw){
    const previous=base.clone(),offset=new T.Matrix4().makeRotationY(angle);
    offset.setPosition(x,y,z);base.multiply(offset);draw();base.copy(previous);
  }
  function lattice(x,y,z,w,ht,pattern,tone='#594635',bright=false){
    const sill=.064, depth=.078;
    box(x,y,z-.058,w,ht,.045,bright?'#c1b596':'#455451',bright?paper:darkGlass);
    for(const u of [-1,1])box(x+u*w*.5,y,z,.065,ht+.09,depth,tone);
    for(const v of [-1,1])box(x,y+v*ht*.5,z,w+.115,sill,depth+.024,tone);
    box(x,y-ht*.5-.05,z+.018,w+.23,.078,.175,'#8b8571',stone);
    const leaves=Math.max(2,Math.round(w/.43)),pitch=w/leaves;
    const bar=(ax,ay,bx,by,r=.024)=>rod([x+ax,y+ay,z+.018],[x+bx,y+by,z+.018],r,tone);
    for(let j=0;j<leaves;j++){
      const u=(j+.5)*pitch-w*.5;
      if(j)box(x+u-pitch*.5,y,z+.004,.044,ht,.071,tone);
      if(pattern===1){
        box(x+u,y-.08*ht,z+.019,.025,ht*.72,.032,tone);
        for(const v of [-.30,-.19,.19,.30])box(x+u,y+v*ht,z+.025,pitch,.022,.031,tone);
        for(const v of [-.31,.31]){
          bar(u-pitch*.38,v*ht,u,v*ht+ht*.099,.012);bar(u,v*ht+ht*.099,u+pitch*.38,v*ht,.012);
        }
      }else if(pattern===2){
        for(const v of [-1,1]){
          box(x+u+v*pitch*.23,y,z+.009,.023,ht-.08,.040,tone);
          box(x+u,y+v*ht*.33,z+.007,pitch,.026,.036,tone);
        }
        box(x+u,y,z+.020,pitch,.032,.036,tone);
      }else{
        const halfW=pitch*.45,halfH=ht*.165;
        for(const v of [-.66,0,.66]){
          const cy=v*ht*.50;
          bar(u-halfW,cy,u,cy+halfH,.014);bar(u,cy+halfH,u+halfW,cy,.014);
          bar(u+halfW,cy,u,cy-halfH,.014);bar(u,cy-halfH,u-halfW,cy,.014);
        }
      }
    }
  }
  function door(x,z,w,ht,open=false){
    const col=pick(woodTones);
    box(x,ht*.52+.10,z-.15,w,ht+.04,.065,'#323a34',interior);
    for(const s of [-1,1]){
      box(x+s*(w*.5+.04),ht*.50+.12,z,.11,ht+.14,.14,'#58402f');
      const hinge=x+s*w*.49,turn=open?s*.64:s*.008;
      frame(hinge,.14,z-.008,turn,()=>{
        const mid=-s*w*.24;
        box(mid,ht*.49,0,w*.49-.012,ht*.98,.075,col);
        for(let k=0;k<3;k++){
          const px=mid+(k-1)*w*.14;
          box(px,ht*.48,.044,.012,ht*.93,.014,'#493b30');
        }
        for(const frac of [.13,.58,.89])box(mid,frac*ht,.056,w*.46,.046,.019,'#86684e');
        const knob=h.mat(0xb0a177,{metalness:.38,roughness:.48});
        if(!door.ring)door.ring=new T.TorusGeometry(.039,.009,7,13);
        place(door.ring,knob,0xffffff,-s*w*.39,ht*.52,.069,1,1,1);
      });
    }
    box(x,ht+.19,z,w+.31,.13,.19,'#67513d');box(x,.08,z+.08,w+.31,.16,.40,'#8e958c',stone);
  }
  function brackets(x,y,z){
    for(const s of [-1,1]){
      rod([x,y-.36,z-.045],[x+s*.28,y-.065,z+.02],.036,'#6c5135');
      box(x+s*.10,y-.09,z,.27,.064,.13,'#896946');
    }
  }
  function awning(cx,z,y,width,run,posts=3,carvedFeet=false){
    roofPlane(cx,z+run,y,width,run,.30,false,.43);
    box(cx,y-.15,z+run-.11,width+.033,.12,.14,'#604a36');
    for(let j=0;j<posts;j++){
      const xx=cx-width*.46+j*(width*.92)/(posts-1);
      if(!carvedFeet){
        drum(xx,.145,z+run-.14,.142,.22,'#8d9286',stone,8);
        drum(xx,.28,z+run-.14,.12,.085,'#787e74',stone,8);
      }
      rod([xx,.30,z+run-.14],[xx,y-.12,z+run-.14],.076,'#73533b');
      brackets(xx,y-.14,z+run-.14);
    }
  }
  function stonePlinth(w,depth){
    box(0,.105,-depth*.50,w+.08,.21,depth+.08,'#69716c',stone);
    for(const side of [0,-depth]){
      const blocks=Math.ceil(w/.76),bw=w/blocks;
      for(let j=0;j<blocks;j++){
        box(-w/2+(j+.5)*bw,.145,side+(side===0?.035:-.035),bw-.014,.217,.094,pick(brickTones),stone);
      }
    }
  }
  // Local brick islands are concentrated at worn wall corners, with varied mortar joints.
  function patchedWall(x,y,z,w,ht,side=0){
    frame(x,y,z,side,()=>{
      const rows=Math.max(2,Math.round(ht/.118));
      for(let j=0;j<rows;j++){
        const len=w*(1-j/(rows+1))*(.78+rand()*.20),n=Math.ceil(len/.295);
        for(let k=0;k<n;k++){
          const bw=Math.min(.293,len-k*.295);if(bw<.07)continue;
          box(-w*.5+k*.295+bw*.5+j%2*.075,.059+j*.119,.004,bw-.01,.102,.010,pick(brickTones),stone);
        }
      }
    });
  }
  function upperFront(w,low,eave,kind,tone){
    const n=Math.max(2,Math.round(w/1.51)),bay=(w-.24)/n;
    const winH=Math.min(1.20,eave-low-.44),center=low+(eave-low)*.51;
    box(0,low+(center-winH*.5-low)*.5,-.08,w,Math.max(.12,center-winH*.5-low),.16,tone,lime);
    box(0,(eave+center+winH*.5)*.50,-.08,w,Math.max(.13,eave-center-winH*.5),.16,tone,lime);
    for(let j=0;j<=n;j++){
      const x=-n*bay*.5+j*bay;
      box(x,center,-.08,j===0||j===n?.285:.38,winH+.02,.16,tone,lime);
      if(j===n)break;
      lattice(x+.5*bay,center,.01,bay-.34,winH,kind%3,pick(woodTones),j%4===0);
    }
    box(0,low-.018,.026,w+.10,.118,.14,'#655341');
  }
  function sideWindow(w,depth,eave,side,pattern){
    const x=side*(w*.5+.008),z=-depth*(side>0?.34:.64);
    frame(x,0,z,side*PI*.50,()=>{
      const cy=eave>4?eave-1.03:eave*.6;
      lattice(0,cy,0,1.04,eave>4?1.12:.79,pattern%3,'#65523d');
      if(eave>4.3)lattice(.22,1.30,.008,.66,.72,2,'#67513e');
    });
  }
  function balcony(w,low){
    const span=w*.79,z=.62;
    box(0,low-.07,z*.50,span,.15,z+.10,'#77614a');
    for(let x=-span*.47;x<span*.5;x+=.19)box(x,low-.07,z*.52,.025,.135,z,'#584432');
    box(0,low+.49,z,span,.071,.078,'#765337');
    for(let j=0,n=Math.ceil(span/.19);j<=n;j++)box(-span*.50+j*span/n,low+.255,z,.034,.45,.046,'#6e503a');
    for(const s of [-1,1]){
      box(s*span*.5,low+.26,z,.08,.60,.09,'#674a36');
      box(s*span*.5,low+.49,z*.50,.076,.071,z,'#765337');
      rod([s*span*.37,low-.46,-.01],[s*span*.37,low-.13,z-.05],.055,'#604936');
    }
  }
  function stools(x,y,z,count){
    for(let j=0;j<count;j++){
      const a=TAU*j/count+.41,px=x+.68*Math.cos(a),pz=z+.48*Math.sin(a);
      box(px,y+.37,pz,.34,.075,.28,'#896846');
      for(const sr of [-1,1])for(const sc of [-1,1])rod([px+sr*.13,y+.005,pz+sc*.10],[px+sr*.105,y+.35,pz+sc*.08],.023,'#73573e');
    }
  }
  const teaGreen=['#a2ada0','#c1bd98','#b4c3b2','#b2b39c'],teaBrown=['#684f3e','#79604a','#705044'];
  const cupRim=new T.TorusGeometry(1,.030,6,32);
  const cupFoot=lathe([[.19,0],[.30,0],[.332,.011],[.333,.033],[.309,.048],[.294,.075]],30);
  const teapotBody=lathe([[0,0],[.36,0],[.39,.045],[.34,.078],[.46,.143],[.53,.28],[.49,.46],[.37,.54],[.29,.55],[.28,.58],[.23,.58]],32);
  const teapotLid=lathe([[0,0],[.30,0],[.31,.021],[.28,.043],[.18,.089],[.067,.096],[.045,.13],[.071,.158],[.038,.178],[0,.18]],28);
  const handle=new T.TubeGeometry(new T.CatmullRomCurve3([
    new T.Vector3(.40,.17,0),new T.Vector3(.66,.15,0),new T.Vector3(.75,.27,0),
    new T.Vector3(.72,.46,0),new T.Vector3(.62,.55,0),new T.Vector3(.40,.48,0)]),15,.047,8,false);
  function spout(){
    const p=[],indices=[],uv=[],slices=12,n=10;
    for(let inside=0;inside<2;inside++)for(let j=0;j<=slices;j++){
      const t=j/slices,xx=-.36-.48*t,yy=.245+.11*t+.31*t*t;
      const slope=(.11+.62*t)/.48,k=1/Math.sqrt(1+slope*slope);
      const r=(.133-.062*t)*(inside?.72:1);
      for(let i=0;i<=n;i++){
        const a=TAU*i/n;p.push(xx+Math.sin(a)*k*slope*r,yy+Math.sin(a)*k*r,Math.cos(a)*r);uv.push(i/n,t);
      }
    }
    const layer=(slices+1)*(n+1);
    for(let j=0;j<slices;j++)for(let i=0;i<n;i++){
      const a=j*(n+1)+i,b=a+n+1,c=b+1,d=a+1;
      indices.push(a,d,b,d,c,b,a+layer,b+layer,d+layer,d+layer,b+layer,c+layer);
    }
    for(let i=0;i<n;i++){const a=slices*(n+1)+i;indices.push(a,a+layer,a+1,a+1,a+layer,a+layer+1);}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(indices);g.computeVertexNormals();return g;
  }
  const spoutGeo=spout(),teaLiquid=m({roughness:.16,metalness:.04});
  const earthenware=m({roughness:.44,map:clayMap}),wareGlaze=m({roughness:.19,metalness:.075});
  function potSet(x,y,z,s,ang,col){
    frame(x,y,z,ang,()=>{
      for(const geo of [teapotBody,handle,spoutGeo])place(geo,earthenware,col,0,0,0,s,s,s);
      place(teapotLid,earthenware,col,0,s*.571,0,s,s,s);
    });
  }
  function cup(x,y,z,r,ht,col,filled){
    place(cupFoot,wareGlaze,'#7e8e7d',x,y,z,r,ht,r);
    y+=ht*.048;
    place(bowl,wareGlaze,col,x,y,z,r,ht,r);
    place(cupRim,pottery,'#65786f',x,y+ht*.952,z,r,r,r,PI*.5);
    place(cupRim,wareGlaze,'#788c82',x,y+ht*.28,z,r*.61,r*.61,r*.61,PI*.5);
    if(filled)drum(x,y+ht*.726,z,r*.856,.0034,'#8a632e',teaLiquid,28);
  }
  const chinaMap=painted(512,(g,n)=>{
    g.fillStyle='#d8ddce';g.fillRect(0,0,n,n);
    for(const [y,weight] of [[52,4],[64,2],[100,2],[403,3],[421,6],[465,3]]){
      g.fillStyle='#506c7a';g.fillRect(0,y,n,weight);
    }
    for(let j=-1;j<=8;j++){
      const x=j*64,cy=j%2?246:260;
      g.strokeStyle='#506e80';g.lineWidth=4;g.beginPath();g.moveTo(x-34,cy+13);
      g.bezierCurveTo(x-8,cy-23,x+13,cy+26,x+34,cy-12);g.stroke();
      for(let k=0;k<5;k++){
        const a=k*TAU/5;g.fillStyle=k%2?'#5e8293':'#718f9a';
        g.beginPath();g.ellipse(x+11*Math.cos(a),cy+13*Math.sin(a),5.8,11,a+PI*.5,0,TAU);g.fill();
      }
      g.beginPath();g.arc(x,cy,4,0,TAU);g.fillStyle='#476577';g.fill();
      for(const s of [-1,1]){g.beginPath();g.ellipse(x+s*23,cy-21,3.5,11,s*.71,0,TAU);g.fill();}
    }
  });
  const paintedChina=m({map:chinaMap,roughness:.23,metalness:.035});
  const caddy=lathe([[.54,0],[.79,.019],[.88,.074],[.91,.11],[.91,.64],[.865,.70],[.54,.78],[.54,.86]],8);
  const caddyCap=lathe([[.51,0],[.58,.025],[.59,.082],[.54,.106],[0,.11]],24);
  const saucer=lathe([[0,0],[.44,0],[.45,.14],[.54,.19],[.91,.46],[1,.77],[.98,.88],[.91,.91],[.56,.50],[.35,.34],[0,.32]],40);
  const gaiwanLid=lathe([[0,.035],[.56,.024],[.8,0],[.93,.015],[.92,.065],[.74,.133],[.51,.28],[.25,.35],
    [.14,.36],[.13,.5],[.224,.61],[.232,.70],[.16,.69],[.105,.60],[0,.58]],44);
  function liddedBowl(x,y,z,r,yaw){
    frame(x,y,z,yaw,()=>{
      place(saucer,paintedChina,0xffffff,0,0,0,r*1.34,r*.24,r*1.34);
      place(bowl,paintedChina,0xffffff,0,r*.0768,0,r,r*.82,r);
      place(cupRim,wareGlaze,'#546e80',0,r*.86,0,r*.989,r*.989,r*.82,PI*.5);
      drum(0,r*.745,0,r*.868,.003,'#906a39',teaLiquid,32);
      place(gaiwanLid,paintedChina,'#f0f1e8',r*.078,r*.815,0,r,r*.87,r,0,0,-.115);
    });
  }
  const copper=m({map:clayMap,roughness:.36,metalness:.51});
  const kettleBody=lathe([[.12,0],[.34,0],[.39,.028],[.41,.076],[.465,.14],[.49,.24],[.485,.35],
    [.464,.42],[.405,.48],[.349,.51],[.31,.56],[.30,.60],[.281,.617],[.248,.604]],48);
  const kettleShoe=lathe([[.20,0],[.344,0],[.36,.009],[.361,.024],[.35,.041],[.333,.054]],48);
  const bailCurve=new T.CatmullRomCurve3([[-.412,.412,0],[-.48,.52,0],[-.43,.81,0],[-.25,.982,0],
    [0,1.03,0],[.25,.982,0],[.43,.81,0],[.48,.52,0],[.412,.412,0]].map(p=>new T.Vector3(...p)));
  const kettleBail=new T.TubeGeometry(bailCurve,56,.033,9,false);
  const bindHoop=new T.TorusGeometry(.034,.0057,6,13);
  function teaKettle(x,y,z,s){
    place(kettleShoe,copper,'#79563e',x,y,z,s,s,s);
    frame(x,y+.035*s,z,-.12,()=>{
      place(kettleBody,copper,'#a57551',0,0,0,s,s,s);
      place(spoutGeo,copper,'#af7952',0,.015*s,0,s,s,s);
      place(teapotLid,copper,'#b28e66',0,.602*s,0,s*.94,s*.91,s*.94);
      for(const [v,r] of [[.073,.401],[.105,.439],[.484,.403]])
        place(cupRim,copper,'#8a644d',0,s*v,0,s*r,s*r,s*.65*r,PI*.5);
      for(const side of [-1,1]){
        place(leaf,brass,'#796951',side*.414*s,.429*s,0,.058*s,.096*s,.050*s);
        rod([side*.41*s,.441*s,0],[side*.464*s,.441*s,0],.024*s,'#b79b6d',brass);
      }
      place(kettleBail,brass,'#4e493b',0,0,0,s,s,s);
      const normal=new T.Vector3(0,0,1),rotation=new T.Quaternion();
      for(let j=0;j<27;j++){
        const t=.30+j*.4/26,p=bailCurve.getPointAt(t);rotation.setFromUnitVectors(normal,bailCurve.getTangentAt(t));
        place(bindHoop,timber,j%3?'#a88657':'#846e49',s*p.x,s*p.y,s*p.z,s,s,s,0,0,0,rotation);
      }
    });
  }
  // The framed-panel doors sit behind their rails, leaving real reveals around
  // each panel. The small round wooden pegs end flush with the stiles.
  function panelFront(x,y,z,w,ht,tone){
    box(x,y,z,w,ht,.035,'#5f493a');
    box(x,y,z+.021,w-.11,ht-.11,.026,tone);
    for(const side of [-1,1]){
      box(x+side*(w*.5-.022),y,z+.032,.044,ht,.047,'#6a503a');
      box(x,y+side*(ht*.5-.025),z+.033,w-.082,.05,.046,'#795b41');
      box(x+side*(w*.5-.061),y,z+.044,.014,ht-.11,.016,'#937353');
      box(x,y+side*(ht*.5-.063),z+.044,w-.12,.014,.016,'#8a6d51');
      for(const t of [-1,1])rod([x+side*(w*.5-.023),y+t*(ht*.5-.025),z+.053],
        [x+side*(w*.5-.023),y+t*(ht*.5-.025),z+.059],.0055,'#ac8d67');
    }
  }
  function serviceCounter(cx,w){
    const across=w*.36;
    for(let j=0;j<3;j++){
      const x=cx+(j-1)*across/3;
      panelFront(x,.458,-.343,across/3-.018,.406,j===1?'#896b50':'#806247');
      box(x,.588,-.272,.052,.047,.012,'#82704c',brass);
      place(cupRim,brass,'#a68c63',x,.55,-.26,.033,.039,.041);
    }
    box(cx,.70,-.311,across+.024,.036,.042,'#8f7152');
    // Removable bamboo slats let rinse water drain into the lacquer drip tray.
    const width=across*.86,x=cx-.045,z=-.414;
    box(x,.8165,z,width,.023,.522,'#624a36');
    for(const side of [-1,1]){
      box(x+side*(width*.5-.014),.843,z,.026,.045,.526,'#846343');
      box(x,.843,z+side*.249,width-.043,.045,.026,'#90704c');
    }
    for(const dz of [-.17,.17])box(x,.82975,z+dz,width-.045,.0035,.051,'#72583b');
    for(let i=0;i<34;i++)box(x-width*.478+(i+.5)*width*.956/34,.841,z,width*.956/34-.006,.019,.464,'#987e59');
    const top=.841+.019*.5;
    contact(cx-.69,top,-.416,.318,.29);liddedBowl(cx-.69,top,-.416,.137,.25);
    contact(cx-.24,top,-.51,.47,.435);teaKettle(cx-.24,top,-.51,.40);
    for(let i=0;i<3;i++){
      const x=cx+.12+i*.205;contact(x,top,-.31,.122,.110);cup(x,top,-.31,.074,.061,kettleCupColor(i),i!==2);
    }
  }
  function teaWindow(x,width,bright){
    const cy=1.48,ht=.92,z=.053,across=width/2,wood='#624835';
    box(x,cy,z-.055,width,ht,.041,bright?'#c6bb9d':'#53635e',bright?paper:darkGlass);
    for(let j=0;j<2;j++){
      const u=x+(j-.5)*across;
      for(const s of [-1,1]){
        box(u+s*(across/2-.016),cy,z,.031,ht,.055,wood);
        box(u,cy+s*.432,z,across,.048,.062,wood);
        box(u,cy+s*.259,z+.008,across-.028,.034,.052,wood);
        for(const q of [-1,1]){
          const ex=u+q*(across*.5-.07),ey=cy+s*.344;
          box(ex,ey,z+.017,.018,.123,.039,wood);
          box(ex-q*.039,ey+s*.052,z+.017,.087,.017,.039,wood);
          box(ex-q*.074,ey+s*.024,z+.017,.017,.063,.039,wood);
        }
      }
      for(const q of [-1,1]){
        box(u+q*across*.19,cy,z+.004,.020,.491,.051,wood);
        box(u,cy+q*.166,z+.012,across-.032,.021,.045,wood);
      }
      // Four mitred rails form a central lozenge over the pierced lattice.
      for(const a of [-1,1])for(const b of [-1,1])
        rod([u+a*.124,cy,z+.034],[u,cy+b*.158,z+.034],.012,'#816447');
      panelFront(u,.618,z-.003,across-.021,.68,j?'#79614b':'#866a4f');
    }
    box(x,cy-.51,z+.017,width+.20,.073,.19,'#99917c',stone);
    box(x,cy+.492,z+.01,width+.11,.083,.12,'#70543d');
  }
  const footCarving=lathe([[.76,0],[.90,.033],[.96,.072],[.96,.16],[.85,.23],[.81,.29],[.82,.34],
    [.91,.40],[.93,.52],[.87,.62],[.76,.70],[.69,.88],[.72,.92],[.72,.99]],32);
  function teaColonnade(w,reach){
    const width=w-.13,z=reach-.14;
    for(let j=0;j<4;j++){
      const x=(-.46+j*.92/3)*width;
      place(footCarving,stone,'#929382',x,.016,z,.165,.325,.165);
      for(const y of [2.187,2.236,2.266])drum(x,y,z,.080+(y-2.18)*.13,.014,'#a47f51',timber,24);
    }
    for(const side of [-1,1]){
      box(side*.998,2.32,reach+.001,.114,.397,.025,'#715540');
      for(const y of [2.15,2.49]){
        const x=side*.963;
        box(x,y,reach+.007,.117,.014,.014,'#bea574',brass);
        box(x+side*.052,y+(y<2.3?.03:-.03),reach+.007,.014,.070,.014,'#bea574',brass);
        rod([x+side*.042,y,reach+.008],[x+side*.042,y,reach+.025],.008,'#bca477',brass);
      }
    }
  }
  // A waxy camellia blade has a folded midrib, shallow serrations and a point.
  // The same profile also makes a softer, wider and slightly cupped petal.
  function blade(petal){
    const pos=[],uv=[],idx=[],along=petal?13:26;
    for(let j=0;j<=along;j++){
      const t=j/along,round=Math.max(0,Math.sin(PI*t))**(petal?.48:.82);
      const width=(petal?.44:.212)*(.015+round)*(petal?.56+.67*t:1)*(petal||j%2===0?1:.94);
      for(let k=0;k<7;k++){
        const u=(k-3)/3;
        const bend=petal?.24*t*t+.13*u*u*round:.042*Math.sin(t*PI*1.5)-.041*u*u*round;
        pos.push(u*width,t,bend);uv.push((u+1)/2,t);
      }
    }
    for(let j=0;j<along;j++)for(let k=0;k<6;k++){
      const a=j*7+k;idx.push(a,a+1,a+7,a+1,a+8,a+7);
    }
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();return g;
  }
  const leafVeins=painted(192,(g,n)=>{
    g.fillStyle='#a5b994';g.fillRect(0,0,n,n);
    g.strokeStyle='#dae0b8';g.lineWidth=3;g.beginPath();g.moveTo(n*.5,0);g.lineTo(n*.5,n);g.stroke();
    g.strokeStyle='#bccbac';g.lineWidth=1.1;
    for(let j=0;j<9;j++)for(const s of [-1,1]){
      const y=(j+.65)*n/9;g.beginPath();g.moveTo(n*.5,y);g.quadraticCurveTo(n*(.5+s*.23),y-7,n*(.5+s*.49),y-21);g.stroke();
    }
  });
  const foliage=m({map:leafVeins,side:T.DoubleSide,roughness:.47}),floral=m({side:T.DoubleSide,roughness:.79});
  const teaLeaf=blade(false),flowerPetal=blade(true);
  function camellia(x,z,size){
    place(pot,pottery,'#887660',x,.018,z,size,size*.84,size);
    const soil=.018+size*.665;
    drum(x,soil,z,size*.774,.021,'#473e2d',unglazed,32);
    for(const [level,r] of [[.22,.69],[.73,.915]])place(cupRim,pottery,'#685e49',x,.018+level*size*.84,z,size*r,size*r,size*.49,PI*.5);
    const polar=(origin,angle,r,dy)=>origin.clone().add(new T.Vector3(Math.sin(angle)*r,dy,Math.cos(angle)*r));
    const root=new T.Vector3(x,soil,z),q=new T.Quaternion(),basis=new T.Matrix4();
    const tints=['#558053','#53774a','#67824f','#5a8052','#6b8757'];
    for(let b=0;b<7;b++){
      const angle=b*2.399+x*.63;
      const crotch=polar(root,angle,.14*size,size*(.25+.018*b));
      const elbow=polar(crotch,angle+.15,size*(.24+.04*(b%2)),size*(.36+.05*(b%3)));
      const end=polar(elbow,angle-.21,size*.29,size*(.16+.045*(b%3)));
      rod(root.toArray(),crotch.toArray(),size*.045,'#635641');
      rod(crotch.toArray(),elbow.toArray(),size*.022,'#786344');
      rod(elbow.toArray(),end.toArray(),size*.012,'#806b4f');
      for(let l=0;l<8;l++){
        const origin=l<5?crotch.clone().lerp(elbow,.20+.18*l):elbow.clone().lerp(end,.16+.38*(l-5));
        const a=angle+(l%2?-1:1)*(.52+.19*(l%3)),elevation=.14+.13*((l+b)%5);
        const dir=new T.Vector3(Math.sin(a),elevation,Math.cos(a)).normalize();
        const side=new T.Vector3(-Math.cos(a),0,Math.sin(a));
        q.setFromRotationMatrix(basis.makeBasis(side,dir,side.clone().cross(dir)));
        const len=size*(.28+.027*((l+3*b)%4));
        place(teaLeaf,foliage,tints[(l+b)%5],origin.x,origin.y,origin.z,len,len,len,0,0,0,q);
      }
      if(b%3===0)frame(end.x,end.y,end.z,angle*.51,()=>{
        const r=size*.147;
        for(let layer=0;layer<2;layer++)for(let j=0;j<(layer?6:8);j++){
          const a=j*TAU/(layer?6:8)+layer*.39,s=r*(layer?.74:1);
          place(flowerPetal,floral,layer?'#ecd9b5':j%2?'#ddd0b1':'#e7d8b8',0,0,layer*.011,s,s,s,0,0,a);
        }
        for(let j=0;j<7;j++){const a=j*TAU/7;place(leaf,unglazed,'#bb905a',Math.sin(a)*r*.14,Math.cos(a)*r*.14,r*.27,r*.07,r*.08,r*.10);}
      });
    }
  }
  function shopInside(w,d,style){
    const tea=style==='tea',back=tea?-d*.57:-d+.23,cy=1.27;
    box(0,.175,-d*.47,w-.14,.09,d*.92,'#756d58',timber);
    if(tea){
      const count=15,bw=(w-.18)/count;
      for(let j=0;j<count;j++)box(-w*.5+.09+(j+.5)*bw,.218,back*.48,bw-.008,.022,Math.abs(back)*.96,
        ['#7c7360','#8c8169','#847965','#776f61'][j%4],timber);
      box(0,2.39,back*.48,w-.12,.12,Math.abs(back)*1.09,'#534334');
      for(let u=-w*.44;u<w*.48;u+=.66)box(u,2.29,back*.48,.062,.14,Math.abs(back)*1.06,'#5d4936');
    }
    box(0,cy,back-.03,w-.17,2.25,.12,tea?'#706047':'#a99674',tea?timber:lime);
    for(const side of [-1,1])box(side*(w*.5-.16),cy,-d*.50,.11,2.22,d-.1,'#ac9d80',lime);
    const shelfZ=back+.38;
    if(tea){
      for(let j=0;j<24;j++)box(-w*.48+(j+.5)*w*.96/24,1.28,back+.048,w*.96/24-.009,2.11,.040,
        ['#78654d','#796247','#6f5c44','#7f6c55'][j%4],timber);
      box(0,.42,shelfZ,w*.85,.42,.44,'#5e4936');
      for(let j=0;j<8;j++){
        const u=(-.37+j*.104)*w;
        box(u,.415,shelfZ+.225,w*.098,.32,.039,'#806345');box(u,.48,shelfZ+.257,.053,.022,.018,'#b29969',brass);
      }
      for(const x of [-.4,-.15,.12,.4])box(x*w,1.39,shelfZ-.11,.093,1.78,.31,'#574430');
    }
    for(const v of [.56,1.12,1.7]){
      box(0,v,shelfZ,w*.78,.095,.4,'#604733');
      const ledge=v+.095*.5;
      for(let k=0;k<Math.round(w*1.56);k++){
        const px=-w*.34+k*.43,sz=range(.10,.15),sh=range(.18,.32);
        if(tea)contact(px,ledge,shelfZ+.033,sz*2.26,sz*1.96);
        if(tea && (k+Math.round(v*10))%4===0){
          const n=(k%3)+2;
          for(let q=0;q<n;q++)cup(px,ledge+q*.028,shelfZ+.045,.109,.065,'#869d89',q===n-1);
        }else if(tea && (k+Math.floor(v*3))%5===1)potSet(px,ledge,shelfZ+.025,.25,k*.46,'#7c543d');
        else if(tea && (k+Math.floor(v*5))%4===1){
          const body=.275+(k%3)*.021;
          place(caddy,paintedChina,'#e1e6d6',px,ledge,shelfZ+.030,body*.52,body,body*.52,0,.13);
          place(caddyCap,brass,'#968363',px,ledge+body*.845,shelfZ+.030,body*.52,body,body*.52);
        }
        else{
          const shade=tea?pick(k%3?['#7e6650','#776c4e','#687951','#86978a']:['#5f6150','#856950']):pick(k%2?teaGreen:teaBrown);
          place(wineJar,pottery,shade,px,ledge,shelfZ+.02,sz,sh,sz);
          if(tea)drum(px,ledge+sh*1.056,shelfZ+.02,sz*.54,.024,k%2?'#9d8762':'#645b45',timber,16);
        }
      }
    }
    const cx=w*.21;
    box(cx,.76,-.45,w*.38,.09,.67,'#896c4c');
    box(cx,.47,-.55,w*.36,.54,.39,'#674d36');
    if(tea)serviceCounter(cx,w);
    else for(let i=0;i<4;i++){
      const px=cx-w*.14+i*.25;
      place(bowl,pottery,pick(teaGreen),px,.814,-.32,.095,.066,.095);
      if(i%2===0)place(wineJar,pottery,'#89603b',px,.82,-.57,.115,.153,.115);
    }
    if(style==='tea'){
      const tx=-w*.20;
      box(tx,.76,-.69,.95,.075,.64,'#856649');
      for(const a of [-1,1])for(const b of [-1,1])box(tx+a*.36,.45,-.69+b*.20,.056,.63,.056,'#66503a');
      stools(tx,.21,-.92,3);
      const trayTop=.76+.075*.5+.027;
      box(tx,trayTop-.027*.5,-.69,.76,.027,.42,'#674b32');
      for(const u of [-.24,.22]){
        contact(tx+u,trayTop,-.60,.131,.12);cup(tx+u,trayTop,-.60,.09,.061,'#829b8b',true);
      }
      contact(tx,trayTop,-.76,.33,.29);potSet(tx,trayTop,-.76,.343,.24,'#815337');
    }
  }
  function kettleCupColor(i){return ['#81978b','#8ba39b','#687e73','#95a492'][i%4];}
  function wovenBlind(x,y,z,w,len){
    box(x,y-len*.5,z,w,len,.033,'#a38c61',timber);
    const count=Math.floor(len/.046);
    for(let j=0;j<count;j++)box(x,y-j*.046,z+.015,w,.015,.028,j%3?'#b29b70':'#88734e',timber);
    for(const u of [-.37,.37])box(x+u*w,y-len*.51,z+.04,.017,len*1.03,.012,'#6a5943');
    rod([x-w*.51,y-len,z+.01],[x+w*.51,y-len,z+.01],.043,'#9b815b');
  }
  const calico=painted(256,(g,n)=>{
    grain(g,n,232,22);
    for(let row=-1;row<7;row++)for(let k=-1;k<7;k++){
      const x=(k+.5*(row%2))*48,y=row*43;
      g.strokeStyle='rgba(68,91,86,.53)';g.lineWidth=1.5;
      for(let j=0;j<5;j++){
        const a=j*TAU/5;
        g.beginPath();g.ellipse(x+5*Math.cos(a),y+5*Math.sin(a),3.1,1.8,a,0,TAU);g.stroke();
      }
      g.fillStyle='rgba(80,95,80,.50)';g.fillRect(x-1.8,y-1.8,3.6,3.6);
    }
  });
  const cotton=m({roughness:.94,map:calico,side:T.DoubleSide});
  const cloth=new T.PlaneGeometry(1,1,16,8);
  for(let i=0,p=cloth.attributes.position;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),t=.5-y;
    p.setZ(i,.026*Math.cos(x*28+t*.84)+.035*t*t);
    p.setY(i,y-.058*(.25-x*x)-.039*(t*t)*Math.cos(x*10+.5));
  }
  cloth.computeVertexNormals();
  const bambooRim=new T.TorusGeometry(1,.046,6,36);
  const bambooWire=new T.TorusGeometry(1,.019,5,36);
  const reed=m({roughness:.73,map:grainMap});
  function sieve(x,y,z,r,angle){
    frame(x,y,z,angle,()=>{
      place(bambooRim,reed,'#ad8d56',0,0,0,r,r,r);
      place(bambooWire,reed,'#947344',0,0,.003,r*.935,r*.935,r*.935);
      for(let j=-7;j<=7;j++){
        const k=j/8,edge=Math.sqrt(1-k*k)*r*.94,px=k*r*.94;
        box(px,0,0,.0095,edge*2,.008,j%2?'#ac905d':'#927546',reed);
        box(0,px,.004,edge*2,.010,.007,j%2?'#a28653':'#bba16d',reed);
      }
    });
  }
  function shutter(x,y,z,w,ht,angle){
    frame(x,y,z,angle,()=>{
      box(w*.5,0,0,w,ht,.065,'#6d5741');
      for(let j=1;j<=4;j++)box(w*j/5,0,.035,.013,ht-.035,.012,'#554838');
      for(const s of [-1,1])box(w*.5,s*ht*.31,.058,w*.90,.051,.032,'#836c4f');
    });
  }
  function rearLane(w,i){
    const cream='#ddd4bc',jade='#718782',mid='#a88a62';
    if(i===6){
      // A shaded washstand and a bamboo pole with folded block-printed cloth.
      const ax=.12*w;
      awning(ax,0,1.98,2.27,.69,2);
      box(ax,.79,.35,1.63,.087,.46,'#82745d');
      for(const side of [-1,1])box(ax+side*.64,.38,.36,.086,.76,.27,'#78654b');
      place(bowl,pottery,'#748a7c',ax-.33,.839,.29,.25,.157,.25);
      place(wineJar,pottery,'#706448',ax+.31,.837,.26,.12,.24,.12);
      sieve(ax+.49,1.12,.098,.245,-.13);
      const x0=-w*.47,x1=w*.02;
      for(const xx of [x0,x1])rod([xx,1.88,.01],[xx,2.22,.77],.027,'#8b7350');
      rod([x0-.11,2.21,.74],[x1+.12,2.21,.74],.030,'#a38d5f');
      for(const [frac,sw,ht,col,mat] of [[.19,.57,.81,jade,cotton],[.51,.61,.59,cream,silk],[.8,.45,.73,'#60797c',cotton]]){
        const xx=x0+(x1-x0)*frac;
        place(cloth,mat,col,xx,2.20-ht*.5,.746,sw,ht,1);
        for(const sign of [-1,1])box(xx+sign*sw*.37,2.196,.754,.018,.063,.027,'#786744');
      }
      shutter(w*.23+.55,1.32,.072,.43,.78,.58);
    }else if(i===7){
      // Split kindling under the sill, a low chopping block and a braced reed screen.
      const xx=w*.20;
      for(const side of [-1,1])box(xx+side*.66,.26,.44,.078,.52,.40,'#665a43');
      box(xx,.075,.44,1.42,.080,.42,'#786446');
      for(let j=0;j<4;j++)for(let k=0;k<8-j;k++){
        const px=xx+(k-(7-j)*.5)*.157,yy=.15+j*.099,zz=.41;
        rod([px+.014,yy,zz-.20],[px,yy+.009,zz+.22],.068,pick(['#94774e','#79654c','#ac8d62','#8c6c46']));
      }
      drum(-w*.395,.14,.55,.20,.28,'#7b6950',timber,15);
      sieve(w*.365,1.33,.10,.34,-.14);wovenBlind(-w*.227,2.04,.112,.78,.42);
      for(let j=0;j<4;j++)rod([w*.05+j*.056,.024,.49],[w*.04+j*.046,1.32+j*.10,.047],.021,'#a08863');
    }else{
      const xx=w*.18;
      shutter(xx-.44,1.34,.065,.37,.74,PI-.38);
      shutter(xx+.62,1.34,.065,.37,.74,.50);
      box(xx,.78,.24,1.42,.09,.47,'#8f7c5a');
      for(const s of [-1,1])rod([xx+s*.54,.42,.045],[xx+s*.54,.74,.40],.047,'#63553e');
      sieve(xx+.42,1.075,.18,.26,-.13);
      for(let k=0;k<3;k++)place(wineJar,pottery,pick(['#657765','#786447','#787765']),xx-.54+k*.24,.834,.25,.103,.18,.103);
      const pole=w*.38;
      rod([pole,.035,.48],[pole-.12,1.59,.068],.024,'#99805c');
      for(let k=0;k<13;k++)rod([pole-.021,.33,.40],[pole-.11+k*.018,.024,.47],.009,'#a58e63');
      place(wineJar,pottery,'#696853',-w*.40,.02,.52,.20,.32,.20);
    }
    // Course variation below the sash is also visible on the alley-facing wall.
    patchedWall(w*.38,.225,.017,.65,.53);
  }
  function lowerFront(w,d,style,tone,num){
    const shop=['tea','grain','bakery','dyer'].includes(style),entrance=shop?w*.34:Math.min(1.13,w*.30);
    if(shop){
      const outer=w*.465,doorWidth=w*.58;
      for(const s of [-1,1]){
        const px=s*(outer+doorWidth*.5)*.50;
        box(px,1.32,-.11,outer-doorWidth*.5,2.32,.22,'#78624a');
        const ww=Math.max(.42,outer-doorWidth*.5-.13);
        if(style==='tea')teaWindow(px,ww,s<0);
        else lattice(px,1.46,.045,ww,.90,1,'#554332',s<0);
        box(s*outer,1.26,0,.105,2.27,.19,'#604833');
        box(s*doorWidth*.50,1.36,.01,.105,2.44,.17,'#6c5136');
      }
      box(0,2.41,-.048,w,.26,.20,'#5f4935');
      for(let j=0,n=Math.round(w/.4);j<n;j++)box(-w*.5+(j+.5)*w/n,2.42,.067,.022,.19,.018,'#866b49');
      shopInside(w,d,style);
      // Folding panels sit against the reveals during morning trade.
      for(const s of [-1,1])for(let j=0;j<2;j++)frame(s*(doorWidth*.5-.16),.20,-.035-j*.19,s*(.90+j*.12),()=>{
        box(0,1,0,.32,1.98,.066,j?'#805c40':'#85674e');
        for(const v of [.22,.67,1.51,1.82])box(0,v,.036,.29,.027,.013,'#594737');
        if(style==='tea'){
          panelFront(0,.43,.038,.283,.68,'#86674e');
          panelFront(0,1.39,.038,.283,.95,'#86674e');
          for(const yy of [.27,.91,1.76]){
            drum(s*.116,yy,.071,.012,.097,'#67604d',brass,14);
            box(s*.078,yy,.061,.078,.052,.013,'#776b53',brass);
          }
        }
      });
      box(0,.13,.079,doorWidth+.28,.12,.38,'#a19b88',stone);
    }else{
      for(const s of [-1,1]){
        const ww=(w-entrance)*.5+.02,xc=s*(entrance*.5+ww*.5);
        box(xc,1.34,-.085,ww,2.33,.17,tone,lime);
        if(ww>.80)lattice(xc,1.42,.020,Math.min(1.30,ww-.2),.81,num%3);
      }
      door(0,-.005,entrance,2.09,num%3===0);
      box(0,2.38,-.06,w,.22,.14,tone,lime);
      patchedWall(-w*.44,.24,.010,w*.15,.53);
    }
  }
  const profiles=[
    // x, facade z, width, depth, eave over floor, ridge rise, location, type
    [-17.38,-5.38,6.26,5.36,4.47,1.47,0,'home'],
    [-11.30,-5.18,5.34,5.70,3.12,1.34,0,'grain'],
    [-6.53,-5.53,3.62,5.50,4.50,1.26,0,'home'],
    [3.24,-5.28,6.02,5.66,4.99,1.50,0,'tea'],
    [9.14,-5.61,5.28,5.17,4.42,1.38,0,'dyer'],
    [16.05,-5.36,7.61,5.45,3.09,1.56,0,'bakery'],
    [-15.17,5.92,5.96,4.89,3.01,1.34,PI,'home'],
    [-9.55,6.21,4.30,4.64,2.87,1.28,PI,'grain'],
    [17.47,5.95,4.69,5.13,3.02,1.46,PI,'home']
  ];
  profiles.forEach(([cx,z,w,d,eave,rise,angle,type],i)=>{
    base.makeRotationY(angle);base.setPosition(cx,1.35,z);
    const wall=plasterTones[(i*3)%plasterTones.length],shop=type!=='home',two=eave>4,loft=2.53;
    const transverse=i===2 || i===8;
    const endTone=['#d5d2c2','#dedacc','#d1d1c2','#d8d6c7'][i%4];
    stonePlinth(w,d);
    box(0,eave*.5+.075,-d+.065,w,eave-.15,.16,wall,lime);
    box(0,eave-.16,-d*.50,w,.16,d,'#575344',timber);
    for(const u of [-1,1]){
      if(transverse)box(u*(w*.5-.0775),eave*.5,-d*.5,.155,eave,d,endTone,lime);
      else gable(u===-1?-w*.5:w*.5-.155,d,eave,rise,
        (i===0&&u===-1)||(i===4&&u===1)||(i===5&&u===1)||(i===6&&u===-1),endTone);
    }
    lowerFront(w,d,type,wall,i);
    if(two)upperFront(w,loft,eave,i,wall);
    else box(0,2.49+(eave-2.49)*.50,-.08,w,eave-2.49,.16,wall,lime);
    for(const s of [-1,1])sideWindow(w,d,eave,s,i);
    // Rear alley remains a complete elevation with a smaller service door,
    // shuttered windows, an exposed stone wash ledge and the occasional cistern.
    frame(0,0,-d,PI,()=>{
      door(-w*.22,.01,.78,1.86);
      lattice(w*.23,1.32,.020,Math.min(1.1,w*.30),.70,2,'#69503c');
      if(two)for(const s of [-1,1])lattice(s*w*.24,eave-.91,0,1.03,.88,1,'#715944',s===1);
      box(w*.27,.54,.21,.87,.10,.34,'#83867d',stone);
      place(wineJar,pottery,'#766758',w*.34,.12,.45,.235,.41,.235);
      patchedWall(-w*.39,.23,.015,w*.20,.56);
      if(i>=6)rearLane(w,i);
    });
    frame(transverse?w*.5:0,0,transverse?-d*.50:0,transverse?PI*.5:0,()=>{
      const width=transverse?d:w,depth=transverse?w:d,run=depth*.5+.405;
      if(transverse)for(const u of [-1,1])
        gable(u<0?-width*.5:width*.5-.155,depth,eave,rise,i===2&&u<0,endTone,eave-.025);
      roofPlane(0,.405,eave,width+.32,run,rise,false);
      roofPlane(0,-depth-.405,eave,width+.32,run,rise,true);
      const rN=Math.ceil((width+.31)/.365);
      box(0,eave+rise+.037,-depth*.5,width+.32,.13,.237,'#827f70',stone);
      for(let j=0;j<rN;j++){
        const pw=(width+.35)/rN,px=-(width+.35)*.5+(j+.5)*pw;
        place(ridgePiece,clay,pick(tileTones),px,eave+rise+.108,-depth*.50,.116,pw*1.03,.116,0,0,PI*.5);
      }
    });
    for(const s of [-1,1]){
      if(two && i%2===0){
        const gutter=w*.5*s;
        rod([gutter,eave-.27,.026],[gutter,.38,.026],.037,'#817f71',brass);
        rod([gutter,.38,.026],[gutter,.26,.16],.039,'#817f71',brass);
      }
    }
    if(shop){
      const awY=two?2.70:2.56,reach=type==='tea'?1.14:.81;
      awning(0,0,awY,w-.13,reach,w>6.7 || type==='tea'?4:3,type==='tea');
      const name={tea:'汀香茶馆',grain:'恒丰米行',bakery:'桂花糕坊',dyer:'青蓝染坊'}[type];
      plaque(name,0,awY-.38,reach-.059,type==='tea'?2.06:1.64,.42);
      lanternAt(-w*.39,awY-.23,reach-.06,.49,type==='bakery',type==='tea');
      if(type==='tea'){
        lanternAt(w*.39,awY-.23,reach-.06,.49,false,true);
        teaColonnade(w,reach);
        for(const sign of [-1,1]){
          rod([w*.355+sign*.25,.015,.50],[w*.355+sign*.22,1.34,.46],.025,'#67543e');
          rod([w*.355+sign*.25,.015,.18],[w*.355+sign*.22,1.09,.44],.025,'#67543e');
        }
        box(w*.355,1.04,.47,.58,.68,.045,'#554333',timber,0,-.10,0);
        plaque('新茶',w*.355,1.04,.493,.40,.61,'#c5b58d','#494c3c');
        for(const s of [-1,1])camellia(s*w*.395,.31,s>0?.43:.31);
      }else if(type==='dyer'){
        awnCloth(w*.21,2.44,.59,1.14,.62);
      }else if(type==='grain'){
        wovenBlind(w*.23,awY-.18,reach-.08,w*.31,.42);
        box(w*.26+.27,.185,.43,.91,.08,.57,'#82684c');
        for(const s of [-1,1])box(w*.26+.27+s*.35,.087,.43,.08,.174,.43,'#685540');
        for(let j=0;j<3;j++)place(wineJar,pottery,pick(teaBrown),w*.26+j*.27,.23,.33+(j%2)*.21,.155,.29,.155);
      }else{
        box(w*.25+.25,.26,.38,.93,.08,.39,'#896d4a');
        for(const s of [-1,1])box(w*.25+.25+s*.36,.12,.38,.075,.24,.32,'#796044');
        for(let j=0;j<3;j++){const xx=w*.25+j*.25;drum(xx,.41,.39,.15,.22,'#ad8d5e');drum(xx,.55,.39,.161,.061,'#b59c6d');}
      }
    }
    if(two && (i===0 || i===4))balcony(w,loft);
    if(!shop && (i===2 || i===8)){awning(0,0,2.45,Math.min(w*.83,2.3),.62,2);lanternAt(-.74,2.25,.49,.38,true);}
    if(!shop)for(const s of [-1,1])poleJar(s*w*.35,.24,.31,s===1?'#715d4d':'#768374');
    if(i===5 || i===8)chimney(w*.25,-d*.62,eave+rise*.70);
  });
  function poleJar(x,z,size,col){
    place(pot,pottery,col,x,.018,z,size,size*.84,size);
    for(let j=0;j<8;j++){
      const a=j*2.40,dx=Math.cos(a)*size*.64,dz=Math.sin(a)*size*.59,yy=.022+size*(1.35+.43*Math.cos(j));
      rod([x,.022+size*.60,z],[x+dx,yy,z+dz],.007,'#5d6e47');
      place(leaf,unglazed,j%2?'#78845d':'#667b55',x+dx,yy,z+dz,.045,.085,.024,j*.66,a,j*.19);
    }
  }
  function awnCloth(x,y,z,w,len){
    const b=new T.PlaneGeometry(w,len,30,5),p=b.attributes.position;
    for(let j=0;j<p.count;j++){
      const xx=p.getX(j),yy=p.getY(j),t=.50-yy/len;
      p.setZ(j,.021*Math.sin(xx*46+t*.86)+.041*t*t);
      p.setY(j,yy-.043*t*Math.cos(xx*17.3+.25));
    }
    b.computeVertexNormals();place(b,silk,'#657c7d',x,y-len*.5,z,1,1,1);
    const mark=textFace('染','#e0d8b2','#566e71',true);place(face,mark,0xffffff,x,y-len*.48,z+.05,.24,.36,1);
    rod([x-w*.55,y+.032,z],[x+w*.55,y+.032,z],.026,'#695138');
  }
  function chimney(x,z,y){
    box(x,y+.28,z,.52,.90,.47,'#969a87',stone);
    for(let j=0;j<3;j++)box(x,y+.41+j*.15,z,.535,.021,.485,'#767c70',stone);
    box(x,y+.76,z,.63,.067,.57,'#606963',clay);
    box(x,y+.79,z,.34,.018,.29,'#3e4845',unglazed);
  }
  for(const {geo,mat,matrices,colors:tones} of batches.values()){
    const mesh=new T.InstancedMesh(geo,mat,matrices.length);
    matrices.forEach((mx,j)=>{mesh.setMatrixAt(j,mx);mesh.setColorAt(j,tones[j]);});
    mesh.castShadow=!mat.transparent;mesh.receiveShadow=!mat.transparent;mesh.computeBoundingSphere();root.add(mesh);
  }
  return root;
}
