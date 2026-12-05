/* The two moored boats, woven fishing gear and the coppiced riverside willow.
   Boat stations and all fittings are in metres relative to each boat's waterline. */
function buildRiverLife(h) {
  const T=THREE, tau=Math.PI*2;
  const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
  let seed=0x8bc129ad;
  function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}
  const range=(a,b)=>a+(b-a)*random(),pick=xs=>xs[Math.floor(random()*xs.length)];
  const clamp=(a,b,c)=>Math.max(b,Math.min(c,a));
  const colors=new Map();
  function tint(hex){if(!colors.has(hex))colors.set(hex,new T.Color(hex));return colors.get(hex);}
  function pixels(w,h,fn,color=false){
    const data=new Uint8Array(w*h*4);
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      const c=fn(x,y),i=(y*w+x)*4;
      for(let k=0;k<3;k++)data[i+k]=clamp(c[k],0,255);
      data[i+3]=255;
    }
    const tex=new T.DataTexture(data,w,h,T.RGBAFormat);
    if(color)tex.colorSpace=T.SRGBColorSpace;
    tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.generateMipmaps=true;
    tex.minFilter=T.LinearMipmapLinearFilter;tex.magFilter=T.LinearFilter;tex.anisotropy=8;tex.needsUpdate=true;return tex;
  }
  const woodMap=pixels(512,256,(x,y)=>{
    const u=x/512*tau,v=y/256*tau;
    const wiggle=.22*Math.sin(u)+.082*Math.sin(3*u+v*2)+.035*Math.cos(8*u-2*v);
    const grain=Math.sin(v*29+wiggle*9),wide=Math.sin(v*9+wiggle*4);
    const fine=Math.sin(81*v+7*wiggle+Math.sin(u*4))*.5+.5;
    const line=(.5+.5*grain)**12*30,noise=(random()-.5)*12;
    return [218+9*wide-line+noise+5*fine,206+9*wide-line+noise+5*fine,183+10*wide-line+noise+6*fine];
  },true);
  const woodBump=pixels(256,128,(x,y)=>{
    const u=x/256*tau,v=y/128*tau,groove=(.5+.5*Math.sin(v*29+1.98*Math.sin(u)+.62*Math.sin(3*u+v*2)))**10;
    const a=160-83*groove+range(-10,10);return [a,a,a];
  });
  const leafMap=pixels(144,288,(x,y)=>{
    const u=x/143*2-1,v=y/287,mid=Math.exp(-Math.abs(u)*34);
    const side=(.5+.5*Math.cos(52*v+3.6*Math.abs(u)+u*u*2))**10*(1-Math.abs(u))*.7;
    const n=range(-4,4);return [208+36*mid+12*side+n,224+22*mid+10*side+n,176+26*mid+8*side+n];
  },true);
  const ribMap=pixels(144,288,(x,y)=>{
    const u=x/143*2-1,v=y/287,mid=Math.exp(-Math.abs(u)*33);
    const a=109+71*mid+24*(.5+.5*Math.cos(52*v+3.6*Math.abs(u)+u*u*2))**11*(1-Math.abs(u));
    return [a,a,a];
  });
  const wood=new T.MeshStandardMaterial({vertexColors:true,map:woodMap,bumpMap:woodBump,bumpScale:.0019,roughness:.63,side:T.DoubleSide});
  const reed=new T.MeshStandardMaterial({vertexColors:true,roughness:.66,side:T.DoubleSide});
  // UV x follows the fibre of each strip, including the strips wrapped around
  // the roof. A separate height map keeps fine grooves visible in raking light.
  function fibre(x,y){
    const u=x/256*tau,v=y/96*tau;
    return .5+.5*Math.cos(v*9.+.66*Math.sin(u+v)+.25*Math.sin(u*7.-v*2.));
  }
  const bambooMap=pixels(256,96,(x,y)=>{
    const f=fibre(x,y),scratch=f**12, fleck=Math.cos(x*1.71+y*2.21)*2.1;
    return [214+19*f-13*scratch+fleck,210+18*f-16*scratch+fleck,193+17*f-17*scratch+fleck];
  },true);
  const bambooHeight=pixels(256,96,(x,y)=>{
    const a=111+47*fibre(x,y)-47*fibre(x,y)**12;return [a,a,a];
  });
  const splitBamboo=new T.MeshStandardMaterial({vertexColors:true,map:bambooMap,bumpMap:bambooHeight,bumpScale:.00065,roughness:.48,side:T.DoubleSide});
  const wet=new T.MeshStandardMaterial({vertexColors:true,roughness:.38,metalness:.06,side:T.DoubleSide});
  const metal=new T.MeshStandardMaterial({vertexColors:true,roughness:.44,metalness:.56,side:T.DoubleSide});
  const leaves=new T.MeshStandardMaterial({vertexColors:true,map:leafMap,bumpMap:ribMap,bumpScale:.0006,side:T.DoubleSide,roughness:.56});
  const calicoMap=pixels(384,256,(x,y)=>{
    const u=x/384,v=y/256,cellX=Math.floor(u*8),cellY=Math.floor(v*5);
    const px=((u*8+.5*(cellY%2))%1)-.5,py=(v*5%1)-.5;
    const a=Math.atan2(py,px),r=Math.hypot(px,py);
    const ring=Math.abs(r-(.14+.038*Math.cos(5*a+cellX*.8)));
    const resist=ring<.025 || r<.032 || (v>.917 && v<.925) || (v>.94 && v<.965);
    const thread=2.6*Math.cos(x*.93)+2.2*Math.cos(y*1.65)+1.8*Math.sin(u*tau*5+v*tau*3);
    return resist?[179+thread,181+thread,153+thread]:[39+thread,62+thread,76+thread];
  },true);
  const calico=new T.MeshStandardMaterial({vertexColors:true,map:calicoMap,roughness:.88,side:T.DoubleSide});
  function chapter(name,parent,px,py,pz,yaw=0){
    const group=new T.Group();group.name=name;group.position.set(px,py,pz);group.rotation.y=yaw;parent.add(group);
    const batches=new Map();
    function batch(mat){
      if(!batches.has(mat))batches.set(mat,{p:[],uv:[],color:[],i:[]});return batches.get(mat);
    }
    function vertex(b,p,c,u=0,v=0,light=1){
      const id=b.p.length/3;b.p.push(p.x,p.y,p.z);b.color.push(c.r*light,c.g*light,c.b*light);b.uv.push(u,v);return id;
    }
    function sheet(mat,n,m,at,color,uv=(s,t)=>[s,t],flip=false){
      const b=batch(mat),start=b.p.length/3,c=tint(color);
      for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){
        const s=i/n,t=j/m,[u,v]=uv(s,t);vertex(b,at(s,t),c,u,v);
        if(i&&j){
          const e=start+i*(m+1)+j,a=e-m-2,d=e-1,f=e-m-1;
          if(flip)b.i.push(a,f,d,f,e,d);else b.i.push(a,d,f,f,d,e);
        }
      }
    }
    function tube(mat,path,radii,color,sides=8,oval=1){
      const b=batch(mat),start=b.p.length/3,c=tint(color);let axis=V(0,1,0),along=0;
      for(let i=0;i<path.length;i++){
        if(i)along+=path[i].distanceTo(path[i-1]);
        const tan=path[Math.min(i+1,path.length-1)].clone().sub(path[Math.max(i-1,0)]).normalize();
        if(Math.abs(axis.dot(tan))>.96)axis=Math.abs(tan.z)<.79?V(0,0,1):V(1,0,0);
        axis.addScaledVector(tan,-axis.dot(tan)).normalize();
        const cross=tan.clone().cross(axis),r=typeof radii==='number'?radii:radii[i];
        for(let k=0;k<=sides;k++){
          const a=k/sides*tau;
          vertex(b,path[i].clone().addScaledVector(axis,Math.cos(a)*r).addScaledVector(cross,Math.sin(a)*r*oval),c,along,k/sides);
          if(i&&k){const f=start+i*(sides+1)+k,aa=f-sides-2,d=f-1,bb=f-sides-1;b.i.push(aa,bb,d,bb,f,d);}
        }
      }
    }
    function points(n,fn){return Array.from({length:n+1},(_,i)=>fn(i/n));}
    function finish(){
      for(const [mat,b] of batches){
        const geo=new T.BufferGeometry();
        geo.setAttribute('position',new T.Float32BufferAttribute(b.p,3));geo.setAttribute('uv',new T.Float32BufferAttribute(b.uv,2));geo.setAttribute('color',new T.Float32BufferAttribute(b.color,3));
        geo.setIndex(b.i);geo.computeVertexNormals();geo.computeBoundingSphere();const mesh=new T.Mesh(geo,mat);mesh.castShadow=mesh.receiveShadow=true;group.add(mesh);
      }
    }
    return {group,batch,vertex,sheet,tube,points,finish};
  }
  function rope(c,path,radius){
    c.tube(reed,path,radius*.70,0x826d4c,7);
    const tangents=path.map((p,i)=>path[Math.min(i+1,path.length-1)].clone().sub(path[Math.max(i-1,0)]).normalize());
    let dist=0;const lengths=path.map((p,i)=>{if(i)dist+=p.distanceTo(path[i-1]);return dist;});
    const axis=[];let n=V(0,1,0);
    for(const t of tangents){if(Math.abs(n.dot(t))>.97)n=V(1,0,0);n=n.clone().addScaledVector(t,-n.dot(t)).normalize();axis.push(n);}
    for(let s=0;s<3;s++){
      const strand=path.map((p,i)=>{
        const a=(s/3+lengths[i]/(radius*7))*tau;
        return p.clone().addScaledVector(axis[i],Math.cos(a)*radius*.57).addScaledVector(tangents[i].clone().cross(axis[i]),Math.sin(a)*radius*.57);
      });
      c.tube(reed,strand,radius*.44,[0xab9063,0x8f784f,0xb3976b][s],5);
    }
  }
  function basket(c,center,r,ht,lidded=false){
    const pos=(a,t,ofs=0)=>{
      const radius=r*(.72+.32*Math.sin(t*Math.PI*.61)+.03*Math.sin(t*5))+ofs;
      return V(center.x+Math.cos(a)*radius,center.y+t*ht,center.z+Math.sin(a)*radius*.91);
    };
    c.sheet(reed,32,7,(s,t)=>pos(tau*s,t,-.009),0x6f5a39,(s,t)=>[s,t],true);
    for(let k=0;k<24;k++){
      const a=k*tau/24;
      c.tube(reed,c.points(13,t=>pos(a,t,.0025*Math.cos(t*8*tau+k*Math.PI))),.0065, k%4===0?0xbca270:0x977b4f,5);
    }
    for(let k=0;k<11;k++){
      const t=(k+.28)/11;
      c.sheet(reed,72,2,(u,v)=>pos(u*tau,clamp(t+(v-.5)*.068,0,1),.0045+.0032*Math.cos(u*tau*12+k*Math.PI)),pick([0xa38855,0xb79a62,0xaf915e]));
    }
    c.tube(reed,c.points(40,s=>pos(s*tau,1)),.010,0xccb17b,7);
    if(lidded){
      for(let j=0;j<12;j++){
        const k=(j-5.5)/6,half=Math.sqrt(1-k*k)*r;
        c.sheet(reed,9,2,(s,t)=>V(center.x+(s*2-1)*half,center.y+ht+.013+.015*Math.sin(s*Math.PI),center.z+(k+(t-.5)*.14)*r*.9),j%3?0xb09768:0xc1a979);
      }
    }else{
      c.tube(reed,c.points(20,s=>V(center.x+Math.cos(s*Math.PI)*r,center.y+ht+Math.sin(s*Math.PI)*r*.92,center.z+.018*Math.sin(s*Math.PI))),.010,0x987644,7);
    }
  }
  function buildBoat(px,pz,angle,cargo){
    const c=chapter(cargo?'晨市货舢':'双舱乌篷船',h.group,px,.08,pz,angle);
    const L=cargo?5.00:6.76,beam=cargo?.78:.82;
    const woods=cargo?[0x806448,0x8e7250,0x936f4e,0x806d50]:[0x5e4a3c,0x695342,0x604b3e,0x715940];
    function section(x){
      const u=Math.abs(x*2/L),point=Math.max(.002,1-u**(cargo?2.75:2.28));
      return {width:beam*(.012+.988*point**.60),bottom:-.29+.39*u**3.6,rail:(cargo?.39:.49)+(cargo?.28:.39)*u**3.1};
    }
    function shell(x,t,side,inset=0){
      const s=section(x),cross=.084+.916*Math.sin(Math.PI*.5*t)**.74;
      return V(x,s.bottom+(s.rail-s.bottom)*t,side*Math.max(.002,s.width*cross-inset));
    }
    function treenail(x,level,side,rad){
      const p=shell(x,level,side,-.015);
      const normal=shell(x+.002,level,side).sub(shell(x-.002,level,side))
        .cross(shell(x,level+.001,side).sub(shell(x,level-.001,side))).normalize().multiplyScalar(side);
      const tangent=V(1,0,0).addScaledVector(normal,-normal.x).normalize(),bitangent=normal.clone().cross(tangent);
      const batch=c.batch(metal),color=tint(0x5e5347),tip=p.clone().addScaledVector(normal,.003);
      const head=c.vertex(batch,tip,color,.5,.5),rim=[];
      for(let k=0;k<8;k++){
        const a=k*tau/8;rim.push(c.vertex(batch,p.clone().addScaledVector(tangent,Math.cos(a)*rad).addScaledVector(bitangent,Math.sin(a)*rad),color));
      }
      for(let k=0;k<8;k++)batch.i.push(head,rim[k],rim[(k+1)%8]);
    }
    for(const side of [-1,1]){
      for(let row=0;row<8;row++){
        // Boatwrights stagger the scarf joints so adjacent hull planks do not
        // end together. The backing appears as caulk in each actual narrow gap.
        const ends=row%3===0?[-.5,-.15,.30,.5]:row%3===1?[-.5,-.31,.12,.5]:[-.5,-.045,.38,.5];
        c.sheet(wood,56,3,(u,v)=>shell((u-.5)*L,(row+v)/8,side,.002),0x423c33,(s,t)=>[s*3,t*.22],side<0);
        for(let k=1;k<ends.length;k++){
          const a=ends[k-1],b=ends[k],len=(b-a)*L;
          c.sheet(wood,Math.ceil(len*13),5,(u,v)=>{
            const left=a*L+(k>1?.0027+(v-.5)*.072:0),right=b*L-(k<ends.length-1?.0027-(v-.5)*.072:0);
            const p=shell(left+(right-left)*u,(row+.023+v*.953)/8,side);
            p.z+=side*(.007+.009*Math.sin(v*Math.PI)**.52);return p;
          },woods[(row+(k===2?1:0))%4],(s,t)=>[s*len*.60+k*.27,row*.243+t*.22],side<0);
        }
        c.sheet(wood,48,2,(u,v)=>shell((u-.5)*L,(row+.012+v*.976)/8,side,.033),row%2?0xae8b5f:0x987550,(s,t)=>[s*3.6,row*.25+t*.19],side>0);
        if(row>3){
          for(let station=-8;station<=8;station++){
            treenail(station*L*.054+(row%2?.032:-.032),(row+.54)/8,side,cargo?.0085:.010);
          }
        }
      }
      const trim=c.points(88,u=>shell((u-.5)*L,1,side));
      c.tube(wood,trim,.042,cargo?0x6d634a:0x754f35,8,.82);
      const strake=c.points(80,u=>{const p=shell((u-.5)*L,.80,side);p.z+=side*.023;return p;});
      c.tube(wet,strake,.017,cargo?0x606652:0x74664c,7);
    }
    const bottom=c.points(72,t=>{const x=(t-.5)*L;return V(x,section(x).bottom,0);});
    c.tube(wood,bottom,.07,0x5c4a34,8);
    for(let i=0;i<17;i++){
      const x=(i-8)/8*L*.461;
      const pts=c.points(22,t=>shell(x,Math.abs(t*2-1),t>.5?1:-1,.049));
      c.tube(wood,pts,.028,0xab8b5d,7,.70);
    }
    // Narrow boards follow the sheer to a pointed bow. The cargo boat is open.
    for(let i=0;i<27;i++){
      const x=(i-13)*L/27,u=x*2/L,top=.205+.38*Math.abs(u)**3.1;
      const sheetWidth=section(x).width*.86;
      c.sheet(wood,10,2,(a,b)=>V(x+(b-.5)*L/27*.98,top+.011*(1-(a*2-1)**2),(a*2-1)*sheetWidth),
        pick([0x96754e,0xa8855b,0xb18e63,0x8f7252]),(a,b)=>[a*.86,i*.17+b*.16]);
    }
    for(const sign of [-1,1]){
      const x=sign*L*.497,b=section(x);
      c.tube(wood,[V(x-sign*.10,b.bottom+.05,0),V(x,b.rail-.09,0),V(x+sign*.055,b.rail+.1,0)],[.07,.055,.03],0x71513a,9,.72);
    }
    if(!cargo){
      function cover(x0,x1,lift,phase){
        const len=x1-x0;
        function arch(x,a,offset=0){
          // Hand-bent bamboo hoops are taller at the inner lap of each sliding hood.
          const t=(x-x0)/len,peak=.015*Math.cos(t*Math.PI)+lift;
          const r=section(x).width*.965+offset;
          return V(x,.519+(.995+peak+offset)*Math.sin(a)+.008*Math.cos(a*2),Math.cos(a)*r);
        }
        const sweep=Math.PI+.058,angle=v=>v*sweep-.029;
        c.sheet(reed,24,64,(u,v)=>arch(x0+len*u,angle(v),-.0085),0x514636);
        // The underside of the woven mat is visible from the open ends; its
        // paler splints and the inner hoops sit inside the waterproof outer skin.
        for(let j=0;j<48;j++){
          c.sheet(splitBamboo,20,3,(u,v)=>arch(x0+len*u,angle((j+.5+(v-.5)*.965)/48),-.011-.0018*Math.sin(Math.PI*v)),
            [0xb39a72,0xa8926b,0xaf9973,0x9e8865][(j*5+Math.floor(phase*3))%4],(u,v)=>[u*3.1+j*.27,v]);
        }
        for(let j=0;j<16;j++){
          const x=x0+(j+.5)*len/16;
          c.sheet(splitBamboo,54,2,(u,v)=>arch(x+(v-.5)*.012,angle(u),-.014),0x9a805d,(u,v)=>[u*4.2,v]);
        }
        // Plain weave: at every crossing the radial offsets of the two
        // flattened splints have opposite signs, alternating with both indices.
        const strips=76,crossings=46;
        const warpTones=[0x484d49,0x59605a,0x51574c,0x646357,0x50574f,0x5b5e51];
        const weftTones=[0x585e55,0x6b6b5a,0x606357,0x555b54,0x73715f];
        const oilWear=Array.from({length:43},random);
        for(let j=0;j<strips;j++){
          const patina=oilWear[Math.floor(j/strips*oilWear.length)];
          const tone=warpTones[(j*11+Math.floor(patina*4)+Math.round(phase*5))%warpTones.length];
          c.sheet(splitBamboo,crossings*3,4,(u,v)=>{
            const a=angle((j+.5+(v-.5)*.92)/strips),q=Math.cos((u*crossings-.5+j)*Math.PI);
            return arch(x0+u*len,a,.0055+.0037*q+.0016*Math.sin(v*Math.PI)+.0005*Math.sin(u*21+j+phase));
          },tone,(u,v)=>[3.1*u+j*.437,v]);
        }
        for(let j=0;j<crossings;j++){
          const x=x0+(j+.50)*len/crossings;
          c.sheet(splitBamboo,strips*3,4,(u,v)=>{
            const weave=-.0037*Math.cos((u*strips-.5+j)*Math.PI);
            return arch(x+(v-.5)*len/crossings*.91,angle(u),.0055+weave+.0016*Math.sin(v*Math.PI));
          },weftTones[(j*7+Math.floor(j/9))%weftTones.length],(u,v)=>[u*5.1+j*.312,v]);
        }
        // A few worn splints expose the bamboo under the dark tung-oil finish.
        // Taper both ends so these read as scuffs along the fibre.
        for(let k=0;k<14;k++){
          const j=(k*23+Math.round(phase*20))%strips,start=.08+((k*13)%33)/45,extent=.025+.006*(k%6);
          c.sheet(splitBamboo,12,2,(s,v)=>{
            const u=start+s*extent,frac=.5+(v-.5)*.13*Math.sin(.08+s*(Math.PI-.16));
            const a=angle((j+frac)/strips),q=Math.cos((u*crossings-.5+j)*Math.PI);
            return arch(x0+u*len,a,.0076+.0037*q+.0005*Math.sin(u*21+j+phase));
          },k%4?0x9a8b6c:0xac936d,(s,v)=>[s,v*.3]);
        }
        for(const t of [.012,.34,.67,.988]){
          const x=x0+t*len;
          c.tube(reed,c.points(46,v=>arch(x,-.028+v*(Math.PI+.056),-.024)),.020,0xb59866,7);
          const boundary=t<.02||t>.98;
          c.tube(wet,c.points(52,v=>arch(x,-.033+v*(Math.PI+.066),.018)),boundary?.022:.013,boundary?0x6e664f:0x555547,8,.75);
          for(const side of [0,1]){
            const p=arch(x,side*Math.PI,-.003);
            c.tube(wood,[V(x,.39,p.z*.96),p],.021,0x9d7b4c,8);
          }
          if(boundary){
            // Fine rattan stitches bind the exposed mat edge to the solid hoop.
            for(let j=0;j<25;j++){
              const a=angle((j+.50)/25);
              const stitch=c.points(12,v=>{
                const theta=v*tau,da=.006*Math.sin(theta)+.003*(v-.5);
                return arch(x+.024*Math.cos(theta),a+da,.008+.025*Math.sin(theta));
              });
              c.tube(reed,stitch,.0037,j%4?0xa68f66:0xc0a67a,5);
            }
          }
        }
        for(const eave of [0,1]){
          const a=angle(eave);
          c.tube(splitBamboo,c.points(44,u=>arch(x0+u*len,a,.010)),.013,0x756951,8);
        }
      }
      cover(-1.75,-.34,.015,0);cover(-.22,1.22,.065,.65);
      for(const side of [-1,1]){
        // Slatted cabin benches remain visible through both openings.
        for(let k=0;k<3;k++){
          c.sheet(wood,15,3,(u,v)=>V(-1.71+u*2.86,.425+.002*Math.sin(Math.PI*v),side*(.40+k*.075+v*.068)),k%2?0xa2835e:0x97744d,(u,v)=>[u*2.,v*.29+k*.3]);
        }
        c.sheet(wood,18,2,(u,v)=>V(-1.71+u*2.86,.377+.048*v,side*.397),0x836447,(u,v)=>[u*2.,v*.2]);
        for(const x of [-1.55,-.57,.46,1.04]){
          c.tube(wood,[V(x,.22,side*.52),V(x,.405,side*.52)],.025,0x746346,7);
          c.tube(wood,[V(x-.08,.25,side*.57),V(x+.06,.402,side*.407)],.015,0x8c7050,7);
        }
      }
      // An oil lantern hangs underneath the forward hood, from the inner hoop.
      // The enclosed globe has two real openings and a separate wick and cage.
      const glass=new T.MeshStandardMaterial({color:0xc7d1bc,transparent:true,opacity:.36,depthWrite:false,roughness:.19,metalness:.04,side:T.DoubleSide});
      function revolved(surface,center,profile,color,n=36){
        c.sheet(surface,n,profile.length-1,(u,v)=>{
          const [radius,y]=profile[Math.round(v*(profile.length-1))];
          return V(center.x+radius*Math.cos(tau*u),center.y+y,center.z+radius*Math.sin(tau*u));
        },color,(u,v)=>[u*3,v]);
      }
      const lamp=V(1.202,.915,.27);
      revolved(metal,lamp,[[.030,0],[.058,.005],[.064,.018],[.063,.031],[.050,.047],[.032,.052],[.030,.065]],0x826d43);
      revolved(glass,lamp,[[.030,.063],[.044,.067],[.052,.088],[.050,.127],[.043,.162],[.033,.190]],0xf4efe1);
      revolved(metal,lamp,[[.037,.180],[.053,.186],[.053,.194],[.041,.201],[.032,.218],[.025,.222],[.026,.234],[.016,.239]],0x73664a);
      revolved(metal,lamp,[[.021,.055],[.018,.069],[.010,.075]],0xa17d42);
      c.tube(reed,[lamp.clone().add(V(0,.070,0)),lamp.clone().add(V(.002,.088,0))],.004,0x413c31,6);
      for(let j=0;j<4;j++){
        const a=(j+.41)*tau/4;
        c.tube(metal,c.points(16,t=>{
          const ang=a+t*.82,rr=.043+.014*Math.sin(t*Math.PI);
          return lamp.clone().add(V(rr*Math.cos(ang),.052+t*.135,rr*Math.sin(ang)));
        }),.0026,0x867750,6);
      }
      c.tube(metal,c.points(28,t=>lamp.clone().add(V(.045*Math.cos(t*Math.PI),.203+.105*Math.sin(t*Math.PI),0))),.0036,0x827757,7);
      const hanger=c.points(24,t=>lamp.clone().add(V(.003*Math.sin(t*13),.302+t*.267,.002*Math.cos(t*13))));
      c.tube(reed,hanger,.0038,0xb49c74,6);
      const cup=V(.87,.428,-.515),cupColor=0xd9d7bb;
      revolved(wet,cup,[[.028,0],[.039,.003],[.044,.012],[.049,.086],[.051,.089],[.050,.093],[.046,.094],[.045,.087],[.040,.018]],cupColor);
      revolved(wet,cup,[[.048,.086],[.0515,.089],[.051,.092],[.047,.095],[.045,.092]],0x425b61);
      revolved(wet,cup,[[.0005,.065],[.044,.065],[.045,.067]],0x736044);
      c.tube(wet,c.points(22,t=>cup.clone().add(V(.042+.031*Math.sin(t*Math.PI),.075-.047*t,0))),.0050,cupColor,8);
      basket(c,V(1.95,.25,-.16),.235,.245,true);
      basket(c,V(2.36,.31,.16),.162,.16,false);
      // The tied indigo cloth crosses the rounded gunwale and hangs outboard.
      function drape(u,v){
        const x=1.22+u*.89+.023*Math.sin(v*Math.PI*2+u*3),s=section(x);
        const profile=[[-.39,-.23],[-.23,-.22],[-.10,-.103],[-.040,.018],[.017,.045],[.052,-.039],[.048,-.186],[.061,-.32]];
        const q=v*(profile.length-1),j=Math.min(Math.floor(q),profile.length-2),k=q-j;
        const z=profile[j][0]*(1-k)+profile[j+1][0]*k,y=profile[j][1]*(1-k)+profile[j+1][1]*k;
        const fold=.015*Math.sin(u*tau*4.6+v*.93)+.012*Math.cos(u*tau*2.5-v*4.0);
        return V(x,s.rail+y+fold*(1-v*.82)+v**3*.030*Math.sin(u*11.7),s.width+z+v*fold);
      }
      c.sheet(calico,54,24,drape,0xf4eee0);
      for(let j=0;j<37;j++){
        const edge=drape((j+.43)/38,1),drop=.030+.018*(1+Math.sin(j*4.7));
        c.tube(reed,[edge.clone().add(V(0,.003,0)),edge.clone().add(V(.004,-drop*.41,.004)),edge.clone().add(V(.007*Math.sin(j*3.24),-drop,-.005))],[.0025,.0020,.0007],j%5===0?0xa4ac9e:0x526d78,4);
      }
      // A shallow bamboo rain hat rests on top of the lidded lunch basket.
      function hat(a,t,delta=0){
        const r=.330*t,xx=Math.cos(a)*r,zz=Math.sin(a)*r*.96;
        return V(1.97+xx,.506+.174*(1-t)**1.18+xx*.068+zz*.045+delta,-.16+zz);
      }
      const crown=.034;
      c.sheet(reed,84,15,(u,t)=>hat(u*tau,crown+(1-crown)*t),0xb89a65);
      const cap=c.batch(reed),capColor=tint(0x977b53),capApex=c.vertex(cap,hat(0,0,.0012),capColor);
      const capRim=Array.from({length:42},(_,i)=>c.vertex(cap,hat(i*tau/42,crown),capColor));
      for(let i=0;i<capRim.length;i++)cap.i.push(capApex,capRim[(i+1)%capRim.length],capRim[i]);
      for(let k=1;k<=15;k++){
        const t=k/15;
        c.tube(reed,c.points(56,u=>hat(u*tau,t,.0024)),k===15?.007:.0026,k%3?0xbfa577:0xa98c5f,5);
      }
      for(let k=0;k<30;k++)c.tube(reed,c.points(10,t=>hat(k*tau/30,.06+.93*t,.002)),.0026,k%3?0xc0a77b:0xa28c68,4);
      for(const slant of [-1,1])for(let k=0;k<34;k++){
        c.sheet(splitBamboo,34,2,(u,v)=>{
          const t=.052+u*.928,a=(k+(v-.5)*.22)*tau/34+slant*.64*t;
          return hat(a,t,.0031+.0011*slant*Math.sin((a-slant*.64*t+slant*1.28*t)*34));
        },slant>0?0xcfb98b:0xb6a17a,(u,v)=>[u*1.7,v*.42]);
      }
      c.tube(reed,c.points(18,t=>V(1.69+.53*t,.512-.086*Math.sin(t*Math.PI),-.070+.16*Math.sin(t*Math.PI))),.0048,0x56676e,6);
      const coils=c.points(198,t=>{const a=t*tau*4.5,r=.08+.12*t;return V(1.56+Math.cos(a)*r,.235+.003*t, .30+Math.sin(a)*r*.75);});
      rope(c,coils,.012);
      const post=V(-2.34,.45,-.44);
      c.tube(wood,[post,V(-2.40,.85,-.46),V(-2.42,1.04,-.44)],[.041,.039,.028],0xb29971,10);
      const handle=V(-1.89,1.20,-.16),neck=V(-3.38,.53,-.94),bladeEnd=V(-4.14,.03,-1.38);
      c.tube(wood,[handle,V(-2.15,1.09,-.26),V(-2.43,.925,-.45),neck],[.025,.036,.043,.038],0xb29569,10);
      c.sheet(wood,22,5,(t,s)=>{
        const p=neck.clone().lerp(bladeEnd,t),half=.025+.10*Math.sin(Math.PI*t*.91)**.61;
        p.z+=(s*2-1)*half;p.y+=(s-.5)*half*.56+.013*Math.sin(s*Math.PI);return p;
      },0x957651,(t,s)=>[t*1.3,s*.17]);
      const lashing=c.points(105,t=>{const a=t*tau*3.3;return V(-2.41+.042*Math.cos(a),.91+.062*t,-.45+.053*Math.sin(a));});rope(c,lashing,.007);
    }else{
      for(const [x,z,r,ht,closed] of [[-1.19,.13,.29,.30,true],[-.65,-.28,.26,.27,true],[-.15,.24,.25,.29,false],[.61,-.17,.28,.28,false],[1.25,.20,.19,.20,true]]){
        const y=.217+.38*Math.abs(x*2/L)**3.1;basket(c,V(x,y,z),r,ht,closed);
        if(!closed){
          for(let f=0;f<32;f++){
            const a=f*2.4,ri=Math.sqrt(f/32)*r*.84,cx=x+Math.cos(a)*ri,cz=z+Math.sin(a)*ri*.88,cy=y+ht-.039+range(-.015,.015);
            const radius=range(.034,.052);
            c.sheet(wet,14,7,(u,v)=>V(cx+radius*Math.cos(u*tau)*Math.sin(v*Math.PI),cy+radius*.88*Math.cos(v*Math.PI),cz+radius*Math.sin(u*tau)*Math.sin(v*Math.PI)),pick([0xa9a85c,0x9da34c,0xd2b555,0xcb9952]));
          }
        }
      }
      for(let j=0;j<4;j++){
        const z=.38+j*.05;
        c.tube(wood,[V(-1.93,.55,z),V(1.46,.50,z-.19)],[.019,.017],0xb89a67,9);
      }
      for(const [x,z,rad] of [[-1.64,-.17,.145],[1.65,-.12,.119]]){
        const y=.215+.38*Math.abs(x*2/L)**3.1;
        const profile=[[.61,0],[.78,.12],[.98,.48],[1,.76],[.85,.91],[.49,.98],[.47,1.08],[.54,1.10]];
        c.sheet(wet,36,profile.length-1,(u,t)=>{
          const [r,lev]=profile[Math.round(t*(profile.length-1))];return V(x+Math.cos(u*tau)*rad*r,y+lev*rad*2.34,z+Math.sin(u*tau)*r*rad);
        },0x644a40);
        c.sheet(reed,31,6,(u,t)=>V(x+rad*.60*t*Math.cos(u*tau),y+2.60*rad+.009*Math.cos(u*tau*6)*t*t,z+rad*.60*t*Math.sin(u*tau)),0x996047);
        c.tube(reed,c.points(29,t=>V(x+rad*.52*Math.cos(t*tau),y+2.49*rad,z+rad*.52*Math.sin(t*tau))),.0065,0xac915e,6);
      }
    }
    c.finish();
    return c.group;
  }
  const ferry=buildBoat(6.4,1.48,-.09,false);
  const skiff=buildBoat(-10.8,-1.85,.10,true);
  const riverside=chapter('系舟石与水岸草木',h.group,0,0,0);
  function mooring(boat,local,bollard){
    boat.updateMatrixWorld(true);
    const stern=local.applyMatrix4(boat.matrixWorld);
    const top=bollard.clone().add(V(0,.245,0));
    riverside.tube(wood,[bollard.clone().add(V(0,-.05,0)),top,top.clone().add(V(0,.085,0))],[.076,.068,.087],0x79684c,12);
    const span=riverside.points(97,t=>{
      const p=stern.clone().lerp(top,t);p.y-=Math.sin(Math.PI*t)*.16;return p;
    });
    rope(riverside,span,.012);
    const wraps=riverside.points(64,t=>V(top.x+.072*Math.sin(t*tau*2.2),top.y-.031+.058*t,top.z+.072*Math.cos(t*tau*2.2)));
    rope(riverside,wraps,.010);
  }
  mooring(ferry,V(2.96,.64,.23),V(10.07,1.348,3.82));
  mooring(skiff,V(-2.18,.57,-.26),V(-13.67,1.348,-3.82));

  // The willows have long alternate lanceolate blades, carried by hanging whips.
  // A handful of folded/curled blade forms are reused; their individual bases and
  // orientations are tied to the sampled whip path, so there are no loose leaves.
  function bladeTemplate(k){
    const pos=[],uv=[],col=[],index=[],rows=8,across=4;
    const shade=1-.02*k,turn=(k-2.5)*.09;
    for(let i=0;i<=rows;i++)for(let j=0;j<=across;j++){
      const t=i/rows,u=j/across*2-1,sw=Math.pow(Math.max(0,Math.sin(Math.PI*t**.86)),.74);
      const half=(.008+.492*sw)*(1+.024*Math.sin((i+k*.31)*Math.PI*.92));
      const centerX=turn*.42*t*t+.12*Math.sin(t*Math.PI)*Math.sin(k*1.7);
      const centerZ=(.045+.014*(k%3))*Math.sin(t*Math.PI)-(.045+.021*k)*t*t;
      pos.push(centerX+u*half,t,centerZ+sw*.037*(1-Math.abs(u))+u*turn*t*.12);
      uv.push(j/across,t);
      const v=shade*(.84+.14*t+.07*(1-Math.abs(u)));
      col.push(v+.028,v+.012,v);
      if(i&&j){
        const e=i*(across+1)+j,a=e-across-2,d=e-1,b=e-across-1;
        index.push(a,b,d,b,e,d);
      }
    }
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('color',new T.Float32BufferAttribute(col,3));
    g.setIndex(index);g.computeVertexNormals();return g;
  }
  const bladeForms=Array.from({length:6},(_,i)=>({g:bladeTemplate(i),poses:[],hues:[]}));
  const up=V(0,1,0),tempMatrix=new T.Matrix4();
  function leaf(p,dir,normal,length,width,hue,forms=bladeForms){
    const f=forms[Math.floor(random()*forms.length)],y=dir.clone().normalize();
    let x=y.clone().cross(normal);
    if(x.lengthSq()<.006)x=y.clone().cross(V(1,0,0));x.normalize();
    const z=x.clone().cross(y).normalize();
    tempMatrix.makeBasis(x.multiplyScalar(width),y.multiplyScalar(length),z.multiplyScalar(length)).setPosition(p);
    f.poses.push(tempMatrix.clone());f.hues.push(tint(hue));
  }
  const willowHues=[0x718e56,0x7a9a64,0x718859,0x7b9260,0x91a570,0x748b60,0x91ab78,0x729663];
  const shadedHues=[0x566e50,0x627958,0x697e5b,0x5e7a59,0x728967,0x6b805f];
  const twig=0x899054,oldTwig=0x8d8354;
  function willow(){
    const root=V(12.1,1.34,5.3),bark=0x817f69;
    const forks=[root,V(11.99,1.86,5.24),V(12.13,2.57,5.10),V(12.41,3.05,4.94),V(12.46,3.71,4.72),V(12.38,4.14,4.64)];
    riverside.tube(wood,forks,[.36,.305,.267,.278,.235,.16],bark,21,.88);
    for(let i=0;i<10;i++){
      const a=i*2.40,r=range(.36,.68);
      riverside.tube(wood,[root.clone().add(V(Math.cos(a)*r,-.04,Math.sin(a)*r)),root.clone().add(V(Math.cos(a)*.30,.055,Math.sin(a)*.30)),forks[1].clone().add(V(Math.cos(a)*.15,0,Math.sin(a)*.15))],[.034,.087,.065],i%3?bark:0x939078,8);
    }
    const poll=V(12.45,3.79,4.74);
    const young=V(11.56,3.28,5.05);
    riverside.tube(wood,[forks[1],V(11.70,2.43,5.05),young,V(11.44,4.10,4.87)],[.225,.165,.144,.117],0x878268,15);
    for(let i=0;i<18;i++){
      const a=i*2.40, r=.055+.062*random(),y=range(1.70,3.75);
      const n=V(Math.cos(a),0,Math.sin(a)),axis=V(-Math.sin(a),0,Math.cos(a));
      const mid=new T.CatmullRomCurve3(forks).getPoint(clamp((y-root.y)/2.85,.02,.995)).addScaledVector(n,.235);
      const outline=riverside.points(19,t=>mid.clone().addScaledVector(axis,r*Math.cos(t*tau)).add(V(0,r*2.38*Math.sin(t*tau),0)));
      riverside.tube(wood,outline,.008,pick([0x74705c,0x706e58,0x91896c]),5);
    }
    function whip(start,radial,reach,drop,phase){
      const sideways=V(-radial.z,0,radial.x),sweep=range(-.21,.21),bend=range(.025,.095);
      const point=t=>start.clone().addScaledVector(radial,reach*(.88*t+.28*Math.sin(t*Math.PI))-.13*t*t)
        .addScaledVector(sideways,sweep*t*t+bend*Math.sin(t*4.5+phase)*Math.sin(t*Math.PI))
        .add(V(0,.12*Math.sin(t*Math.PI)-drop*(.33*t+.67*t**1.5),0));
      const path=riverside.points(11,point);
      riverside.tube(reed,path,path.map((_,j)=>.0086*(1-j/12)+.0016),random()<.45?twig:oldTwig,5);
      const count=Math.ceil(11+drop*5.0),rotation=range(-.8,.8);
      for(let j=0;j<count;j++){
        const t=(j+.55)/count,p=point(t),side=j%2?1:-1;
        const spreading=(.90-.36*t)*range(.8,1.18);
        const sway=rotation+.48*Math.sin(t*4+phase);
        const d=sideways.clone().multiplyScalar(side*spreading*Math.cos(sway))
          .addScaledVector(radial,side*spreading*Math.sin(sway)+range(-.15,.24));
        d.y=-.44-.30*t+range(-.19,.20);
        const face=radial.clone().multiplyScalar(range(.40,.93)).addScaledVector(sideways,side*range(.1,.43));face.y=range(.33,.72);
        const len=range(.133,.222)*(1-.30*t**3);
        leaf(p,d,face,len,len*range(.17,.24),pick(start.y>5?willowHues:shadedHues));
      }
    }
    for(let b=0;b<11;b++){
      const a=b*2.399+range(-.21,.21),rad=V(Math.cos(a),0,Math.sin(a)),side=V(-rad.z,0,rad.x);
      const start=b%4===1?V(11.44,4.05,4.88):poll.clone().add(V(0,range(-.24,.40),0));
      const len=range(1.62,2.95),height=range(1.54,2.57),swing=range(-.55,.55);
      const branch=riverside.points(8,t=>start.clone().addScaledVector(rad,len*t**1.26).addScaledVector(side,swing*Math.sin(t*Math.PI*.9))
        .add(V(0,height*Math.sin(t*1.52)+.21*Math.sin(t*Math.PI),0)));
      riverside.tube(wood,branch,branch.map((_,i)=>.118*(1-i/8)**.75+.013),pick([0x807b62,0x8c876d,0x817d61]),11);
      for(let k=0;k<6;k++){
        const idx=2+k,origin=branch[idx],a2=a+(k%2?1:-1)*range(.39,1.20);
        const direction=V(Math.cos(a2),0,Math.sin(a2));
        const run=range(.51,1.27),uplift=range(.24,.67),dip=range(.08,.42);
        const sidebranch=riverside.points(6,t=>origin.clone().addScaledVector(direction,run*t)
          .add(V(0,uplift*Math.sin(t*Math.PI*.83)-dip*t*t,0)));
        riverside.tube(wood,sidebranch,sidebranch.map((_,i)=>.034*(1-i/6)+.006),0x92866b,7);
        for(let w=0;w<5;w++){
          const t=(w+.58)/5,base=new T.CatmullRomCurve3(sidebranch).getPoint(t);
          const theta=a2+(w%2?1:-1)*range(.20,.96);
          whip(base,V(Math.cos(theta),0,Math.sin(theta)),range(.16,.55),range(.93,2.05)*(1+.13*t),range(0,tau));
        }
      }
    }
  }
  willow();
  // Camphor leaves are elliptic with a pulled tip. The tallow tree has a wider,
  // almost rhombic base. Their short fruiting spurs produce layered leaf fans.
  function broadForm(kind,k){
    const pos=[],uv=[],col=[],index=[],rows=6,cols=2;
    for(let i=0;i<=rows;i++)for(let j=0;j<=cols;j++){
      const t=i/rows,u=j/cols*2-1;
      const profile=kind==='camphor'?Math.sin(Math.PI*t**.79)**.78:
        (t<.38?(t/.38)**.68:Math.max(0,(1-t)/.62)**1.04);
      const w=.003+.497*profile;
      const x=.045*(k-1.1)*t*t+u*w;
      const z=(.055+.016*k)*Math.sin(t*Math.PI)-.09*t*t+
        .115*profile*(1-Math.abs(u))+.028*(k-1)*u*t;
      pos.push(x,t,z);uv.push(j/cols,t);
      const l=.86+.12*t+.075*(1-Math.abs(u));col.push(l+.012,l+.015,l);
      if(i&&j){const e=i*(cols+1)+j,a=e-cols-2,d=e-1,b=e-cols-1;index.push(a,b,d,b,e,d);}
    }
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('color',new T.Float32BufferAttribute(col,3));
    g.setIndex(index);g.computeVertexNormals();return {g,poses:[],hues:[]};
  }
  const camphorForms=[0,1,2].map(k=>broadForm('camphor',k));
  const tallowForms=[0,1,2].map(k=>broadForm('tallow',k));
  const greenCamphor=[0x435f4b,0x496d51,0x527155,0x577653,0x63875b,0x64845f,0x708b64,0x7b9069];
  const greenTallow=[0x688c69,0x6b896a,0x728e69,0x6e946e,0x819566,0x83996c,0x799975,0x849b73];
  function shadeTree(root,camphor){
    const F=camphor?camphorForms:tallowForms,palette=camphor?greenCamphor:greenTallow;
    const height=camphor?4.59:3.15,spread=camphor?1.11:.88;
    const trunk=camphor?0x665d50:0x8e8b72;
    function belowRoof(p){
      if(camphor && p.x<20.58 && p.z< -5 && p.z>-11.05){
        // The old pollard has grown upwards beside the bakery's eastern gable.
        const clearance=6.25-.44*Math.abs(p.z+8.08);
        p.y+=Math.max(0,clearance-p.y)*clamp((20.58-p.x)/.48,0,1);
      }
      return p;
    }
    const axis=riverside.points(10,t=>root.clone().add(V((camphor?.13:-.10)*Math.sin(t*4.7)+.12*t*t,
      height*t,(camphor?-.40:.17)*t+.065*Math.sin(t*6.2))));
    riverside.tube(wood,axis,axis.map((_,j)=>(camphor?.29:.19)*(1-j/11)**.82+.019),trunk,camphor?18:14,.91);
    for(let j=0;j<8;j++){
      const a=j*2.40,run=range(.38,.73)*spread;
      const near=root.clone().add(V(Math.cos(a)*.17,.29,Math.sin(a)*.17));
      const middle=root.clone().add(V(Math.cos(a)*.32,.092,Math.sin(a)*.32));
      riverside.tube(wood,[near,middle,root.clone().add(V(Math.cos(a)*run,.015,Math.sin(a)*run))],[.080,.070,.014],trunk,7,.82);
    }
    const limbs=camphor?9:8;
    for(let k=0;k<limbs;k++){
      const az=k*2.4+(camphor?.35:1.42)+range(-.26,.26);
      const p0=axis[3+Math.floor(6*k/limbs)],rad=V(Math.cos(az),0,Math.sin(az));
      const side=V(-rad.z,0,rad.x),reach=spread*range(1.05,1.52)*(1-.32*k/limbs);
      const rise=height*(camphor?.48:.55)*(1-.36*k/limbs)*range(.86,1.15);
      const crooked=range(-.29,.29);
      const parent=riverside.points(9,t=>belowRoof(p0.clone().addScaledVector(rad,reach*t**1.15)
        .addScaledVector(side,crooked*Math.sin(t*Math.PI)).add(V(0,rise*(.77*t+.24*Math.sin(t*Math.PI*.84)),0))));
      riverside.tube(wood,parent,parent.map((_,i)=>(camphor?.103:.069)*(1-i/9)**.85+.010),trunk,9);
      const nSide=camphor?6:5;
      for(let j=0;j<nSide;j++){
        const p1=parent[2+j],tangentAz=az+(j%2?1:-1)*range(.45,1.24);
        const d=V(Math.cos(tangentAz),0,Math.sin(tangentAz)),run=spread*range(.44,.83),upward=range(.31,.71)*spread;
        const second=riverside.points(5,t=>belowRoof(p1.clone().addScaledVector(d,run*t).add(V(0,upward*t+.14*Math.sin(t*Math.PI),0))));
        riverside.tube(wood,second,second.map((_,i)=>.031*spread*(1-i/6)+.0038),trunk,7);
        const sprays=camphor?6:5;
        for(let n=0;n<sprays;n++){
          const start=second[1+(n%5)],a=tangentAz+(n%2?1:-1)*range(.52,1.62)+range(-.19,.19);
          const d2=V(Math.cos(a),0,Math.sin(a)),r=spread*range(.29,.57),y=spread*range(-.07,.32);
          const twigBase=riverside.points(4,t=>belowRoof(start.clone().addScaledVector(d2,t*r)
            .add(V(0,y*t+.105*Math.sin(t*Math.PI),0))));
          riverside.tube(reed,twigBase,twigBase.map((_,i)=>.010*spread*(1-i/5)+.0018),camphor?0x756b4e:0x89835a,5);
          for(let v=0;v<(camphor?3:2);v++){
            const origin=twigBase[v+1],sprayAz=a+(v%2?1:-1)*range(.46,1.09),travel=range(.22,.39)*spread;
            const lean=range(-.09,.17)*spread,d3=V(Math.cos(sprayAz),0,Math.sin(sprayAz));
            const tip=belowRoof(origin.clone().addScaledVector(d3,travel).add(V(0,lean,0)));
            riverside.tube(reed,[origin,tip],[.0046,.0019],camphor?0x798267:0x8c8460,4);
            const count=camphor?8:7;
            const sun=Math.cos(a+.45)*.5+.5,baseLeafTone=clamp(Math.round(2.7*sun+2.5*(p0.y-root.y)/height+range(-1,1)),0,6);
            for(let w=0;w<count;w++){
              const t=(w+.35)/count,at=origin.clone().lerp(tip,t),hand=w%2?1:-1;
              const leafAngle=sprayAz+hand*range(.55,1.35);
              const attitude=range(-.40,.23)+.25*t;
              const heading=V(Math.cos(leafAngle),attitude,Math.sin(leafAngle));
              const face=V(Math.cos(a+hand*.49)*.42,range(.47,1.09),Math.sin(a+hand*.49)*.42);
              const len=range(.123,.202)*spread*(.70+.30*Math.sin(t*Math.PI*.86));
              const young=t>.79 && (n+j+k)%6===0;
              const hue=young?(camphor?0x919460:0x9a905f):palette[clamp(Math.round(baseLeafTone+range(-1.5,1.5)),0,7)];
              leaf(at,heading,face,len,len*range(camphor?.39:.57,camphor?.57:.76),hue,F);
            }
          }
        }
      }
    }
  }
  shadeTree(V(20.65,1.35,-9.08),true);shadeTree(V(-20.37,1.35,7.62),false);
  function rootGarden(x,z,rx,rz,salt){
    const earthy=0x605e46,center=V(x,1.345,z);
    const radius=a=>1+.047*Math.cos(5*a+salt)+.028*Math.sin(7*a-salt);
    const at=(a,t)=>center.clone().add(V(Math.cos(a)*rx*t*radius(a),
      .018+.045*(1-t*t)+.012*Math.sin(a*7+salt)*t,Math.sin(a)*rz*t*radius(a)));
    riverside.sheet(reed,59,8,(u,t)=>at(u*tau,.003+.997*t),earthy,(u,t)=>[u,t],true);
    for(let i=0;i<29;i++){
      const a=(i+.36)*tau/29,p=at(a,1),w=range(.080,.135),l=range(.065,.094),h=range(.047,.083);
      riverside.sheet(reed,9,5,(u,t)=>V(p.x+Math.cos(u*tau)*w*Math.sin(t*Math.PI),
        p.y+h*Math.cos(t*Math.PI),p.z+l*Math.sin(t*Math.PI)*Math.sin(u*tau)),pick([0x878778,0x8e8c7b,0x7c8272,0x797d6c]));
    }
    for(let i=0;i<47;i++){
      const a=random()*tau,t=Math.sqrt(random())*.92,p=at(a,t),cluster=range(.44,1.0);
      if(i%5===0){
        for(let f=0;f<4;f++){
          const aa=a+f*1.53,d=V(Math.cos(aa),0,Math.sin(aa)),s=V(-d.z,0,d.x);
          for(let j=1;j<9;j++){
            const v=j/9,pos=p.clone().addScaledVector(d,.36*v*cluster).add(V(0,.30*Math.sin(v*Math.PI*.92)*cluster,0));
            for(const hand of [-1,1])leaf(pos,d.clone().multiplyScalar(.38).addScaledVector(s,hand).add(V(0,.28,0)),up,.115*(1-.45*v)*cluster,.031*cluster,pick([0x6b8257,0x789263,0x566e50]),camphorForms);
          }
        }
      }else for(let j=0;j<6;j++){
        const aa=a+j*2.39,d=V(Math.cos(aa)*range(.46,.79),range(.47,1),Math.sin(aa)*.73);
        leaf(p,d,up,range(.15,.36)*cluster,range(.014,.032)*cluster,pick([0x5d7552,0x74875c,0x7c8d64,0x699368]));
      }
    }
  }
  rootGarden(12.1,5.3,1.15,.87,.25);rootGarden(20.65,-9.08,.87,.94,1.42);rootGarden(-20.37,7.62,.94,1.02,2.11);
  function jarPlant(x,z,size){
    const root=V(x,1.35,z),r=size*.30,height=size*.43;
    riverside.sheet(wet,36,9,(u,t)=>{
      const a=u*tau,rad=r*(.59+.49*Math.sin(Math.PI*(.04+t*.91))+.22*t);
      return root.clone().add(V(Math.cos(a)*rad,t*height,Math.sin(a)*rad));
    },0x747c66,(s,t)=>[s,t],true);
    riverside.tube(wet,riverside.points(36,s=>root.clone().add(V(Math.cos(s*tau)*.885*r,height,Math.sin(s*tau)*.885*r))),size*.015,0x89907a,8);
    for(let k=0;k<7;k++){
      const a=k*2.4,reach=range(.18,.46)*size,d=V(Math.cos(a),0,Math.sin(a));
      const start=root.clone().add(V(0,height-.05,0)),end=start.clone().addScaledVector(d,reach).add(V(0,range(.46,.82)*size,0));
      const p=riverside.points(5,t=>start.clone().lerp(end,t).add(V(0,.11*size*Math.sin(t*Math.PI),0)));
      riverside.tube(wood,p,p.map((_,i)=>(.012-i*.0015)*size),0x8d885d,7);
      for(let v=1;v<11;v++){
        const t=v/11,at=start.clone().lerp(end,t).add(V(0,.11*size*Math.sin(t*Math.PI),0));
        const d2=V(Math.cos(a+(v%2?1:-1)*.85),range(-.33,.38),Math.sin(a+(v%2?1:-1)*.85));
        leaf(at,d2,up,range(.135,.218)*size,.076*size,pick([0x738b56,0x798b58,0xa1a76d,0x819766,0x8b9b61]));
      }
    }
  }
  jarPlant(-15.85,-4.92,.76);jarPlant(16.93,-5.02,.88);
  jarPlant(-3.93,-10.56,.99);jarPlant(-3.49,-10.66,.65);jarPlant(-4.12,-9.98,.53);
  for(const [cx,cz,side] of [[-18.4,3.28,1],[18.92,-3.28,-1],[-5.6,-3.38,-1]]){
    for(let j=0;j<17;j++){
      const p=V(cx+range(-.89,.89),.071,cz+range(-.11,.11));
      for(let k=0;k<5;k++){
        const a=range(0,tau),d=V(Math.cos(a)*.44,range(.70,1.25),Math.sin(a)*.45-side*.26);
        leaf(p,d,up,range(.15,.45),range(.014,.023),pick([0x848c4b,0x809552,0x71894b,0x999e5e]));
      }
    }
    for(let j=0;j<18;j++){
      const x=cx+range(-1.03,1.03),z=cz-side*range(.09,.64),r=range(.038,.107),angle=range(0,tau),y=.094+range(0,.003);
      riverside.sheet(reed,19,5,(s,t)=>{
        const a=angle+.12+s*(tau-.25),rr=r*(.030+.97*t)*(1+.055*Math.sin(a*5+angle));
        return V(x+Math.cos(a)*rr,y+.008*t*t+.003*Math.sin(4*a+angle)*t,z+Math.sin(a)*rr*.91);
      },pick([0x789359,0x7e8e57,0x93a36e,0x8ca367]),(s,t)=>[s,t],true);
    }
  }
  riverside.finish();
  for(const {g,poses,hues} of [...bladeForms,...camphorForms,...tallowForms]){
    const batch=new T.InstancedMesh(g,leaves,poses.length);batch.name='水岸乔木、盆栽与沿河草木叶片';
    for(let j=0;j<poses.length;j++){batch.setMatrixAt(j,poses[j]);batch.setColorAt(j,hues[j]);}
    batch.castShadow=batch.receiveShadow=true;batch.computeBoundingSphere();h.add(batch);
  }
}
