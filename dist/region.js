// Editable scenario. Metres from the southwest corner; +Y is north.
// x,y mark a trail junction. yaw is the bearing from junction into the building.
// ---- 자연 지형: 노이즈 기반 언덕, 산줄기, 강·호수 수계 ----
const NP=new Uint8Array(512);{let r=rng(9137),p=[...Array(256).keys()];for(let i=255;i>0;i--){let j=floor(r()*(i+1));[p[i],p[j]]=[p[j],p[i]]}for(let i=0;i<512;i++)NP[i]=p[i&255]}
function pn(x,y){let X=floor(x),Y=floor(y),a=x-X,b=y-Y;X&=255;Y&=255;
 const f=t=>t*t*t*(t*(t*6-15)+10),g=(h,u,v)=>((h&1)?-u:u)+((h&2)?-v:v);
 let aa=NP[NP[X]+Y],ab=NP[NP[X]+Y+1],ba=NP[NP[X+1]+Y],bb=NP[NP[X+1]+Y+1],u=f(a),v=f(b);
 let x1=g(aa,a,b)+(g(ba,a-1,b)-g(aa,a,b))*u,x2=g(ab,a,b-1)+(g(bb,a-1,b-1)-g(ab,a,b-1))*u;return (x1+(x2-x1)*v)*.72}
function fbm(x,y,o=4){let t=0,a=.5,f=1,n=0;for(let i=0;i<o;i++){t+=a*pn(x*f,y*f);n+=a;a*=.5;f*=2.03}return t/n}
function ridge(x,y,o=4){let t=0,a=.5,f=1,n=0;for(let i=0;i<o;i++){let v=1-abs(pn(x*f,y*f)*1.5);t+=a*v*v;n+=a;a*=.5;f*=2.07}return t/n}
const ease=x=>clamp(x)**2*(3-2*clamp(x));
// 강: 북서 설원에서 협곡을 따라 내려와 댐(저수지)을 지나 호수로 든다. 호수 물은 동쪽 협곡으로 빠져나간다.
const rivers=[
 {pts:[[-430,885],[-452,805],[-497,735],[-486,655],[-518,565],[-497,478],[-511,392],[-503,318],[-505,254],[-502,196],[-512,118],[-499,38],[-503,-42],[-480,-120],[-441,-198],[-406,-258],[-381,-300]],src:66,dam:254},
 {pts:[[388,-312],[446,-338],[514,-382],[590,-412],[668,-455],[770,-505]],src:0}
];
for(let R of rivers){
 let crv=new THREE.CatmullRomCurve3(R.pts.map(([x,y])=>new THREE.Vector3(x,y,0)));R.len=crv.getLength();
 R.samp=crv.getSpacedPoints(Math.ceil(R.len/3)).map((p,i,a)=>({x:p.x,y:p.y,s:i/(a.length-1)*R.len}));
 if(R.dam){let d=R.samp.reduce((b,p)=>abs(p.y-R.dam)+abs(p.x+505)*.2<abs(b.y-R.dam)+abs(b.x+505)*.2?p:b);R.sDam=d.s;R.sRes=R.samp.find(p=>p.y<455).s}
}
function riverWidth(R,s){
 let n=1+.22*pn(s*.031+(R.dam?3:9),.5);
 if(!R.dam)return (9+7*clamp(1-s/120))*n;
 let res=s>R.sRes-40&&s<R.sDam?ease((s-R.sRes+40)/60)*(1-ease((s-R.sDam+50)/50)):0;
 return (s<R.sDam?7.5:9+5*clamp((s-R.sDam-250)/300))*n+26*res*(1+.25*pn(s*.02,2.5));
}
function riverLevel(R,s){
 if(!R.dam)return -.4*clamp(s/400);
 if(s<R.sRes)return 14+(R.src-14)*(1-s/R.sRes)**1.4;
 if(s<R.sDam)return 14;
 return 2.2*(1-clamp((s-R.sDam)/(R.len-R.sDam)));
}
// 강까지의 거리를 3m 격자에 미리 새겨 둔다 (빠른 조회용)
const RG=501,rivD=new Float32Array(RG*RG).fill(1e4),rivS=new Float32Array(RG*RG),rivI=new Uint8Array(RG*RG);
rivers.forEach((R,ri)=>{for(let p of R.samp){let i0=round((p.x+750)/3),j0=round((p.y+600)/3);
 for(let j=j0-34;j<=j0+34;j++)for(let i=i0-34;i<=i0+34;i++){if(i<0||j<0||i>500||j>500)continue;let k=j*RG+i,d=hypot(i*3-750-p.x,j*3-600-p.y);if(d<rivD[k]){rivD[k]=d;rivS[k]=p.s;rivI[k]=ri}}}});
function riverAt(x,y){
 let a=clamp((x+750)/3,0,499.999),b=clamp((y+600)/3,0,499.999),i=floor(a),j=floor(b),u=a-i,v=b-j,k=j*RG+i;
 let d=(rivD[k]*(1-u)+rivD[k+1]*u)*(1-v)+(rivD[k+RG]*(1-u)+rivD[k+RG+1]*u)*v;if(d>110)return null;
 let kk=round(b)*RG+round(a),R=rivers[rivI[kk]],s=rivS[kk];return {d,s,R,w:riverWidth(R,s),L:riverLevel(R,s)}
}
function lakeShape(x,y){let a=atan2((y+306)/151,(x-4)/397);return hypot((x-4)/397,(y+306)/151)*(1+.3*fbm(x*.0058+20,y*.0058-4,3)-.07*sin(3*a+.6)+.05*sin(5*a+2.1))+.8*fbm(x*.0085+7,y*.0085-3,3)*(.3+.7*abs(sin(a)))+.045*fbm(x*.026,y*.026,2)-.16*exp(-(((x+334)/34)**2+((y+386)/24)**2))}
function lake(x,y){let l=lakeShape(x,y),r=riverAt(x,y);return r?min(l,r.d/r.w):l}
function waterLevel(x,y){let r=riverAt(x,y);return r&&r.d/r.w<lakeShape(x,y)?r.L:0}
// 얇은 얼음: 물이 드나드는 곳(개울 어귀, 강 어귀, 출구, 샘) 근처의 불규칙한 띠
const pockets=[[10,-186,30,24],[-362,-286,28,22],[366,-304,32,24],[132,-372,22,18]];
function weakIce(x,y){if(lake(x,y)>.985)return false;for(let [a,b,w,h] of pockets){let q=((x-a)/w)**2+((y-b)/h)**2;if(q<1.6&&q<1+.55*fbm(x*.06+a,y*.06+b,2))return true}return false}
const creek=y=>-28+17*sin(y*.028)-.124*y;
// 가장자리 가까운 장소는 산줄기 사이 골짜기(노치)에 앉힌다
const rimNotch=[[-627,377],[656,377],[-579,3],[560,54],[530,-197],[404,-458]];
function natural(x,y){
 let hill=(cx,cy,w,h,H)=>H*exp(-(((x-cx)/w)**2+((y-cy)/h)**2));
 let h=23+8.5*fbm(x*.0055+1.3,y*.0055-2.1)+3.2*fbm(x*.021,y*.021,3)+.9*fbm(x*.09,y*.09,2);
 h+=hill(-170,40,118,75,22)+hill(93,214,89,86,24)+hill(318,58,95,116,32)+hill(609,374,105,127,53);
 let high=ease((y-308)/470);
 h+=high*(88+30*ridge(x*.0042+3.1,y*.0042+.7)+12*fbm(x*.012,y*.012,3))+hill(74,783,179,201,94)+hill(-271,707,74,144,59)+hill(354,624,124,93,44);
 // 지도 가장자리는 들쭉날쭉한 산줄기로 닫는다
 // 둥근 모서리 + 큰 굴곡: 네모난 테두리 대신 골짜기를 감싸는 산줄기
 let ex=abs(x)-(648+60*fbm(y*.0055+(x>0?3:8),x*.004+.3,3)+390*fbm(y*.0021+(x>0?17:23),1.9,2)),es=-y-(488+64*fbm(x*.0052+11,y*.004+.6,3)+300*fbm(x*.0022+31,2.7,2)),en=y-(846+34*fbm(x*.008,4,2));
 let Rc=y<0?150:90,qx=ex+Rc,qy=(y<0?es:en)+Rc,dd=hypot(max(qx,0),max(qy,0))+min(max(qx,qy),0)-Rc;
 for(let [px,py] of rimNotch)dd-=120*exp(-((x-px)**2+(y-py)**2)/6400);
 let rim=ease(dd/(y>600?62:118));
 h+=rim*(62+46*ridge(x*.009+5,y*.009-2))*(.75+.25*fbm(x*.02,y*.02,2));
 h-=7.3*exp(-((x-creek(y))**2)/150)*ease((318-y)/39)*ease((y+177)/24);
 let r=riverAt(x,y),l=lakeShape(x,y),wl=0;
 if(r){
  // 협곡 고원: 서쪽 강을 따라 땅을 돋운 뒤 깎아 내린다
  if(r.R.dam)h+=16*(1-ease((r.d-42)/52))*ease((r.s-80)/120)*(1-ease((r.s-r.R.sDam-300)/160));
  let wall=r.R.dam?7+9*(.5+.5*fbm(r.s*.02,1.7,2)):14,t=ease((r.d-r.w)/wall),carve=r.L+(h-r.L)*(.12*t+.88*t*t);
  if(h>r.L)h=min(h,carve);
  if(r.d/r.w<l){l=r.d/r.w;wl=r.L}
 }
 h=clamp(h,-13,320);
 return wl+(h-wl)*ease((l-.99)/.41)
}
const catalog=[
 ['H','개울 산장','home',750,585,0,15,'1층 난로·무전기·작업대·수납함 / 2층 침대'],
 ['B','얼음에 갇힌 바지선','ship',432,223,245,13,'강을 내려오다 얼어붙은 화물 바지선 · 무전기 배터리'],
 ['T','백봉 송신탑','mast',823,1365,0,18,'정상 보급함 · 예비 안테나'],
 ['R','구조 공터','rescue',1030,538,0,0,'교신 후 구조 신호'],
 ['F','가운데 빙사','fish',719,345,155,10,'얼음낚시 · 주철 난로'],
 ['A','서릿재 초소','base',429,1036,312,13,'북서 전진 기지 · 침대·난로'],
 ['D','삼나무 초소','base',1266,403,92,14,'남동 전진 기지 · 침대·난로'],
 ['C','바람굴','cave',549,1162,348,14,'고갯길 아래 · 안쪽으로 갈수록 방풍'],
 ['E','갈림굴','cave',874,1157,340,16,'백봉 굽잇길 · 깊이에 따른 방풍'],
 ['I','푸른얼음굴','cave',1007,1290,19,16,'북동 절벽 · 깊이에 따른 방풍'],
 ['J','메아리굴','cave',134,968,310,14,'협곡 서안 · 깊이에 따른 방풍'],
 ['O','방앗간 터','ruin',614,806,270,10,'허물어진 벽 · 가려진 구석에 모닥불'],
 ['P','갈대집 터','ruin',550,462,10,11,'호숫가 폐가 · 부분 방풍'],
 ['Q','숲지기 집터','ruin',1297,653,85,13,'벌목꾼 폐가 · 부분 방풍'],
 ['U','우편 트럭','vehicle',870,737,96,7,'짐칸 · 수면·보관 / 화기 금지'],
 ['V','제설차','vehicle',179,603,269,8,'폐도 서쪽 · 수면·보관 / 화기 금지'],
 ['W','적재 컨테이너','container',374,816,338,11,'댐 진입로 · 수면·보관 / 화기 금지'],
 ['G','서쪽 빙사','fish',502,351,288,9,'얼음낚시 · 주철 난로'],
 ['K','동쪽 빙사','fish',998,298,145,10,'얼음낚시 · 주철 난로'],
 ['L','붉은솔 벌목장','yard',1213,847,94,20,'야적장 · 도끼·목재·고철'],
 ['M','협곡 차고지','garage',368,590,10,21,'정비 창고 · 톱·연료·고철'],
 ['N','구름대 망루','lookout',1121,1163,16,13,'고지 전망대 · 가죽·약초'],
 ['S','사냥꾼 망루','lookout',1391,971,68,16,'숲 전망대 · 활·화살·가죽'],
 ['X','협곡 댐','dam',245,854,0,0,'댐 마루 횡단 · 정비 보급함'],
 ['Y','추락한 경비행기','plane',1144,157,145,18,'남쪽 설원 · 비상식량·연료·가죽']
];
const legend={
 home:[0,'home'],base:[0,'home'],cave:[1,'home'],ruin:[1,'home'],vehicle:[1,'pack'],container:[1,'pack'],
 fish:[2,'fish'],yard:[2,'log'],garage:[2,'cog'],lookout:[2,'flag'],
 ship:[3,'battery'],mast:[3,'signal'],dam:[3,'cog'],plane:[3,'pack'],rescue:[4,'flag'],wood:[5,'log']
};
const category=['거점','대피소','자원','랜드마크','구조','땔감'],palette=['#fe8152','#ace6d6','#eac571','#e8b8ff','#eee','#eac571'];
const via={a:[733,922],b:[730,1077],d:[332,854],e:[161,854],f:[1088,801],g:[703,457],h:[409,489],j:[1088,413],k:[628,179],l:[941,158],m:[698,1221],n:[1227,1028],p:[224,473],u:[494,687]};
// Edges: endpoint keys, class, then editable curve control points.
// 0 footpath, 1 closed road, 2 cleared power line, 3 ridge trail, 4 ice stakes, 5 reeds.
const links=[
 ['HU',0,802,593,828,641],['HO',0,688,615,665,660,676,714,633,769],
 ['Oa',0,626,876,686,885],
 ['ab',3,699,972,710,1004,758,1045],['bC',3,655,1081,609,1135],['bE',3,790,1102,854,1115],
 ['Em',3,805,1172,775,1201],['mT',3,680,1250,791,1269,881,1292,862,1317,768,1332],
 ['Cm',3,621,1177,631,1205],['TI',3,912,1360,962,1312],['IN',3,1042,1224,1083,1209],
 ['NE',3,1041,1128,956,1190,917,1198],['Nn',3,1157,1102,1223,1082],
 
 ['AC',3,479,1076,492,1142],
 ['AW',1,448,949,406,874],['Wd',1,366,843],['dX',1],['Xe',1],['eJ',1,133,891],
 ['eV',1,123,768,155,678],['Vp',1,189,534],['pM',1,285,472,317,542],
 ['Mu',1,427,609,463,667],['Wu',1,428,799,448,733],
 ['uO',0,557,731,601,738],['uH',1,577,663,638,582,712,581],
 ['Mh',1,386,528],['hP',5,483,490],['Pg',5,647,490],['Hg',0,715,551,726,511],
 ['HR',2,825,543,879,565,984,542],['gR',5,787,469,926,476],['Rj',5,1035,458],
 ['Uf',2,900,787,991,752],['fL',2,1136,848],
 ['fR',2,1046,718,1089,637],['Ln',2,1201,926,1247,986],['nS',0,1339,1034],
 ['LQ',2,1276,791,1259,726],['RQ',0,1171,541,1226,624],['QD',2,1255,596,1292,522,1244,471],
 ['jD',0,1191,382],['DY',0,1248,297,1162,222],['Yl',5,1085,147,1011,174],
 ['lk',5,798,125,721,157],['kB',5,518,175],['Bh',5,354,293,397,392],
 ['PG',4,559,413],['GB',4,467,293],['GF',4,595,370],['gF',4,721,399],
 ['FK',4,844,365,927,343],['Kj',4,1054,351],
].filter(e=>e[1]>=0);
// Local transform into the shared engine frame.
const local=(x,y)=>({x:x-750,y:y-600}),nodes={},trails=[],zoneById={};
function pointAt(b,x,y){return {x:b.bx+b.cs*x+b.sn*y,y:b.by-b.sn*x+b.cs*y}}
function relAt(b,x,y){return {x:b.cs*(x-b.bx)-b.sn*(y-b.by),y:b.sn*(x-b.bx)+b.cs*(y-b.by)}}
function nodeFor(k,p){nodes[k]={...p,key:k,adj:[]};return nodes[k]}
const places=catalog.map(([id,name,type,x,y,a,offset,desc],idx)=>{
 let anchor=nodeFor(id,local(x,y)),yaw=a*PI/180,cs=cos(yaw),sn=sin(yaw),[cat,ico]=legend[type];
 let b=zoneById[id]={id,idx,name,type,cat,ico,desc,anchor,offset,yaw,cs,sn,bx:anchor.x+sn*offset,by:anchor.y+cs*offset,stations:[],walls:[]};
 Object.assign(b,pointAt(b,0,offset?-1:0));return b
});
for(let k in via)nodeFor(k,local(...via[k]));
const routeStyles=['산길','폐쇄 도로','전력선','능선길','빙판길','호숫길'];
const trailWidths=[2.6,6,3.7,2.9,2.6,2.8];
function addTrail(key,type,coords){
 let a=nodes[key[0]],b=nodes[key[1]],p=[a,...coords,b];
 let crv=new THREE.CatmullRomCurve3(p.map(q=>new THREE.Vector3(q.x,q.y,0))),length=crv.getLength();
 let pts=crv.getSpacedPoints(Math.ceil(length/3)).map(p=>({x:p.x,y:p.y}));
 let edge={key,a,b,type,pts,length};trails.push(edge);a.adj.push(edge);b.adj.push(edge)
}
for(let [k,type,...coords] of links){
 let pts=[];for(let i=0;i<coords.length;i+=2)pts.push(local(coords[i],coords[i+1]));
 if(!pts.length){let a=nodes[k[0]],b=nodes[k[1]];pts=[{x:(a.x+b.x)/2,y:(a.y+b.y)/2}]}
 addTrail(k,type,pts)
}
// All major crossings are explicit nodes. Pads get their own short access track.
// 호숫길·물가 갈림목은 새 호숫가 선을 따라 물 밖으로 민다
function inRiver(x,y){let r=riverAt(x,y);return r&&r.d<r.w*1.25&&r.d/r.w<lakeShape(x,y)}
function toShore(p,margin=1.1){for(let k=0;k<60&&lake(p.x,p.y)<margin&&!inRiver(p.x,p.y);k++){let dx=p.x-4,dy=p.y+306,l=hypot(dx,dy)||1;p.x+=dx/l*3;p.y+=dy/l*3}return p}
for(let e of trails)if(e.type===5){for(let i=0;i<e.pts.length;i++){let p=e.pts[i];if(lake(p.x,p.y)<1.06&&!(i===0&&zoneById[e.a.key])&&!(i===e.pts.length-1&&zoneById[e.b.key]))toShore(p,1.06)}}
// 닫힌 도로가 강 협곡을 건너는 곳에는 다리를 놓는다
const bridges=[];
for(let e of trails){
 if(e.type!==1)continue;let P=e.pts,n=P.length,i=0;const wet=k=>lake(P[k].x,P[k].y)<1&&!(abs(P[k].x+505)<64&&abs(P[k].y-254)<10),H=k=>natural(P[k].x,P[k].y);
 while(i<n){if(!wet(i)){i++;continue}let a=i;while(i<n&&wet(i))i++;let b=i-1,rA=-99,rB=-99;
  for(let k=max(0,a-24);k<=a;k++)rA=max(rA,H(k));for(let k=b;k<=min(n-1,b+24);k++)rB=max(rB,H(k));
  let deck=min(rA,rB),A=a,B=b;while(A>0&&H(A)<deck-.4)A--;while(B<n-1&&H(B)<deck-.4)B++;
  let pts=P.slice(A,B+1);pts.forEach(q=>q.bridge=true);
  let xs=pts.map(q=>q.x),ys=pts.map(q=>q.y);bridges.push({pts,deck:deck+.3,box:[min(...xs)-6,min(...ys)-6,max(...xs)+6,max(...ys)+6],low:min(...pts.map((q,k)=>H(A+k)))})}
}
function bridgeHit(x,y){
 for(let g of bridges){let [x0,y0,x1,y1]=g.box;if(x<x0||y<y0||x>x1||y>y1)continue;let best=1e9;
  for(let k=0;k<g.pts.length-1;k++){let a=g.pts[k],b=g.pts[k+1],vx=b.x-a.x,vy=b.y-a.y,t=clamp(((x-a.x)*vx+(y-a.y)*vy)/(vx*vx+vy*vy||1)),d=hypot(x-a.x-vx*t,y-a.y-vy*t);best=min(best,d)}
  if(best<4.2)return {g,d:best}}
 return null
}
const traceLines=trails.concat(places.filter(b=>b.offset).map(b=>({type:0,pts:Array.from({length:11},(_,i)=>pointAt(b,0,(i-10)*b.offset/10))})));
const sites=places.slice(),logs=[],objs=[],solid=[],forest=[],tiles=new Map();
const kmCell=(x,y)=>floor(x/48)+floor(y/48)*128;
function tile(x,y){
 let k=kmCell(x,y);
 if(!tiles.has(k))tiles.set(k,{x:48*floor(x/48)+24,y:48*floor(y/48)+24,objs:[],near:[],pois:[]});
 return tiles.get(k)
}
function spread(x,y,r,fn){
 for(let j=floor((y-r)/48);j<=floor((y+r)/48);j++)for(let i=floor((x-r)/48);i<=floor((x+r)/48);i++)fn(tile(i*48,j*48))
}
const RES=501,heights=new Float32Array(RES*RES),pathmask=new Uint8Array(RES*RES);
function grid(x,y){return clamp(round((x+750)/3),0,500)+501*clamp(round((y+600)/3),0,500)}
function rasterTerrain(){
 for(let b of places){
 b.level=b.type==='dam'?27:natural(b.bx,b.by);if(b.type==='mast')b.level=max(b.level,natural(b.bx,b.by));if(b.id==='P')b.level=max(3,b.level);if(b.type==='cave'){let m=pointAt(b,0,-5);b.level=natural(m.x,m.y)}
 b.pad=['yard','garage','ship','plane','mast'].includes(b.type)?24:b.type==='cave'?17:12;
 spread(b.bx,b.by,b.type==='dam'?110:b.pad+35,t=>t.pois.push(b))
 }
 for(let j=0;j<=500;j++)for(let i=0;i<=500;i++){
 let x=i*3-750,y=j*3-600,h=natural(x,y);
 for(let b of tile(x,y).pois){
 if(b.type==='dam'){if(abs(x+505)>22)h+=(27-h)*(1-ease((abs(x+505)-78)/24))*(1-ease((abs(y-254)-8)/26))*ease((abs(x+505)-22)/6);continue}
 if(b.type==='cave'){
  // 동굴은 언덕 비탈에 판다: 굴 안쪽 통로와 입구 앞마당만 평평하게, 나머지는 굴을 덮는 둔덕
  let p=relAt(b,x,y);
  if(abs(p.x)<2.7&&p.y>-3&&p.y<15.6){h=b.level;continue}
  if(p.y<1.5){let a=hypot(p.x,min(0,p.y));h+=(b.level-h)*(1-ease((a-7)/14));continue}
  let G=exp(-((p.x/16)**2+((p.y-8)/18)**2)),target=b.level+(13+2.4*fbm(x*.08,y*.08,2))*G*ease((p.y-1.5)/3.5);
  if(target>h)h+=(target-h)*min(1,G*2.4);continue
 }
 let d=hypot(x-b.bx,y-b.by);if(d<b.pad+32)h+=(b.level-h)*(1-ease((d-b.pad)/32))
 }
 heights[j*501+i]=h
 }
 for(let e of traceLines)for(let p of e.pts){
 let k=grid(p.x,p.y);
 for(let j=-2;j<3;j++)for(let i=-2;i<3;i++)pathmask[k+i+501*j]=1
 }
 // Grade each path along its axis and blend the shoulder with the hillside.
 let sum=new Float32Array(heights.length),weight=new Float32Array(sum.length),maxW=new Float32Array(sum.length);
 for(let e of trails){
 let hs=e.pts.map(p=>surface(p.x,p.y)),avg=hs.map((z,i)=>{let t=0;for(let k=-4;k<=4;k++)t+=hs[clamp(k+i,0,hs.length-1)];return t/9});
 const level=v=>{let z=zoneById[v.key];return z&&z.type!=='cave'?z.level:['d','e'].includes(v.key)?27:surface(v.x,v.y)};
 let first=level(e.a),last=level(e.b);
 for(let i=0;i<avg.length;i++){
 let t=i/(avg.length-1),l=clamp((t-.07)/.86),base=first+(last-first)*l;
 avg[i]=base+(avg[i]-base)*sin(t*PI)*(e.type===3?.21:.33)
 }
 for(let i=0;i<avg.length;i++){
 let p=e.pts[i];if(abs(p.x+505)<77&&abs(p.y-254)<20||p.bridge)continue;
 let gx=round((750+p.x)/3),gy=round((600+p.y)/3);
 for(let b=-5;b<=5;b++)for(let a=-5;a<=5;a++){
 let x=(gx+a)*3-750,y=(gy+b)*3-600,dis=hypot(x-p.x,y-p.y);
 if(dis>=15||tile(x,y).pois.some(t=>hypot(t.bx-x,t.by-y)<t.pad-3)||lake(x,y)<.988)continue;
 let k=(gy+b)*501+gx+a,w=exp(-dis*dis/23);
 sum[k]+=avg[i]*w;weight[k]+=w;maxW[k]=max(maxW[k],1-ease((dis-4)/10))
 }}}
 for(let i=0;i<sum.length;i++)if(weight[i])heights[i]+=(sum[i]/weight[i]-heights[i])*maxW[i]*ease((lake(i%501*3-750,floor(i/501)*3-600)-.988)/.16)
}
function surface(x,y){
 let a=clamp((x+750)/3,0,499.9999),b=clamp((y+600)/3,0,499.9999),u=a%1,v=b%1,k=floor(a)+floor(b)*501,H=heights;
 return u+v<1?H[k]*(1-u-v)+u*H[k+1]+v*H[k+501]:H[k+502]*(u+v-1)+H[k+501]*(1-u)+H[k+1]*(1-v)
}
rasterTerrain();
function atDam(x,y){return abs(x+505)<61&&abs(y-254)<4.32}
function onDeck(g){return typeof s==='undefined'||!s||s.gz==null||s.gz>g.deck-3}
function height(x,y){if(atDam(x,y))return 27.05;let h=surface(x,y);if(bridges.length){let q=bridgeHit(x,y);if(q&&q.d<3.3&&onDeck(q.g))return max(h,q.g.deck)}return h}
function sector(x,y){
 if(y>470)return x< -132?'서릿재':x>267?'구름대 능선':'백봉 설산';
 if(x< -322&&y> -146)return y>330?'댐 상류':y<100?'끊긴 도로':'메아리 협곡';
 if(y< -135)return lake(x,y)<1?'은빛 호수':y< -389?'남단 설원':x>423?'삼나무 분지':'갈대 호안';
 return x>334?(y>320?'사냥꾼 숲':y>123?'붉은솔 벌목지':'삼나무 숲'):y>307?'고개 들머리':x< -96?'방앗간 숲':x>183?'바람 공터':'개울 골짜기'
}
function populate(){
 let r=rng(6883),reserved=(x,y,m=0)=>tile(x,y).pois.some(b=>b.type==='dam'?abs(y-254)<9&&abs(x+505)<68:hypot(x-b.bx,y-b.by)<b.pad+m);
 function add(type,x,y,h,c=0,id=-1,angle=r()*TAU){
 let z=height(x,y);if(type==='rock'){let d=.42*h;for(let k=0;k<6;k++)z=min(z,height(x+d*sin(k*1.047),y+d*cos(k*1.047))+.08*h)}
 let o={x,y,z,type,c,h,id,angle};objs.push(o);tile(x,y).objs.push(o);
 if(c){solid.push(o);spread(x,y,max(18,c*3),t=>t.near.push(o))}
 if(['spruce','pine','dead'].includes(type))forest.push(o)
 }
 // Wood is linked to approach paths, never stacked in a doorway.
 for(let b of places)for(let j=0;j<(b.cat===0?6:3);j++){
 for(let tries=0;tries<50;tries++){
 let a=r()*TAU,d=9+r()*(j===0?13:41),x=b.anchor.x+sin(a)*d,y=b.anchor.y+cos(a)*d;
 if(reserved(x,y,-4)||pathmask[grid(x,y)]||weakIce(x,y)||lake(x,y)<.99||abs(height(x+2,y)-height(x,y))>1.12||logs.some(v=>hypot(v.x-x,v.y-y)<8))continue;
 let l={x,y,name:'땔감',ico:'log',cat:5,idx:sites.length,index:sites.length,type:'wood'};logs.push(l);sites.push(l);add('wood',x,y,.91,.57,l.idx);break
 }}
 for(let e of trails){
 let n=e.pts.length,kind=e.type;
 for(let i=4;i<n-3;i+=kind===2?14:kind===1?8:10){
 let p=e.pts[i],next=e.pts[i+1],a=atan2(next.x-p.x,next.y-p.y),side=e.type===1?4.0:2.65,x=p.x+cos(a)*side,y=p.y-sin(a)*side;
 if(reserved(x,y,-4)||e.pts.slice(max(0,i-4),i+5).some(q=>q.bridge))continue;
 {let q=bridges.length&&bridgeHit(x,y);if(q&&q.d<10)continue}
 let t=kind===2?'pole':kind===3?'cairn':kind===1?'rail':kind===5&&lake(x,y)<1.25?'reed':'stake';
 add(t,x,y,1,t==='rail'||t==='reed'?0:t==='cairn'?.34:.09,-1,-a)
 }}
 for(let i=0;i<47000;i++){
 let x=r()*1500-750,y=r()*1500-600,l=lake(x,y),z=height(x,y);
 if(pathmask[grid(x,y)]||reserved(x,y,3)||l<.975||abs(x)<3&&y<0&&y>-35||z<0||tile(x,y).near.some(o=>(x-o.x)**2+(y-o.y)**2<(o.c+1.4)**2))continue;
 if(l<1.052){add('reed',x,y,.6+r()*.76);continue}
 let steep=hypot(height(x+1,y)-z,height(x,y+1)-z);
 if(steep>.62||r()<.124||z>173){
 if(r()>.62)continue;
 let h=(.45+r()**2.6*(steep>.62?10:3.4));if(steep>1.5)h=min(h,1.2+r()*2.4);
 add('rock',x,y,h,.5*h);continue
 }
 // 숲은 덩어리로: 빽빽한 숲, 성긴 숲, 빈 들판이 섞이게
 let density=(x>330?.64:y>420?.28:.44)+2.7*fbm(x*.0068+40,y*.0068-12,3)+.6*fbm(x*.028,y*.028,2);
 if(abs(x-creek(y))<3&&y<330&&y>-176||r()>density)continue;
 let t=r(),h=4.3+r()*(x>330?17:11.8);
 add(t<.6?'pine':t<.92?'spruce':'dead',x,y,h,.022*h);
 if(r()<.19)add('bush',x+1,y+1,.65+r()*.65)
 }
 add('pine',-8,-22,12,.31);add('spruce',6,-20,12,.31);add('flag',4,-2,2.9,.08)
}
populate();
function enclosed(b){return ['home','base','fish'].includes(b.type)}
function shelter(x,y){
 for(let b of tile(x,y).pois){
 if(!b.ext)continue;
 let p=relAt(b,x,y),[w,d]=b.ext;
 if(abs(p.x)<w&&p.y>=0&&p.y<d)return b
 }
 return null
}
function floorY(b,p){
 if(b.type==='home'){
 // Left flight leads to a back gallery. Landing and lower floor overlap.
 if(p.x< -2.13&&p.y>.45)return .09+2.66*clamp((p.y-1.38)/3.32);
 if(typeof s!=='undefined'&&s?.loft&&p.y>2.4)return 2.75;
 return .09
 }
 if(b.type==='lookout')return .05+5.8*clamp(p.y/9);
 return enclosed(b)?.095:b.type==='vehicle'?.43:b.type==='container'?.17:0
}
function groundAt(x,y){
 let b=shelter(x,y);
 if(b)return b.level+floorY(b,relAt(b,x,y));
 return height(x,y)
}
function blocked(x,y){
 if(x< -750||x>750||y< -600||y>900)return true;
 {let q=bridges.length&&bridgeHit(x,y);if(q&&q.d>=3.3&&onDeck(q.g)&&surface(x,y)<q.g.deck-1.5)return true}
 if(abs(x+505)<58&&abs(y-254)>3.99&&abs(y-254)<5.5)return true;
 for(let b of tile(x,y).pois){
 let p=relAt(b,x,y);
 for(let w of b.walls){
 if(w.level!=null&&w.level!==+(!!s?.loft))continue;
 if(abs(p.x-w.x)<w.w+.23&&abs(p.y-w.y)<w.d+.23)return true
 }
 }
 for(let b of tile(x,y).near){
 if(b.id>=0&&!available(s,b.id))continue;
 if((b.x-x)**2+(b.y-y)**2<(b.c+.26)**2)return true
 }
 return false
}
