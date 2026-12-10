/* WHITEOUT GLB 2.0 asset-pack reader for the bundled Three.js r128.
   This deliberately supports the pack's embedded, uncompressed GLBs. */
(function (global) {
  'use strict';
  const widthOf = { SCALAR:1, VEC2:2, VEC3:3, VEC4:4, MAT4:16 };
  const arrayOf = {5121:Uint8Array, 5123:Uint16Array, 5125:Uint32Array, 5126:Float32Array};
  const attributeOf = {POSITION:'position', NORMAL:'normal', COLOR_0:'color', TEXCOORD_0:'uv', JOINTS_0:'skinIndex', WEIGHTS_0:'skinWeight'};

  async function load(url, T = global.THREE) {
    const response = await fetch(url);
    if (!response.ok) throw new Error('GLB '+response.status+' '+url);
    return parse(await response.arrayBuffer(), T);
  }

  async function parse(buffer, T = global.THREE) {
    const dv = new DataView(buffer);
    if (dv.getUint32(0,true)!==0x46546c67 || dv.getUint32(4,true)!==2) throw new Error('GLB 2.0 required');
    const length = dv.getUint32(12,true);
    const doc = JSON.parse(new TextDecoder().decode(new Uint8Array(buffer,20,length)));
    const start = 28 + length;
    function array(index) {
      const a=doc.accessors[index], v=doc.bufferViews[a.bufferView];
      const off=start+(v.byteOffset||0)+(a.byteOffset||0);
      if (v.byteStride || a.sparse) throw new Error('Unsupported accessor layout');
      return new arrayOf[a.componentType](buffer,off,a.count*widthOf[a.type]);
    }
    function attribute(index) {
      const a=doc.accessors[index];
      return new T.BufferAttribute(array(index),widthOf[a.type],Boolean(a.normalized));
    }
    const textures = await Promise.all((doc.images||[]).map(async image=>{
      const v=doc.bufferViews[image.bufferView];
      const blob=new Blob([new Uint8Array(buffer,start+(v.byteOffset||0),v.byteLength)],{type:image.mimeType});
      const objectURL=URL.createObjectURL(blob);
      try {
        const texture=await new Promise((resolve,reject)=>new T.TextureLoader().load(objectURL,resolve,undefined,reject));
        texture.flipY=false;
        texture.wrapS=texture.wrapT=T.RepeatWrapping;
        return texture;
      } finally {URL.revokeObjectURL(objectURL);}
    }));
    const source=doc.materials[0],pbr=source.pbrMetallicRoughness;
    const map=textures[pbr.baseColorTexture.index];map.encoding=T.sRGBEncoding;
    const material=new T.MeshStandardMaterial({map,normalMap:textures[source.normalTexture.index],
      roughnessMap:textures[pbr.metallicRoughnessTexture.index],metalnessMap:textures[pbr.metallicRoughnessTexture.index],
      aoMap:textures[source.occlusionTexture.index],metalness:pbr.metallicFactor,roughness:pbr.roughnessFactor,
      normalScale:new T.Vector2(source.normalTexture.scale,source.normalTexture.scale),vertexColors:true,side:T.DoubleSide});
    const skinned=material.clone();skinned.skinning=true;
    const joints=new Set((doc.skins||[]).flatMap(x=>x.joints));
    const nodes=doc.nodes.map((n,i)=>{
      let obj;
      if(n.mesh!=null) {
        const prim=doc.meshes[n.mesh].primitives[0], g=new T.BufferGeometry();
        for(const [key,id] of Object.entries(prim.attributes)) {
          let attr=attribute(id);
          // r128's CPU boneTransform reads raw values, while GLSL normalizes integer attributes.
          if(key==='WEIGHTS_0' && attr.normalized) {
            const divisor=attr.array instanceof Uint8Array?255:65535;
            attr=new T.BufferAttribute(Float32Array.from(attr.array,v=>v/divisor),attr.itemSize);
          }
          g.setAttribute(attributeOf[key],attr);
        }
        g.setAttribute('uv2',g.getAttribute('uv'));
        g.setIndex(attribute(prim.indices));g.computeBoundingSphere();
        obj=n.skin!=null?new T.SkinnedMesh(g,skinned):new T.Mesh(g,material);
        if(n.skin!=null)obj.frustumCulled=false;
      } else obj=joints.has(i)?new T.Bone():new T.Group();
      obj.name=n.name||('node_'+i);Object.assign(obj.userData,n.extras);
      if(n.translation)obj.position.fromArray(n.translation);
      if(n.rotation)obj.quaternion.fromArray(n.rotation);
      if(n.scale)obj.scale.fromArray(n.scale);
      if(obj.userData.defaultVisible===false){obj.visible=false;obj.scale.fromArray(obj.userData.enabledScale||[1,1,1]);}
      return obj;
    });
    for (const [i,n] of doc.nodes.entries()) for(const child of n.children||[])nodes[i].add(nodes[child]);
    const root=nodes[doc.scenes[doc.scene||0].nodes[0]];root.updateMatrixWorld(true);
    const skeletons=(doc.skins||[]).map(s=>{
      const data=array(s.inverseBindMatrices);
      return new T.Skeleton(s.joints.map(j=>nodes[j]),s.joints.map((_,i)=>new T.Matrix4().fromArray(data,i*16)));
    });
    doc.nodes.forEach((n,i)=>{if(n.skin!=null)nodes[i].bind(skeletons[n.skin],new T.Matrix4());});
    const clips=(doc.animations||[]).map(a=>{
      const tracks=a.channels.map(c=>{
        const sampler=a.samplers[c.sampler],rotation=c.target.path==='rotation';
        const Track=rotation?T.QuaternionKeyframeTrack:T.VectorKeyframeTrack;
        return new Track(nodes[c.target.node].uuid+(rotation?'.quaternion':'.position'),
          array(sampler.input),array(sampler.output));
      });
      const clip=new T.AnimationClip(a.name,-1,tracks);clip.userData=a.extras||{};return clip;
    });
    const mixer=new T.AnimationMixer(root);
    const byName=new Map(nodes.map(n=>[n.name,n]));
    function play(name) {
      const clip=clips.find(c=>c.name===name);
      if(!clip)return false;
      mixer.stopAllAction();
      const action=mixer.clipAction(clip);action.reset();action.clampWhenFinished=!clip.userData.loop;
      action.setLoop(clip.userData.loop?T.LoopRepeat:T.LoopOnce,clip.userData.loop?Infinity:1);action.play();
      return true;
    }
    function show(name,visible) {
      const n=byName.get(name);if(!n)return false;n.visible=visible;return true;
    }
    function dispose() {
      mixer.stopAllAction();mixer.uncacheRoot(root);
      for(const n of nodes)if(n.geometry)n.geometry.dispose();
      for(const t of textures)t.dispose();material.dispose();skinned.dispose();
      for(const s of skeletons)if(s.dispose)s.dispose();
    }
    return {root,byName,clips,mixer,play,show,dispose,extras:root.userData};
  }

  // Feed an unskinned model to engine.js collect(). Preserve its named transforms.
  // The existing game shader supplies its own lighting and neutral material slot.
  function attachStaticBatches(asset, materialSlot=3) {
    asset.root.traverse(n=>{if(n.isSkinnedMesh)throw new Error('Use skeletal rendering for actors');});
    asset.root.traverse(n=>{
      if(!n.isMesh)return;
      const g=n.geometry,p=g.attributes.position,norm=g.attributes.normal,uv=g.attributes.uv,col=g.attributes.color;
      if(p.count>=65536)throw new Error('Batch exceeds 16-bit index limit');
      const v=new Float32Array(p.count*11);
      for(let i=0;i<p.count;i++){
        const j=i*11,m=i*col.itemSize;
        v.set([p.getX(i),p.getY(i),p.getZ(i),norm.getX(i),norm.getY(i),norm.getZ(i),
          (col.array[m]/255)**(1/2.2),(col.array[m+1]/255)**(1/2.2),(col.array[m+2]/255)**(1/2.2),
          uv.getX(i),uv.getY(i)],j);
      }
      n.batches={[materialSlot]:{k:materialSlot,v,i:new Uint16Array(g.index.array)}};
    });
    return asset.root;
  }
  global.WhiteoutAssets={load,parse,attachStaticBatches};
})(globalThis);
