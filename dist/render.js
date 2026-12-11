const $=id=>document.getElementById(id);
function canvas(w,h){let c=document.createElement('canvas');c.width=w;c.height=h;return c}
const fx=$('fx').getContext('2d'),pix={},noise=new Uint8Array(65536);
let W,H,focal,bob=0,moving=false,marks=[],renderReady=false,perfScale=1,loadJob,boom=1,localSolids=[],elev,drawTime=0;
initGL();
function loadArt(){
 if(loadJob)return loadJob;
 return loadJob=Promise.all('range needle grain hand pine rescue'.split(' ').map(k=>new Promise((ok,fail)=>{
 let a=pix[k]=new Image;a.onload=ok;a.onerror=fail;a.src='img/'+k+'.webp'
 })).concat(loadModels())).then(()=>{
 finishTextures();makeHiker();buildCabin();detailLodge();terrain3();plant();buildFire();places.forEach(construct);buildBridges();
 renderReady=true;
 }).catch(err=>{console.error(err);loadJob=null;throw err})
}
function size(){
 let longest=max(innerWidth,innerHeight),pixels=gl?[820,min(1510,longest*1.52)*perfScale,1920]:[536,790*perfScale,1160];
 let scale=pixels[prefs.quality]/longest;
 W=round(innerWidth*scale);H=round(innerHeight*scale);
 $('world').width=W;$('world').height=H;fx.canvas.width=innerWidth;fx.canvas.height=innerHeight;
 if(softctx){sceneImage=softctx.createImageData(W,H);zmap=new Float32Array(W*H)}
}
function project(x,y,z){
 let p=tempPoint.set(x,z,-y).applyMatrix4(cam.matrixWorldInverse);
 return {d:-p.z,X:W*.5-p.x*focal/p.z,Y:H*.5+p.y*focal/p.z}
}
const sceneLamp=V(),sceneHeater=V(),roomOrigin=V();
function camera(dt){
 let base=actor.position.y;
 if(elev==null||abs(elev-base)>.55)elev=base;
 elev+=(base-elev)*(1-exp(-dt*20));
 cam.fov=(prefs.wide?74:65)+pace*3-(W/H>2?5:0);cam.aspect=W/H;
 cam.updateProjectionMatrix();focal=H*cam.projectionMatrix.elements[5]*.5;
 cam.rotation.order='YXZ';cam.rotation.set(s.tilt,-s.dir,0);
 cam.position.set(s.x,elev+1.65+(prefs.motion?sin(travel*2)*gait*.021:0),-s.y);
 actor.visible=!!gl&&!s.inside&&prefs.quality!==0;head.visible=ruck.visible=true;compassMesh.visible=false;
 cam.updateMatrixWorld();vp.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);frustum.setFromProjectionMatrix(vp)
}
function drawScene(c,now,dt){
 let p=s,host=places[s.base||0];
 moveActor(dt,now);camera(dt);
 dome.position.set(p.x,0,-p.y);
 roomOrigin.set(host.bx,host.level,-host.by);
 sceneLamp.set(host.lamp.x,host.level+1.28,-host.lamp.y);
 sceneHeater.set(host.heater.x,host.level+.68,-host.heater.y);
 updateWorld(c,dt);
 for(let j=0;j<steps.length;j++){
 let n=steps[j],b=marks[marks.length-j-1];
 if(n.visible=!!b&&dist(p,b)<22){
 n.position.set(b.x,groundAt(b.x,b.y)+.011,-b.y);n.rotation.order='YXZ';
 n.rotation.y=-b.a;
 n.rotation.x=Math.atan2(groundAt(b.x+.16*sin(b.a),b.y+.16*cos(b.a))-groundAt(b.x-.16*sin(b.a),b.y-.16*cos(b.a)),.32)
 }}
 coil.visible=p.radio;
 for(let i=0;i<storedLogs.length;i++)storedLogs[i].visible=i<(s.base===0?p.shelf:s.stoveBank[0]?.shelf||0);
 fireRing.visible=!!p.camp;
 if(p.camp){
 let {x,y}=p.camp;
 fireRing.position.set(x,groundAt(x,y),-y);
 fireRing.rotation.x=Math.atan2(groundAt(x,y+.5)-groundAt(x,y-.5),1);
 fireRing.rotation.z=Math.atan2(groundAt(x+.5,y)-groundAt(x-.5,y),1);
 wildFlame.visible=!!p.camp.fuel
 }
 if(now>drawTime&&(s.fire&&dist(p,host)<13||p.camp?.fuel&&dist(p.camp,p)<52)){
 flame(now);updateTexture(12,coals);drawTime=now+.055
 }
 poseArms(dt,now);
 world3.updateMatrixWorld();draws.length=0;collect(world3);
 if(gl)drawGL(c,now);else drawSoft(c,now);
 showStations()
}
const coals=canvas(128,128),cq=coals.getContext('2d'),ember=cq.createImageData(128,128);
function heatNoise(u,v){
 let i=floor(u),j=floor(v),x=u-i,y=v-j;
 x=x*x*(3-2*x);y=y*y*(3-2*y);
 let k=(i+j*256)&65535;
 return ((noise[k]*(1-x)+noise[(k+1)&65535]*x)*(1-y)+(noise[(k+256)&65535]*(1-x)+noise[(k+257)&65535]*x)*y)/18
}
function flame(now){
 let p=ember.data;
 for(let y=0,k=0;y<128;y++){
 let h=(128-y)/128,dy=y*.032+now*5;
 for(let x=0;x<128;x++,k+=4){
 let warp=heatNoise(x*.046,dy)*18-9,u=(x+warp*h)*.105;
 let density=heatNoise(u,dy)+.46*heatNoise(2.2*u+4,dy*2.3)+.24*heatNoise(u*5,dy*4.4);
 let heat=.55*density+.31-h-abs((x-64)/66)**3;
 p[k]=255;p[k+1]=40+heat*330;p[k+2]=max(0,heat-.27)*340;
 p[k+3]=clamp(heat*9)*clamp(h*13)*255
 }}
 cq.putImageData(ember,0,0)
}
const flakes=Array.from({length:920},()=>({x:Math.random(),y:Math.random(),z:.28+Math.random()**3}));
let prevDir=0;
function atmosphere(dt,now,c){
 let w=fx.canvas.width,h=fx.canvas.height;
 fx.clearRect(0,0,w,h);
 if(playing&&(s.inside||['container','vehicle','cave','garage','yard'].includes(shelter(s.x,s.y)?.type)))return;
 let storm=c?.storm||0,count=min(910,(w*h/640000)**.58*(playing?160+storm*680:142)),vel=(sin(now*.43)*.17+1)*(.046+storm*.67)*(playing?cos(s.dir+.72):1);
 let turn=playing?rad(s.dir-prevDir):0;prevDir=playing?s.dir:0;
 fx.strokeStyle='#f1faff';
 for(let i=0;i<count;i++){
 let o=flakes[i],z=o.z;o.x=(o.x+vel*dt*z-turn*.64+5)%1;o.y=(o.y+(.10+.15*storm)*dt*z)%1;
 fx.globalAlpha=.18+z*.34;fx.lineWidth=.5+z*1.35;
 fx.beginPath();fx.moveTo(o.x*w,o.y*h);fx.lineTo(o.x*w+vel*27*z,o.y*h+2*z);fx.stroke()
 }
 fx.globalAlpha=1;
 if(playing){
 let breath=(now*(running?.68:.27))%1;
 let x=w*(.53+vel*breath*.23),y=h*(1-.33*breath);
 let r=h*(.09+breath*.25),gr=fx.createRadialGradient(x,y,0,x,y,r);
 gr.addColorStop(0,'rgba(236,248,255,'+sin(PI*breath)*(prefs.first?.26:0)+')');gr.addColorStop(1,'rgba(210,225,237,0)');fx.fillStyle=gr;fx.fillRect(x-r,y-r,2*r,2*r);
 if(s.core<35.9){let v=clamp((35.9-s.core)/3.5);
 let gr=fx.createRadialGradient(w/2,h/2,min(w,h)*.31,w/2,h/2,max(w,h)*.55);
 gr.addColorStop(0,'transparent');gr.addColorStop(1,'rgba(207,230,250,'+v+')');fx.fillStyle=gr;fx.fillRect(0,0,w,h)}
 }}
function puff(x,y,h,r,color,a){
 let pt=project(x,y,h);if(pt.d<.31)return;
 let w=fx.canvas.width/W,px=pt.X*w,py=pt.Y*w,rr=w*focal*r/pt.d;
 let gradient=fx.createRadialGradient(px,py,0,px,py,rr);
 gradient.addColorStop(0,'rgba('+color+','+a+')');gradient.addColorStop(1,'rgba('+color+',0)');
 fx.fillStyle=gradient;fx.fillRect(px-rr,py-rr,2*rr,2*rr)
}
function effects(c,now){
 if(!playing)return;
 if(s.inside){
 fx.globalCompositeOperation='lighter';
 puff(sceneLamp.x,-sceneLamp.z,sceneLamp.y,.63,'255,128,33',.30);
 if(s.fire)puff(sceneHeater.x,-sceneHeater.z,sceneHeater.y,1.4,'253,94,16',.24+.02*sin(now*12));
 fx.globalCompositeOperation='source-over';return
 }
 if(s.camp?.fuel&&dist(s,s.camp)<45){
 let {x,y}=s.camp,z=fireRing.position.y;
 puff(x,y,z+.37,1.21,'255,134,22',.25+.025*sin(now*12));
 for(let i=0;i<12;i++){
 let f=(now*.42+i/12)%1;
 puff(x+f*c.wind*.08,y+f*c.wind*.06,z+.54+f*2,.27+f*.46,'157,157,166',.1*(1-f))
 }}
 for(let b of places)if(b.flame?.visible&&dist(s,b)<89)for(let j=0;j<15;j++){
 let u=(now*.144+j/15)%1;
 puff(b.heater.x+u*(3+8*c.storm),b.heater.y+.48+u*2,b.level+(b.idx?4.13:8.07)+u*5,.23+u*1.07,'194,205,211',.26*(1-u))
 }
 let t=places[2];if(t.beacon.visible&&c.storm<.38){
 let dy=t.by+8-s.y,dx=t.bx-s.x,h=t.level+110;
 let seen=true;
 for(let u=.04;u<.998;u+=.04)if(height(s.x+dx*u,s.y+dy*u)>cam.position.y+u*(h-cam.position.y))seen=false;
 if(seen&&!shelter(s.x,s.y))puff(t.bx,t.by+8,h,max(.8,dist(t,s)*.011),'255,48,11',.91)
 }
}
