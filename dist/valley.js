let reflection,dome,cabinMesh,door,blaze,storedLogs=[],trees=[],footprint,steps=[],snowTex,coil,stash=[],propNodes=[],roomBase=places[0].level;
function splitLog(node,x,y,z,length,r){
 rod(node,[x-length/2,y,z],[x+length/2,y,z],r*.93,r,0xaca397,1,9);
 for(let i of [-1,1])geom(node,new T.CircleGeometry(r*(i===1?.93:.86),9),[x+i*(length/2+.001),y,z],0xd6ab71,0,[0,i*PI/2,0])
}
function finishTextures(){
 let c=canvas(256,256),q=c.getContext('2d'),p=q.createImageData(256,256),r=rng(194);
 for(let j=0;j<65536;j++)noise[j]=r()*18;
 q.fillStyle='#fff';q.fillRect(0,0,256,256);installTexture(3,c,2);
 for(let k of [0,10,17]){
 for(let y=0,i=0;y<256;y++)for(let x=0;x<256;x++,i+=4){
 let n=heatNoise(x*.091,y*.072),lo=heatNoise(x*.03,y*.062),a=heatNoise(x*.04,y*.31+n);
 let v=k===10?155+60*lo+45*n+r()*38:k===0?222+24*a+11*n+(x%3+y%2)*3+(r()-.5)*36:20+100*n+86*a+40*r();
 p.data[i]=k===17?(25+170*a+51*r()):v;p.data[i+1]=v;p.data[i+2]=k===17?r()*255:v;p.data[i+3]=255
 }
 q.putImageData(p,0,0);installTexture(k,c,256)
 }
 textures[11]=textures[0];textures[16]=textures[0];
 q.fillStyle='#20282b';q.fillRect(0,0,256,256);q.strokeStyle='#cedde0';q.lineWidth=7;q.strokeRect(9,9,238,238);
 q.fillStyle='#f4f3de';q.beginPath();for(let [x,y] of [[23,160],[89,77],[107,105],[144,47],[233,160],[144,97],[157,132],[133,110],[84,155],[91,111]])q.lineTo(x,y);q.fill();
 q.fillStyle='#ff7239';q.font='bold 43px sans-serif';q.textAlign='center';q.fillText('ALASKA',128,209);installTexture(8,c,256);
 q.drawImage(pix.hand,pix.hand.width*.473,pix.hand.height*.338-pix.hand.width*.196,pix.hand.width*.392,pix.hand.width*.392,0,0,256,256);
 installTexture(9,c,256);installTexture(1,pix.grain,512);installTexture(2,pix.needle,512);installTexture(18,pix.pine,256,512);
 installTexture(13,pix.range,2048,1024);installTexture(12,coals,128,128,true);
 drawLandscapeTexture()
}
const slopes=[];
function terrain3(){
 for(let y=0;y<25;y++)for(let x=0;x<25;x++){
 let ox=x*60-720,oy=y*60-570,n=group(world3,ox,0,-oy);
 n.radius=110;n.center=surface(ox,oy);n.level=[];
 slopes.push(n)
 }
 dome=group(world3);
 for(let i=0;i<96;i++){
 let pos=(i,y)=>[2000*sin(TAU*i/96-.81),y,-2000*cos(TAU*i/96-.81)],u=i=>clamp(1-abs(1-i/24%2),.002,.998);
 for(let [bottom,top,v1,v2] of [[-260,1170,.005,.996],[1170,2119,.996,.81]]){
 quad(dome,13,[pos(i,bottom),pos(i+1,bottom),pos(i+1,top),pos(i,top)],white,[0,1,0],[[u(i),v1],[u(i+1),v1],[u(i+1),v2],[u(i),v2]])}
 }
 quad(dome,13,[[-2010,2118,-2010],[2010,2118,-2010],[2010,2118,2010],[-2010,2118,2010]],white,[0,1,0],[[.4,.8],[.6,.8],[.6,.98],[.4,.98]])
}
function spruce(seed,kind,high){
 let n=group(null),r=rng(seed),dead=kind==='dead',lean=r()*.067-.033;
 let trunk=t=>V(lean*t*t,t,sin(t*9)*.006);
 let prev=trunk(-.06);
 for(let i=1;i<=4;i++){let top=trunk(.249*i);rod(n,prev,top,.024-i*.0045,.0198-i*.0045,0xc2b5ab,1,high?9:5,[1,2]);prev=top}
 let count=high?(dead?66:110):(dead?36:64);
 for(let i=0;i<count;i++){
 let t=.145+.842*(i+r())/count,a=i*2.399+r()*.41,x=cos(a),z=sin(a),l=(.022+(kind==='pine'?.227:.162)*(1-t)**.69)*(.62+r()*.43);
 let p=trunk(t),end=p.clone().add(V(l*x,l*(t*1.15-.74-r()*.27),l*z));
 if(high&&i%4===0||dead&&i%2===0){
 rod(n,p,end,.0032,.0004,0xa49685,1,3)
 }
 if(dead&&r()<.48)continue;
 let w=l*(high?.32:.44),normal=V(x,.82,z);
 let slope=.4+r()*.19;
 for(let u of [-1,1]){
 let side=V(-z*u,-slope,x*u).multiplyScalar(w);
 let c=j=>j===0||j===3?[.34,.42,.46]:[1.14,1.14,1.12];
 quad(n,2,[p,end,end.clone().add(side),p.clone().add(side)],c,V(x-z*u*.61,.8,z+x*u*.61),[[.004,.51],[.995,.51],[.995,.5+u*.492],[.004,.5+u*.492]])
 }
 }
 return n.batches
}
function rockMesh(seed){
 let n=group(null),r=rng(seed),m=new T.IcosahedronGeometry(1,1),p=m.attributes.position;
 for(let i=0;i<p.count;i++){
 let x=p.getX(i),y=p.getY(i),z=p.getZ(i),v=1+.13*sin(seed+8*x+4*z)*cos(y*7+z*3);
 p.setXYZ(i,pow(x,.82)*v*.724,pow(y,.69)*v*.692,pow(z,.81)*v*.631)
 }m.computeVertexNormals();
 geom(n,m,[0,.196,0],(p,n)=>p.y>.3&&n.y>.17?0xf4fcff:p.y>.07?0x666666:0x333941,10);return n.batches
}
function supplyModel(type){
 let n=group(null);
 if(type==='wood')for(let j=0;j<8;j++)splitLog(n,.14*sin(j),.075+floor(j/3)*.24,(j%3-1)*.266,1.45+.16*sin(j*4),.15);
 if(type==='flag'){
 rod(n,[0,-.06,0],[0,1,0],.012,.008,0xd1b289,1,7);
 for(let i=0;i<12;i++){
 let a=i/12,b=a+1/12,pt=(t,up)=>[t*.31,.88+(up?.09:-.09)*(1-t)-.033*t,sin(t*10)*.018];
 quad(n,16,[pt(a,0),pt(b,0),pt(b,1),pt(a,1)],i===2?0xf1e4ac:0xff561d,null,[[a,0],[b,0],[b,1],[a,1]])
 }}
 if(type==='hole'){
 rod(n,[0,-.4,0],[0,.2,0],2,2,ink,3,26);
 pipe(n,ellipsePath(0,.17,0,2,2,2),.29,white,14,24,6,true)
 }
 if(type==='box'){
 for(let j=0;j<2;j++){
 let y=j*.428+.198;
 box(n,[0,y,0],[1,.415,.599],0x465848,4);box(n,[0,y+.166,0],[1.024,.085,.622],olive,4);
 for(let u of [-1,1]){
 box(n,[u*.362,y,.311],[.064,.417,.029],ink,4);
 box(n,[u*.362,y+.084,.335],[.081,.103,.03],steel,4)
 }box(n,[0,y,.307],[.27,.094,.021],coal);
 quad(n,8,[[-.13,y-.075,.323],[.13,y-.075,.323],[.13,y+.074,.323],[-.13,y+.074,.323]],white)}
 soft(n,[0,.858,0],[1,.144,.612],white,14,.52,null,.13)
 }
 if(type==='sled'){
 soft(n,[0,.175,0],[1.94,.341,.91],coal,4,.4);
 soft(n,[0,.466,0],[1.77,.573,.82],emberOrange,11,.46,null,.072,22);
 for(let u of [-1,1])pipe(n,[[-.85,.022,u*.32],[0,.02,u*.32],[.95,.095,u*.32],[1.08,.36,u*.32]],.035,steel,4);
 for(let j=-2;j<=2;j++){let x=j*.305;
 pipe(n,[[x,.12,-.46],[x,.72,-.34],[x+.05,.766,0],[x,.702,.343],[x,.11,.47]],.014,ink,3)}
 }
 if(type==='bush'){
 let r=rng(54);
 for(let i=0;i<8;i++){
 let x=r()-.5,z=r()-.5,h=.35+r()*.55;rod(n,[.24*x,-.08,z*.23],[x,h,z],.014,.003,0x64544c,3,3);
 rod(n,[x*.62,h*.5,z*.58],[x*.64+.17,h*.87,z*.35],.009,.002,0x775444,3,3)}
 }
 return n.batches
}
function plant(){
 let r=rng(222),lib={},rocks=Array.from({length:5},(_,i)=>rockMesh(i)),far=group(null);
 for(let a of [0,PI/2]){
 let p=(i,y)=>[.194*i*cos(a),y,.194*i*sin(a)];
 quad(far,18,[p(-1,-.015),p(1,-.015),p(1,1),p(-1,1)],white,[0,1,0])}
 for(let kind of ['dead','pine','spruce'])lib[kind]=[spruce(62,kind,true),spruce(63,kind,false),far.batches];
 for(let t of ['box','sled','wood','flag','hole','bush'])lib[t]=supplyModel(t);
 plants={lib,rocks,far};
 for(let kind of ['pole','rail','reed','stake','cairn'])lib[kind]=trailProp(kind);
 modelPlants(lib,far);
 let n=group(null);soft(n,[0,0,0],[.148,.012,.324],0xa1b4c7,10,.66,null,0,7);
 for(let j=0;j<92;j++){let g=group(world3);g.visible=false;g.batches=n.batches;g.radius=.4;steps.push(g)}
}
function buildCabin(){
 let n=cabinMesh=group(world3,0,roomBase,0),r=rng(810);
 n.radius=13;n.cast=true;
 const lumber=[0xd9c7b9,0xffedda,0xbeb0a1,0xdacfc5],wood=()=>lumber[floor(r()*4)],pale=0xffefd7;
 // Full logs with notches around openings
 for(let j=0;j<25;j++){
 let y=.083+j*.208,extended=j%2?.19:.08;
 for(let front of [true,false]){
 let z=front?0:-6,start=-3.42-extended,segs=[];
 if(front&&j<11)segs.push([-.77,.77]);
 if((j>=6&&j<=10||j>=17&&j<=21))segs.push(...(front?[[-2.7,-1.36],[1.36,2.7]]:[[.19,1.91]]));
 segs.sort((a,b)=>a[0]-b[0]);segs.push([3.42+extended,4]);
 for(let [a,b] of segs){
 rod(n,[start,y,z],[a,y,z],.144,.141,wood(),1,10,[.51,(a-start)*.48,r(),r()]);start=b}
 }
 for(let u of [-1,1])rod(n,[u*3.35,y,.28-extended],[u*3.35,y,-6.28+extended],.14,.14,wood(),1,10,[.53,2,r(),r()])
 }
 let panes=reflection=group(n);for(let off of [0,2.288])for(let [x,z,w] of [[-2.03,0,1.34],[2.03,0,1.34],[1.05,-6,1.72]]){
 for(let u of [-1,1]){
 box(n,[x+u*w/2,off+1.754,z],[.109,1.17,.37],pale,1);
 box(n,[x,off+1.754+u*.534,z],[w+.215,.095,.39],pale,1)
 }
 quad(panes,19,[[x-w/2,off+1.25,z],[x+w/2,off+1.25,z],[x+w/2,off+2.25,z],[x-w/2,off+2.25,z]],i=>i>1?0x56738a:0x332d2c,[0,0,z?-1:1]);
 box(n,[x,off+1.75,z],[.046,1.03,.064],pale,1);
 box(n,[x,off+1.75,z],[w,.04,.064],pale,1);
 soft(n,[x,off+1.29,z+(z?-.161:.161)],[w,.079,.18],white,14,.42,null,.08)
 }
 for(let u of [-1,1]){
 box(n,[.775*u,1.14,0],[.145,2.42,.38],pale,1);
 let a=u*-.552;
 box(n,[1.923*u,2.288+3.752,-3],[4.62,.22,7.18],wood(),1,[0,0,a]);
 soft(n,[1.905*u,2.288+3.97,-3],[4.76,.34,7.35],0xeff8ff,14,.16,[0,0,a],.011,22);
 for(let j=0;j<13;j++)soft(n,[j*u*.322,2.288+5.09-j*.197,.563],[.64,.26+r()*.16,.28],white,14,.91,[0,0,a],.045,9)
 }
 for(let z of [0,-6]){
 for(let i=-15;i<=15;i++){
 let x=i*.225,h=2.16-.604*abs(x);
 box(n,[x,2.288+2.80+h/2,z],[.225,h,.178],wood(),1,null,[.27,1,r(),r()])
 }box(n,[0,2.288+2.83,z],[7,.18,.34],pale,1)}
 box(n,[0,2.302,0],[1.69,.16,.37],pale,1);
 box(n,[0,.047,0],[1.62,.104,.35],wood(),1);
 door=group(n,-.695,0,.013);
 for(let i=0;i<9;i++)box(door,[(i+.5)*.154,1.154,0],[.1545,2.114,.13],wood(),1,null,[.16,1,r(),0]);
 for(let y of [.45,1.88])box(door,[.695,y,.08],[1.39,.122,.056],wood(),1);
 box(door,[.7,1.16,.076],[.11,1.74,.048],pale,1,[0,0,-.698]);
 for(let u of [-1,1]){
 box(door,[1.19,1.12,u*.085],[.09,.258,.035],ink,4);
 pipe(door,[[1.19,1.19,u*.092],[1.19,1.18,u*.139],[1.19,1.02,u*.142],[1.19,1.006,u*.091]],.015,steel,4)
 }
 // Chimney and rain cap
 rod(n,[-1.32,2.288+3.99,-5.08],[-1.32,2.288+5.64,-5.08],.158,.158,coal,4,16);
 rod(n,[-1.32,2.288+5.66,-5.08],[-1.32,2.288+5.81,-5.08],.247,.022,slate,4,14);
 let inside=group(n);inside.room=1;
 for(let i=-13;i<=13;i++)for(let j=0;j<3;j++)
 box(inside,[i*.24,.045,-1-j*2],[.24,.09,2],wood(),1,null,[.19,1,r(),r()]);
 for(let j=0;j<7;j++)box(inside,[0,2.288+2.77,-j],[6.5,.2,.17],wood(),1);
 // ceiling and braided rug
 box(inside,[0,2.288+2.93,-3],[6.56,.088,6],wood(),1,null,[3,1,0,0]);
 box(inside,[0,.1,-3.24],[2.56,.02,1.32],0x69352b,0);
 for(let i=0;i<7;i++)for(let u of [-1,1])box(inside,[u*(1.14-i*.069),.111,-3.24],[.023,.004,1.32],i%2?0xe6c695:ink,0);
 const a=group(inside,-1.32,0,-4.88);
 box(a,[0,.18,0],[1.56,.156,1.5],0x41454a,10);
 for(let u of [-1,1])for(let v of [-1,1])box(a,[u*.39,.37,v*.28],[.09,.25,.09],ink,4);
 box(a,[0,.8,0],[1,.696,.736],coal,4);
 for(let y of [.43,1.142])box(a,[0,y,0],[1.072,.072,.813],0x26282a,4);
 box(a,[0,.787,.38],[.857,.573,.052],steel,4);
 box(a,[0,.788,.407],[.818,.54,.021],coal,4);
 box(a,[-.02,.794,.43],[.674,.439,.034],0x0d0805);
 box(a,[.385,.786,.456],[.042,.219,.058],brass,4);
 rod(a,[0,1.139,-.2],[0,2.288+4.37,-.2],.14,.14,coal,4,14);
 for(let i of [1.2,1.8,2.56])rod(a,[0,i,-.2],[0,i+.062,-.2],.155,.155,ink,4,14);
 rod(a,[.24,1.178,.116],[.24,1.41,.116],.163,.177,steel,4,14);
 soft(a,[.24,1.41,.116],[.36,.095,.36],slate,4);soft(a,[.24,1.473,.116],[.081,.055,.081],ink,3);
 blaze=group(a);
 quad(blaze,12,[[-.352,.57,.451],[.306,.57,.451],[.306,1.006,.451],[-.352,1.006,.451]],white);
 for(let i=0;i<5;i++)rod(a,[-.27+i*.125,.558,.452],[-.27+i*.125,.643,.452],.012,.012,ink,4,5);
 box(inside,[-2.66,.21,-5.13],[.9,.2,1.56],wood(),1);
 for(let j=0;j<13;j++){
 let g=group(inside,-2.66+(j%3-1)*.248,.44+floor(j/3)*.21,-5.13+.08*sin(j));storedLogs.push(g);g.rotation.y=PI/2;splitLog(g,0,0,0,1.15,.13)}
 const desk=group(inside,1,0,-5.25);
 box(desk,[0,.929,0],[2.04,.12,.98],pale,1);
 for(let u of [-1,1])for(let v of [-1,1])box(desk,[u*.905,.495,v*.347],[.118,.805,.117],pale,1);
 let set=group(desk,-.22,.991,0);
 box(set,[0,.21,0],[.71,.42,.344],ink,4);box(set,[0,.214,.177],[.625,.317,.014],slate,4);
 for(let j=0;j<11;j++)box(set,[-.151,.086+j*.024,.191],[.263,.015,.017],ink);
 box(set,[.154,.287,.194],[.241,.105,.026],0x071517);
 coil=group(set);box(coil,[.154,.289,.211],[.214,.056,.016],0xffbc5b,6);
 rod(coil,[-.28,.42,-.109],[.14,1.12,-.12],.013,.008,steel,4,6);
 for(let x of [.077,.229])rod(set,[x,.141,.18],[x,.141,.254],.045,.044,coal,4,14);
 pipe(set,[[-.22,.407,0],[-.21,.493,0],[.21,.493,0],[.22,.407,0]],.021,coal);
 let lantern=group(inside,1.58,.99,-5.02);
 rod(lantern,[0,0,0],[0,.098,0],.128,.096,brass,4,12);
 soft(lantern,[0,.21,0],[.153,.254,.153],0xffe18c,6);
 rod(lantern,[0,.322,0],[0,.39,0],.115,.06,ink,4,12);
 pipe(lantern,ellipsePath(0,.333,0,.126,.2),.009,ink,4,16,4,true);
 for(let u of [-1,1])rod(lantern,[.105*u,.06,0],[.095*u,.355,0],.015,.015,coal,4,6);
 const cot=group(inside,2.58,2.66,-4.36);
 box(cot,[0,.321,0],[1.05,.432,2.32],wood(),1);
 box(cot,[0,.629,-1.09],[1.08,.51,.086],wood(),1);
 soft(cot,[0,.575,0],[1.018,.188,2.23],0xba9c74,0,.29);
 soft(cot,[0,.71,-.8],[.744,.179,.418],0xefe2c1,0,.64,null,.05);
 soft(cot,[0,.69,.24],[1.059,.143,1.74],0x485b5d,0,.31,null,.06);
 soft(cot,[0,.745,.73],[1.115,.11,.478],0xa33c28,0,.38,null,.058);
 for(let j=0;j<3;j++)box(cot,[0,.803,.65+j*.045],[.998,.009,.016],pelt,0)
}
let fireRing,wildFlame;
function buildFire(){
 const n=fireRing=group(world3);n.visible=false;
 if(GLB.prop_campfire){n.batches=glbBatches(GLB.prop_campfire,{scale:.85});wildFlame=group(n,0,.155,0);
  for(let i of [0,1,2]){let flame=group(wildFlame);flame.rotation.y=i*PI/3;quad(flame,12,[[-.29,0,0],[.29,0,0],[.36,.66,0],[-.22,.66,0]],white)}
  return}
 rod(n,[0,-.07,0],[0,.068,0],.39,.43,ink,10,15);
 for(let i=0;i<10;i++)geom(n,new T.IcosahedronGeometry(.154+.042*sin(i)),[sin(TAU*i/10)*.42,.09,cos(TAU*i/10)*.42],0x6e6872,10,[i,i*.81,0],[1,.86,1]);
 for(let i=0;i<5;i++){
 let piece=group(n);piece.rotation.y=i*4.338;splitLog(piece,0,.1+.031*i,.05*sin(i),.64,.063)
 }
 wildFlame=group(n,0,.155,0);
 for(let i of [0,1,2]){
 let flame=group(wildFlame);flame.rotation.y=i*PI/3;
 quad(flame,12,[[-.29,0,0],[.29,0,0],[.36,.66,0],[-.22,.66,0]],white)
 }
}
// Hand-placed details and stories around the radio hut.
function detailLodge(){
 const n=group(cabinMesh),r=rng(16),sunWood=0xffe0ba;
 for(let u of [-1,1]){
 box(n,[u*.87,1.18,.186],[.106,2.46,.16],sunWood,1);
 soft(n,[u*2,.015,.222],[2.42,.32,.73],0xf1f9ff,14,.75,null,.09,12)
 }
 box(n,[0,2.404,.223],[2.01,.128,.38],sunWood,1);
 soft(n,[.05,2.502,.264],[2,.121,.33],white,14,.52,null,.103);
 quad(n,8,[[-.27,2.83,.201],[.27,2.83,.201],[.27,3.37,.201],[-.27,3.37,.201]],white);
 // Stacked crates, a hanging scarf, an oil tin and books on a wall shelf
 let g=group(n);g.room=1;
 box(g,[-2.56,1.685,-5.613],[1.21,.058,.41],sunWood,1);
 for(let j=0;j<9;j++){
 let h=.21+r()*.17;
 box(g,[-2.405+j*.047,1.724+h*.49,-5.51],[.043,h,.18], [0x526473,0x814534,0x62563f,0xb09267][j%4],0)
 }
 for(let j=0;j<3;j++){
 let x=-2.976+.2*j;
 rod(g,[x,1.717,-5.51],[x,1.949,-5.51],.086,.072, j===1?0x58675e:0x8d5533,4);
 rod(g,[x,1.934,-5.51],[x,1.982,-5.51],.074,.074,coal,4)
 }
 box(g,[1,.371,-5.42],[1.142,.553,.75],0x423c30,0);
 box(g,[1,.639,-5.42],[1.164,.105,.773],olive,0);
 for(let x of [.638,1.35])box(g,[x,.493,-5.021],[.056,.272,.033],brass,4);
 box(g,[3.122,2.176,-3.72],[.108,.153,1.56],sunWood,1);
 for(let j=0;j<4;j++)rod(g,[3.083,2.183,-4.226+j*.35],[2.965,2.217,-4.226+j*.35],.018,.023,brass,4,8);
 soft(g,[2.956,1.72,-3.88],[.057,1.05,.168],0x9b4526,0,.29,null,.047);
 soft(g,[2.924,1.86,-3.85],[.046,.809,.168],0xaa5132,0,.31,null,.037);
 for(let y of [1.50,1.564,1.582])box(g,[2.897,y,-3.85],[.012,.019,.162],0xfad19b,0);
 for(let u of [-1,1]){
 let ski=group(n,-2.86+u*.106,0,.49);ski.rotation.x=-.12;ski.rotation.z=-.118;
 soft(ski,[0,.94,0],[.139,2.07,.051],0xe86026,0,.32);
 box(ski,[0,1.31,.028],[.093,.71,.014],ink,0);
 box(ski,[0,.88,.042],[.124,.142,.098],slate,4);
 box(ski,[0,.655,.042],[.124,.112,.102],ink,4)
 }
}
let plants,activeProps=[],lastCell,courseInk=['#aec1cf','#697d93','#a0b2be','#acbeca','#d1e6e7','#c0c7c4'];
function linePath(q,pts){
 q.beginPath();for(let p of pts)q.lineTo(p.x,p.y)
}
function drawLandscapeTexture(){
 let c=canvas(2048,2048),q=c.getContext('2d'),r=rng(451);
 q.fillStyle='#edf3f6';q.fillRect(0,0,2048,2048);q.scale(2048/1500,2048/1500);q.translate(750,600);
 for(let j=0;j<501;j++)for(let i=0;i<501;i++){
 let x=i*3-750,y=j*3-600,k=j*501+i;
 let l=lake(x,y),steep=abs(heights[k+1]-heights[k])+abs(heights[k+501]-heights[k]);
 if(weakIce(x,y)||l<.988){q.globalAlpha=1;q.fillStyle=weakIce(x,y)?'#50859f':'#9ec8d6';q.fillRect(x-1.65,y-1.65,3.36,3.36);continue}
 if(steep>2.1){let n=heatNoise(x*.09,y*.07),a=clamp((steep-2.1)/2.6);q.globalAlpha=.25+.75*a;q.fillStyle=n<.42?'#5d5f68':n<.62?'#767a84':'#8d929b';q.beginPath();q.arc(x,y,2.3,0,TAU);q.fill();q.globalAlpha=1}
 }
 q.lineCap=q.lineJoin='round';
 q.strokeStyle='#92c2d5';q.lineWidth=4.1;q.beginPath();for(let i=-180;i<309;i+=3)q.lineTo(creek(i),i);q.stroke();
 for(let j=0;j<580;j++){
 let x=r()*730-358,y=r()*266-430;if(lake(x,y)>.94)continue;
 q.beginPath();q.moveTo(x,y);for(let h=0;h<4;h++){x+=r()*8-2;y+=r()*6-2;q.lineTo(x,y)}
 q.strokeStyle=weakIce(x,y)?'#26424e':'#dbeaf1';q.lineWidth=.44;q.stroke()
 }
 for(let e of traceLines){
 linePath(q,e.pts);q.lineWidth=trailWidths[e.type];q.strokeStyle=courseInk[e.type];q.stroke();
 if(e.type===1){q.setLineDash([2.5,7]);q.lineWidth=.39;q.strokeStyle='#edc374';q.stroke();q.setLineDash([])}
 }
 let sh=canvas(58,110),b=sh.getContext('2d');b.drawImage(pix.pine,0,0,58,110);b.globalCompositeOperation='source-in';b.fillStyle='#405389ab';b.fillRect(0,0,58,110);
 let dot=canvas(32,32);b=dot.getContext('2d');let gr=b.createRadialGradient(16,16,0,16,16,16);gr.addColorStop(0,'#31446eab');gr.addColorStop(1,'#6082aa00');b.fillStyle=gr;b.fillRect(0,0,32,32);
 for(let o of objs){
 let {x,y,h,type}=o,w=o.c>1?h*.9:h*.27;
 if(h>3&&type!=='rock'){
 q.save();q.translate(x,y);q.rotate(-1.99);q.drawImage(sh,-w,-h*1.75,2*w,1.75*h);q.restore()
 }
 if(h>2)q.drawImage(dot,x-w,y-w,2*w,2*w)
 }
 for(let b of places){
 let p=pointAt(b,0,2.5),a=b.pad*.68;
 q.drawImage(dot,p.x-a-3,p.y-a,2*a,2*a)
 }
 installTexture(7,c,2048)
}
function tessellate(n,inc){
 let b=batch(group(null),7),w=20/inc+1,ox=n.position.x,oy=-n.position.z;
 function add(x,y,lip=0){
 let h=surface(x,y),nv=V(surface(x-1.5,y)-surface(x+1.5,y),3,surface(x,y+1.5)-surface(x,y-1.5)).normalize();
 vertex(b,V(x-ox,h-lip,oy-y),nv,white,clamp((x+750)/1500,.0001,.9999),clamp(1-(y+600)/1500,.0001,.9999))
 }
 for(let j=0;j<w;j++)for(let i=0;i<w;i++){
 let a=b.v.length/11;add(ox-30+i*inc*3,oy-30+j*inc*3);
 if(i&&j)b.i.push(a-w-1,a-w,a-1,a-1,a-w,a)
 }
 for(let [start,step] of [[0,1],[0,w],[w-1,w],[w*w-w,1]]){
 for(let i=0;i<w;i++){
 let k=start+i*step,l=b.v.length/11;
 add(ox+b.v[k*11],oy-b.v[k*11+2],14);
 if(i)b.i.push(k,l,l-1,k,l-1,k-step)
 }}
 prepare(b);return {7:b}
}
// 3D 에셋 팩 모델로 나무·바위·덤불·길 소품을 바꾼다. 없는 모델은 절차적 모델 그대로.
function modelPlants(lib,far){
 const G=GLB,unit=(g,h)=>1/glbBounds(g).hi.y*(h||1);
 // 나무: 높이를 1로 맞춰 두고 o.h(미터)로 키운다. LOD0 → LOD1 → 먼 거리 판자
 const tree=id=>{let g=G[id];if(!g)return null;let sc=unit(g);return [glbBatches(g,{k:20,scale:sc}),glbBatches(g,{k:20,only:['tree_LOD1'],scale:sc}),far.batches]};
 const kinds={spruce:[['nat_spruce_a',7.5],['nat_spruce_b',14],['nat_spruce_c',99]],pine:[['nat_pine_a',11],['nat_pine_b',99]],dead:[['nat_dead_a',9.5],['nat_dead_b',99]]};
 for(let [kind,list] of Object.entries(kinds)){
  let v=list.map(([id,top])=>[tree(id),top]).filter(([t])=>t);
  if(v.length)lib[kind]={variants:v.map(([t])=>t),pick:o=>v.find(([,top])=>o.h<top)?.[0]||v[v.length-1][0]}
 }
 // 바위: 가장 넓은 폭을 1.5로 맞춰 예전 바위와 같은 크기 감각
 let rocks=[['nat_rock_m',0],['nat_rock_l',0],['nat_rock_s',0],['nat_rock_m',2.1],['nat_rock_l',4.2]].filter(([id])=>G[id])
  .map(([id,r])=>glbBatches(G[id],{rotY:r,scale:1.5/max(glbBounds(G[id]).size.x,glbBounds(G[id]).size.z)}));
 if(rocks.length)plants.rocks=Array.from({length:5},(_,i)=>rocks[i%rocks.length]);
 if(G.nat_bush_a){let a=glbBatches(G.nat_bush_a,{scale:unit(G.nat_bush_a,.9)}),b=G.nat_bush_b?glbBatches(G.nat_bush_b,{scale:unit(G.nat_bush_b,.9)}):a;lib.bush={variants:[a,b],pick:o=>(round(o.x*3+o.y)&1)?a:b}}
 if(G.nat_reeds)lib.reed=glbBatches(G.nat_reeds,{scale:unit(G.nat_reeds)});
 if(G.prop_pole)lib.pole=glbBatches(G.prop_pole);
 if(G.prop_guardrail)lib.rail=glbBatches(G.prop_guardrail,{rotY:PI/2});
 if(G.prop_stake)lib.stake=glbBatches(G.prop_stake);
 if(G.prop_cairn)lib.cairn=mergeBatches(glbBatches(G.prop_cairn),G.prop_stake&&glbBatches(G.prop_stake,{at:[.05,.25,0]}));
 if(G.prop_flag)lib.flag=glbBatches(G.prop_flag,{scale:unit(G.prop_flag)});
 if(G.prop_woodpile)lib.wood=glbBatches(G.prop_woodpile,{scale:1.45/glbBounds(G.prop_woodpile).size.z});
 if(G.prop_cache)lib.box=glbBatches(G.prop_cache);
}
function trailProp(k){
 let n=group(null);
 if(k==='pole'){
 rod(n,[0,-1,0],[0,7.2,0],.131,.095,white,1,7);
 box(n,[0,6.74,0],[2.1,.15,.14],white,1);
 for(let x of [-.89,.89])rod(n,[x,6.808,0],[x,7,0],.076,.074,0x435361,4,5)
 }
 if(k==='rail'){
 for(let i of [-2,0,2])box(n,[0,-.26,i],[.112,2.14,.1],coal,4);
 box(n,[0,.69,0],[.113,.24,5.4],slate,4);
 box(n,[0,.84,0],[.156,.095,5.42],white,14)
 }
 if(k==='cairn')for(let i=0;i<4;i++)geom(n,new T.IcosahedronGeometry(.48-.07*i,0),[.06*sin(i),.2*i,0],0x848990,10,[0,i,0],[1,.55,1]);
 if(k==='stake'||k==='cairn'){
 rod(n,[0,-.14,0],[0,1.47,0],.062,.053,white,1,6);
 box(n,[0,1.39,0],[.115,.31,.115],emberOrange,3);
 box(n,[0,1.32,0],[.116,.05,.116],0xffcf7a,6)
 }
 if(k==='reed')for(let i=0;i<10;i++){
 let h=.89+.27*sin(i*4),x=.4*sin(i*31),z=.44*cos(i);
 rod(n,[x,-.16,z],[x+.17,h,z-.13],.014,.007,0xc09056,3,3);
 rod(n,[x+.17,h,z-.13],[x+.2,h+.117,z-.15],.023,.016,0x806041,3,4)
 }
 return n.batches
}
function updateWorld(c,dt){
 let quality=prefs.quality,cell=kmCell(s.x,s.y),far=1-c.storm*.71;
 if(cell!==lastCell){
 lastCell=cell;
 for(let n of activeProps)world3.remove(n);
 activeProps=[];
 spread(s.x,s.y,224,t=>{
 for(let o of t.objs){
 let n=o.mesh;
 if(!n){
 n=o.mesh=group(null,o.x,o.z,-o.y);
 n.rotation.y=o.angle;
 if(o.type==='rail'){n.rotation.order='YXZ';n.rotation.x=Math.atan2(height(o.x-sin(o.angle),o.y+cos(o.angle))-o.z,1)}
 n.scale.setScalar(o.h);n.center=o.h*.5;n.radius=max(o.h*.88,o.type==='pole'?8:3.24);n.o=o;
 let mesh=plants.lib[o.type];
 if(mesh?.variants)mesh=mesh.pick(o);
 if(Array.isArray(mesh))n.lod=mesh;
 else n.batches=o.type==='rock'?plants.rocks[abs(round(o.x))%5]:mesh;
 n.updateMatrix();n.matrixAutoUpdate=false
 }
 world3.add(n);activeProps.push(n)
 }})
 }
 for(let n of activeProps){
 let o=n.o,d=dist(o,s),v=o.h;
 n.visible=d<(n.lod?(gl?[96,143,182][quality]:97):o.type==='pole'?155:min(145,62*v))*far&& (o.id<0||available(s,o.id));
 if(n.lod&&n.visible)n.batches=n.lod[d<(gl?13:6)?0:d<(gl?[32,48,62][quality]:23)*far?1:2]
 }
 for(let n of slopes){
 let d=hypot(n.position.x-s.x,n.position.z+s.y);
 n.visible=d<(c.storm>.72?350:2090);
 if(!n.visible)continue;
 let inc=d<(gl?142:85)?1:d<216?4:d<432?5:10;
 n.batches=n.level[inc]??=tessellate(n,inc)
 }
 for(let b of places){
 let d=dist(b,s),home=s.inside&&s.base===b.idx,burning=(b.idx===s.base?s.fire:s.stoveBank[b.idx]?.fire)>0;
 b.model.visible=d<(b.type==='mast'?1940:b.cat===3||b.type==='lookout'?660:b.type==='home'?480:295)*far;
 if(b.door){
 let p=relAt(b,s.x,s.y),open=abs(p.x)<1.31&&abs(p.y)<1.95;
 b.door.rotation.y+=((open?1.636:0)-b.door.rotation.y)*min(1,dt*(open?17:4))
 }
 if(b.flame)b.flame.visible=burning;
 if(b.panes)b.panes.visible=!home;
 b.model.room=+home;
 if(b.beacon)b.beacon.visible=performance.now()%1600<930;
 }
}
