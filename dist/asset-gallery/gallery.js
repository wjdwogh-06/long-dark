'use strict';
const el=id=>document.getElementById(id);
const dialog=el('detail'), stage=el('stage'), poster=el('poster'), canvas=el('world');
let catalog,selected,asset,renderer,scene,camera,request=0,raf=0,previous=0,running=true;
let yaw=.65,pitch=.28,radius=3,distance=3,focus,drag;
const uri=path=>'../'+path.replace(/^dist\//,'');
function renderCards(){
  const q=el('query').value.trim().toLowerCase(),cat=el('category').value;
  const mapId=/^[a-z]$/.test(q)?q.toUpperCase():null;
  const results=catalog.assets.filter(a=>{
    if(cat && a.category!==cat)return false;
    if(mapId)return (a.map_ids||[]).includes(mapId);
    return [a.name,a.path.split('/').pop(),...(a.map_ids||[])].join(' ').toLowerCase().includes(q);
  });
  const frag=document.createDocumentFragment();
  for(const a of results){
    const btn=document.createElement('button');btn.className='card'+(a.category==='icons'?' icon':'');
    const img=new Image();img.loading='lazy';img.alt='';img.src=uri(a.preview);
    const text=document.createElement('span');text.className='txt';
    const label=document.createElement('b');label.textContent=a.name;
    const id=document.createElement('span');id.className='id';id.textContent=a.id;
    text.append(label,id);btn.append(img,text);btn.onclick=()=>openAsset(a);frag.append(btn);
  }
  el('cards').replaceChildren(frag);el('empty').hidden=!!results.length;
  el('summary').textContent=results.length+'개 표시 · 전체 '+catalog.assets.length+'개';
}
function release(){
  ++request;cancelAnimationFrame(raf);
  if(asset){scene.remove(asset.root);asset.dispose();asset=null;}
  running=true;drag=null;canvas.hidden=true;poster.hidden=false;
}
function openAsset(a){
  release();selected=a;const model=a.path.endsWith('.glb');
  el('kind').textContent=catalog.groups[a.category]+' / '+a.id;el('name').textContent=a.name;
  poster.src=uri(a.preview);poster.alt=a.name;poster.className=a.category==='icons'?'icon':'';
  el('orbit').hidden=!model;el('orbit').disabled=false;
  for(const id of ['motion','paint','pause'])el(id).hidden=true;
  const meta=model?[a.triangles.toLocaleString()+' 삼각형',a.dimensions_m.map(n=>n.toFixed(2)).join(' × ')+' m',a.animations.length+'개 동작']:[a.pixels.join(' × ')+' px'];
  if(a.map_ids)meta.push('맵 '+a.map_ids.join(' / '));
  el('info').textContent=meta.join('  ·  ');el('status').textContent='';
  el('original').href=uri(a.path);el('original').download=a.path.split('/').pop();dialog.showModal();
}
function initRenderer(){
  if(renderer)return;
  try {
    renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:false});
    renderer.outputEncoding=THREE.sRGBEncoding;renderer.setPixelRatio(Math.min(1.8,devicePixelRatio||1));
  } catch {
    renderer=createCanvasModelRenderer(canvas);
  }
  scene=new THREE.Scene();scene.background=new THREE.Color(0x293c46);
  scene.add(new THREE.HemisphereLight(0xeafbff,0x9c8373,1.22));
  const key=new THREE.DirectionalLight(0xffe6c5,1.65);key.position.set(-4,7,5);scene.add(key);
  const rim=new THREE.DirectionalLight(0xb2d8ed,.64);rim.position.set(4,2,-3);scene.add(rim);camera=new THREE.PerspectiveCamera(38,1,.001,3000);
}
function draw(now){
  if(!asset||!dialog.open)return;
  if(renderer.software && now-previous<1000/24){raf=requestAnimationFrame(draw);return;}
  const dt=Math.min(.1,(now-previous)/1000);previous=now;if(running)asset.mixer.update(dt);
  const w=stage.clientWidth,h=stage.clientHeight,pixelRatio=renderer.getPixelRatio();
  if(canvas.width!==Math.floor(w*pixelRatio)||canvas.height!==Math.floor(h*pixelRatio))renderer.setSize(w,h,false);
  camera.aspect=w/Math.max(h,1);
  camera.near=Math.max(.0003,distance/650);camera.far=distance+radius*8;camera.updateProjectionMatrix();
  const c=Math.cos(pitch);
  camera.position.set(focus.x+Math.sin(yaw)*c*distance,focus.y+Math.sin(pitch)*distance,focus.z+Math.cos(yaw)*c*distance);camera.lookAt(focus);
  renderer.render(scene,camera);raf=requestAnimationFrame(draw);
}
async function viewModel(){
  const token=++request;el('orbit').disabled=true;el('status').textContent='모델을 여는 중…';
  try{
    initRenderer();const opened=await WhiteoutAssets.load(uri(selected.path));if(request!==token){opened.dispose();return;}
    asset=opened;scene.add(asset.root);asset.root.updateMatrixWorld(true);
    const bounds=new THREE.Box3().makeEmpty();asset.root.traverseVisible(n=>{if(!n.geometry)return;n.geometry.computeBoundingBox();bounds.union(n.geometry.boundingBox.clone().applyMatrix4(n.matrixWorld));});
    focus=bounds.getCenter(new THREE.Vector3());radius=Math.max(.018,bounds.getSize(new THREE.Vector3()).length()/2);distance=radius*3.15*(stage.clientWidth<stage.clientHeight?stage.clientHeight/stage.clientWidth:1);
    yaw=.66;pitch=.29;el('orbit').hidden=true;poster.hidden=true;canvas.hidden=false;
    const m=el('motion');m.replaceChildren(new Option('기본 자세',''));
    for(const clip of asset.clips)m.add(new Option(clip.name,clip.name));m.hidden=!asset.clips.length;
    el('pause').hidden=true;const paint=el('paint');paint.replaceChildren();const options=selected.variant_sets?.paint||[];
    const paintNames={paint_oxide:'산화철 적색',paint_slate:'청회색',paint_ochre:'황토색',paint_cedar:'삼나무색'};
    options.forEach(n=>paint.add(new Option(paintNames[n]||n,n)));paint.hidden=!options.length;
    el('status').textContent=(renderer.software?'간이 3D · ':'')+'드래그로 회전 · 스크롤 또는 두 번 탭해 확대';previous=performance.now();raf=requestAnimationFrame(draw);
  }catch(e){if(request===token){release();el('orbit').hidden=false;el('orbit').disabled=false;el('status').textContent='3D를 열 수 없어. 미리보기와 원본 파일을 이용해 줘.';console.error(e);}}
}
el('motion').onchange=e=>{if(!asset)return;asset.mixer.stopAllAction();if(e.target.value)asset.play(e.target.value);running=true;el('pause').textContent='일시정지';el('pause').hidden=!e.target.value;};
el('pause').onclick=()=>{running=!running;el('pause').textContent=running?'일시정지':'재생';};
el('paint').onchange=e=>{for(const n of selected.variant_sets.paint)asset.show(n,n===e.target.value);};
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY];};
canvas.onpointermove=e=>{if(!drag)return;yaw-=(e.clientX-drag[0])*.009;pitch=Math.max(-1.4,Math.min(1.4,pitch+(e.clientY-drag[1])*.009));drag=[e.clientX,e.clientY];};
canvas.onpointerup=canvas.onpointercancel=()=>{drag=null;};
canvas.onwheel=e=>{e.preventDefault();distance=Math.max(radius*.5,Math.min(radius*10,distance*Math.exp(e.deltaY*.0015)));};
canvas.ondblclick=()=>{distance=distance>radius*2.5?radius*1.78:radius*3.15;};
el('orbit').onclick=viewModel;el('close').onclick=()=>dialog.close();dialog.onclose=release;
el('query').oninput=el('category').onchange=()=>{if(catalog)renderCards();};
fetch('catalog.json').then(r=>{if(!r.ok)throw Error(r.status);return r.json();}).then(d=>{catalog=d;for(const [k,v] of Object.entries(d.groups))el('category').add(new Option(v,k));renderCards();}).catch(()=>el('summary').textContent='목록을 열 수 없어. HTTP 서버로 실행해 줘.');
