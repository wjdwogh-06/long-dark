// Joint-local clothing, straps and equipment. Feet follow the surface via two-link IK.
let actor,spine,head,ruck,arms=[],legs=[],cargo=[],compassMesh,needle,waist,travel=0,gait=0,pace=0,heading=0,pelvisZ=0,reach=0;
const emberOrange=0xf35621,darkRust=0xa62f14,red=0xe44813,coal=0x29323c,ink=0x151c24,pelt=0xb69c72,brass=0xdaaa62,steel=0xaebfc5,olive=0x424e4c,slate=0x505961;
function ellipsePath(x,y,z,a,b,axis=0){
 return Array.from({length:16},(_,i)=>axis===0?[x+a*sin(i*TAU/16),y+b*cos(i*TAU/16),z]:axis===1?[x,y+a*sin(i*TAU/16),z+b*cos(i*TAU/16)]:[x+a*sin(i*TAU/16),y,z+b*cos(i*TAU/16)])
}
function makeHiker(){
 actor=group(world3);actor.hero=actor.cast=true;
 waist=group(actor,0,.91,0);spine=group(waist);head=group(spine,0,.72,-.027);
 soft(spine,[0,.242,0],[.48,.735,.336],red,0,.68,null,.03,28)
 for(let [i,w,d] of [[0,.512,.383],[1,.484,.366],[2,.476,.368],[3,.50,.383],[4,.52,.399],[5,.536,.363]]){
 soft(spine,[0,-.05+.113*i,0],[w,.186,d],i===0?red:emberOrange,i===5?11:0,.74,null,.05,20)
 }
 soft(spine,[0,.58,0],[.456,.154,.374],red,11,.75,null,.05)
 soft(spine,[0,.635,.012],[.39,.131,.353],emberOrange,0,.68,null,.052)
 // hood panels and fleece-bound opening
 soft(head,[0,.031,.017],[.352,.387,.384],emberOrange,11,.88,null,.046,26);
 for(let i of [-1,1]){
 pipe(head,[[.095*i,-.100,.153],[.094*i,.065,.20],[.074*i,.205,.094],[.061*i,.223,-.024],[.076*i,.171,-.124]],.0037,darkRust);
 soft(head,[i*.135,.026,-.044],[.095,.263,.216],red,11,.78,null,.05,16)
 }
 soft(head,[0,.035,-.126],[.285,.294,.13],ink,0,.77);
 const rim=ellipsePath(0,.034,-.141,.148,.153);
 pipe(head,rim,.027,0x907759,11,26,7,true);
 let r=rng(55);
 for(let j=0;j<45;j++){let a=j*TAU/45;
 soft(head,[sin(a)*.148,.034+.154*cos(a),-.153],[.042+r()*.012,.045,.045],j%4?0xd9c59c:0xb39874,11,.83,[0,0,a],.15,6)}
 soft(head,[0,.064,-.185],[.269,.113,.086],0x121c24,3,.56);
 soft(head,[0,.067,-.209],[.252,.088,.071],0x315271,5,.65,null,0,24);
 soft(head,[0,.014,-.224],[.045,.043,.044],coal,3,.8);
 soft(head,[0,-.039,-.165],[.214,.118,.109],0x313f45,0,.81,null,.07);
 for(let j=0;j<3;j++)pipe(head,[[-.1,-.027-j*.016,-.174],[0,-.041-j*.014,-.22],[.092,-.028-j*.016,-.186]],.0033,0x202d35,0,8,4);
 pipe(spine,[[0,-.123,-.157],[0,.06,-.19],[0,.34,-.198],[0,.51,-.189],[0,.62,-.178]],.0086,coal);
 box(spine,[0,.58,-.199],[.015,.043,.012],steel,4);
 for(let u of [-1,1]){
 let shoulder=group(spine,u*.238,.482,0),elbow=group(shoulder,0,-.309,0),glove=group(elbow,0,-.282,0);
 arms.push({shoulder,elbow,glove,u});
 soft(shoulder,[0,-.111,0],[.204,.419,.215],emberOrange,11,.78,null,.077,20);
 soft(shoulder,[0,-.29,0],[.17,.157,.18],red,0,.86,null,.069);
 soft(shoulder,[0,-.212,.055],[.164,.18,.085],darkRust,0,.68,null,.044);
 box(shoulder,[u*.098,-.12,0],[.013,.084,.086],ink,0);
 quad(shoulder,8,[[u*.107,-.157,-u*.041],[u*.107,-.157,u*.041],[u*.107,-.081,u*.041],[u*.107,-.081,-u*.041]],white,[u,0,0]);
 soft(elbow,[0,-.113,0],[.169,.34,.177],emberOrange,0,.76,null,.109,22);
 soft(elbow,[0,-.226,.002],[.167,.08,.152],red,0,.61,null,.082);
 rod(elbow,[0,-.292,0],[0,-.237,0],.061,.073,ink,0);
 soft(glove,[0,-.072,0],[.096,.19,.116],coal,0,.69,null,.046);
 soft(glove,[0,-.086,.032],[.100,.123,.059],0x885838,0,.65);
 soft(glove,[-u*.048,-.039,-.028],[.048,.102,.054],0x805532,0);
 for(let j=0;j<4;j++)soft(glove,[-u*.018,-.135,j*.024-.037],[.076,.073,.03],j%2?coal:ink,0,.72,null,0,8);
 let hip=group(waist,u*.117),knee=group(hip,0,-.438),boot=group(knee,0,-.432);
 legs.push({hip,knee,boot,u});
 soft(hip,[0,-.185,0],[.226,.57,.24],coal,0,.77,null,.08,18);
 box(hip,[u*.115,-.21,0],[.024,.17,.143],0x374551,0);
 box(hip,[u*.126,-.16,0],[.017,.053,.145],ink,0);
 soft(knee,[0,.024,-.044],[.187,.215,.137],ink,0,.78,null,.077);
 soft(knee,[0,-.155,0],[.185,.399,.193],0x303b43,0,.78,null,.12,18);
 soft(knee,[0,-.288,.005],[.185,.286,.203],0x424744,11,.79,null,.09);
 rod(knee,[0,-.187,0],[0,-.157,0],.097,.092,ink,0);
 soft(boot,[0,.021,-.043],[.163,.23,.296],0x74513d,11,.59,null,.03);
 soft(boot,[0,-.041,-.07],[.18,.105,.335],coal,11,.65);
 soft(boot,[0,-.087,-.069],[.178,.052,.34],ink,3,.42);
 for(let j=0;j<4;j++)rod(boot,[-.053,-.005+.022*j,-.181],[.053,.015+.022*j,-.18],.004,.004,brass,3,4)
 }
 packModel();makeCompass()
}
function packModel(){
 ruck=group(spine,0,.27,.228);
 soft(ruck,[0,.01,.014],[.418,.645,.275],coal,11,.54,null,.057,24);
 soft(ruck,[0,.235,.055],[.443,.19,.30],slate,11,.6,null,.06,24);
 soft(ruck,[0,-.064,.14],[.288,.324,.148],0x3c474c,0,.51,null,.055,22);
 soft(ruck,[0,.086,.176],[.296,.11,.082],olive,11,.58,null,.06)
 soft(ruck,[0,-.318,.083],[.516,.159,.192],0x768079,11,.48,null,.073,18);
 // side harness, compression straps, hardware and tool loops
 for(let u of [-1,1]){
 pipe(spine,[[.166*u,.00,.15],[.216*u,.18,-.114],[.165*u,.40,-.184],[.172*u,.543,-.146],[.16*u,.606,.01],[.147*u,.504,.209]],.031,coal,0,16,8);
 box(spine,[u*.095,.356,-.202],[.19,.027,.018],coal,0);
 soft(ruck,[u*.195,-.08,.026],[.131,.286,.22],olive,11,.6,null,.055);
 let x=u*.117;
 for(let [y,z,l] of [[.202,.205,.175],[.005,.217,.277],[-.30,.179,.151]]){
 box(ruck,[x,y,z],[.034,l,.014],ink,0);
 box(ruck,[x,y+.014,z+.009],[.044,.04,.012],0x667277,4);
 box(ruck,[x,y+.014,z+.016],[.026,.024,.009],ink,3)
 }
 pipe(ruck,ellipsePath(x,-.319,.082,.08,.10,1),.013,coal,3,13,5,true);
 pipe(ruck,[[.19*u,-.265,.025],[.212*u,-.25,.093],[.198*u,.067,.147],[.176*u,.14,.16]],.004,brass)
 }
 // compass patch, orange safety cord laced through pack
 box(ruck,[0,.21,.21],[.109,.075,.012],ink);
 quad(ruck,8,[[-.050,.178,.217],[.05,.178,.217],[.05,.244,.217],[-.05,.244,.217]],white);
 for(let u of [-1,1])for(let j=0;j<3;j++){
 let y=.048-j*.075;
 rod(ruck,[u*.088,y,.223],[-u*.088,y-.075,.224],.0045,.0045,j===1?brass:0xf39a42,3,5)}
 rod(ruck,[.226,-.125,.125],[.226,.13,.125],.047,.047,steel,4,14);
 rod(ruck,[.226,.125,.125],[.226,.154,.125],.042,.031,steel,4);
 rod(ruck,[.226,.154,.125],[.226,.179,.125],.032,.032,ink);
 box(ruck,[.204,-.048,.173],[.126,.052,.014],coal,0)
 for(let i=0;i<5;i++)
 pipe(ruck,ellipsePath(-.195+.008*i,-.015-.012*sin(i),.165+i*.008,.052,.146),.0068,i%2?0xbc762b:0xe9ab65,0,16,5,true)
 for(let i=0;i<2;i++)pipe(ruck,ellipsePath(-.16-.038*i,.119,.202,.019,.051),.0065,steel,4,14,6,true)
 for(let j=0;j<7;j++){
 let n=group(ruck,0,.36+floor(j/3)*.064,(j%3-1)*.083+.064);cargo.push(n);n.rotation.z=.03*cos(j);
 splitLog(n,0,0,0,.45+.093*sin(j*5),.046);
 for(let k of [-1,1])rod(n,[.118*k,0,0],[.145*k,0,0],.05,.05,ink,0,8)
 }
}
function makeCompass(){
 compassMesh=group(arms[0].glove,.032,-.078,-.046);
 rod(compassMesh,[0,0,0],[0,.023,0],.063,.063,brass,4,24);
 needle=group(compassMesh,0,.024,0);
 geom(needle,new T.CircleGeometry(.055,32),[0,0,0],white,9,[-PI/2,0,0])
}
function moveActor(dt,now){
 let first=prefs.first,vel=hypot(vx,vy),direct=moving&&vel>.15?atan2(vx,vy):heading;
 if(first)heading=s.dir;else heading=rad(heading+rad(direct-heading)*(1-exp(-dt*9)));
 s.heading=heading;actor.rotation.y=-heading;
 actor.room=+s.inside;actor.position.set(s.x,groundAt(s.x,s.y),-s.y);s.gz=actor.position.y;
 gait+=(clamp(vel/1.9)-gait)*(1-exp(-dt*9));
 pace+=((running&&moving?1:0)-pace)*(1-exp(-dt*7));
 travel=(travel+vel*dt*(3.91-1.32*pace))%TAU;
 let wave=sin(travel),cycle=cos(2*travel);
 let breath=sin(now*(s.stam<50?4:1.7));
 let carry=clamp((loadKg(s)-6)/12),shiver=s.core<35?sin(now*32)*.014:0;
 let pauseAct=s.poseTime===null?0:clamp((performance.now()-s.poseTime)/1270);
 let crouch=(s.lowPose?sin(PI*pauseAct)*(1-gait):0);
 reach=max(reach,crouch);
 waist.position.y=.946-.394*crouch+gait*(-.029+.019*cycle)-.026*pace;
 spine.rotation.set(-.042-gait*.049-pace*.26-carry*.094+shiver-.31*reach-.385*crouch,-wave*gait*.086,wave*gait*.037);
 spine.position.y=breath*.005;
 head.rotation.set(-spine.rotation.x*.79,clamp(-rad(s.dir-heading),-.4,.4)*(moving?.66:.22),-spine.rotation.z*.75);
 ruck.rotation.z=wave*gait*.025;ruck.position.y=.274+cycle*gait*.012;
 for(let j=0;j<cargo.length;j++)cargo[j].visible=s.wood>j;
 head.visible=ruck.visible=!first;
 compassMesh.visible=!!first&&!running&&!s.inside;
 for(let {shoulder,elbow,glove,u} of arms){
 let t=wave*u*gait;
 shoulder.rotation.set(-.17-t*(.52+.28*pace)+reach*(u===1?1.14:.61),0,u*(.20+.08*pace));
 elbow.rotation.set(.38+.74*pace+.20*gait*(1-t),0,-u*.17);glove.rotation.set(0,0,0);
 if(first&&u<0&&compassMesh.visible){
 shoulder.rotation.set(1.082+.037*wave*gait,0,-.03);elbow.rotation.set(1.06,0,.185);
 compassMesh.rotation.x=-1.46;needle.rotation.y=heading;
 }}
 for(let {hip,knee,boot,u} of legs){
 let dz=-gait*wave*u*(.296+.092*pace),lift=gait*max(0,cos(travel)*u)*(.125+.164*pace);
 let x=s.x+.117*u*cos(heading)-dz*sin(heading),y=s.y-.117*u*sin(heading)-dz*cos(heading),h=groundAt(x,y);
 let vertical=clamp(waist.position.y+actor.position.y-h-.101-lift,.34,.867),length=clamp(hypot(vertical,dz),.1,.868);
 let bend=Math.acos(clamp((length*length-.438**2-.432**2)/(2*.438*.432),-1,1));
 hip.rotation.x=atan2(-dz,vertical)+bend*.494;knee.rotation.x=-bend;
 boot.rotation.x=-hip.rotation.x+bend+clamp((groundAt(x+.22*sin(heading),y+.22*cos(heading))-h)*4,-.35,.35)-lift*1.7
 }
 reach=max(0,reach-dt*1.9)
}
