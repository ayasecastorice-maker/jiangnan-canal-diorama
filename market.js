/* Flagstone quays, a blue-print calico morning stall and a bamboo vegetable cart.
   Heights are measured from the canal bed datum, in scene metres. */
function buildMarket(h){
  const T=THREE, group=new T.Group(); group.name='沿河早市'; h.add(group);
  const k=createModelKit(group), {box,rod,cyl}=k, V=(x,y,z)=>new T.Vector3(x,y,z);
  let seed=42017;
  const rand=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
  const between=(a,b)=>a+rand()*(b-a),pick=a=>a[Math.floor(rand()*a.length)];
  const add=(g,m,x=0,y=0,z=0)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);group.add(o);return o;};
  function canvasMap(size,draw,repeat=true){
    const c=document.createElement('canvas');c.width=c.height=size;draw(c.getContext('2d'),size);
    const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;
    if(repeat)t.wrapS=t.wrapT=T.RepeatWrapping;
    return t;
  }
  const stoneMap=canvasMap(512,(g,N)=>{
    const img=g.createImageData(N,N),data=img.data;
    for(let j=0;j<N;j++)for(let i=0;i<N;i++){
      const n=rand(),band=Math.sin(i*.061+1.3*Math.sin(j*.039))*.98+Math.cos((i+j*.32)*.088);
      const v=202+band*5+(n-.5)*31+(rand()>.976?25:0);
      const idx=(j*N+i)*4;data[idx]=v+2;data[idx+1]=v+3;data[idx+2]=v;data[idx+3]=255;
    }
    g.putImageData(img,0,0);
    for(let a=0;a<90;a++){const x=rand()*N,y=rand()*N;g.strokeStyle='rgba(99,102,86,.11)';g.lineWidth=between(.4,1.2);
      g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+9,y+5,x+between(13,38),y+between(-6,8));g.stroke();}
  });
  const woodMap=canvasMap(256,(g,N)=>{
    g.fillStyle='#bfa789';g.fillRect(0,0,N,N);
    for(let i=0;i<2300;i++){const x=rand()*N,y=between(-60,N);g.strokeStyle=pick(['#b3997d','#b29a7d','#9c8369','#ccb598','#d2bd9e']);
      g.lineWidth=between(.28,1);g.beginPath();g.moveTo(x,y);g.bezierCurveTo(x+2,y+9,x-1,y+25,x+between(-1,1),y+between(28,95));g.stroke();}
  });
  const stockWood=k.mat(0xab8a63,{map:woodMap,roughness:.67,bumpMap:woodMap,bumpScale:.012});
  const darkWood=k.mat(0x775239,{map:woodMap,roughness:.69,bumpMap:woodMap,bumpScale:.008});
  const straw=k.mat(0xb28c57,{roughness:.73}),strawLight=k.mat(0xd0ae73,{roughness:.65});
  const iron=k.mat(0x434e4c,{metalness:.55,roughness:.48});
  const terracotta=k.mat(0xa26244,{roughness:.72});
  const glaze=k.mat(0xa7c4b5,{roughness:.23,metalness:.06});
  function footing(w,d,r,chamfer,depth,color,top,z=0){
    const a=w/2-chamfer,b=d/2-chamfer,s=new T.Shape();
    s.moveTo(-a+r,-b);s.lineTo(a-r,-b);s.quadraticCurveTo(a,-b,a,-b+r);s.lineTo(a,b-r);s.quadraticCurveTo(a,b,a-r,b);
    s.lineTo(-a+r,b);s.quadraticCurveTo(-a,b,-a,b-r);s.lineTo(-a,-b+r);s.quadraticCurveTo(-a,-b,-a+r,-b);
    const g=new T.ExtrudeGeometry(s,{depth:depth-2*chamfer,bevelEnabled:true,bevelSize:chamfer,bevelThickness:chamfer,bevelSegments:3,curveSegments:6});
    g.rotateX(-Math.PI/2);return add(g,k.mat(color,{roughness:.71}),0,top-depth+chamfer,z);
  }
  footing(44.66,24.42,.55,.10,.36,0x35433d,-1.19);
  footing(44.52,24.29,.50,.05,.11,0x947d56,-1.10);
  footing(44.34,24.12,.45,.085,.32,0x56615a,-.83);
  for(const s of [-1,1])footing(43.95,8.36,.20,.055,2.16,0x697068,1.307,s*7.80);
  const granite=k.mat(0xffffff,{map:stoneMap,bumpMap:stoneMap,bumpScale:.009,roughness:.64});
  // Each slab has chipped corners and a narrower, very slightly crowned top.
  const outline=[[-.47,-.5],[.445,-.5],[.5,-.40],[.5,.44],[.465,.5],[-.456,.5],[-.5,.40],[-.5,-.39]];
  const pavePositions=[],paveUvs=[],paveIndex=[];
  for(const [size,y] of [[1,-.028],[1,-.006],[.981,0]]){
    for(const [x,z] of outline){pavePositions.push(x*size,y,z*size);paveUvs.push(x+.5,z+.5);}
  }
  for(let row=0;row<2;row++)for(let i=0;i<8;i++){
    const a=row*8+i,b=row*8+(i+1)%8;paveIndex.push(a,b+8,b,a,a+8,b+8);
  }
  pavePositions.push(0,.003,0);paveUvs.push(.5,.5);
  for(let i=0;i<8;i++)paveIndex.push(24,16+(i+1)%8,16+i);
  const stone=new T.BufferGeometry();stone.setAttribute('position',new T.Float32BufferAttribute(pavePositions,3));
  stone.setAttribute('uv',new T.Float32BufferAttribute(paveUvs,2));stone.setIndex(paveIndex);stone.computeVertexNormals();
  const pavers=[],stoneTints=['#818b84','#858b87','#92958d','#808986','#90938b','#878f8a','#858e8a','#94978f'];
  for(const s of [-1,1])for(let j=0;j<17;j++){
    const z=s*(3.63+(j+.5)*.484);let x=-21.91;
    while(x<21.87){
      const width=Math.min(21.91-x,between(.87,1.47)*(x===-21.91 && j%2?.55:1));
      if(width>.18)pavers.push([x+width/2,1.343+between(-.004,.004),z,width-.015,between(.464,.475),pick(stoneTints)]);
      x+=width;
    }
  }
  const tileSet=new T.InstancedMesh(stone,granite,pavers.length),pose=new T.Object3D();
  pavers.forEach(([x,y,z,w,d,c],i)=>{pose.position.set(x,y,z);pose.scale.set(w,1,d);pose.rotation.y=between(-.007,.007);pose.updateMatrix();
    tileSet.setMatrixAt(i,pose.matrix);tileSet.setColorAt(i,new T.Color(c));});
  tileSet.receiveShadow=true;group.add(tileSet);
  const moulds=new Map();
  function turn(key,profile,segments,mat,x,y,z){
    if(!moulds.has(key))moulds.set(key,new T.LatheGeometry(profile.map(([r,v])=>new T.Vector2(r,v)),segments));
    return add(moulds.get(key),mat,x,y,z);
  }
  const hoopGeos=new Map();
  function hoop(x,y,z,r,wire,mat){
    const key=r+'/'+wire;if(!hoopGeos.has(key))hoopGeos.set(key,new T.TorusGeometry(r,wire,7,48));
    const o=add(hoopGeos.get(key),mat,x,y,z);o.rotation.x=Math.PI/2;return o;
  }
  const bamboo=k.mat(0xba975f,{roughness:.51});
  function pole(a,b,r){
    rod(a,b,r,bamboo,14);const start=V(...a),end=V(...b),length=start.distanceTo(end),axis=end.clone().sub(start).normalize();
    for(let d=.30;d<length-.09;d+=.35){
      const p=start.clone().addScaledVector(axis,d);
      rod(p.clone().addScaledVector(axis,-.010),p.clone().addScaledVector(axis,.011),r*1.12,straw,14);
    }
  }
  const fabric=canvasMap(512,(g,N)=>{
    g.fillStyle='#354d5b';g.fillRect(0,0,N,N);
    for(let j=0;j<N;j+=2){g.fillStyle=j%4?'rgba(202,194,164,.06)':'rgba(23,35,43,.16)';g.fillRect(0,j,N,1);g.fillRect(j,0,1,N);}
    for(let y=0;y<=N;y+=38)for(let x=-24;x<=N;x+=44){
      const cx=x+(Math.round(y/38)%2)*22;
      g.strokeStyle='rgba(220,216,181,.70)';g.lineWidth=1.22;
      for(let n=0;n<5;n++){const a=n*2*Math.PI/5;g.beginPath();g.ellipse(cx+4*Math.cos(a),y+4*Math.sin(a),3.4,1.42,a,0,2*Math.PI);g.stroke();}
      g.fillStyle='#c4c3a7';g.fillRect(cx-1,y-1,2,2);
    }
    for(let j=0;j<18000;j++){g.fillStyle=rand()>.45?'rgba(224,219,191,.09)':'rgba(22,39,45,.12)';g.fillRect(rand()*N,rand()*N,between(.5,2.3),1);}
  });
  const cloth=k.mat(0xe8e4d8,{map:fabric,roughness:.89,side:T.DoubleSide});
  const sx=2.37,sz=8.38;
  const roofY=(u,v)=>3.95-.34*v-.21*Math.sin(Math.PI*u)*Math.sin(Math.PI*v)+.026*Math.sin(u*21+.3)*Math.sin(v*3.0);
  for(const i of [0,1])for(const j of [0,1]){
    const x=sx+(i-.5)*3.83,z=sz+(j-.5)*2.20;
    pole([x,1.34,z],[x,roofY(i,j)+.08,z],.043);
    for(let l=0;l<4;l++)hoop(x,roofY(i,j)-.028+l*.014,z,.049,.006,strawLight);
  }
  for(const v of [0,1])pole([sx-1.99,roofY(0,v)-.036,sz+(v-.5)*2.2],[sx+1.99,roofY(1,v)-.036,sz+(v-.5)*2.2],.037);
  for(const u of [0,1])pole([sx+(u-.5)*3.83,roofY(u,0)-.04,sz-1.19],[sx+(u-.5)*3.83,roofY(u,1)-.04,sz+1.19],.033);
  const pos=[],uv=[],idx=[],nx=52,nz=21;
  for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){
    const u=i/nx,v=j/nz;pos.push(sx+(u-.5)*3.96,roofY(u,v),sz+(v-.5)*2.32);uv.push(u*3,v*1.75);
    if(i&&j){const d=j*(nx+1)+i,a=d-nx-2;idx.push(a,d,a+1,a,d-1,d);}
  }
  const awning=new T.BufferGeometry();awning.setAttribute('position',new T.Float32BufferAttribute(pos,3));awning.setAttribute('uv',new T.Float32BufferAttribute(uv,2));awning.setIndex(idx);awning.computeVertexNormals();add(awning,cloth);
  for(const dx of [-1.34,1.34])for(const dz of [-.38,.38])box(sx+dx,1.80,sz+dz,.097,.92,.095,darkWood);
  const counterMap=canvasMap(768,(g,N)=>{
    g.fillStyle='#a78159';g.fillRect(0,0,N,N);
    const grainRand=(()=>{let n=291;return ()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296);})();
    for(let i=0;i<6800;i++){
      const x=grainRand()*N,y=grainRand()*N,run=7+grainRand()**2*180,bend=5*Math.sin(y*.02);
      g.strokeStyle=i%5?'rgba(83,51,31,.19)':'rgba(234,201,151,.29)';
      g.lineWidth=.4+grainRand()*1.6;g.beginPath();g.moveTo(x,y);
      g.bezierCurveTo(x+run*.3,y+bend,x+run*.7,y+bend+2,x+run,y+Math.sin(x*.03)*3);g.stroke();
    }
    for(const [x,y,r] of [[142,291,19],[565,118,12],[422,620,23]]){
      for(let n=1;n<=9;n++){
        g.strokeStyle='rgba(77,47,29,'+(.29-n*.019)+')';g.lineWidth=1.4;g.beginPath();
        g.ellipse(x,y,r*n*.31,r*n*.095,.035,0,Math.PI*2);g.stroke();
      }
    }
  });
  const boardMat=k.mat(0xd1ab83,{map:counterMap,bumpMap:counterMap,bumpScale:.0009,roughness:.59});
  const drawpeg=k.mat(0x69543c,{roughness:.78});
  for(let j=0;j<6;j++){
    const z=sz-.45+j*.180,outline=new T.Shape(),edge=.081;
    outline.moveTo(-1.59,-edge);outline.lineTo(1.578,-edge);outline.lineTo(1.596,-edge+.009);
    outline.lineTo(1.596,edge-.008);outline.lineTo(1.585,edge);outline.lineTo(-1.58,edge);
    outline.lineTo(-1.596,edge-.008);outline.lineTo(-1.596,-edge+.01);outline.closePath();
    const plank=new T.ExtrudeGeometry(outline,{depth:.066,bevelEnabled:true,bevelSize:.004,bevelThickness:.004,bevelSegments:2});
    plank.rotateX(-Math.PI/2);
    const coord=plank.attributes.position,uvs=plank.attributes.uv;
    for(let v=0;v<coord.count;v++){
      uvs.setXY(v,coord.getX(v)/3.2+.5+j*.144,coord.getZ(v)*1.15+coord.getY(v)*.76+j*.174);
    }
    add(plank,boardMat,sx,2.2245,z);
    for(const dx of [-1.34,1.34])cyl(sx+dx,2.2947,z,.008,.008,.0011,drawpeg,14);
  }
  for(const z of [sz-.39,sz+.39])box(sx,2.13,z,3.0,.16,.055,darkWood);
  for(let i=0;i<6;i++)box(sx+.91,1.55,sz-.37+i*.145,.92,.043,.138,stockWood);
  // Interlaced ribs on the steam baskets and handwoven produce panniers.
  function basket(x,y,z,r,ht,solid){
    const profile=[[r*.72,.006],[r*.77,.01],[r*.94,ht*.45],[r,ht*.95],[r*.982,ht],[r*.93,ht-.008],[r*.89,ht*.39],[r*.68,.017],[.001,.018]];
    turn('basket'+r+'/'+ht,profile,40,straw,x,y,z);
    for(let i=0;i<32;i++){
      const a=i*Math.PI/16;rod([x+Math.cos(a)*r*.75,y+.014,z+Math.sin(a)*r*.75],[x+Math.cos(a+.06)*r*.978,y+ht*.95,z+Math.sin(a+.06)*r*.978],.005,strawLight,6);
    }
    for(let l=1;l<=7;l++)hoop(x,y+ht*l/7,z,r*(.764+.235*Math.sin(l/7*Math.PI/2)),.0056,l%3?straw:strawLight);
    if(solid)for(let k=-7;k<=7;k++){const d=k*r/8,len=Math.sqrt(r*r-d*d);
      rod([x-len,y+ht-.019,z+d],[x+len,y+ht-.019,z+d],.008,strawLight,6);}
  }
  buildSteamCounter(k,sx,sz);
  basket(sx+1.17,2.30,sz,.26,.17,true);
  function crock(x,y,z,r,ht,m=glaze){
    const key='crock'+r+'/'+ht;turn(key,[[0,0],[r*.68,0],[r*.83,ht*.08],[r,ht*.51],[r*.94,ht*.78],[r*.65,ht*.91],[r*.68,ht],[r*.58,ht],[r*.54,ht*.90]],40,m,x,y,z);
  }
  crock(sx+1.12,2.295,sz-.34,.11,.21);for(let i=0;i<14;i++){const a=rand()*6.28,r=between(.006,.042);
    rod([sx+1.12+Math.cos(a)*r,2.48,sz-.34+Math.sin(a)*r],[sx+1.12+Math.cos(a)*r*1.8,2.65+rand()*.03,sz-.34+Math.sin(a)*r*1.8],.005,darkWood,7);}
  const sign=k.label('汀橋早點',{w:512,h:120,bg:'#e9d59d',fg:'#463c2d',size:81,font:'bold 79px "KaiTi","STKaiti","SimSun",serif'});
  const tag=add(new T.PlaneGeometry(1.27,.30),k.mat(0xffffff,{map:sign,roughness:.80,side:T.DoubleSide}),sx,3.24,sz+1.12);
  box(sx,3.24,sz+1.098,1.32,.339,.027,darkWood);
  for(const dx of [-.52,.52])rod([sx+dx,3.39,sz+1.1],[sx+dx,3.59,sz+1.1],.009,straw,7);
  // A river-market handcart with iron tyres, mortised wheels and baskets of greens.
  const cx=8.25,cz=8.18;
  for(let i=0;i<7;i++)box(cx,1.97,cz-.42+i*.14,2.13,.072,.132,stockWood);
  rod([cx,1.77,cz-.69],[cx,1.77,cz+.69],.037,iron,16);
  for(const side of [-1,1]){
    const z=cz+side*.63;
    for(const [r,w,m] of [[.382,.027,darkWood],[.405,.009,iron]]){
      add(new T.TorusGeometry(r,w,10,68),m,cx,1.77,z);}
    const hub=cyl(cx,1.77,z,.062,.062,.12,darkWood,28);hub.rotation.x=Math.PI/2;
    for(let j=0;j<12;j++){const a=j*Math.PI/6;rod([cx,1.77,z],[cx+.367*Math.cos(a),1.77+.367*Math.sin(a),z],.013,stockWood,8);}
    rod([cx-.80,1.85,cz+side*.36],[cx+1.89,2.12,cz+side*.40],.041,darkWood,14);
  }
  const greens=[0x638348,0x839c52,0x75934c,0x9aaa57].map(c=>k.mat(c,{roughness:.66}));
  const fruitM=[0xbb813f,0xbc6a39,0xaba359].map(c=>k.mat(c,{roughness:.66}));
  const leaf=new T.SphereGeometry(1,13,8),fruitGeo=new T.SphereGeometry(1,24,13);
  for(let j=0;j<3;j++){
    const x=cx-.66+j*.67;basket(x,2.013,cz,.31,.215,false);
    for(let n=0;n<16;n++){const a=rand()*6.28,r=Math.sqrt(rand())*.237,xx=x+Math.cos(a)*r,zz=cz+Math.sin(a)*r,y=2.22+.058*(1-r/.25);
      if(j===2){const o=add(fruitGeo,pick(fruitM),xx,y,zz);o.scale.set(.061,.058,.061);}
      else for(let i=0;i<5;i++){const ang=i*1.257+a,o=add(leaf,pick(greens),xx+.036*Math.cos(ang),y+.023,zz+.036*Math.sin(ang));
        o.scale.set(.036,.080,.017);o.rotation.order='YXZ';o.rotation.y=-ang+Math.PI/2;o.rotation.x=between(.43,1.15);}
    }
  }
  for(const [x,z,r] of [[3.87,9.2,.32],[4.50,9.34,.27],[9.49,7.25,.32],[-5.61,7.55,.31],[-5,7.80,.24]]){
    crock(x,1.35,z,r,r*1.43,terracotta);if(x<0)hoop(x,1.35+r*1.40,z,r*.68,.017,strawLight);
  }
  // A limewashed courtyard wall frames the market lane. The opening runs
  // all the way through the masonry, so the bridge is visible from the gate.
  const limeMap=canvasMap(256,(g,N)=>{
    g.fillStyle='#decfba';g.fillRect(0,0,N,N);
    for(let i=0;i<12500;i++){
      g.fillStyle=rand()>.45?'rgba(255,253,240,.18)':'rgba(103,104,87,.12)';
      g.fillRect(rand()*N,rand()*N,between(.4,2),between(.4,2));
    }
  });
  const lime=k.mat(0xe4dfcf,{map:limeMap,bumpMap:limeMap,bumpScale:.012,roughness:.91});
  const tile=k.mat(0x414940,{map:stoneMap,roughness:.67}),sandstone=k.mat(0xb7ac97,{map:stoneMap,roughness:.72});
  const wallZ=11.27,gateX=-2.15,ground=1.353,gateMid=ground+1.08,gateRad=.99;
  const face=new T.Shape();face.moveTo(-1.61,0);face.lineTo(1.61,0);face.lineTo(1.61,2.39);face.lineTo(-1.61,2.39);face.closePath();
  const portal=new T.Path();portal.absarc(0,1.08,gateRad,0,Math.PI*2,true);face.holes.push(portal);
  add(new T.ExtrudeGeometry(face,{depth:.28,bevelEnabled:true,bevelSegments:2,bevelSize:.018,bevelThickness:.018,curveSegments:52}),lime,gateX,ground,wallZ-.14);
  for(const z of [wallZ-.165,wallZ+.165]){
    const trim=add(new T.TorusGeometry(gateRad+.025,.045,9,100),sandstone,gateX,gateMid,z);trim.scale.z=.55;
  }
  function coping(x0,x1,top){
    box((x0+x1)/2,top+.027,wallZ,x1-x0+.11,.065,.50,tile);
    for(let x=x0+.068;x<x1;x+=.175){
      for(const s of [-1,1]){
        const cap=box(x,top+.084,wallZ+s*.122,.173,.045,.289,tile);cap.rotation.x=s*.27;
        rod([x-.07,top+.132,wallZ],[x-.07,top+.063,wallZ+s*.263],.025,tile,9);
      }
    }
  }
  coping(gateX-1.61,gateX+1.61,ground+2.39);
  for(const [a,b,ht] of [[-6.47,gateX-1.61,1.44],[gateX+1.61,1.25,1.19],[4.91,9.96,1.03]]){
    box((a+b)/2,ground+ht/2,wallZ,b-a,ht,.258,lime);
    box((a+b)/2,ground+.155,wallZ,b-a,.31,.286,sandstone);coping(a,b,ground+ht);
    for(const x of [a+.07,b-.07])box(x,ground+ht/2,wallZ,.16,ht+.06,.35,lime);
  }
  box(gateX,ground+.068,wallZ,1.31,.13,.61,sandstone);
  for(const side of [-1,1])for(let l=0;l<4;l++){
    const x=gateX+side*(1.1+l*.10);
    box(x,ground+.092,wallZ,.09,.18,.36,sandstone);
  }
  // A small timber landing, with rope fenders and iron bolt heads.
  const jettyX=-6.75;
  for(let i=0;i<15;i++){
    const x=jettyX+(i-7)*.179;
    const plank=box(x,.72,3.13,.17,.096,1.24+between(-.035,.035),i%5?stockWood:darkWood);plank.rotation.y=between(-.007,.007);
    for(const z of [2.64,3.56])cyl(x,.772,z,.011,.011,.008,iron,8);
  }
  for(const x of [jettyX-1.15,jettyX+1.15])for(const z of [2.64,3.56]){
    cyl(x,.38,z,.072,.086,1.29,darkWood,16);
    for(let l=0;l<5;l++)hoop(x,.82+l*.02,z,.074,.011,straw);
  }
  for(let i=0;i<3;i++)box(jettyX,.83+i*.18,3.63+i*.102,1.22,.12,.23,stockWood);
  for(let i=0;i<6;i++){
    const coil=hoop(jettyX+.34,.78+i*.011,3.07,.18+Math.sin(i)*.022,.014,straw);coil.scale.x=1.34;
  }
  // A soft contact patch anchors furniture legs on the uneven paving.
  const shadowMap=canvasMap(128,(g,N)=>{
    const r=g.createRadialGradient(N/2,N/2,0,N/2,N/2,N/2);r.addColorStop(0,'rgba(30,31,27,.74)');r.addColorStop(.5,'rgba(30,31,27,.49)');r.addColorStop(1,'rgba(30,31,27,0)');g.fillStyle=r;g.fillRect(0,0,N,N);
  },false);
  const shade=new T.MeshBasicMaterial({map:shadowMap,transparent:true,opacity:.32,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1});
  for(const [x,z,w,d] of [[sx,sz,3.92,1.65],[cx,cz,2.46,1.52],[3.85,9.19,.8,.71],[4.5,9.34,.68,.6],[12.1,5.3,1.9,1.37]]){
    const o=add(new T.PlaneGeometry(w,d),shade,x,1.355,z);o.rotation.x=-Math.PI/2;
  }
  // Translucent wisps rise from the two uncovered bamboo steamers.
  const vapour=canvasMap(256,(g,N)=>{
    for(let j=0;j<32;j++){
      const x=between(.43,.56)*N,bend=between(-.15,.17)*N,top=between(.05,.48)*N;
      const grad=g.createLinearGradient(0,0,0,N);grad.addColorStop(0,'rgba(255,252,235,0)');grad.addColorStop(.46,'rgba(255,252,235,.08)');grad.addColorStop(.9,'rgba(255,252,235,.13)');grad.addColorStop(1,'rgba(255,252,235,0)');
      g.lineWidth=between(1,4);g.filter='blur(3px)';g.strokeStyle=grad;g.beginPath();g.moveTo(x,N);g.bezierCurveTo(x-14,N*.69,x+bend,N*.57,x+bend*.6,N*.45);g.bezierCurveTo(x-4,N*.29,x+bend*1.7,top,x+bend*1.4,top);g.stroke();
    }
  },false);
  for(let i=0;i<2;i++){
    const steam=new T.Sprite(new T.SpriteMaterial({map:vapour,opacity:.46,transparent:true,depthWrite:false}));
    steam.position.set(sx-.98+i*.77,i?2.83:2.97,sz);steam.scale.set(.72,.85,1);group.add(steam);
  }
}
