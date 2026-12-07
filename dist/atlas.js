// Navigation is built from the same splines used for roads and grade.
let graph,routeCache,atlasBase,mv,mapSelection=0;
function network(){
 graph=[];let buckets={};
 function join(a,b){a.edges.push(b.i);b.edges.push(a.i)}
 for(let [ln,e] of traceLines.entries()){
 let prev;
 for(let q of e.pts){
 let a={...q,i:graph.length,edges:[],ln,type:e.type};graph.push(a);
 if(prev)join(a,prev);prev=a;
 let k=floor(q.x/5)+floor(q.y/5)*400;
 for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++)for(let other of buckets[k+j*400+i]||[]){
 if(other.ln!==ln&&dist(other,a)<3.75)join(a,other)
 }
 ;(buckets[k]??=[]).push(a)
 }}
}
function snap(p){
 let best=1e10,k;
 for(let q of graph){let d=(q.x-p.x)**2+(q.y-p.y)**2;if(d<best){best=d;k=q.i}}
 return k
}
function routeTo(i){
 let b=sites[i];if(!b)return null;
 if(!graph)network();
 if(routeCache?.id===i&&dist(s,routeCache)<6.5)return routeCache;
 let path=[{x:s.x,y:s.y}],d=dist(b,s);
 if(d>35&&b.cat!==5){
 let start=snap(s),end=snap(b),G=graph,D=new Float64Array(G.length).fill(Infinity),prev=new Int32Array(G.length).fill(-1),open=new Set([start]);
 D[start]=0;
 while(open.size){
 let k=-1,cost=Infinity;
 for(let j of open){let f=D[j]+dist(G[j],G[end]);if(f<cost){k=j;cost=f}}
 if(k===end)break;
 open.delete(k);
 for(let u of G[k].edges){
 let v=D[k]+dist(G[k],G[u]);
 if(v<D[u]){D[u]=v;prev[u]=k;open.add(u)}
 }}
 let list=[];
 for(let k=end;k>=0;k=prev[k])list.push(G[k]);
 path.push(...list.reverse())
 }
 path.push(b);
 let length=0,mark;for(let j=1;j<path.length;j++){
 length+=dist(path[j-1],path[j]);
 if(!mark&&length>19&&dist(s,path[j])>11)mark=path[j]
 }
 return routeCache={...path[0],path,length,mark:mark||b,id:i}
}
function drawBearing(){
 let b=sites[s.target],box=$('markers');
 if(!b||!prefs.hints||s.inside||dist(s,b)<2.6||shelter(s.x,s.y)?.idx===s.target){box.innerHTML='';return}
 let r=routeTo(s.target),p=r.mark,l=round(r.length-dist(s,r)),dir=rad(atan2(p.x-s.x,p.y-s.y)-s.dir);
 let v=project(p.x,p.y,height(p.x,p.y)+(p===b&&b.cat<4?3.16:1.28));
 let x=clamp(v.d>0?v.X/W:dir>0?1:0,.18,.82),y=clamp(v.d>0?v.Y/H:.48,.345,.65);
 box.innerHTML='<div class="wp" style="left:'+100*x+'%;top:'+100*y+'%"><span>'+b.name+' · '+max(1,round(dist(s,b)),l)+' m</span><em>'+(x===.18?'◂':x===.82?'▸':'◆')+'</em></div>'
}
function relief(){
 const c=canvas(1500,1500),q=c.getContext('2d'),im=q.createImageData(1500,1500),r=rng(1447);
 for(let j=0,k=0;j<1500;j++)for(let i=0;i<1500;i++,k+=4){
 let x=i-750,y=900-j,h=surface(x,y),dx=surface(x+1,y)-h,dy=surface(x,y+1)-h,grad=hypot(dx,dy),l=lake(x,y);
 let value=clamp((dx-dy)*.54,-.51,.41)+clamp(h/215)*.74+.09*r();
 let c=(h< -10||l<.992)?(weakIce(x,y)?[160,85,76]:[47,129,158]):[69+121*value,96+107*value,104+113*value];
 let contour=min(abs(h%10),10-abs(h%10))<min(.85,grad*.74)&&h>3;
 for(let n=0;n<3;n++)im.data[k+n]=c[n]*(contour?.76:1)+(r()-.5)*6;
 im.data[k+3]=255
 }
 q.putImageData(im,0,0);q.translate(750,900);q.scale(1,-1);
 q.fillStyle='#061f25aa';for(let t of forest)q.fillRect(t.x-1.5,t.y-2,3.5,4.5);
 q.strokeStyle='#82c9df';q.lineWidth=4;q.beginPath();for(let y=-176;y<=310;y+=3)q.lineTo(creek(y),y);q.stroke();
 for(let [x,y,w,h] of pockets){q.beginPath();q.ellipse(x,y,w,h,0,0,TAU);q.strokeStyle='#ffad90';q.lineWidth=2;q.stroke()}
 q.lineCap=q.lineJoin='round';
 for(let {pts,type} of traceLines){
 linePath(q,pts);q.lineWidth=type===1?9:6;q.strokeStyle='#193040';q.stroke();
 q.lineWidth=type===1?5.5:3.38;q.strokeStyle=['#d9dac9','#f1bf73','#efdaae','#faf5e9','#eefbff','#deded1'][type];
 q.setLineDash(type===4?[6,7]:[]);q.stroke();q.setLineDash([])
 }
 q.strokeStyle='#effbff1f';q.lineWidth=1;
 for(let j=250;j<1500;j+=250){q.beginPath();q.moveTo(j-750,-600);q.lineTo(j-750,900);q.moveTo(-750,j-600);q.lineTo(750,j-600);q.stroke()}
 return c
}
function paintLabel(q,text,x,y,size,color='#eef4ed',align='center'){
 q.font='600 '+size+'px "Noto Sans CJK KR",sans-serif';q.textAlign=align;q.textBaseline='middle';q.lineJoin='round';q.strokeStyle='#101d28';q.lineWidth=size*.25;q.strokeText(text,x,y);q.fillStyle=color;q.fillText(text,x,y)
}
const code=b=>String(b.idx+1).padStart(2,'0');
function badge(q,b,x,y,r,sel=false){
 q.fillStyle=sel?'#ff6531':'#0a1f2d';q.strokeStyle=sel?'#fff':palette[b.cat];q.lineWidth=max(1.55,r*.13);q.beginPath();q.arc(x,y,r,0,TAU);q.fill();q.stroke();
 q.textAlign='center';q.textBaseline='middle';q.fillStyle=sel?'white':palette[b.cat];q.font='bold '+round(r*1.01)+'px Arial';q.fillText(code(b),x,y+r*.05)
}
function drawAtlas(){
 if(screen!=='atlas')return;
 const el=$('map3'),q=el.getContext('2d'),w=el.clientWidth,h=el.clientHeight,dpr=min(2,window.devicePixelRatio||1);
 el.width=round(w*dpr);el.height=round(h*dpr);q.scale(dpr,dpr);
 let a=mv.s=min(w,h)*mv.zoom/1500,m=mv;
 m.x=clamp(m.x,-750+750/m.zoom,750-750/m.zoom);m.y=clamp(m.y,-600+750/m.zoom,900-750/m.zoom);
 const X=x=>w*.5+(x-m.x)*a,Y=y=>h*.5-(y-m.y)*a;
 q.drawImage(atlasBase,X(-750),Y(900),1500*a,1500*a);
 const selection=sites[mapSelection],route=routeTo(mapSelection);
 if(route){
 q.beginPath();for(let b of route.path)q.lineTo(X(b.x),Y(b.y));
 q.strokeStyle='#1a2430';q.lineWidth=5;q.stroke();q.strokeStyle='#ff7442';q.lineWidth=3;q.stroke()
 }
 if(m.zoom>=2||selection.cat===5)for(let b of logs)if(available(s,b.idx)){
 q.beginPath();q.arc(X(b.x),Y(b.y),b===selection?7:3.9,0,TAU);q.fillStyle='#ffd168';q.fill();q.strokeStyle='#101f2a';q.lineWidth=1;q.stroke()
 }
 if(s.camp?.fuel)paintLabel(q,'♨',X(s.camp.x),Y(s.camp.y),19,'#ffa34b');
 let radius=clamp(a*43,9.7,15);
 for(let b of places){
 let x=X(b.x),y=Y(b.y);if(x<-70||x>w+70||y<0||y>h+30)continue;
 badge(q,b,x,y,radius,b===selection);
 if(a>.71||b===selection||a>.27&&b.cat===0)paintLabel(q,b.name,clamp(x,48,w-48),y-radius-10,13);
 }
 q.save();q.translate(X(s.x),Y(s.y));q.rotate(s.dir);q.beginPath();
 for(let p of [[0,-12],[8,10],[0,6],[-8,10]])q.lineTo(...p);
 q.closePath();q.fillStyle='#ff662e';q.strokeStyle='white';q.lineWidth=2;q.fill();q.stroke();q.restore();
 let metres=[20,50,100,250].filter(m=>m*a<=88).pop()||10;
 q.fillStyle='white';q.fillRect(15,h-13,metres*a,2);paintLabel(q,metres+' m',15,h-25,12,'white','left');
 paintLabel(q,'N',w-23,18,14);paintLabel(q,'▲',w-23,35,16,'#ff7752')
}
function centerMap(x,y,scale){
 mv.x=x;mv.y=y;mv.zoom=clamp(scale,1,12);drawAtlas()
}
function selectMap(i,focus=false){
 if(+i<0){
 let l=logs.filter(t=>available(s,t.idx)).sort((a,b)=>dist(a,s)-dist(b,s))[0];
 if(!l)return toast('남은 땔감이 없어.');i=l.idx
 }
 mapSelection=+i;let b=sites[i],r=routeTo(+i);
 $('mapSelect').value=b.cat===5?'-1':i;
 $('detail3').innerHTML='<b style="color:'+palette[b.cat]+'">'+category[b.cat]+'</b> &nbsp; '+round((b.bx??b.x)+750)+' , '+round((b.by??b.y)+600)+' &nbsp; · &nbsp; '+round(r.length)+' m<br>'+(b.desc||'마른 장작 2개')+(b.cat!==5&&s.found[b.id]?' · 방문':'');
 if(b.cat===5||focus&&mv.zoom>1)centerMap(b.x,b.y,max(mv.zoom,b.cat===5?5:2));else drawAtlas()
}
function atlas(scout=false){
 panel('atlas','데날리 지형도','<div class="atlas3"><div class="mapFrame"><canvas id="map3"></canvas><div class="zoom">'+
 [['＋','centerMap(mv.x,mv.y,mv.zoom*1.55)'],['−','centerMap(mv.x,mv.y,mv.zoom/1.55)'],['현재지','centerMap(s.x,s.y,4)'],['전체','centerMap(0,150,1)']].map(([k,f])=>'<button onclick="'+f+'">'+k+'</button>').join('')+'</div></div><section class="mapInfo"><div class="overview">'+sector(s.x,s.y)+' &nbsp; '+round(s.x+750)+' , '+round(s.y+600)+'<br>방문 '+Object.keys(s.found).length+' / 25 &nbsp; · &nbsp; 1,500 × 1,500 m</div>'+
 '<div class="key3">'+category.slice(0,4).map((k,i)=>'<span style="color:'+palette[i]+'">● '+k+'</span>').join('')+'<span style="color:#ff9376">▧ 얇은 얼음</span></div><select id="mapSelect" aria-label="목적지 선택" onchange="selectMap(+this.value,true)">'+
 category.slice(0,5).map((c,i)=>'<optgroup label="'+c+'">'+places.filter(b=>b.cat===i).map(b=>'<option value="'+b.idx+'">'+code(b)+' · '+b.name+'</option>').join('')+'</optgroup>').join('')+'<option value="-1">가까운 땔감</option></select>'+
 '<div id="detail3"></div>'+cta('목적지 설정','pick(mapSelection)')+'<button class="smallbtn" onclick="selectMap(-1)">가까운 땔감 찾기</button><div class="caption3">번호를 누르면 경로를 미리 봅니다. 두 손가락으로 지도를 확대하세요. 길 밖에서는 가까운 길까지 직선으로 안내합니다.</div></section></div>');
 atlasBase??=relief();mv={x:scout?s.x:0,y:scout?s.y:150,zoom:scout?3:1};selectMap(s.target<0?0:s.target);
 const el=$('map3'),pts=new Map();let drag=0;
 el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);pts.set(e.pointerId,{x:e.clientX,y:e.clientY});drag=pts.size>1?9:0};
 el.onpointermove=e=>{
 let p=pts.get(e.pointerId);if(!p)return;
 let n={x:e.clientX,y:e.clientY},other=[...pts.values()].find(a=>a!==p);
 drag+=dist(p,n);
 if(other){
 let box=el.getBoundingClientRect(),old=mv.s,
 ratio=clamp(mv.zoom*dist(other,n)/max(.1,dist(other,p)),1,12)/mv.zoom;
 mv.x+=(other.x-box.left-box.width/2)*(1-1/ratio)/old;
 mv.y-=(other.y-box.top-box.height/2)*(1-1/ratio)/old;
 mv.zoom*=ratio
 }else{mv.x-=(n.x-p.x)/mv.s;mv.y+=(n.y-p.y)/mv.s}
 pts.set(e.pointerId,n);drawAtlas()
 };
 el.onlostpointercapture=e=>pts.delete(e.pointerId);
 el.onpointerup=e=>{
 if(drag>=9)return;
 let r=el.getBoundingClientRect(),p={x:mv.x+(e.clientX-r.left-r.width/2)/mv.s,y:mv.y-(e.clientY-r.top-r.height/2)/mv.s};
 let pool=mv.zoom>=2?sites.filter(b=>b.cat!==5||available(s,b.idx)):places;
 let v=pool.reduce((a,b)=>dist(a,p)<dist(b,p)?a:b);
 if(dist(p,v)*mv.s<23)selectMap(v.idx)
 };
 el.onwheel=e=>{e.preventDefault();centerMap(mv.x,mv.y,mv.zoom*(e.deltaY<0?1.2:.83))}
}
