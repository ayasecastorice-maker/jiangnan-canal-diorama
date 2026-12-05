/* Shared primitives for the three model layers. All positions are in scene units. */
function createModelKit(group) {
  const materials = new Map(), cylinders = new Map();
  const unitBox = new THREE.BoxGeometry(1, 1, 1);
  const add = object => { group.add(object); return object; };
  const mat = (color, opts = {}) => {
    if (color && color.isMaterial) return color;
    const reusable = Object.values(opts).every(x => x === null || typeof x !== 'object');
    const key = reusable && String(color) + JSON.stringify(opts);
    if (reusable && materials.has(key)) return materials.get(key);
    const m = new THREE.MeshStandardMaterial({color, roughness:0.76, ...opts});
    if (reusable) materials.set(key, m);
    return m;
  };
  function box(x,y,z,w,height,d,color,opts = {}) {
    const o = new THREE.Mesh(unitBox, mat(color,opts));
    o.scale.set(w,height,d); o.position.set(x,y,z); return add(o);
  }
  function cyl(x,y,z,rt,rb,height,color,segments=12) {
    const den = Math.max(rt,rb) || 1, key = [rt/den,rb/den,segments].join('/');
    if (!cylinders.has(key)) cylinders.set(key,new THREE.CylinderGeometry(rt/den,rb/den,1,segments));
    const o = new THREE.Mesh(cylinders.get(key),mat(color)); o.position.set(x,y,z);
    o.scale.set(den,height,den); return add(o);
  }
  function rod(a,b,r,color,segments=8) {
    const start = a.isVector3 ? a : new THREE.Vector3(...a);
    const end = b.isVector3 ? b : new THREE.Vector3(...b);
    const direction = end.clone().sub(start), center = start.clone().lerp(end,.5);
    const o = cyl(center.x,center.y,center.z,r,r,direction.length(),color,segments);
    o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),direction.normalize());return o;
  }
  function label(text, opts={}) {
    const {w=512,h=128,bg=null,fg='#eee9cc',size=Math.round(h*.64),font='"Microsoft YaHei","Yu Gothic",sans-serif'}=opts;
    const c=document.createElement('canvas');c.width=w;c.height=h;
    const g=c.getContext('2d');if(bg){g.fillStyle=bg;g.fillRect(0,0,w,h);}
    g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';
    g.font=typeof font==='string' && font.includes('px') ? font : 'bold '+size+'px '+font;
    g.fillText(text,w/2,h*.52,w*.95);
    const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=4;return tex;
  }
  const glowCanvas=document.createElement('canvas');glowCanvas.width=glowCanvas.height=64;
  const gc=glowCanvas.getContext('2d'),gg=gc.createRadialGradient(32,32,0,32,32,31.5);
  gg.addColorStop(0,'rgba(255,255,255,.9)');gg.addColorStop(.20,'rgba(255,255,255,.40)');gg.addColorStop(.50,'rgba(255,255,255,.10)');gg.addColorStop(1,'rgba(255,255,255,0)');
  gc.fillStyle=gg;gc.fillRect(0,0,64,64);const glowMap=new THREE.CanvasTexture(glowCanvas);
  function glow(x,y,z,size,color,opacity=.36) {
    const sprite=new THREE.Sprite(new THREE.SpriteMaterial({map:glowMap,color,opacity,depthWrite:false,transparent:true,blending:THREE.AdditiveBlending,toneMapped:false}));
    sprite.scale.set(size,size,1);sprite.position.set(x,y,z);return add(sprite);
  }
  return {group,add,mat,box,cyl,rod,label,glow};
}

// Batch repeated static geometry without moving objects with transparent materials,
// custom draw settings or animated children. Each instance retains its own transform.
function batchStaticMeshes(root) {
  root.updateMatrixWorld(true);
  const batches = new Map();
  root.traverse(o=>{
    if(!o.isMesh || o.isInstancedMesh || o.isSkinnedMesh || o.children.length || !o.visible || o.renderOrder || Array.isArray(o.material) || o.material.transparent || o.morphTargetInfluences) return;
    const key=o.geometry.id+'/'+o.material.id;
    if(!batches.has(key)) batches.set(key,[]);
    batches.get(key).push(o);
  });
  const inv=root.matrixWorld.clone().invert(),transform=new THREE.Matrix4();
  for(const cluster of batches.values()){
    if(cluster.length<3) continue;
    const source=cluster[0],mesh=new THREE.InstancedMesh(source.geometry,source.material,cluster.length);
    cluster.forEach((o,i)=>{
      transform.multiplyMatrices(inv,o.matrixWorld);mesh.setMatrixAt(i,transform);o.removeFromParent();
    });
    mesh.computeBoundingSphere();root.add(mesh);
  }
}
