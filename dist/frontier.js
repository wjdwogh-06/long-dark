// Prefabs own their collision footprints, entry volumes and point interactions.
const actions={
 exit:['exit','나가기'],fire:['fire','난로'],signal:['signal','무전기'],rest:['rest','침대'],fish:['fish','얼음낚시'],bench:['cog','작업대'],stash:['pack','수납함'],loot:['pack','보급품 조사'],scout:['map','주변 정찰'],seat:['rest','잠자리']
};
function construct(b){
 const k=b.type,r=rng(335+b.idx),pale=0xffeacb,cold=0xdde9ef;
 const n=b.model=k==='home'?cabinMesh:group(world3,b.bx,b.level,-b.by);n.rotation.y=-b.yaw;
 n.radius=k==='dam'?96:k==='mast'?126:32;
 const B=(x,h,y,w,H,d,c=pale,m=1,rot=null)=>box(n,[x,h,-y],[w,H,d],c,m,rot);
 const C=(x,y,w,d,level)=>b.walls.push({x,y,w:w/2,d:d/2,level});
 const station=(x,y,h,kind,level=0)=>{let p={...pointAt(b,x,y),z:b.level+h,kind,level,b};b.stations.push(p);return p};
 function boundary(w,d,open=.75){
 b.ext=[w,d];C(-w,d/2,.25,d+.25);C(w,d/2,.25,d+.25);C(0,d,w*2,.25);
 if(open<w)for(let sign of [-1,1])C(sign*(open+w)/2,0,w-open,.26)
 }
 function cache(x,y,elev=0,kind='loot'){
 B(x,elev+.39,y,1.12,.75,.65,olive,4);B(x,elev+.75,y,1.155,.092,.69,slate,4);
 for(let a of [-1,1]){
 B(x+.399*a,elev+.4,y-.34,.065,.713,.032,ink,4);B(x+.399*a,elev+.57,y-.359,.099,.084,.024,brass,4)}
 station(x,y-.25,elev+1.08,kind);C(x,y,1.14,.71,k==='home'?0:null)
 }
 function covered(w,d,h){
 for(let i of [-1,1]){
 B(i*w*.53,h+.20*w,d*.5,w*1.27,.18,d+.70,pale,1,[0,0,-i*.38]);
 soft(n,[i*w*.54,h+.2*w+.154,-d/2],[w*1.32,.226,d+.84],cold,14,.26,[0,0,-i*.38],.033,14)
 }B(0,h,d*.5,w*2,.105,d,pale,1)
 }
 function regLights(lx,ly,fx,fy){
 b.lamp=pointAt(b,lx,ly);b.heater=pointAt(b,fx,fy)
 }
 function truck(x,y,color,storage=false){
 // Cab faces away from the accessible cargo bay.
 B(x,.31,y+3.1,2.51,.23,6.25,ink,4);
 B(x,1.24,y+5.03,2.48,1.93,1.83,color,4);
 B(x,1.66,y+5.08,2.49,.69,1.63,0x305465,5);
 B(x,.989,y+6.32,2.31,.79,1.28,color,4);
 B(x,.84,y+7.01,1.21,.58,.18,coal,4);
 B(x,2.26,y+4.99,2.47,.174,1.97,cold,14);
 for(let sign of [-1,1])for(let z of [1.2,2.31,5.59]){
 rod(n,[x+sign*1.1,.42,-(y+z)],[x+sign*1.392,.42,-(y+z)],.515,.5,ink,3,12);
 rod(n,[x+sign*1.397,.42,-(y+z)],[x+sign*1.413,.42,-(y+z)],.22,.22,steel,4,10)
 }
 if(!storage){B(x,1.62,y+2,2.44,2.41,4.01,olive,0);C(x,y+3.51,2.72,7.18)}
 else C(x,y+5.62,2.66,3.19)
 }
 if(k==='home'){
 b.flame=blaze;b.panes=reflection;b.door=door;regLights(1.58,5.02,-1.32,4.46);boundary(3.35,6);
 C(-1.32,4.93,1.35,1.03,0);C(-1.32,5.08,.28,.28,1);C(.98,5.27,2.05,1,0);C(2.58,4.36,1.08,2.3,1);
 C(-2.056,3.01,.084,3.01);C(.586,2.45,5.4,.08,1);
 C(-.706,.7,.13,1.39,0);
 for(let i=0;i<16;i++){
 let h=(i+.5)*2.66/16;
 B(-2.649,.099+h,1.38+(i+.5)*3.32/16,1.19,.15,.212);
 if(i%3===0)B(-2.04,h+.5,1.38+(i+.5)*3.32/16,.066,1,.076)
 }
 rod(n,[-2.04,1.045,-1.39],[-2.04,3.69,-4.7],.047,.047,pale,1);
 B(.604,2.658,4.215,5.36,.175,3.55);
 B(-2.65,2.658,5.302,1.175,.175,1.3);
 for(let j=0;j<17;j++)B(-2+j*.324,3.17,2.47,.052,.88,.065);
 B(.601,3.622,2.47,5.38,.1,.094);
 // workshop at the east wall
 C(2.76,3.29,.86,1.99,0);
 B(2.769,.511,3.29,.776,.90,1.96,0xa59783);B(2.744,.971,3.29,.893,.103,2.03);
 B(2.434,1.083,2.88,.19,.25,.37,0x427077,4);
 for(let j=0;j<4;j++)B(2.861,1.044+j*.05,3.65,.45,.044,.609,slate,4);
 cache(2.304,.838,.098,'stash');
 station(2.38,3.16,1.38,'bench');station(-1.32,4.40,1.37,'fire');station(.78,4.974,1.55,'signal');station(2.17,4.24,3.68,'rest',1);station(0,0,1.39,'exit')
 }else if(k==='fish'||k==='base'){
 let ice=k==='fish',w=ice?2.05:2.47,d=ice?4.17:5.03,M=GLB[ice?'bld_icehut':'bld_outpost'];
 boundary(w,d);
 if(M&&GLB.prop_stove_iron){
 // 에셋 팩 건물(외벽·지붕·문·칠). 충돌벽은 boundary 그대로(모델 col_* 크기와 같다). 난로·구멍·침대는 모델의 pt_* 자리에.
 const pt=nm=>{let t=M.byName[nm]?.t||V();return {x:t.x,y:-t.z}},paint={G:'paint_slate',K:'paint_ochre',D:'paint_slate'}[b.id];
 n.batches=mergeBatches(n.batches,glbBatches(M,paint?{skip:['door',ice?'paint_oxide':'paint_cedar'],add:[paint]}:{skip:['door']}));
 let dn=M.byName.door;b.door=group(n,dn.t.x,dn.t.y,dn.t.z);b.door.batches=glbBatches(M,{only:['door'],at:[-dn.t.x,-dn.t.y,-dn.t.z]});
 b.panes=group(n);C(dn.t.x,.48,.12,.96);station(0,0,1.42,'exit');
 // 바닥은 모델에 없어서(floor_main은 표시점) 판자 바닥을 깐다
 {let f=M.byName.floor_main,sz=f?.extras.size_m||[w*2,.11,d];B(0,.015,f?-f.t.z:d/2,sz[0],.151,sz[2],pale,1)}
 // 난로는 지붕 굴뚝(pt_smoke) 바로 아래에 둔다. pt_stove는 굴뚝과 0.6~0.75m 어긋나 있음
 let p=pt('pt_smoke');p.y-=.151;let stove=group(n,p.x,0,-p.y);stove.batches=glbBatches(GLB.prop_stove_iron);
 C(p.x,p.y,.62,.66);regLights(.475,d-.253,p.x,p.y-.4);station(p.x,p.y-.62,1.245,'fire');
 b.flame=group(n,p.x,0,-p.y+.36);quad(b.flame,12,[[-.2,.36,0],[.2,.36,0],[.2,.7,0],[-.2,.7,0]],white);
 B(.48,1.17,d-.28,.482,.083,.341);rod(n,[.48,1.21,-d+.25],[.48,1.405,-d+.25],.094,.077,0xffc874,6,8);
 if(ice){
  let f=pt('pt_fish'),hole=group(n,f.x,0,-f.y);
  if(GLB.prop_icehole)hole.batches=glbBatches(GLB.prop_icehole);else{hole.batches=plants.lib.hole;hole.scale.setScalar(.276);hole.position.y=.08}
  station(f.x,f.y,.52,'fish')
 }else{
  let q=pt('pt_bed'),cot=group(n,q.x,0,-q.y);
  if(GLB.prop_cot)cot.batches=glbBatches(GLB.prop_cot);else soft(n,[q.x,.4,-q.y],[1,.4,2],olive,0,.45);
  C(q.x,q.y,1,2);station(q.x-.35,q.y,.89,'rest')
 }
 }else{
 covered(w,d,2.585);
 B(0,.015,d/2,w*2,.151,d,pale,1);
 for(let j=0;j<12;j++){
 let h=.146+j*.218;
 for(let u of [-1,1]){
 rod(n,[u*w,h,.164],[u*w,h,-d-.167],.143,.14,j%3?pale:0xc7bdad,1,8);
 B(u*(w+.74)/2,h,0,w-.74,.224,.225,ice?0xc77754:pale);
 if(j<5||j>9)B(u*w/2,h,d,w,.232,.226);
 else B(u*(w+.68)/2,h,d,w-.68,.221,.225)
 }}
 B(0,2.39,0,1.52,.391,.23);
 for(let u of [-1,0,1]) B(u*.686,1.672,d,.063,1.175,.167);
 b.panes=group(n);box(b.panes,[0,1.67,-d],[1.383,1.087,.018],coal,19);
 b.door=group(n,-.71,0,0);box(b.door,[.71,1.14,0],[1.42,2.13,.14],pale,1);
 box(b.door,[1.235,1.16,.089],[.084,.25,.064],brass,4);
 C(-.71,.665,.12,1.33);station(0,0,1.42,'exit');
 let x=-w+.75,y=d-1.02;
 regLights(.475,d-.253,x,y-.386);station(x,y-.35,1.245,'fire');
 C(x,y,.89,.79);B(x,.557,y,.91,.899,.766,coal,4);B(x,.556,y-.394,.649,.47,.063,ink,3);
 rod(n,[x,.966,-y],[x,4.13,-y],.126,.126,coal,4);
 b.flame=group(n,x,0,-y+.432);
 quad(b.flame,12,[[-.313,.357,0],[.313,.357,0],[.313,.77,0],[-.313,.77,0]],white);
 B(.48,1.17,d-.28,.482,.083,.341);
 rod(n,[.48,1.21,-d+.25],[.48,1.405,-d+.25],.094,.077,0xffc874,6,8);
 if(ice){
 let hole=group(n,.81,.08,-2.59);hole.batches=plants.lib.hole;hole.scale.setScalar(.276);station(.81,2.55,.52,'fish');
 rod(n,[1.8,.21,-2.43],[1.02,1.03,-2.51],.021,.011,brass,4,6)
 }else{
 B(1.72,.26,3.30,1.09,.337,2.33);soft(n,[1.72,.514,-3.3],[1.1,.237,2.344],olive,0,.45);
 soft(n,[1.72,.66,-4.1],[.91,.15,.45],pelt,0,.62);C(1.72,3.30,1.1,2.3);station(1.33,3.2,.89,'rest')
 }}
 }else if(k==='cave'){
 boundary(2.67,13.35,2.67);
 for(let j=0;j<6;j++)for(let side of [-1,1]){
 let h=6.5+r()*4.1,x=side*(4.33+.24*r()),z=1.26+j*2.58;
 geom(n,new T.DodecahedronGeometry(1,0),[x,1.84,-z],(p,n)=>n.y>.51?cold:0x525d69,10,[.16*r(),.07,.015],[2.54,h,3.7]);
 C(x,z,4.11,4.48)
 }
 for(let j=0;j<3;j++)geom(n,new T.DodecahedronGeometry(1,1),[0,6.2,-2.1-j*4.98],(p,n)=>n.y>.52?white:0x474d59,10,null,[6.18,3.11,5.13]);
 B(0,1.32,13.56,6.11,4.13,.646,coal,10);
 B(0,.008,7.04,5.2,.076,12.7,0x666875,10);
 cache(1.05,11.36)
 }else if(k==='ruin'){
 boundary(2.47,4.99,2.47);B(0,1.19,5,5,2.51,.19);
 for(let u of [-1,1])for(let j=0;j<17;j++){
 let h=u<0?2.72:.48+r()*.77+j*.066;B(u*2.45,h/2,j*.307,.221,h,.288,0xc4baa8)
 }
 B(-1.24,2.65,3.5,2.98,.149,3.2,pale,1,[0,0,.10]);B(-1.24,2.782,3.5,2.98,.11,3.2,white,14,[0,0,.10]);
 for(let j=0;j<4;j++)B(.97,.17,j+1.21,.25,.12,1.69,pale,1,[.16,.63*j,.07]);
 cache(1.49,4.28)
 }else if(k==='container'||k==='vehicle'){
 let car=k==='vehicle',d=car?4:6,h=car?.42:.167,col=car?0x626345:0xae4c29;
 if(car)truck(0,0,b.id==='U'?0xb25024:0xe2982f,true);
 boundary(1.25,d,1.25);B(0,h-.067,d/2,2.51,.131,d,slate,4);
 for(let i of [-1,1]){
 B(i*1.24,h+1.18,d/2,.09,2.36,d,col,4);
 for(let j=0;j<d*4;j++)B(i*1.294,h+1.145,j*.25,.033,2.24,.085,col,4)
 }
 B(0,h+2.383,d/2,2.58,.147,d,white,14);B(0,h+1.16,d,2.51,2.43,.167,col,4);
 soft(n,[-.689,h+.122,-1.454],[.764,.216,2.15],olive,0,.48);station(-.57,1.34,h+.49,'seat');cache(.424,d-.64,h,'stash')
 }else if(k==='lookout'){
 boundary(1.24,12,1.24);
 for(let i=0;i<31;i++)B(0,.004+(i+.55)*5.8/31,(i+.5)*9/31,2.46,.16,.297);
 B(0,5.774,10.49,2.56,.15,3.08);
 for(let u of [-1,1]){
 for(let j of [3,6,9,12]){let h=j>=9?8.31:1+j*5.8/9;B(u*1.25,h/2,j,.225,h,.225)}
 rod(n,[u*1.25,1,0],[u*1.25,6.83,-9],.077,.077,pale,1);
 B(u*1.25,6.51,10.5,.2,.62,3);
 rod(n,[u*1.25,.4,-9],[u*1.25,5.6,-12],.09,.09,pale,1)
 }
 B(0,6.52,12,2.5,.64,.23);B(0,8.304,10.5,3.44,.24,3.85);B(0,8.502,10.5,3.44,.17,3.85,cold,14);
 cache(.42,11.38,5.85);station(-.89,10.52,7.14,'scout')
 }else if(k==='yard'||k==='garage'){
 boundary(4.94,9,4.34);covered(5,9,4.05);
 for(let u of [-1,1])B(u*4.88,1.91,4.531,.22,4.28,9.2,olive,4);
 B(0,2.09,9,9.99,4.21,.24,slate,4);
 truck(-6.88,.59,0xb04323);truck(2.41,1.11,0xd59730);
 cache(-1.02,2.81);
 for(let i=0;i<16;i++){
 if(k==='yard')splitLog(n,10,.23+floor(i/5)*.58,-3.84+(i%5)*.667,7.24+.73*sin(i),.34);
 else rod(n,[-3+.692*(i%4),.009,-5.25-floor(i/4)*.68],[-3+.692*(i%4),1.04,-5.25-floor(i/4)*.68],.31,.32,i%3?0x614434:0xb76828,4,12)}
 if(k==='yard')C(10,2.51,7.96,3.4);else C(-2,6.25,2.73,2.79)
 }else if(k==='mast'){
 let pt=(i,h)=>[cos(i*TAU/3)*(9-h*.080),h,-8+sin(i*TAU/3)*(9-h*.08)];
 for(let j=0;j<12;j++)for(let i=0;i<3;i++){
 let c=j%2?0xc23826:cold;
 rod(n,pt(i,8*j),pt(i,8*j+8),.39,.33,c,3,5);
 rod(n,pt(i,8*j),pt(i+1,8*j+8),.166,.125,c,3,5);
 rod(n,pt(i,8*j),pt(i+1,8*j),.198,.18,c,3,5)
 }
 rod(n,[0,95,-8],[0,111,-8],.67,.149,steel,4);
 b.beacon=group(n,0,110,-8);soft(b.beacon,[0,0,0],[2.39,2.39,2.39],0xff2813,6);
 B(2,1.34,7.5,5.2,2.83,3.59,coal,4);C(2,7.5,5.25,3.58);cache(0,0)
 }else if(k==='dam'){
 B(0,-20.32,0,121,40.7,8.54,0x818690,10);
 for(let u of [-1,1]){B(0,.6,u*4.38,117,1.3,.49,0x6e7784,10);B(0,1.26,u*4.38,117,.135,.53,white,14)}
 for(let j=-4;j<=4;j++){
 B(j*12,-18.8,-5.8,3,42.25,4.2,0x89939f,10);
 if(j%2)B(j*12,3.61,-5.8,4.32,4.11,4.47,slate,4)
 }
 for(let j=-6;j<6;j++)B(j*9,.062,0,4,.009,.17,brass,3);
 cache(0,2.99,.053)
 }else if(k==='ship'){
 // 강을 내려오다 얼음에 갇힌 화물 바지선: 납작한 선체, 갑판 위 컨테이너와 드럼통, 선미 조타실
 let old=group(n,0,.12,-8.6);old.rotation.x=.045;old.rotation.z=.07;
 soft(old,[0,.75,0],[25.5,2.6,8.4],0x6f3f33,10,.42,null,.03,18);
 box(old,[0,2.08,0],[24.2,.3,7.9],slate,4);box(old,[0,2.3,0],[24.4,.14,8.1],cold,14);
 for(let u of [-1,1])box(old,[0,2.55,u*3.95],[24,.5,.18],0x5b3a30,4);
 box(old,[-2.5,3.5,1.5],[6.06,2.44,2.44],0xae4c29,4);box(old,[-2.5,4.78,1.5],[6.1,.14,2.48],cold,14);
 box(old,[4.2,3.5,-1.4],[6.06,2.44,2.44],0x3f6273,4);box(old,[4.2,4.78,-1.4],[6.1,.14,2.48],cold,14);
 for(let i=0;i<6;i++)rod(old,[-8+i*.75,2.25,-2.6+(i%2)*.8],[-8+i*.75,3.15,-2.6+(i%2)*.8],.3,.3,i%3?0x3c5a3e:0xb76828,4,10);
 box(old,[10.2,3.6,0],[3.4,2.9,4.2],0xc4bda4,10);for(let i=0;i<3;i++)box(old,[8.48,4.25,-1.2+i*1.2],[.05,.8,.9],coal,4);
 box(old,[10.2,5.12,0],[3.7,.16,4.5],cold,14);rod(old,[11,5.2,0],[11,8.4,0],.08,.05,olive,4);
 C(0,8,24.5,8.3);cache(0,0)
 }else if(k==='plane'){
 let g=group(n,0,1.09,-6.83);g.rotation.z=.24;g.rotation.x=-.195;
 soft(g,[0,0,0],[1.83,2.1,9.7],0xcc4925,4,.83);
 box(g,[0,.33,1.45],[1.86,1.01,2.18],coal,4);
 box(g,[0,.961,1.29],[15.99,.239,1.77],cold,14);box(g,[0,1.21,-4],[.195,2.78,1.376],emberOrange,4);
 box(g,[0,.24,-3.98],[4.62,.162,1.18],white,4);
 rod(g,[0,-1.24,4.83],[0,1.14,4.83],.089,.095,ink,4,6);
 C(0,6.85,2,9.69);C(0,5.45,16,1.8);cache(-1.23,0)
 }else if(k==='rescue'){
 for(let j=0;j<4;j++){let flag=group(n,11*sin(j*PI/2),0,11*cos(j*PI/2));flag.batches=plants.lib.flag;flag.scale.setScalar(3.35)}
 }
}
// Each building retains a separate stove clock and inventory.
const materialNames={scrap:'고철',fuel:'연료',skin:'가죽',herb:'약초(마른 이끼)',arrows:'화살',bottle:'물',wood:'장작',rations:'비상식량',fish:'생선 토막',cooked:'구운 생선',meat:'날고기 토막',roast:'구운 고기',gut:'내장(미끼)',hooks:'낚싯바늘',torches:'횃불'};
const mass={scrap:.37,fuel:.48,skin:.42,herb:.06,arrows:.07,bottle:.45,wood:1.8,rations:.30,fish:.5,cooked:.45,meat:.5,roast:.45,gut:.1,hooks:.02,torches:.4};
const toolNames={axe:'도끼',saw:'톱',bow:'활',liner:'가죽 내피',spikes:'아이젠',rack:'배낭 프레임',hooks:'낚싯바늘',arrows:'화살'};
function materialMass(s){return ['scrap','fuel','skin','herb','arrows'].reduce((v,k)=>v+(s.materials?.[k]||0)*mass[k],0)}
const capacity=s=>s.tools?.rack?23:18;
function qty(k){return s[k]??(s.materials[k]||0)}
function adjustItem(k,d){if(k in s)s[k]+=d;else s.materials[k]=qty(k)+d}
function migrate(){
 if(s.v<3){
 // Preserve the current run, equipment and stove. Old surrounding terrain no longer exists.
 s.x=0;s.y=s.inside?2.25:-9;s.dir=s.tilt=s.risk=0;s.bank=null;s.camp=null;
 s.collected={};s.v=3;s.base=0;s.loft=false;s.stoveBank={};s.materials={};s.tools={};s.found={};s.stashes={};
 s.target=next(s);toast('새 지형으로 옮겼어. 산장에서 기존 장비와 진행을 이어 가자.',4)
 }
 // 3.1 생존 시스템 기본값(예전 저장 파일 호환)
 s.cond??=100;s.aff||={bleed:0,sprain:0,poison:0};s.best||={};s.holes||={};
 for(let [k,v] of [['meat',0],['roast',0],['gut',0],['hooks',2],['torches',1],['torch',0],['fishXP',0]])s[k]??=v;
 if(!['none','stone','bow','torch'].includes(s.hand))s.hand='none';
 prefs.first=true;routeCache=null;lastProps=null
}
function openBase(b,cross){
 let first=b.idx===0&&!s.visited;
 s.stoveBank[s.base]={fire:s.fire,shelf:s.shelf,room:s.room};
 Object.assign(s,s.stoveBank[b.idx]||{fire:0,shelf:1,room:-18});
 s.base=b.idx;s.inside=true;s.loft=false;running=false;held.auto=false;
 if(!cross){Object.assign(s,pointAt(b,0,b.idx?1.42:2.21));s.dir=b.yaw;s.tilt=0}
 b.door.rotation.y=1.63;
 if(first){s.visited=true;s.shelf=2;s.target=next(s)}
 sceneChange();save();hud();tone(260,.35,.4,true);
 if(first)panel('shelter','개울 산장',note('왼쪽 계단 위에 침대가 있습니다. 1층 오른쪽에 작업대와 수납함, 안쪽에 난로와 무전기가 있습니다.')+
 '<p>'+(s.endless?'호수 위의 빙사에서 송어를 낚고 외곽 초소를 오가며 겨울을 버티자.':'배터리는 남서쪽 호수의 얼어붙은 바지선에, 안테나는 북쪽 송신탑에 있다. 지도에서 길을 고르자.')+'</p>'+cta('산장 둘러보기','closeUI()'))
}
function outdoors(){
 s.inside=s.loft=false;if(s.target===s.base)s.target=next(s);
 sceneChange();save();hud();tone(177,.24,.37,true)
}
function leave(){
 let b=places[s.base];Object.assign(s,pointAt(b,0,-1.8));s.dir=rad(b.yaw+PI);s.tilt=0;outdoors()
}
function changePlace(){
 let loc=shelter(s.x,s.y);
 if(loc&&enclosed(loc)&&!s.inside)openBase(loc,true);
 else if(s.inside&&!loc)outdoors();
 if(loc?.idx===0&&s.x< -2.12)s.loft=s.y>4.38;
 let near=loc||tile(s.x,s.y).pois.find(b=>dist(b,s)<12);
 if(near&&!s.found[near.id]){
 s.found[near.id]=true;toast(near.name+' · '+near.desc,3.5);tone(660,.31,.053);save()
 }
}
function candidates(){
 const loc=shelter(s.x,s.y),out=[];
 for(let b of tile(s.x,s.y).pois){
 if(b.ext&&loc!==b)continue;
 for(let p of b.stations){
 if(p.level!==+(!!s.loft)||dist(p,s)>12.5)continue;
 if(b.type==='lookout'&&relAt(b,s.x,s.y).y<8.6)continue;
 if(p.kind==='loot'&&!lootReady(b))continue;
 out.push(p)
 }}
 return out
}
function priority(p){
 return dist(p,s)+1.57*(1-cos(s.dir-atan2(p.x-s.x,p.y-s.y)))
}
function currentAction(){
 let a=candidates().filter(p=>dist(p,s)<2.32&&priority(p)<3.26).sort((p,q)=>priority(p)-priority(q))[0];
 if(a)return {text:actions[a.kind][1],ico:actions[a.kind][0],fn:()=>useStation(a)};
 if(s.inside)return;
 let w=wildAction();if(w)return w;
 if(s.camp?.fuel>0&&dist(s,s.camp)<2.42)return {ico:'fire',text:'모닥불',fn:campMenu};
 let b=tile(s.x,s.y).pois.find(p=>enclosed(p)&&dist(p,s)<2.2&&relAt(p,s.x,s.y).y<0);
 if(b)return {text:'들어가기',ico:'home',fn:()=>openBase(b,false)};
 if(dist(s,places[3])<9)return {ico:'flag',text:'구조 신호',fn:()=>takeSite(3)};
 let l=logs.find(p=>dist(s,p)<2.53&&available(s,p.idx));
 if(l)return {ico:'log',text:'땔감 모으기',fn:()=>takeSite(l.idx)};
}
function interact(){
 if(!screen){let act=currentAction();if(act){reset();act.fn()}}
}
let lastProps,visibleProps=[];
function useStation(p){
 if(!p||dist(s,p)>2.44)return toast('조금 더 가까이 가자.',1.3);
 let k=p.kind,b=p.b;
 reset();
 if(k==='loot'){
 if(!lootReady(b))return;
 if(b.idx===1||b.idx===2)return takeSite(b.idx);
 return salvage(b.idx)
 }
 if(k==='stash')return storage(b.idx);
 if(k==='fish')return startFishing(b);
 if(k==='scout'){s.scouted=true;save();atlas(true);return}
 if(k==='seat')return bunk(b);
 ({fire:stove,exit:leave,signal:radio,rest:bed,bench:craft})[k]()
}
function showStations(){
 let all=candidates(),name=all.map(p=>p.b.id+p.kind).join(',');
 if(lastProps!==name){
 visibleProps=all;lastProps=name;
 $('hot').innerHTML=all.map((p,i)=>'<button class="spot" hidden id="spot'+i+'" onclick="useStation(visibleProps['+i+'])">'+ic(actions[p.kind][0])+' '+actions[p.kind][1]+'</button>').join('');
 }
 let placed=[];
 for(let i=0;i<all.length;i++){
 let p=all[i],el=$('spot'+i),pt=project(p.x,p.y,p.z),x=pt.X/W,y=pt.Y/H;
 el.hidden=pt.d<.27||x<.09||x>.91||y<.23||y>.73;
 if(!el.hidden){
 if(placed.some(a=>abs(a.x-x)*innerWidth<97&&abs(a.y-y)*innerHeight<46)){el.hidden=true;continue}
 placed.push({x,y});el.style.left=x*100+'%';el.style.top=y*100+'%';el.classList.toggle('within',dist(p,s)<2.4)
 }}
}
function bunk(b){
 panel('bed',b.name,note('화로를 쓸 수 없는 잠자리입니다. 체온이 34°C 아래로 내려가면 깹니다.')+stats()+'<p></p>'+[30,60,120].map(t=>row('rest',duration(t)+' 자기','','restFor('+t+',true)')).join(''))
}
function storage(idx){
 let chest=s.stashes[idx]||={},keys=Object.keys(mass).filter(k=>qty(k)||chest[k]);
 panel('storage','수납함',note(places[idx].name+'에만 보관합니다. 배낭 '+loadKg(s).toFixed(1)+' / '+capacity(s)+' kg')+
 keys.map(k=>'<div class="row"><span>'+materialNames[k]+'<small>배낭 '+qty(k)+' · 보관 '+(chest[k]||0)+'</small></span>'+
 [1,-1].map((v,i)=>'<button class="mini" '+((i?!chest[k]:!qty(k))?'disabled':'')+' onclick="transfer('+idx+',\''+k+'\','+v+')">'+(i?'꺼내기':'넣기')+'</button>').join('')+'</div>').join('')+(!keys.length?'<p>보관할 물품이 없습니다.</p>':''))
}
function transfer(i,k,v){
 let a=s.stashes[i]||={};
 if(v<0&&!fit(mass[k]))return;
 if(v<0&&k==='bottle'&&s.bottle>=4)return toast('물은 4병까지 들 수 있어.');
 adjustItem(k,-v);a[k]=(a[k]||0)+v;save();storage(i)
}
// 도구는 한 번 만들면 끝, 소모품(give)은 만들 때마다 개수가 늘어난다.
const blueprints={liner:[{skin:2,herb:1},'보온력 향상'],spikes:[{scrap:2,skin:1},'얼음 위 미끄러짐 감소'],rack:[{scrap:3},'최대 중량 23 kg'],
 hooks:[{scrap:1},'낚싯바늘 2개 · 줄이 끊기면 하나 잃음',['hooks',2],15],arrows:[{wood:1,scrap:1},'화살 3개 · 토끼·늑대 사냥',['arrows',3],25]};
function supplies(items){return Object.entries(items).map(([k,v])=>materialNames[k]+' ×'+v).join(' · ')}
function materials(){return (supplies(s.materials)||'제작 재료 없음')+'<br>'+(Object.keys(s.tools).map(k=>toolNames[k]).join(' · ')||'도구 없음')}
function craft(){
 panel('make','산장 작업대',note(materials())+Object.entries(blueprints).map(([k,[cost,help,give,mins]])=>{
 let ok=Object.entries(cost).every(([i,x])=>qty(i)>=x),own=!give&&s.tools[k];
 return row(give?(k==='hooks'?'hook':'bow'):'cog',toolNames[k]+' · '+help,supplies(cost)+(give?' · 보유 '+qty(give[0]):''),"makeGear('"+k+"')",own?'보유':ok?'제작 · '+(mins||35)+'분':'재료 부족',own||!ok)
 }).join('')+note('고철: 차고지·벌목장·댐·폐허 · 가죽: 망루·추락기·토끼·늑대 · 약초(마른 이끼): 땔감을 모을 때 가끔'))
}
function makeGear(k){
 let [cost,,give,mins]=blueprints[k];
 if(!Object.entries(cost).every(([i,x])=>qty(i)>=x))return;
 for(let [item,n] of Object.entries(cost))adjustItem(item,-n);
 if(give)adjustItem(give[0],give[1]);else s.tools[k]=true;
 tick(s,mins||35,'idle');if(s.ended)return endGame();save();craft()
}
const rewards={
 yard:[{scrap:3,wood:1},'axe'],garage:[{scrap:3,fuel:2,hooks:2},'saw'],dam:[{scrap:4,fuel:1,rations:2,hooks:2}],
 plane:[{rations:3,skin:2,fuel:2,herb:2}],lookout:[{arrows:5,skin:2,herb:2},'bow'],cave:[{herb:2,rations:1,torches:1}],ruin:[{wood:1,scrap:2,herb:1}]
};
function lootReady(b){
 if(b.idx===1||b.idx===2)return available(s,b.idx);
 return (s.collected[b.id]||0)<=s.t
}
function salvage(i){
 let p=places[i],[loot,tool]=rewards[p.type];
 if(!lootReady(p))return;
 panel('loot',p.name,note(supplies(loot)+(tool?' · '+toolNames[tool]:''))+
 '<p>'+(tool==='bow'?'활은 손 도구로 골라 쓴다. 누르고 있으면 당기고, 떼면 쏜다. 토끼는 한 발, 늑대는 두 발.':tool?'도구를 얻으면 나무를 더 빨리 자릅니다.':'산장에 옮기거나 길에서 사용할 수 있습니다.')+'</p>'+cta('챙기기 · 12분','gather('+i+')'))
}
function gather(i){
 let b=places[i],[loot,tool]=rewards[b.type];
 if(!fit(Object.entries(loot).reduce((v,[k,n])=>v+n*mass[k],0)))return;
 for(let [k,n] of Object.entries(loot))adjustItem(k,n);
 if(tool)s.tools[tool]=true;s.collected[b.id]=s.endless?s.t+4320:1e9;
 tick(s,12,'idle');if(s.ended)return endGame();
 closeUI();toast('획득 · '+supplies(loot))
}
function fuelStove(){
 s.materials.fuel--;s.fire+=96;tick(s,3,'idle');if(s.ended)return endGame();save();stove()
}

// 닫힌 도로가 강 협곡을 건너는 다리: 철제 트러스 난간, 눈 덮인 나무 상판, 콘크리트 교각
function buildBridges(){
 for(let g of bridges){
  let P=g.pts,m=P[floor(P.length/2)],n=group(world3,m.x,0,-m.y);n.center=g.deck;n.radius=hypot(P[0].x-P[P.length-1].x,P[0].y-P[P.length-1].y)/2+20;
  for(let k=0;k<P.length-1;k++){
   let a=P[k],b=P[k+1],cx=(a.x+b.x)/2-m.x,cy=(a.y+b.y)/2-m.y,len=hypot(b.x-a.x,b.y-a.y),yaw=Math.atan2(b.x-a.x,-(b.y-a.y)),nx=(b.y-a.y)/len,ny=-(b.x-a.x)/len,d=g.deck;
   box(n,[cx,d-.32,-cy],[6.4,.42,len+.06],0x6b5546,1,[0,yaw,0]);
   box(n,[cx,d-.08,-cy],[6.2,.08,len+.06],0xeef4f6,14,[0,yaw,0]);
   for(let u of [-1,1]){
    box(n,[cx+nx*3.25*u,d+.62,-(cy+ny*3.25*u)],[.12,.1,len+.04],0x3c444c,4,[0,yaw,0]);
    box(n,[cx+nx*3.25*u,d+1.12,-(cy+ny*3.25*u)],[.16,.14,len+.04],0x3c444c,4,[0,yaw,0]);
    box(n,[cx+nx*3.25*u,d+1.21,-(cy+ny*3.25*u)],[.2,.06,len+.04],0xeef4f6,14,[0,yaw,0]);
    if(k%2===0)rod(n,[a.x-m.x+nx*3.25*u,d-.1,-(a.y-m.y+ny*3.25*u)],[a.x-m.x+nx*3.25*u,d+1.2,-(a.y-m.y+ny*3.25*u)],.07,.07,0x3c444c,4,6)
   }
   if(k%6===3){let gnd=surface(a.x,a.y);if(d-gnd>2.5)for(let u of [-1,1])rod(n,[a.x-m.x+nx*2.2*u,gnd-1,-(a.y-m.y+ny*2.2*u)],[a.x-m.x+nx*2.2*u,d-.5,-(a.y-m.y+ny*2.2*u)],.55,.5,0x7d828c,10,10)}
  }
 }
}
