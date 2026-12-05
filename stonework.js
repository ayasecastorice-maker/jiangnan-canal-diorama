/* The Ting Shui bridge and its two quays, in metres. */
function buildCanalStone(h) {
  const T=THREE, group=new T.Group();
  group.name='听水桥与沿河石驳岸';
  h.add(group);
  let seed=79123;
  const rand=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
  const range=(lo,hi)=>lo+(hi-lo)*rand();
  const clamp=(x,lo=0,hi=1)=>Math.max(lo,Math.min(hi,x));
  const smooth=(lo,hi,x)=>{const t=clamp((x-lo)/(hi-lo));return t*t*(3-2*t);};
  const tau=2*Math.PI, bridgeX=-2, halfWidth=1.47, end=5.0, spring=.31;
  const span=3.06, rise=2.38, ringZ=.40, ringY=.44;
  const baseColors=[0x929489,0xa09984,0x7e8983,0x94998e,0xb0aa99,0xa1a499,0x89958e];
  const quayColors=[0x858a7e,0x747e79,0xa09c88,0x92968a,0x8d8b7a,0x80887f];
  const pavedColors=[0xaaa99c,0xafada0,0xa4a798,0xb2ada0,0xa5a89e];
  const colorCache=new Map();
  function color(value) {
    if(!colorCache.has(value))colorCache.set(value,new T.Color(value));
    return colorCache.get(value);
  }
  const pick=arr=>arr[Math.floor(rand()*arr.length)];
  const stone={p:[],c:[],uv:[],damp:[],edge:[],i:[]}, plants={p:[],c:[],i:[]};

  // Tileable granite plate: coarse feldspar streaks and graphite inclusions
  // have separate colour, topography and roughness responses.
  function minerals() {
    const n=768,albedo=new Uint8Array(n*n*4),surface=new Uint8Array(n*n*4);
    function hash(a,b,s) {
      let k=Math.imul(a+193*s,1597334677)^Math.imul(b-71*s,3812015801);
      k=Math.imul(k^(k>>>16),2246822519);return ((k^(k>>>13))>>>0)/4294967296;
    }
    function noise(x,y,f,s) {
      x*=f;y*=f;const a=Math.floor(x),b=Math.floor(y);
      let u=x-a,v=y-b;u=u*u*(3-2*u);v=v*v*(3-2*v);
      const aa=((a%f)+f)%f,bb=((b%f)+f)%f,cc=(aa+1)%f,dd=(bb+1)%f;
      return (1-v)*((1-u)*hash(aa,bb,s)+u*hash(cc,bb,s))+v*((1-u)*hash(aa,dd,s)+u*hash(cc,dd,s));
    }
    for(let y=0;y<n;y++)for(let x=0;x<n;x++) {
      const u=x/n,v=y/n,cloud=noise(u,v,8,3),grain=noise(u+.19*cloud,v,96,23);
      const chips=noise(u+.055*cloud,v,242,11),sand=hash(x,y,9),line=Math.max(0,1-12*Math.abs(grain-.38));
      const vein=line*smooth(.24,.70,cloud),mica=smooth(.66,.90,chips);
      const base=201+22*cloud+16*grain+12*chips+9*sand-27*vein-45*mica;
      const i=(x+n*y)*4;
      albedo[i]=base+3.4*grain;albedo[i+1]=base+1.1*grain;albedo[i+2]=base-2.2*cloud;albedo[i+3]=255;
      surface[i]=Math.round(96+57*grain+47*chips+17*sand-32*vein);
      surface[i+1]=Math.round(159+46*cloud+24*grain-41*mica);
      surface[i+2]=surface[i];surface[i+3]=255;
    }
    function data(bytes,srgb,size=n) {
      const m=new T.DataTexture(bytes,size,size,T.RGBAFormat);m.wrapS=m.wrapT=T.RepeatWrapping;
      m.generateMipmaps=true;m.magFilter=T.LinearFilter;m.minFilter=T.LinearMipmapLinearFilter;
      m.anisotropy=8;if(srgb)m.colorSpace=T.SRGBColorSpace;m.needsUpdate=true;return m;
    }
    const m=256,weather=new Uint8Array(m*m*4);
    for(let y=0;y<m;y++)for(let x=0;x<m;x++){
      const u=x/m,v=y/m,i=4*(x+m*y);
      const large=noise(u,v,4,91),scale=noise(u+.04*large,v,13,21);
      const crust=noise(u+.03*scale,v,37,7)*.35+scale*.31+large*.34;
      weather[i]=255*(large*.75+scale*.25);weather[i+1]=255*crust;
      weather[i+2]=255*(.58*noise(u+.15*scale,v,29,38)+.42*noise(u,v,53,55));weather[i+3]=255;
    }
    return {albedo:data(albedo,true),surface:data(surface,false),weather:data(weather,false,m)};
  }
  function storeVertex(x,y,z,col,shade,film,seam=0) {
    const at=stone.p.length/3;stone.p.push(x,y,z);
    const damp=clamp(film||0);
    stone.c.push(col.r*shade*(1-.35*damp),col.g*shade*(1-.27*damp),col.b*shade*(1-.39*damp));
    stone.uv.push((x*.94+z*.52)*.92,(y*.88+z*.72-x*.19)*.92);
    stone.damp.push(damp);stone.edge.push(seam);return at;
  }
  // A rounded, chipped block in an arbitrary local coordinate system. Sampling
  // both edges of the bevel preserves its curved silhouette at the waterline.
  function block(size,project,hex,options={}) {
    const [sx,sy,sz]=size,ext=[sx,sy,sz],r=Math.min(options.r||.022,sx*.17,sy*.22,sz*.19);
    const coarse=options.div||[2,1,1],salt=range(0,tau),fine=options.fine!==false;
    const axis=(w,count)=>{
      const vals=[0];if(fine)vals.push(r*.47);vals.push(r);
      for(let j=1;j<count;j++)vals.push(r+(w-2*r)*j/count);
      vals.push(w-r);if(fine)vals.push(w-r*.47);vals.push(w);return vals;
    };
    const grid=ext.map((w,i)=>axis(w,coarse[i]));
    const n=grid.map(a=>a.length),lookup=new Uint32Array(n[0]*n[1]*n[2]);
    const col=color(hex),wobble=options.rough===undefined?.004:options.rough;
    function vertex(i,j,k) {
      const index=i+n[0]*(j+n[1]*k);if(lookup[index])return lookup[index]-1;
      const a=[grid[0][i],grid[1][j],grid[2][k]],q=a.map((v,d)=>clamp(v,r,ext[d]-r));
      const dx=a[0]-q[0],dy=a[1]-q[1],dz=a[2]-q[2],length=Math.hypot(dx,dy,dz)||1;
      const chip=(Math.sin(17*a[0]+9*a[2]+salt)*.5+Math.cos(14*a[1]-22*a[2]+salt*1.6)*.5);
      const rr=(r+wobble*chip)/length;
      const p=project((q[0]+dx*rr)/sx,(q[1]+dy*rr)/sy,(q[2]+dz*rr)/sz);
      const wave=.55+.26*Math.sin(p[0]*4.05+p[2]*3.0+salt)+.15*Math.cos(p[0]*9.3-p[1]*2+p[2]*6.2);
      const highTide=.21+.075*wave+.035*Math.cos(p[0]*1.05+p[2]*.74);
      const wet=1-smooth(highTide-.09,highTide+.19,p[1]);
      const ambient=(options.shade||1)*(.963+.052*wave+.038*dy/length);
      const ex=Math.min(a[0],sx-a[0]),ey=Math.min(a[1],sy-a[1]),ez=Math.min(a[2],sz-a[2]);
      const edgeDistance=ex+ey+ez-Math.min(ex,ey,ez)-Math.max(ex,ey,ez);
      const seam=1-smooth(r*.74,r*1.6+.018,edgeDistance);
      const at=storeVertex(p[0],p[1],p[2],col,ambient,clamp(wet+.26*(options.wet||0)*wave),seam);
      lookup[index]=at+1;return at;
    }
    for(let d=0;d<3;d++)for(let side=0;side<2;side++) {
      if(options.omit && options.omit.includes(2*d+side))continue;
      const u=(d+1)%3,v=(d+2)%3,p=[0,0,0];p[d]=side?n[d]-1:0;
      const at=(a,b)=>{p[u]=a;p[v]=b;return vertex(p[0],p[1],p[2]);};
      for(let a=0;a<n[u]-1;a++)for(let b=0;b<n[v]-1;b++) {
        const m=at(a,b),o=at(a+1,b),s=at(a+1,b+1),t=at(a,b+1);
        if(side)stone.i.push(m,o,t,t,o,s);else stone.i.push(m,t,o,t,s,o);
      }
    }
  }
  function cuboid(x0,y0,z0,w,height,depth,col,opt={}) {
    block([w,height,depth],(u,v,t)=>[x0+w*u,y0+height*v,z0+depth*t],col,opt);
  }
  function crown(z) {
    return 1.35+2.38*Math.max(0,1-Math.pow(Math.abs(z)/end,1.56));
  }
  function outer(z){
    const t=Math.abs(z)/(span+ringZ);
    return t>=1?-.40:spring+(rise+ringY)*Math.sqrt(1-t*t);
  }
  const stepN=16,run=end/(stepN+.5),treadLevel=i=>crown(i*run);
  let geom;
  function appendGeom(g,fn,col,shade=1) {
    const pos=g.attributes.position,count=g.index?g.index.count:pos.count,c=color(col);
    const placed=new Uint32Array(pos.count),a=new T.Vector3(),b=new T.Vector3(),d=new T.Vector3();
    const idx=i=>g.index?g.index.getX(i):i;
    function vert(i) {
      if(placed[i])return placed[i]-1;
      const p=fn(pos.getX(i),pos.getY(i),pos.getZ(i));
      const n=storeVertex(p[0],p[1],p[2],c,shade,0);placed[i]=n+1;return n;
    }
    for(let i=0;i<count;i+=3) {
      const ia=idx(i),ib=idx(i+1),ic=idx(i+2);
      a.fromBufferAttribute(pos,ia);b.fromBufferAttribute(pos,ib).sub(a);d.fromBufferAttribute(pos,ic).sub(a);
      if(b.cross(d).lengthSq()>1e-22)stone.i.push(vert(ia),vert(ib),vert(ic));
    }
  }

  // Stone rings progress from the springers up to a slightly proud keystone.
  // The soffit has staggered radial joints, so the tunnel reads correctly from a boat.
  const bandEnds=[-halfWidth-.018,-halfWidth+.28,-.45,.42,halfWidth-.28,halfWidth+.018];
  // Encode the stonecutter's lotus in the face of the keystone itself. The
  // ridges share the stone surface and stay attached under grazing light.
  function lotusCarving(u,v){
    const x=(u-.5)*.76,y=v-.48;
    let lift=0;
    for(let petal=-2;petal<=2;petal++){
      const ang=petal*.39,along=x*Math.sin(ang)+y*Math.cos(ang);
      const across=x*Math.cos(ang)-y*Math.sin(ang),length=.355-.032*Math.abs(petal);
      const t=(along+.141)/length;
      if(t<=0||t>=1)continue;
      const width=(.050+.003*Math.abs(petal))*Math.pow(Math.sin(Math.PI*t),.73);
      const rel=Math.abs(across)/width;
      if(rel<1)lift=Math.max(lift,.024*(1-rel*rel)*Math.sin(Math.PI*t)**.77);
    }
    const footing=Math.exp(-(((y+.17+x*x*.66)/.019)**2))*Math.max(0,1-(x/.239)**4);
    return lift+.011*footing;
  }
  for(let band=0;band<5;band++){
    const face=band===0||band===4,stones=face?31:24,x0=bandEnds[band],x1=bandEnds[band+1];
    for(let j=0;j<stones;j++){
      const delta=(face||band%2===0)?0:.34;
      const a0=Math.PI*(j===0?0:(j+delta)/stones)+.0012;
      const a1=Math.PI*(j===stones-1?1:(j+1+delta)/stones)-.0012;
      const key=face && j===(stones-1)/2,lip=key?.072:0,xx=x1-x0+(key?lip:0);
      const base=key?0xb1aa93:pick(baseColors);
      // Short, asymmetric edge spalls interrupt selected dressed arrises.
      // Their position follows the arcuate block coordinates around the arch.
      const breaks=[];
      if(face&&!key){
        for(let n=0;n<2;n++){
          const axis=(j+n)%2,which=(j+band+n)%3===0?1:0;
          const where=.23+.52*(.5+.5*Math.sin(j*7.81+band*2.61+n*5.7));
          breaks.push({axis,which,where,wide:.105+.085*(.5+.5*Math.cos(j*2.24+n)),deep:.012+.012*(.5+.5*Math.sin(j*3.73+n))});
        }
      }
      block([xx,ringY,(a1-a0)*2.85],(a,b,c)=>{
        let inset=0,carving=0;
        if(face){
          const distanceToFace=(band===0?a:1-a)*xx,front=1-smooth(.003,.073,distanceToFace);
          if(front>0){
            for(const br of breaks){
              const edge=br.axis?c:b,along=br.axis?b:c;
              const cut=Math.max(0,1-Math.abs(edge-br.which)/.18-Math.abs(along-br.where)/br.wide)*front;
              const shift=br.deep*cut*(br.which?-1:1);
              if(br.axis)c+=shift/((a1-a0)*2.85);else b+=shift/ringY;
              inset+=br.deep*cut;
            }
            if(key)carving=lotusCarving(c,b)*front;
          }
        }
        const theta=a1+(a0-a1)*c,extra=key?.04:0;
        return [bridgeX+x0+(band===0?-lip:0)+xx*a+(band===0?1:-1)*(inset-carving),
          spring+(rise+(ringY+extra)*b)*Math.sin(theta),
          (span+(ringZ+extra)*b)*Math.cos(theta)];
      },base,{r:face?.017:.013,rough:face?.0038:.002,div:key?[2,64,52]:face?[2,9,8]:[3,1,3],shade:face?.96:.82});
    }
  }
  // At each bank a broad impost course transfers the arch load into submerged footings.
  for(const side of [-1,1]){
    const z0=side>0?span-.038:-span-.48;
    for(let course=0;course<2;course++){
      const edges=course===0?[-1.50,-.70,.31,1.50]:[-1.50,-.35,.64,1.50];
      for(let j=0;j<3;j++){
        const x0=bridgeX+edges[j]+.003,x1=bridgeX+edges[j+1]-.003;
        cuboid(x0,course===0?-.24:.098,z0,x1-x0,course===0?.334:.220,
          .518,pick(quayColors),{r:.017,div:[3,1,2],wet:1});
      }
    }
  }
  // Structural backing shows as narrow recessed mortar joints behind the carved shell.
  const lining=new T.Shape();lining.moveTo(-end,-.46);lining.lineTo(-span,-.46);lining.lineTo(-span,spring);
  for(let j=0;j<=64;j++){const t=Math.PI-j*Math.PI/64;lining.lineTo((span+.056)*Math.cos(t),spring+(rise+.065)*Math.sin(t));}
  lining.lineTo(span,-.46);lining.lineTo(end,-.46);
  for(let j=0;j<=96;j++){const zz=end-j*2*end/96;lining.lineTo(zz,crown(zz)-.14);}
  lining.closePath();
  geom=new T.ExtrudeGeometry(lining,{depth:2*halfWidth-.17,bevelEnabled:false});
  appendGeom(geom,(z,y,x)=>[bridgeX+halfWidth-.085-x,y,z],0x7a7a6c,.73);
  // Spandrel stones are trimmed against the extrados rather than intersecting the arch.
  for(const side of [-1,1])for(let row=0;row<14;row++){
    const y0=-.41+row*.315,y1=y0+.307;
    const visibleAt=z=>Math.min(y1,crown(z)-.105)-Math.max(y0,outer(z)-.032)>.055;
    let z=-end;
    for(let j=0;z<end-.04;j++){
      const z0=z,z1=Math.min(end,z+range(.64,.98));z=z1;
      const clipped=[];
      const samples=18;
      for(let k=0;k<=samples;k++){
        const zz=z0+(z1-z0)*k/samples;
        if(visibleAt(zz))clipped.push(zz);
      }
      if(clipped.length<2)continue;
      const lo=clipped[0]+.006,hi=clipped[clipped.length-1]-.006;if(hi-lo<.08)continue;
      const x0=bridgeX+(side<0?-halfWidth:halfWidth-.235),depth=.235;
      block([depth,.306,hi-lo],(u,v,t)=>{
        const zz=lo+(hi-lo)*t,b=Math.max(y0,outer(zz)-.032),top=Math.min(y1,crown(zz)-.105);
        return [x0+depth*u,b+(top-b)*v,zz];
      },pick(baseColors),{r:.016,rough:.0023,div:[1,1,3],fine:false,omit:[side<0?1:0]});
    }
  }
  for(let i=-stepN;i<=stepN;i++){
    const d=i*run,level=treadLevel(Math.abs(i));
    const depth=run-.006,split=i%3===0?.23:range(-.47,.47);
    const cuts=i%3===0?[-halfWidth-.018,split,.80,halfWidth+.018]:[-halfWidth-.018,split,halfWidth+.018];
    for(let k=0;k<cuts.length-1;k++){
      const lo=cuts[k]+.004,hi=cuts[k+1]-.004,w=hi-lo,low=level-.24;
      block([w,.24,depth],(u,v,t)=>{
        const x=lo+w*u,lane=x-.15*Math.sin(i*.58),walk=Math.exp(-lane*lane*2.7);
        const nose=i<0?1-t:t,overhang=smooth(.69,.99,nose);
        const heelDip=Math.exp(-((lane+.25)**2)/.057);
        const wear=walk*(.011+.016*Math.sin(Math.PI*t)**2)+overhang*(.017*walk+.006*heelDip);
        const wornLip=.018*walk*overhang*smooth(.62,.97,v);
        return [bridgeX+x,low+(.24-wear)*v,d+(t-.5)*depth-Math.sign(i)*wornLip];
      },pick(pavedColors),{r:.017,div:[Math.max(4,Math.round(w/.097)),2,7],wet:.32,omit:[2]});
    }
  }
  // The first and last steps sit into the paving, without an exposed underside.
  for(const sign of [-1,1]){
    const z=sign*end;
    cuboid(bridgeX-halfWidth,1.297,z-.084,2*halfWidth,.061,.169,pick(pavedColors),{r:.009,fine:false,rough:.001});
  }

  function profileStone(x,y,z,profile,sides,col) {
    const g=new T.LatheGeometry(profile.map(q=>new T.Vector2(q[0],q[1])),sides);
    appendGeom(g,(u,v,w)=>[x+u,y+v,z+w],col);
  }
  function lotusCapital(x,y,z) {
    profileStone(x,y,z,[[.129,0],[.154,.019],[.153,.030],[.139,.047],[.098,.059],[.101,.078]],32,0xa8aa9c);
    const seg=64,rows=28,col=color(0xa8aa9c),first=stone.p.length/3;
    const shape=[[0,.101],[.12,.111],[.36,.138],[.51,.134],[.72,.100],[.92,.037],[1,.011]];
    for(let j=0;j<=rows;j++){
      const t=j/rows;
      let band=0;while(band<shape.length-2 && t>shape[band+1][0])band++;
      const [a,b]=shape[band],[c,d]=shape[band+1],k=(t-a)/(c-a),body=b+(d-b)*k;
      for(let i=0;i<seg;i++){
        const theta=tau*i/seg,angle=theta*8;
        const arch=.18+.53*(.5+.5*Math.cos(angle))**.72;
        const lobe=Math.pow(.5+.5*Math.cos(angle),1.25)*Math.sin(Math.PI*t)**.8;
        const ridge=Math.exp(-((t-arch)**2)/.00067)*smooth(.10,.30,t)*(1-smooth(.72,.90,t));
        const tip=Math.pow(.5+.5*Math.cos(angle+Math.PI),1.3)*smooth(.41,.73,t)*(1-smooth(.77,.97,t));
        const r=body+.011*lobe+.006*ridge+.008*tip;
        storeVertex(x+r*Math.cos(theta),y+.078+.281*t,z+r*Math.sin(theta),col,.96+.065*lobe-.045*ridge,0);
        if(j){
          const hi=first+j*seg+i,hiNext=first+j*seg+(i+1)%seg;
          stone.i.push(hi-seg,hi,hiNext-seg,hiNext-seg,hi,hiNext);
        }
      }
    }
    const tip=storeVertex(x,y+.366,z,col,1,0),last=first+rows*seg;
    for(let i=0;i<seg;i++)stone.i.push(last+i,tip,last+(i+1)%seg);
  }
  function panelShape(length,height) {
    const a=length/2,b=height/2,p=new T.Shape();
    p.moveTo(-a,-b);p.lineTo(a,-b);p.lineTo(a,b);p.lineTo(-a,b);p.closePath();
    const hole=new T.Path(),w=a*.82,r=b*.60;
    hole.moveTo(-w,0);hole.bezierCurveTo(-w*.89,r*.25,-w*.86,r*.82,-w*.49,r*.8);
    hole.bezierCurveTo(-w*.2,r*.78,-w*.17,r*1.22,0,r*1.31);
    hole.bezierCurveTo(w*.20,r*1.18,w*.25,r*.79,w*.49,r*.8);
    hole.bezierCurveTo(w*.77,r*.83,w*.9,r*.31,w,0);hole.bezierCurveTo(w*.8,-r*.14,w*.8,-r*.71,w*.48,-r*.72);
    hole.bezierCurveTo(w*.22,-r*.73,w*.15,-r*1.04,0,-r*1.07);
    hole.bezierCurveTo(-w*.18,-r*1.02,-w*.19,-r*.72,-w*.48,-r*.72);
    hole.bezierCurveTo(-w*.79,-r*.71,-w*.78,-r*.17,-w,0);
    p.holes.push(hole);return p;
  }
  const posts=[-4.88,-3.66,-2.44,-1.22,0,1.22,2.44,3.66,4.88];
  for(const side of [-1,1]){
    const x=bridgeX+side*1.34;
    for(let j=0;j<posts.length;j++){
      const z=posts[j],y=crown(z)-.023;
      cuboid(x-.135,y-.14,z-.135,.27,.75,.27,pick(baseColors),{r:.019,div:[1,3,1]});
      cuboid(x-.15,y+.53,z-.15,.30,.065,.30,0xa4a699,{r:.015,fine:false});
      // Lotus-bud capitals alternate with restrained square section intermediate posts.
      if(j%2===0){
        lotusCapital(x,y+.575,z);
      }else{
        profileStone(x,y+.57,z,[[.138,0],[.157,.027],[.139,.068],[.104,.104],[.065,.122],[0,.132]],16,0xa3a496);
      }
      if(j===posts.length-1)continue;
      const next=posts[j+1],lo=z+.12,hi=next-.12,len=hi-lo,mid=(lo+hi)/2;
      const deck=t=>(1-t)*crown(z)+t*crown(next);
      for(const [width,ht,elev] of [[.17,.103,.082],[.221,.106,.579]]){
        block([width,ht,len],(u,v,t)=>[x+(u-.5)*width,deck((lo+t*len-z)/(next-z))+elev+ht*v,lo+t*len],
          pick(pavedColors),{r:.023,rough:.0013,div:[1,1,5]});
      }
      geom=new T.ExtrudeGeometry(panelShape(len+.004,.429),{depth:.086,curveSegments:6,
        bevelEnabled:true,bevelSize:.006,bevelThickness:.006,bevelSegments:2});
      appendGeom(geom,(u,v,w)=>[x+.043-w,deck((mid+u-z)/(next-z))+.376+v,mid+u],pick(baseColors));
    }
  }
  // Inset bridge names are oriented to readers approaching along the channel.
  // A distance field from the brush strokes drives actual, shallow V-cuts in
  // the tablet. Its letters and double ruled border use the same granite mesh.
  const cols=272,rows=80;
  const glyph=h.label('听 水 桥',{w:cols*2,h:rows*2,fg:'#fff',font:'500 104px "KaiTi","STKaiti","SimSun",serif'});
  const pixels=glyph.image.getContext('2d').getImageData(0,0,cols*2,rows*2).data;
  const glyphDistance=new Float32Array((cols+1)*(rows+1));
  for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
    const u=Math.min(cols*2-1,i*2),v=Math.min(rows*2-1,j*2);
    const alpha=pixels[4*(v*cols*2+u)+3]/255;
    glyphDistance[j*(cols+1)+i]=alpha>.65?10:alpha*.9;
  }
  for(const direction of [1,-1]){
    for(let vv=1;vv<rows;vv++)for(let uu=1;uu<cols;uu++){
      const i=direction>0?uu:cols-uu,j=direction>0?vv:rows-vv,at=j*(cols+1)+i;
      const up=at-direction*(cols+1),side=at-direction;
      glyphDistance[at]=Math.min(glyphDistance[at],glyphDistance[up]+1,glyphDistance[side]+1,
        glyphDistance[up-direction]+1.414,glyphDistance[up+direction]+1.414);
    }
  }
  glyph.dispose();
  for(const side of [-1,1]){
    const xx=bridgeX+side*(halfWidth+.049);
    const thickness=.052,height=.327,width=1.076,yMid=3.406,col=color(0x9c9e8e);
    cuboid(xx-thickness/2,yMid-height/2,-width/2,thickness,height,width,0x898d7f,{r:.012,rough:.0011,div:[1,1,4]});
    for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
      const u=(i/cols-.5)*(width-.022),v=(j/rows-.5)*(height-.019);
      const edge=Math.min((width-.022)*.5-Math.abs(u),(height-.019)*.5-Math.abs(v));
      const border=Math.max(0,1-Math.abs(edge-.016)/.0055,.55*(1-Math.abs(edge-.027)/.0038));
      const ink=clamp(glyphDistance[(rows-j)*(cols+1)+i]/2);
      const carved=.010*ink+.004*border;
      const relief=.026+.016*smooth(0,.010,edge)-carved;
      const shade=(.97+.023*Math.cos(u*39-v*20))*(1-.57*ink-.20*border);
      const vertex=storeVertex(xx+side*relief,yMid+v,-side*u,col,shade,0);
      if(i&&j){
        const prev=vertex-cols-2;
        stone.i.push(prev,prev+1,vertex,prev,vertex,vertex-1);
      }
    }
  }

  // Running-bond revetments. The rounded cap slightly overhangs the darker water-facing wall.
  const stairPlans=[{side:1,x0:4.86,x1:8.28,width:1.04,lowAtStart:true},{side:-1,x0:-13.72,x1:-10.6,width:.90,lowAtStart:false}];
  for(const sign of [-1,1]){
    const front=3.55,baseZ=sign===1?front:-front-.28;
    const courses=[-.48,-.036,.335,.701,1.067,1.27];
    for(let row=0;row<courses.length-1;row++){
      let x=-21.90,first=true;
      while(x<21.88){
        const len=Math.min(21.91-x,(first && row%2===0)?.47:range(.74,1.28));first=false;
        if(len<.053)break;
        const y=courses[row],height=courses[row+1]-y-.012;
        const x0=x+.005,zSlip=range(-.01,.008),width=len-.011;
        block([width,height,.28],(u,v,t)=>[x0+u*width,y+v*height,baseZ+t*.28+zSlip],
          pick(quayColors),{r:.019,div:[3,1,1],rough:.0039,omit:[sign===1?5:4,2]});
        x+=len;
      }
    }
    let x=-21.90;
    while(x<21.88){
      const width=Math.min(21.91-x,range(.73,1.20));
      if(width<.049)break;
      const z=sign===1?3.484:-3.90;
      cuboid(x+.004,1.254,z,width-.008,.101,.416,pick(pavedColors),
        {r:.018,div:[4,1,2],wet:.28,omit:[2],rough:.0025});
      x+=width;
    }
    // Quoin stones turn the masonry around each end, meeting the exposed cut bank.
    for(const endSign of [-1,1]){
      for(let row=0;row<courses.length-1;row++){
        const length=1.71+.075*Math.sin(row*2.4)+.17*(row%2),count=row%2===0?3:2;
        for(let j=0;j<count;j++){
          const z0=3.712+j*length/count,z1=3.712+(j+1)*length/count-.01;
          cuboid(endSign>0?21.737:-22.006,courses[row]+.003,sign>0?z0:-z1,
            .269,courses[row+1]-courses[row]-.012,z1-z0,pick(quayColors),
            {r:.017,div:[1,1,3],rough:.0028,omit:[endSign>0?0:1,2]});
        }
      }
      for(let j=0;j<3;j++){
        const z0=3.54+j*.650,z1=z0+.643;
        cuboid(endSign>0?21.713:-22.014,1.251,sign>0?z0:-z1,.301,.102,.643,pick(pavedColors),{r:.015,rough:.002,fine:false});
      }
    }
  }
  for(const st of stairPlans){
    const count=9,run=(st.x1-st.x0)/count,z0=st.side>0?2.56:-3.60;
    for(let n=0;n<count;n++){
      const level=(st.lowAtStart?n:count-1-n),top=.105+level*(1.248/(count-1)),x=st.x0+n*run;
      const w=run-.012,h=top+.10,heel=.51+.057*Math.sin(n*2.91+st.side);
      const chipAt=.72+.083*Math.sin(n*3.78),stoneTint=[0x899286,0x90968a,0x919588,0x8b9287][(n+count)%4];
      block([w,h,st.width],(u,v,t)=>{
        const front=st.lowAtStart?1-u:u,lip=smooth(.68,.99,front);
        const lane=Math.exp(-((t-heel)**2)/.055),chip=Math.max(0,1-Math.abs(t-chipAt)/.095);
        const wear=.021*lane*(.38+.62*Math.sin(u*Math.PI)**2)+lip*(.027*lane+.012*chip);
        const nose=.023*lip*lane*smooth(.69,.99,v);
        return [x+.007+w*u+(st.lowAtStart?1:-1)*nose,-.10+(h-wear)*v,z0+st.width*t];
      },stoneTint,{r:.026,rough:.003,div:[8,Math.max(2,level),13],wet:.54,omit:[2,st.side===1?5:4]});
    }
  }
  // Horizontal bores in mooring stones are actual passages for a rope.
  const moorings=[[-16.40,-1],[-10.13,-1],[2.05,-1],[9.44,-1],[15.32,-1],
    [-15.62,1],[-7.43,1],[4.50,1],[8.68,1],[13.65,1],[18.15,1]];
  const tie=new T.Shape();
  tie.moveTo(-.16,0);tie.lineTo(.17,0);tie.lineTo(.156,.165);
  tie.bezierCurveTo(.15,.31,.076,.352,0,.35);tie.bezierCurveTo(-.094,.345,-.158,.296,-.16,.166);tie.closePath();
  const hole=new T.Path();hole.absellipse(0,.202,.062,.064,0,tau,true,0);tie.holes.push(hole);
  geom=new T.ExtrudeGeometry(tie,{depth:.19,bevelEnabled:true,bevelSize:.012,bevelThickness:.012,bevelSegments:3,curveSegments:13});
  for(const [x,s] of moorings){
    appendGeom(geom,(u,v,w)=>[x+u,1.345+v,s*3.705+w-.095],pick(quayColors));
  }

  // Moss plants root along a limited number of damp joints. A naturally uneven
  // fringe interrupts the boundary between the wall and the reflected image.
  function tuft(x,y,z,side,sz){
    const base=color(pick([0x626a3c,0x697548,0x74804b,0x838951,0x5a6d46])),tips=color(0x9b9e5d);
    for(let l=0;l<7;l++){
      const heading=range(0,tau),length=range(.033,.079)*sz,lean=range(.42,.91),w=range(.004,.010)*sz;
      const dx=Math.cos(heading)*length,dy=Math.sin(heading)*length,off=plants.p.length/3;
      for(const [u,v,bend] of [[0,0,0],[.54,-1,.67],[.59,0,1],[.54,1,.67],[1,0,.61]]){
        const t=Math.sin(u*2.13);
        plants.p.push(x+u*dx+v*w*Math.sin(heading),y+u*dy-v*w*Math.cos(heading),z-side*(bend*lean*length+t*.009*sz));
        const k=(u*u)*.51;
        plants.c.push((1-k)*base.r+k*tips.r,(1-k)*base.g+k*tips.g,(1-k)*base.b+k*tips.b);
      }
      plants.i.push(off,off+2,off+1,off,off+3,off+2,off+1,off+2,off+4,off+2,off+3,off+4);
    }
  }
  for(const s of [-1,1]){
    for(let cl=0;cl<61;cl++){
      const x=range(-21.26,21.26),y=pick([.32,.33,.70,1.06,1.25])+range(-.014,.014);
      if(stairPlans.some(st=>st.side===s && x>st.x0-.14 && x<st.x1+.14))continue;
      const number=Math.floor(range(2,11)),size=range(.54,1.07);
      for(let k=0;k<number;k++){
        const xx=x+(k-number/2)*.028;tuft(xx,y+Math.sin(k*1.2)*.008,s*(3.545+range(-.009,.003)),s,size);
      }
    }
  }
  const maps=minerals();
  const stoneMat=new T.MeshStandardMaterial({name:'晨露花岗岩与潮痕',map:maps.albedo,bumpMap:maps.surface,
    bumpScale:.0085,roughnessMap:maps.surface,roughness:.95,vertexColors:true});
  stoneMat.onBeforeCompile=shader=>{
    shader.uniforms.canalPatina={value:maps.weather};
    shader.vertexShader='attribute float dampness; attribute float stoneEdge; varying vec2 vWeather; varying vec3 vRockP; varying vec3 vLocalN;\n'+shader.vertexShader;
    shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\nvWeather=vec2(dampness,stoneEdge);vRockP=position;vLocalN=normal;');
    shader.fragmentShader='uniform sampler2D canalPatina; varying vec2 vWeather; varying vec3 vRockP; varying vec3 vLocalN;\n'+shader.fragmentShader;
    shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec3 rockN=normalize(vLocalN);
      float wall=1.-smoothstep(.28,.88,abs(rockN.y));
      float along=dot(vRockP.xz,vec2(.94,.77));
      vec2 largeUv=vec2(along*.153,vRockP.y*.297)+vec2(.15,.32);
      vec3 broad=texture2D(canalPatina,largeUv).rgb;
      vec3 flake=texture2D(canalPatina,vec2(along*.454,vRockP.y*.83)+broad.r*.25).rgb;
      vec3 run=texture2D(canalPatina,vec2(along*.354+flake.r*.014,vRockP.y*.072+broad.b*.044)).rgb;
      float seam=vWeather.y*(.61+.39*broad.r);
      float filmTop=.23+.13*broad.r+.032*(flake.b-.5);
      float splash=wall*(1.-smoothstep(filmTop+.015,filmTop+.38+flake.r*.14,vRockP.y));
      float calcium=wall*(1.-smoothstep(.008,.036,abs(vRockP.y-filmTop)))*smoothstep(.38,.68,flake.g);
      float lichen=smoothstep(.45,.68,flake.g+.13*run.r-.037*broad.b)*splash;
      float streak=smoothstep(.48,.65,run.g+.16*run.b)*wall*(.28+.62*broad.r);
      // Recessed joints collect fines. Calcium marks the fluctuating water edge,
      // while capillary stains extend unevenly up the vertical stone faces.
      diffuseColor.rgb*=mix(vec3(1.),vec3(.58,.60,.55),seam*(.62+.30*wall));
      diffuseColor.rgb*=mix(vec3(1.),vec3(.62,.66,.62),streak);
      diffuseColor.rgb*=mix(vec3(1.),vec3(.40,.51,.32),lichen*.89);
      diffuseColor.rgb+=vec3(.025,.022,.014)*calcium;
      diffuseColor.rgb*=mix(.88,1.075,broad.r);
      // The soffit receives much less sky than the carved exterior faces.
      float inner=0.31+2.38*sqrt(max(0.,1.-pow(clamp(abs(vRockP.z)/3.06,0.,1.),2.)));
      float insideWidth=1.-smoothstep(.77,1.49,abs(vRockP.x+2.));
      float insideSpan=1.-smoothstep(3.19,3.56,abs(vRockP.z));
      float vault=insideWidth*insideSpan*(1.-smoothstep(.025,.64,vRockP.y-inner));
      diffuseColor.rgb*=mix(vec3(1.),vec3(.33,.37,.36),vault*(.83+.17*flake.r));
      // Diagonal bolster cuts stop at the edge of each voussoir. They are
      // individually resolved near the bridge and filtered away at a distance.
      vec2 ellipse=vec2(vRockP.z/3.06,(vRockP.y-.31)/2.38);
      float radial=length(ellipse),angle=atan(ellipse.y,ellipse.x);
      float ringMask=smoothstep(.991,1.017,radial)*(1.-smoothstep(1.135,1.155,radial))
                   *smoothstep(1.38,1.47,abs(vRockP.x+2.))*smoothstep(.73,.97,abs(rockN.x))
                   *smoothstep(.31,.41,vRockP.y);
      float keyGap=smoothstep(.14,.23,abs(vRockP.z));
      float wedge=angle*31./3.14159265,which=floor(wedge),offset=fract(sin(which*39.548+3.1)*854.1);
      float stoneU=(fract(wedge)-.5)*.32,stoneV=(radial-1.)*2.7;
      float tooled=ringMask*keyGap*(1.-smoothstep(.134,.155,abs(stoneU)));
      float phase=(stoneU+(.27+.32*offset)*stoneV)*53.+offset+flake.b*.19;
      float resolution=1.-smoothstep(.13,.52,fwidth(phase));
      float groove=1.-smoothstep(.035,.26,abs(fract(phase)-.5));
      float interrupted=smoothstep(.28,.56,run.b*.40+flake.g*.60+sin(stoneV*25.+offset)*.12);
      float margin=1.-smoothstep(.018,.090,min(.157-abs(stoneU),min(stoneV,.37-stoneV)));
      float chisel=tooled*resolution*interrupted*groove*(.46+.54*margin);
      diffuseColor.rgb*=1.-.16*chisel;
    `).replace('#include <roughnessmap_fragment>',`
      #include <roughnessmap_fragment>
      roughnessFactor=mix(roughnessFactor,.27,clamp(.80*vWeather.x+.14*streak,0.,.92));
      roughnessFactor=mix(roughnessFactor,.77,lichen*.70);
    `).replace('#include <normal_fragment_maps>',`
      #include <normal_fragment_maps>
      normal=perturbNormalArb(-vViewPosition,normal,-.42*vec2(dFdx(chisel),dFdy(chisel)),faceDirection);
    `);
  };
  stoneMat.customProgramCacheKey=()=> 'tingshui-carved-granite';
  function finish(b,mat,name){
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(b.p,3));
    g.setAttribute('color',new T.Float32BufferAttribute(b.c,3));
    if(b.uv)g.setAttribute('uv',new T.Float32BufferAttribute(b.uv,2));
    if(b.damp)g.setAttribute('dampness',new T.Float32BufferAttribute(b.damp,1));
    if(b.edge)g.setAttribute('stoneEdge',new T.Float32BufferAttribute(b.edge,1));
    g.setIndex(b.i);g.computeVertexNormals();g.computeBoundingSphere();
    const mesh=new T.Mesh(g,mat);mesh.name=name;mesh.receiveShadow=true;mesh.castShadow=true;group.add(mesh);
  }
  finish(stone,stoneMat,'听水桥、桥券、临河石阶与驳岸');
  finish(plants,new T.MeshStandardMaterial({name:'河埠石缝青苔',vertexColors:true,roughness:.88,side:T.DoubleSide}),'沿驳岸石缝生长的苔丛');
  // The two cut banks expose bedding gravel and layers of silty clay under the
  // alley paving. The masonry return at each canal mouth overlaps this section.
  const cut={p:[],c:[],uv:[],i:[]};
  const limits=[-.837,-.49,-.263,.082,.32,.55,.82,1.052,1.197,1.307];
  const soils=[0x62635b,0x716f61,0x686a60,0x7f7969,0x777867,0x7f7c68,0x6b705f,0x747564,0x62675e];
  function sectionVertex(p,y,hex,factor,outset=0){
    const x=p.x+p.nx*outset,z=p.z+p.nz*outset,c=color(hex),i=cut.p.length/3;
    cut.p.push(x,y,z);cut.c.push(c.r*factor,c.g*factor,c.b*factor);cut.uv.push(p.s*1.25,y*1.47);
    return i;
  }
  function horizon(level,x,z){
    if(level===0||level===limits.length-1)return limits[level];
    const m=level>6?.31:1,coord=x*.27+z*.23;
    return limits[level]+m*(.061*Math.sin(coord+level*.83)+.023*Math.cos(coord*2.82-level*.43)+.006*Math.sin(coord*13+level));
  }
  for(const sign of [-1,1]){
    const poly=[];
    function record(x,z,nx,nz){
      const prior=poly[poly.length-1],xx=x*sign,zz=z*sign;
      const s=prior?prior.s+Math.hypot(xx-prior.x,zz-prior.z):0;
      poly.push({x:xx,z:zz,nx:nx*sign,nz:nz*sign,s});
    }
    const xEnd=21.985,zEnd=11.990,r=.21,xArc=xEnd-r,zArc=zEnd-r;
    for(let j=0;j<=36;j++)record(-xEnd,3.64+(zArc-3.64)*j/36,-1,0);
    for(let j=1;j<=8;j++){
      const a=Math.PI-j*Math.PI/16;record(-xArc+r*Math.cos(a),zArc+r*Math.sin(a),Math.cos(a),Math.sin(a));
    }
    for(let j=1;j<=168;j++)record(-xArc+2*xArc*j/168,zEnd,0,1);
    for(let j=1;j<=8;j++){
      const a=Math.PI*.5-j*Math.PI/16;record(xArc+r*Math.cos(a),zArc+r*Math.sin(a),Math.cos(a),Math.sin(a));
    }
    for(let j=1;j<=36;j++)record(xEnd,zArc-(zArc-3.64)*j/36,1,0);
    for(let k=0;k<soils.length;k++){
      let prev=0;
      for(let j=0;j<poly.length;j++){
        const q=poly[j],bottom=horizon(k,q.x,q.z),top=horizon(k+1,q.x,q.z);
        const patina=.92+.061*Math.sin(q.s*.88+k*2.74)+.044*Math.cos(q.s*1.58-k*.89);
        const i=sectionVertex(q,bottom,soils[k],patina*.91);
        sectionVertex(q,bottom+(top-bottom)*.42,soils[k],patina*1.02);
        sectionVertex(q,top,soils[k],patina*.98);
        if(j)for(let row=0;row<2;row++)cut.i.push(prev+row,i+row,prev+row+1,prev+row+1,i+row,i+row+1);
        prev=i;
      }
    }
    // Cleft, water-rounded fragments left visible by the section plane. Keep
    // higher concentrations in the gravel bed directly beneath the paving.
    const fragments=[0x747869,0x9a9383,0x72796c,0x8e9182,0x666c62,0x98998a];
    for(let j=0;j<poly.length-1;j++){
      const a=poly[j],b=poly[j+1],ds=b.s-a.s,tx=(b.x-a.x)/ds,tz=(b.z-a.z)/ds;
      for(let k=0;k<5;k++){
        if(rand()>(k<3?.70:.37))continue;
        const u=rand(),y=k<3?range(1.003,1.259):range(-.65,.947);
        const x=a.x+(b.x-a.x)*u,z=a.z+(b.z-a.z)*u;
        const q={x,z,nx:a.nx,nz:a.nz,s:a.s+ds*u};
        const hw=range(.018,.085),hh=range(.008,.032),rock=pick(fragments);
        const start=cut.p.length/3;sectionVertex(q,y,rock,.99,.015);
        const count=6,turn=range(0,tau);
        for(let l=0;l<count;l++){
          const t=turn+tau*l/count,dx=Math.cos(t)*hw*range(.78,1.16),dy=Math.sin(t)*hh;
          sectionVertex({...q,x:x+tx*dx,z:z+tz*dx,s:q.s+dx},y+dy+dx*.13,rock,.82+.18*Math.max(0,dy/hh),.004);
        }
        for(let l=0;l<count;l++)cut.i.push(start,start+1+l,start+1+(l+1)%count);
      }
    }
  }
  finish(cut,new T.MeshStandardMaterial({name:'水乡夯岸剖面',vertexColors:true,map:maps.albedo,bumpMap:maps.surface,bumpScale:.012,roughness:.95}),'石板道下的碎石与河泥层');
  return group;
}
