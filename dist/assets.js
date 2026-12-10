'use strict';
// WHITEOUT 3D 에셋(dist/models/*.glb) → 엔진 배치.
// 팩 규칙: 미터 단위, 바닥 중앙 원점, 앞쪽 +Z, 정점 색(COLOR_0), 재질 1개, 비압축 GLB.
// 정적 모델은 노드 변환을 구워 한 배치로 합치고, 뼈대 모델은 관절·가중치를 함께 담아 GPU에서 스키닝한다.
// 모델이 하나라도 실패하면 그 자리는 예전 절차적 모델을 그대로 쓴다.
const GLB={};
const MODEL_FILES=[
 'ani/ani_wolf','ani/ani_hare','ani/carc_wolf','ani/carc_hare','chr/fp_arms',
 'nat/nat_spruce_a','nat/nat_spruce_b','nat/nat_spruce_c','nat/nat_pine_a','nat/nat_pine_b','nat/nat_dead_a','nat/nat_dead_b',
 'nat/nat_rock_s','nat/nat_rock_m','nat/nat_rock_l','nat/nat_bush_a','nat/nat_bush_b','nat/nat_reeds',
 'bld/bld_icehut','bld/bld_outpost','prop/prop_stove_iron','prop/prop_icehole','prop/prop_cot',
 'prop/prop_pole','prop/prop_guardrail','prop/prop_stake','prop/prop_cairn','prop/prop_flag','prop/prop_woodpile','prop/prop_cache','prop/prop_campfire',
 'itm/itm_bow','itm/itm_arrow'
];
function loadModels(){
 // 2D 데칼(피 자국)도 같이 받는다. 실패해도 게임은 계속.
 let img=new Image;img.onload=()=>{pix.blood=img};img.src='img/whiteout/fx/decal_blood.png';
 // 아티팩트처럼 .glb를 바로 못 주는 곳에서는 window.GLB_PACK(base64 묶음)을 먼저 본다
 const packed=id=>{let b=window.GLB_PACK?.[id];if(!b)return null;let s=atob(b),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return Promise.resolve(u.buffer)};
 return Promise.all(MODEL_FILES.map(p=>(packed(p.split('/')[1])||fetch('models/'+p+'.glb?v=33').then(r=>{if(!r.ok)throw Error(r.status);return r.arrayBuffer()}))
  .then(buf=>{GLB[p.split('/')[1]]=parseGLB(buf)}).catch(e=>console.warn('모델 불러오기 실패',p,e.message))))
}
function parseGLB(buf){
 const dv=new DataView(buf);
 if(dv.getUint32(0,true)!==0x46546c67)throw Error('GLB 아님');
 const len=dv.getUint32(12,true),doc=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,20,len))),start=28+len;
 const width={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT4:16},kinds={5120:Int8Array,5121:Uint8Array,5122:Int16Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array};
 const acc=i=>{
  let a=doc.accessors[i],v=doc.bufferViews[a.bufferView],K=kinds[a.componentType],n=a.count*width[a.type],off=start+(v.byteOffset||0)+(a.byteOffset||0);
  let arr=off%K.BYTES_PER_ELEMENT?new K(buf.slice(off,off+n*K.BYTES_PER_ELEMENT)):new K(buf,off,n);
  arr.norm=a.normalized?(K===Uint8Array?255:K===Uint16Array?65535:1):1;arr.w=width[a.type];return arr
 };
 const nodes=doc.nodes.map((n,i)=>({i,name:n.name||'n'+i,mesh:n.mesh,skin:n.skin,extras:n.extras||{},children:n.children||[],parent:-1,
  t:V(...(n.translation||[0,0,0])),r:new T.Quaternion(...(n.rotation||[0,0,0,1])),s:V(...(n.extras?.defaultVisible===false&&n.extras.enabledScale||n.scale||[1,1,1])),local:new T.Matrix4(),world:new T.Matrix4()}));
 for(let n of nodes)for(let c of n.children)nodes[c].parent=n.i;
 const order=[],walk=i=>{order.push(i);for(let c of nodes[i].children)walk(c)};
 for(let r of doc.scenes[doc.scene||0].nodes)walk(r);
 for(let i of order){let n=nodes[i];n.local.compose(n.t,n.r,n.s);n.world.copy(n.local);if(n.parent>=0)n.world.premultiply(nodes[n.parent].world)}
 const byName={};for(let n of nodes)byName[n.name]=n;
 return {doc,acc,nodes,order,byName,extras:nodes[order[0]].extras}
}
// 노드가 기본으로 보이는가(변형·LOD 노드는 defaultVisible:false, 크기 0)
const shown=(n,opt)=>opt.only?opt.only.includes(n.name):(n.extras.defaultVisible!==false||(opt.add||[]).includes(n.name))&&!(opt.skip||[]).includes(n.name);
// 정적 배치. opt: k(재질), only/add/skip(노드 이름), fit(높이를 1로 맞춤 등), rotY, scale, at
function glbBatches(g,opt={}){
 if(!g)return null;
 const k=opt.k??3,b={k,v:[],i:[]},X=new T.Matrix4(),Nm=new T.Matrix3(),p=V(),q=V();
 let S=opt.scale||1;
 if(opt.fit){ // fit: 'h'면 높이 1, 숫자면 최대 수평 크기
  let lo=V(1e9,1e9,1e9),hi=V(-1e9,-1e9,-1e9);
  for(let n of g.nodes)if(n.mesh!=null&&shown(n,opt))for(let pr of g.doc.meshes[n.mesh].primitives){let P=g.acc(pr.attributes.POSITION);for(let j=0;j<P.length;j+=3){p.set(P[j],P[j+1],P[j+2]).applyMatrix4(n.world);lo.min(p);hi.max(p)}}
  S=opt.fit==='h'?1/(hi.y||1):opt.fit/max(hi.x-lo.x,hi.z-lo.z)
 }
 const R=new T.Matrix4().makeRotationFromEuler(new T.Euler(...(opt.rot||[0,opt.rotY||0,0]))).scale(V(S,S,S));if(opt.at)R.setPosition(V(...opt.at));
 for(let n of g.nodes){
  if(n.mesh==null||n.skin!=null||!shown(n,opt))continue;
  X.multiplyMatrices(R,n.world);Nm.getNormalMatrix(X);
  for(let pr of g.doc.meshes[n.mesh].primitives){
   let P=g.acc(pr.attributes.POSITION),N=g.acc(pr.attributes.NORMAL),U=pr.attributes.TEXCOORD_0!=null?g.acc(pr.attributes.TEXCOORD_0):null,
    C=pr.attributes.COLOR_0!=null?g.acc(pr.attributes.COLOR_0):null,base=b.v.length/11,cnt=P.length/3;
   for(let j=0;j<cnt;j++){
    p.set(P[j*3],P[j*3+1],P[j*3+2]).applyMatrix4(X);q.set(N[j*3],N[j*3+1],N[j*3+2]).applyMatrix3(Nm).normalize();
    let c=C?[0,1,2].map(e=>(C[j*C.w+e]/C.norm)**(1/2.2)):[1,1,1];
    b.v.push(p.x,p.y,p.z,q.x,q.y,q.z,c[0],c[1],c[2],U?U[j*2]:0,U?U[j*2+1]:0)
   }
   let I=pr.indices!=null?g.acc(pr.indices):Array.from({length:cnt},(_,j)=>j);
   for(let j=0;j<I.length;j++)b.i.push(I[j]+base)
  }
 }
 return {[k]:b}
}
// 보이는 노드들의 경계 상자
function glbBounds(g,opt={}){
 let lo=V(1e9,1e9,1e9),hi=V(-1e9,-1e9,-1e9),p=V();
 for(let n of g.nodes)if(n.mesh!=null&&shown(n,opt))for(let pr of g.doc.meshes[n.mesh].primitives){let P=g.acc(pr.attributes.POSITION);for(let j=0;j<P.length;j+=3){p.set(P[j],P[j+1],P[j+2]).applyMatrix4(n.world);lo.min(p);hi.max(p)}}
 return {lo,hi,size:hi.clone().sub(lo)}
}
// 여러 정적 배치를 하나로 합친다(같은 재질끼리)
function mergeBatches(...list){
 let out={};
 for(let m of list)if(m)for(let b of Object.values(m)){
  let o=out[b.k]||(out[b.k]={k:b.k,v:[],i:[]}),base=o.v.length/11;
  for(let x of b.v)o.v.push(x);for(let x of b.i)o.i.push(x+base)
 }
 return out
}
// ── 뼈대 모델: 스킨 배치 + 애니메이션 샘플러
function glbRig(g,k=3){
 if(!g?.doc.skins)return null;
 const skin=g.doc.skins[0],joints=skin.joints,ibm=g.acc(skin.inverseBindMatrices),b={k,v:[],i:[],s:[]};
 for(let n of g.nodes){
  if(n.mesh==null||n.skin==null||n.extras.defaultVisible===false)continue;
  for(let pr of g.doc.meshes[n.mesh].primitives){
   let A=pr.attributes,P=g.acc(A.POSITION),N=g.acc(A.NORMAL),U=A.TEXCOORD_0!=null?g.acc(A.TEXCOORD_0):null,C=A.COLOR_0!=null?g.acc(A.COLOR_0):null,
    J=g.acc(A.JOINTS_0),Wt=g.acc(A.WEIGHTS_0),base=b.v.length/11,cnt=P.length/3;
   for(let j=0;j<cnt;j++){
    let c=C?[0,1,2].map(e=>(C[j*C.w+e]/C.norm)**(1/2.2)):[1,1,1];
    b.v.push(P[j*3],P[j*3+1],P[j*3+2],N[j*3],N[j*3+1],N[j*3+2],c[0],c[1],c[2],U?U[j*2]:0,U?U[j*2+1]:0);
    let w=[0,1,2,3].map(e=>Wt[j*4+e]/Wt.norm),sum=w[0]+w[1]+w[2]+w[3]||1;
    b.s.push(J[j*4],J[j*4+1],J[j*4+2],J[j*4+3],w[0]/sum,w[1]/sum,w[2]/sum,w[3]/sum)
   }
   let I=g.acc(pr.indices);for(let j=0;j<I.length;j++)b.i.push(I[j]+base)
  }
 }
 const clips={};
 for(let a of g.doc.animations||[]){
  let ch=a.channels.map(c=>{let sm=a.samplers[c.sampler];return {node:c.target.node,path:c.target.path,times:g.acc(sm.input),values:g.acc(sm.output)}});
  clips[a.name]={dur:max(...ch.map(c=>c.times[c.times.length-1])),loop:!!a.extras?.loop,ch}
 }
 const rest=g.nodes.map(n=>({t:n.t.clone(),r:n.r.clone(),s:n.s.clone()})),pose=g.nodes.map(()=>({t:V(),r:new T.Quaternion(),s:V()})),world=g.nodes.map(()=>new T.Matrix4());
 const ibms=joints.map((_,j)=>new T.Matrix4().fromArray(ibm,j*16)),tmp=new T.Matrix4(),qa=new T.Quaternion(),qb=new T.Quaternion();
 function sample(c,t,into,w){
  for(let h of c.ch){
   let T_=h.times,n=T_.length,i=0;
   if(t<=T_[0])i=0;else if(t>=T_[n-1])i=n-2;else{let lo=0,hi=n-1;while(hi-lo>1){let m=(lo+hi)>>1;if(T_[m]<=t)lo=m;else hi=m}i=lo}
   let f=n>1?clamp((t-T_[i])/((T_[i+1]-T_[i])||1),0,1):0,o=into[h.node],V_=h.values;
   if(h.path==='rotation'){qa.fromArray(V_,i*4);if(n>1)qb.fromArray(V_,min(n-1,i+1)*4),qa.slerp(qb,f);if(w>=1)o.r.copy(qa);else o.r.slerp(qa,w)}
   else if(h.path==='translation'){let x=V_[i*3]+(V_[min(n-1,i+1)*3]-V_[i*3])*f,y=V_[i*3+1]+(V_[min(n-1,i+1)*3+1]-V_[i*3+1])*f,z=V_[i*3+2]+(V_[min(n-1,i+1)*3+2]-V_[i*3+2])*f;
    if(w>=1)o.t.set(x,y,z);else o.t.lerp(V(x,y,z),w)}
  }
 }
 // 상태 st={clip,t,prev,pt,fade}: 이전 동작에서 지금 동작으로 섞으며 관절 행렬을 out에 쓴다
 function update(st,out){
  for(let i=0;i<rest.length;i++){pose[i].t.copy(rest[i].t);pose[i].r.copy(rest[i].r);pose[i].s.copy(rest[i].s)}
  let c=clips[st.clip],p=st.fade<1&&clips[st.prev];
  const tt=(c,t)=>c.loop?t%c.dur:min(t,c.dur);
  if(p){sample(p,tt(p,st.pt),pose,1);if(c)sample(c,tt(c,st.t),pose,st.fade)}else if(c)sample(c,tt(c,st.t),pose,1);
  for(let i of g.order){let n=g.nodes[i];world[i].compose(pose[i].t,pose[i].r,pose[i].s);if(n.parent>=0)world[i].premultiply(world[n.parent])}
  for(let j=0;j<joints.length;j++){tmp.multiplyMatrices(world[joints[j]],ibms[j]);tmp.toArray(out,j*16)}
 }
 return {batches:{[k]:b},joints:joints.length,clips,update,world,byName:g.byName,
  state:clip=>({clip,t:Math.random()*3,prev:null,pt:0,fade:1}),
  play(st,clip,keep){if(st.clip===clip)return;st.prev=st.clip;st.pt=st.t;st.fade=0;st.clip=clip;if(!keep)st.t=0},
  step(st,dt,speed=1){st.t+=dt*speed;st.pt+=dt;st.fade=min(1,st.fade+dt/.22)}}
}
