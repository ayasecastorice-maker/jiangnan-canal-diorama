/* The baskets and food on the breakfast counter, in metres. */
function buildSteamCounter(kit, counterX, counterZ) {
  const T = THREE, tau = 2 * Math.PI, floor = 2.298, tierHeight = .154;
  let seed = 35027;
  const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  function mesh(geometry, material, x, y, z) {
    const object = new T.Mesh(geometry, material);
    object.position.set(x,y,z);
    return kit.add(object);
  }
  function texture(w,h,paint) {
    const c = document.createElement('canvas'); c.width=w; c.height=h;
    paint(c.getContext('2d'),w,h);
    const t = new T.CanvasTexture(c); t.colorSpace=T.SRGBColorSpace;
    t.wrapS=t.wrapT=T.RepeatWrapping; t.anisotropy=8;
    return t;
  }
  const grain = texture(1024,160,(g,w,h) => {
    g.fillStyle='#c99c63';g.fillRect(0,0,w,h);
    for(let i=0;i<4600;i++){
      const x=random()*w,y=random()*h,length=4+random()**2*180;
      g.strokeStyle=i%5?'rgba(101,63,29,.15)':'rgba(255,225,160,.34)';
      g.lineWidth=.3+random()*.8;g.beginPath();g.moveTo(x,y);
      g.quadraticCurveTo(x+length*.5,y+(random()-.5)*2,x+length,y+(random()-.5)*2);g.stroke();
    }
  });
  const bamboo=kit.mat(0xf0d5aa,{map:grain,bumpMap:grain,bumpScale:.0014,roughness:.61});
  const rim=kit.mat(0xdeb679,{roughness:.53}), split=kit.mat(0x956632,{roughness:.71});
  const lashing=kit.mat(0xd0a56a,{roughness:.74}),iron=kit.mat(0x574b35,{metalness:.47,roughness:.58});
  function lathe(profile,n=96) {
    return new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),n);
  }
  const shell=lathe([[.289,0],[.298,.004],[.302,.01],[.303,.029],[.303,.13],[.300,.147],
    [.295,.153],[.286,.154],[.280,.150],[.279,.144],[.280,.021],[.281,.012],[.289,0]]);
  const hoop=lathe([[.301,0],[.305,.0015],[.306,.007],[.305,.013],[.302,.014],[.300,.012],[.301,0]]);
  const nail=new T.SphereGeometry(1,10,7);
  const stitch=new T.TubeGeometry(new T.CatmullRomCurve3([
    new T.Vector3(-.023,-.009,0),new T.Vector3(-.015,-.006,.004),
    new T.Vector3(.015,.006,.004),new T.Vector3(.023,.009,0)]),9,.0025,6,false);
  function basketTier(cx,cy,cz,rotation) {
    mesh(shell,bamboo,cx,cy,cz).rotation.y=rotation;
    for(const y of [.012,.124])mesh(hoop,rim,cx,cy+y,cz);
    // The scarf joint and paired rattan stitches hold the bent bamboo sheet together.
    const jointAngle=rotation+.33;
    for(const offset of [0,Math.PI]){
      const a=jointAngle+offset, sx=Math.sin(a),sz=Math.cos(a);
      const seam=kit.box(cx+sx*.303,cy+.079,cz+sz*.303,.004,.082,.003,split);seam.rotation.y=a;
      for(const sy of [.045,.071,.099]){
        mesh(stitch,lashing,cx+sx*.304,cy+sy,cz+sz*.304).rotation.y=a;
      }
      for(const sy of [.021,.131]){
        const o=mesh(nail,iron,cx+sx*.306,cy+sy,cz+sz*.306);
        o.scale.set(.005,.004,.005);
      }
    }
  }
  // Parameterised cross-sections follow dough from its foot, over its folds,
  // and back into the depression made by pinching the wrapper closed.
  function foldedDough(shaomai,variant) {
    const profile=shaomai?
      [[.004,0,0],[.043,.003,.03],[.058,.012,.04],[.062,.033,.06],[.061,.060,.09],
       [.057,.078,.12],[.049,.089,.12],[.047,.103,.18],[.049,.116,.22],[.056,.127,.24],
       [.057,.131,.24],[.054,.131,.24],[.050,.124,.22],[.045,.115,.17],[.039,.108,.11],[.004,.101,0]]:
      [[.004,0,0],[.045,.002,.01],[.063,.008,.015],[.075,.021,.02],[.080,.039,.025],
       [.079,.056,.038],[.073,.071,.052],[.066,.082,.075],[.058,.091,.095],[.050,.100,.13],
       [.042,.106,.16],[.035,.111,.20],[.029,.115,.21],[.023,.118,.21],[.017,.115,.22],
       [.012,.109,.17],[.006,.103,.08],[.002,.102,0]];
    const p=[],c=[],uv=[],index=[],folds=shaomai?8+variant%2:12+variant,steps=folds*9;
    for(let row=0;row<profile.length;row++){
      const [r,h,amp]=profile[row],t=Math.min(h/.125,1);
      for(let k=0;k<steps;k++){
        const a=tau*k/steps;
        const phase=folds*(a+t*t*(shaomai?.09:.42))+.52*Math.sin(3*a+.8*variant)+.34*Math.sin(5*a-variant);
        const valley=(.5+.5*Math.cos(phase+.66*Math.sin(phase)))**2.7;
        const skew=1+.028*Math.sin(3*a+variant)+.022*Math.cos(2*a-.7);
        const radius=r*skew*(1+amp*(.37-1.3*valley));
        const height=h+(shaomai?.006:.004)*Math.sin(phase+.4)*t**3+.0035*Math.sin(3*a+variant)*t;
        const dx=radius*Math.cos(a)+.006*t*t,dz=radius*Math.sin(a)+.003*t*t*Math.sin(variant);
        p.push(dx,height,dz);uv.push(dx*8+.5+h*5,dz*8+.5+h*4);
        const shade=1-valley*amp*.86-.04*(1-t),v=.012*Math.cos(5*a+variant);
        c.push(shade,shade*(.982+v),shade*(shaomai?.86:.93));
        if(row){
          const prev=(row-1)*steps+k,next=(row-1)*steps+(k+1)%steps;
          index.push(prev,prev+steps,next,next,prev+steps,next+steps);
        }
      }
    }
    const bottom=p.length/3; p.push(0,0,0);c.push(.95,.93,.86);uv.push(.5,.5);
    const top=p.length/3; p.push(.006,shaomai?.101:.102,.003*Math.sin(variant));c.push(.9,.86,.78);uv.push(.98,.92);
    for(let i=0;i<steps;i++){
      const j=(i+1)%steps,off=(profile.length-1)*steps;
      index.push(bottom,i,j,top,off+j,off+i);
    }
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(p,3));
    geo.setAttribute('color',new T.Float32BufferAttribute(c,3));
    geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    geo.setIndex(index);geo.computeVertexNormals();return geo;
  }
  const flour=texture(192,192,(g,w,h)=>{
    g.fillStyle='#f7f1e3';g.fillRect(0,0,w,h);
    for(let n=0;n<5800;n++){
      g.fillStyle=n%3?'rgba(255,255,247,.32)':'rgba(168,142,117,.22)';
      g.fillRect(random()*w,random()*h,.65+random()*1.6,.65+random()*1.1);
    }
  });
  const dough=kit.mat(0xffe2bd,{map:flour,bumpMap:flour,bumpScale:.0007,roughness:.79,vertexColors:true});
  const dumplings=Array.from({length:4},(_,i)=>foldedDough(false,i));
  const wrappers=Array.from({length:3},(_,i)=>foldedDough(true,i));
  const rice=new T.SphereGeometry(1,10,7);
  const filling=[0xae7440,0xc99557,0xd7a767,0x825336,0xcc9352].map(color=>kit.mat(color,{roughness:.49}));
  const paperMat=kit.mat(0xe4d8b3,{side:T.DoubleSide,roughness:.88});
  const liner=new T.PlaneGeometry(.141,.142,6,6);liner.rotateX(-Math.PI/2);
  const lp=liner.attributes.position;
  for(let i=0;i<lp.count;i++){
    const x=lp.getX(i),z=lp.getZ(i);lp.setY(i,.0007+Math.pow(Math.hypot(x,z)/.1,3)*(.004+.004*Math.sin(x*53+z*34)));
  }
  liner.computeVertexNormals();
  const shadows=[];
  for(let j=0;j<3;j++){
    const x=counterX-.98+j*.77,cz=counterZ,levels=j===0?2:1;
    for(let l=0;l<levels;l++)basketTier(x,floor+l*tierHeight,cz,.12+j*.71+l*1.2);
    const bed=floor+levels*tierHeight-.047;
    shadows.push([x,floor-.002,cz,.69,.68]);
    for(let i=-10;i<=10;i++){
      const z=i*.026,len=2*Math.sqrt(.277**2-z*z);
      kit.box(x,bed-.008,cz+z,len,.011,.021,i%3?rim:lashing);
    }
    for(let i=0;i<7;i++){
      const a=tau*i/6+j*.26,r=i===6?0:.171;
      const xx=x+r*Math.cos(a),zz=cz+r*Math.sin(a);
      mesh(liner,paperMat,xx,bed-.002,zz).rotation.y=a+.23;
      shadows.push([xx,bed+.0028,zz,.181,.175]);
      const food=mesh(j===2?wrappers[i%3]:dumplings[(i+j)%4],dough,xx,bed+.002,zz);
      const size=.94+.10*random();food.rotation.y=random()*tau;food.scale.set(size,j===2?.88+random()*.14:.78+random()*.16,size*(.97+random()*.06));
      if(j===2){
        const core=mesh(rice,filling[1],xx+.002,bed+.002+.108*food.scale.y,zz);
        core.scale.set(.039*size,.016*food.scale.y,.038*size);
        for(let n=0;n<45;n++){
        const angle=random()*tau,rr=Math.sqrt(random())*.037*size;
        const y=core.position.y+.014*food.scale.y*Math.sqrt(1-(rr/(.040*size))**2)+(random()-.5)*.003;
        const g=mesh(rice,filling[n%filling.length],xx+rr*Math.cos(angle),y,zz+rr*Math.sin(angle));
        g.scale.set(.004+random()*.0015,.003,.006+random()*.002);g.rotation.set(random()*.65,random()*tau,random()*.6);
        }
      }
    }
  }
  const contact=texture(96,96,(g,w,h)=>{
    const grad=g.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2);
    grad.addColorStop(0,'rgba(44,29,15,.78)');grad.addColorStop(.52,'rgba(61,43,22,.55)');
    grad.addColorStop(.82,'rgba(68,51,31,.14)');grad.addColorStop(1,'rgba(68,51,31,0)');
    g.fillStyle=grad;g.fillRect(0,0,w,h);
  });
  const patch=new T.PlaneGeometry(1,1);patch.rotateX(-Math.PI/2);
  const ao=new T.InstancedMesh(patch,new T.MeshBasicMaterial({map:contact,transparent:true,depthWrite:false,opacity:.72}),shadows.length);
  const transform=new T.Object3D();
  shadows.forEach(([x,y,z,w,d],i)=>{transform.position.set(x,y,z);transform.scale.set(w,1,d);transform.updateMatrix();ao.setMatrixAt(i,transform.matrix);});
  kit.add(ao);
  // A striped linen towel folds over the near edge beneath a pair of bamboo tongs.
  const linen=texture(256,256,(g,w,h)=>{
    g.fillStyle='#c5bca3';g.fillRect(0,0,w,h);
    for(const x of [16,22,31,216,224,230]){g.fillStyle='#53677a';g.fillRect(x,0,x===22||x===224?5:2,h);}
    for(let i=0;i<w;i+=2){g.fillStyle=i%4?'rgba(60,51,43,.12)':'rgba(255,247,218,.2)';g.fillRect(i,0,1,h);g.fillRect(0,i,w,1);}
  });
  const cloth=kit.mat(0xfaedda,{map:linen,bumpMap:linen,bumpScale:.0014,side:T.DoubleSide,roughness:.94});
  const towel=new T.PlaneGeometry(1,1,30,40),points=towel.attributes.position,uv=towel.attributes.uv;
  for(let i=0;i<points.count;i++){
    const u=uv.getX(i),v=uv.getY(i),d=v*.41,ledge=.22;
    const wave=Math.sin(u*19+v*2)*.007+Math.cos(u*32-v)*.004;
    const x=counterX+.96+(u-.5)*.40+.026*v;
    const y=floor+.004+wave-Math.max(0,d-ledge)*.84;
    const z=counterZ+.313+Math.min(ledge,d)+.024*(1-Math.exp(-Math.max(0,d-ledge)*36))+wave*v;
    points.setXYZ(i,x,y,z);
  }
  towel.computeVertexNormals();mesh(towel,cloth,0,0,0);
  for(const s of [-1,1]){
    const shape=new T.Shape();
    shape.moveTo(-.14,-.004*s);shape.lineTo(-.14,.006*s);
    shape.quadraticCurveTo(-.02,.018*s,.108,.025*s);
    shape.quadraticCurveTo(.143,.031*s,.151,.015*s);
    shape.quadraticCurveTo(.155,.006*s,.136,.006*s);shape.quadraticCurveTo(.0,.004*s,-.14,-.004*s);
    const tong=new T.ExtrudeGeometry(shape,{depth:.011,bevelEnabled:true,bevelSize:.0018,bevelThickness:.0018,bevelSegments:2,curveSegments:9});
    tong.rotateX(-Math.PI/2);
    const obj=mesh(tong,rim,counterX+.96,floor+.017,counterZ+.40);obj.rotation.y=.28;
  }
}
