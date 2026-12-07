// Editable scenario. Metres from the southwest corner; +Y is north.
// x,y mark a trail junction. yaw is the bearing from junction into the building.
const catalog=[
 ['H','개울 산장','home',750,585,0,15,'1층 난로·무전기·작업대·수납함 / 2층 침대'],
 ['B','좌초한 수송선','ship',432,223,245,13,'선체 아래 화물 · 무전기 배터리'],
 ['T','백봉 송신탑','mast',823,1365,0,18,'정상 보급함 · 예비 안테나'],
 ['R','구조 공터','rescue',1030,538,0,0,'교신 후 구조 신호'],
 ['F','가운데 빙사','fish',719,345,155,10,'얼음낚시 · 주철 난로'],
 ['A','서릿재 초소','base',429,1036,312,13,'북서 전진 기지 · 침대·난로'],
 ['D','삼나무 초소','base',1266,403,92,14,'남동 전진 기지 · 침대·난로'],
 ['C','바람굴','cave',549,1162,348,14,'고갯길 아래 · 안쪽으로 갈수록 방풍'],
 ['E','갈림굴','cave',874,1157,112,16,'백봉 굽잇길 · 깊이에 따른 방풍'],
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
 ['OU',0,731,782,803,797],['Oa',0,626,876,686,885],['Ua',0,851,828,779,861],
 ['ab',3,699,972,710,1004,758,1045],['bC',3,655,1081,609,1135],['bE',3,790,1102,854,1115],
 ['Em',3,805,1172,775,1201],['mT',3,680,1250,791,1269,881,1292,862,1317,768,1332],
 ['Cm',3,621,1177,631,1205],['TI',3,912,1360,962,1312],['IN',3,1042,1224,1083,1209],
 ['NE',3,1041,1128,956,1190,917,1198],['Nn',3,1157,1102,1223,1082],
 ['An',3,502,992,610,976,695,943,785,945,886,989,1016,955,1147,987],
 ['AC',3,479,1076,492,1142],['OA',0,548,890,478,949],
 ['AW',1,448,949,406,874],['Wd',1,366,843],['dX',1],['Xe',1],['eJ',1,133,891],
 ['eV',1,123,768,155,678],['Vp',1,189,534],['pM',1,285,472,317,542],
 ['MW',1,326,617,323,705,357,755],['Mu',1,427,609,463,667],['Wu',1,428,799,448,733],
 ['uO',0,557,731,601,738],['uH',1,577,663,638,582,712,581],
 ['Mh',1,386,528],['hP',5,483,490],['Pg',5,647,490],['Hg',0,715,551,726,511],
 ['HR',2,825,543,879,565,984,542],['gR',5,787,469,926,476],['Rj',5,1035,458],
 ['Uf',2,900,787,991,752],['fL',2,1136,848],
 ['fR',2,1046,718,1089,637],['Ln',2,1201,926,1247,986],['nS',0,1339,1034],['LS',0,1276,886,1362,903],
 ['LQ',2,1276,791,1259,726],['RQ',0,1171,541,1226,624],['QD',2,1255,596,1292,522,1244,471],
 ['jD',0,1191,382],['DY',0,1248,297,1162,222],['Yl',5,1085,147,1011,174],
 ['lk',5,798,125,721,157],['kB',5,518,175],['Bh',5,354,293,397,392],
 ['PG',4,559,413],['GB',4,467,293],['GF',4,595,370],['gF',4,721,399],
 ['FK',4,844,365,927,343],['Kj',4,1054,351],['Kl',4,951,246],['Fk',4,691,277,693,223]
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
const lake=(x,y)=>hypot((x-4)/397,(y+306)/151)+.059*sin(x*.024+1)*cos(y*.017);
const pockets=[[-143,-329,62,48],[96,-344,78,53],[123,-193,40,23]];
function weakIce(x,y){return pockets.some(([a,b,w,h])=>((x-a)/w)**2+((y-b)/h)**2<1)}
const creek=y=>-28+17*sin(y*.028)-.124*y,ravine=y=>-505+10*sin((y-254)*.013);
const ease=x=>clamp(x)**2*(3-2*clamp(x));
function natural(x,y){
 let l=lake(x,y);
 let hill=(cx,cy,w,h,H)=>H*exp(-(((x-cx)/w)**2+((y-cy)/h)**2));
 let h=23+6*cos(y*.016-x*.012)+5*sin(x*.022+y*.009)+2.8*sin(x*.061)*cos(y*.046)+.7*sin(y*.149+x*.067);
 h+=hill(-170,40,118,75,22)+hill(93,214,89,86,24)+hill(318,58,95,116,32)+hill(609,374,105,127,53);
 let high=ease((y-308)/470);
 h+=high*(99+18*cos(x*.023)+12*sin(y*.019+x*.032))+hill(74,783,179,201,94)+hill(-271,707,74,144,59)+hill(354,624,124,93,44);
 h+=80*ease((abs(x)-654)/131)+43*ease((-y-498)/103);
 h-=7.3*exp(-((x-creek(y))**2)/150)*ease((318-y)/39)*ease((y+177)/24);
 let r=abs(x-ravine(y)),v=ease((y+90)/113)*ease((810-y)/230);
 h=h*(1-v*(1-ease((r-29)/35)))-13*v*(1-ease((r-25)/32));
 return clamp(h,-13,220)*ease((l-.99)/.41)
}
const RES=501,heights=new Float32Array(RES*RES),pathmask=new Uint8Array(RES*RES);
function grid(x,y){return clamp(round((x+750)/3),0,500)+501*clamp(round((y+600)/3),0,500)}
function rasterTerrain(){
 for(let b of places){
 b.level=b.type==='dam'?27:natural(b.bx,b.by);if(b.type==='mast')b.level=229;if(b.id==='P')b.level=12;
 b.pad=['yard','garage','ship','plane','mast'].includes(b.type)?24:b.type==='cave'?17:12;
 spread(b.bx,b.by,b.type==='dam'?110:b.pad+35,t=>t.pois.push(b))
 }
 for(let j=0;j<=500;j++)for(let i=0;i<=500;i++){
 let x=i*3-750,y=j*3-600,h=natural(x,y);
 for(let b of tile(x,y).pois){
 if(b.type==='dam'){if(abs(x+505)>46)h+=(27-h)*(1-ease((abs(x+505)-78)/24))*(1-ease((abs(y-254)-8)/26));continue}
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
 const level=v=>zoneById[v.key]?.level??(['d','e'].includes(v.key)?27:surface(v.x,v.y));
 let first=level(e.a),last=level(e.b);
 for(let i=0;i<avg.length;i++){
 let t=i/(avg.length-1),l=clamp((t-.07)/.86),base=first+(last-first)*l;
 avg[i]=base+(avg[i]-base)*sin(t*PI)*(e.type===3?.21:.33)
 }
 for(let i=0;i<avg.length;i++){
 let p=e.pts[i];if(abs(p.x+505)<77&&abs(p.y-254)<20)continue;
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
const height=(x,y)=>atDam(x,y)?27.05:surface(x,y);
function sector(x,y){
 if(y>470)return x< -132?'서릿재':x>267?'구름대 능선':'백봉 설산';
 if(x< -322&&y> -146)return y>330?'댐 상류':y<100?'끊긴 도로':'메아리 협곡';
 if(y< -135)return lake(x,y)<1?'은빛 호수':y< -389?'남단 설원':x>423?'삼나무 분지':'갈대 호안';
 return x>334?(y>320?'사냥꾼 숲':y>123?'붉은솔 벌목지':'삼나무 숲'):y>307?'고개 들머리':x< -96?'방앗간 숲':x>183?'바람 공터':'개울 골짜기'
}
function populate(){
 let r=rng(6883),reserved=(x,y,m=0)=>tile(x,y).pois.some(b=>b.type==='dam'?abs(y-254)<9&&abs(x+505)<68:hypot(x-b.bx,y-b.by)<b.pad+m);
 function add(type,x,y,h,c=0,id=-1,angle=r()*TAU){
 let o={x,y,z:height(x,y),type,c,h,id,angle};objs.push(o);tile(x,y).objs.push(o);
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
 if(reserved(x,y,-4))continue;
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
 let h=(.45+r()**2.6*(steep>.62?10:3.4));
 add('rock',x,y,h,.5*h);continue
 }
 let density=(x>330?.71:y>420?.31:.48)+.31*sin(x*.049)*cos(y*.041);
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
