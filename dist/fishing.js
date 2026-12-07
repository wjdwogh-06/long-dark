'use strict';
// 얼음낚시: 기다림(헛입질 구별) → 챔질(짧은 타이밍) → 릴 싸움(장력 관리) → 손질.
// 어종·무게는 빙사 위치와 시간대가 정한다. 미끼(내장)는 입질과 씨알을 올리고, 줄이 끊기면 바늘을 잃는다.
const FISH={
 trout:{n:'무지개송어',kg:[.5,2.3],kc:250,pow:.55,col:'#9bb6a8'},
 white:{n:'화이트피시',kg:[1,2.5],kc:250,pow:.4,col:'#c9d2d6'},
 char:{n:'북극곤들매기',kg:[.8,3.6],kc:280,pow:.75,col:'#c98a6a'},
 pike:{n:'강꼬치고기',kg:[2,8],kc:230,pow:1.15,col:'#7f9466',teeth:1},
 burbot:{n:'모캐',kg:[1,4],kc:240,pow:.6,col:'#8b7a5c',night:1}
};
// 빙사별 어종 비중: 서쪽(강 어귀)은 송어·강꼬치, 가운데(깊은 물)는 화이트피시·곤들매기, 동쪽(출구)은 곤들매기·송어
const HUTS={G:{trout:5,pike:2.5,white:2,char:1,burbot:2},F:{white:5,char:3,trout:2,pike:1,burbot:2},K:{char:4.5,trout:4,white:1,pike:1.2,burbot:2}};
let fs=null;
const fishLv=()=>{let x=s.fishXP||0;return x>=20?5:x>=14?4:x>=9?3:x>=5?2:x>=2?1:0};
function biteMood(){
 let m=s.t%1440,c=climate(s),tod=(m>=330&&m<540)||(m>=960&&m<1150)?1.7:c.night>.6?.75:1;
 return tod*(1-.3*c.storm)
}
function startFishing(b){
 fs={b,bait:fs?.b===b?fs.bait:false};
 fishMenu()
}
function fishMenu(){
 let b=fs.b,lv=fishLv(),mood=biteMood(),last=s.holes[b.id],frozen=last!=null&&s.t-last>480,best=Object.entries(s.best||{}).map(([k,v])=>FISH[k].n+' '+v.toFixed(2)+'kg').join(' · ');
 panel('fish','얼음낚시 · '+b.name,
  note('낚시 숙련 Lv'+lv+' ('+(s.fishXP||0)+'마리) · 낚싯바늘 '+s.hooks+'개 · 내장 '+(s.gut||0)+'개<br>지금 입질: <b>'+(mood>1.3?'활발함 (새벽·해질녘)':mood<.9?'뜸함':'보통')+'</b> · 실내 '+deg(s.room)+(s.fire?' · 난로 '+duration(s.fire):' · 난로 꺼짐')+(best?'<br>최고 기록 '+best:''))+
  '<p>입질이 오면 찌가 크게 끌려 내려간다. 살짝 톡톡 건드리는 헛입질에 채면 물고기가 놀라 흩어진다. 걸리면 버튼을 누르고 있어 줄을 감고, 장력이 붉게 차면 손을 떼서 풀어 준다.</p>'+
  (frozen?row('fish','구멍이 얼어붙었다','얼음 깨기 · 8분','breakHole()'):'')+
  row('fish','미끼 달기 '+(fs.bait?'· 켬':'· 끔'),'내장 1개 소모 · 입질 1.8배 · 씨알 +12%','fs.bait=!fs.bait;fishMenu()',(s.gut||0)+'개',!s.gut&&!fs.bait)+
  (s.hooks?cta(frozen?'먼저 얼음을 깨자':'낚시 시작',frozen?'breakHole()':'fishStart()'):'<p class="warn">낚싯바늘이 없어. 작업대에서 고철 1개로 2개를 만들 수 있어.</p>'))
}
function breakHole(){tick(s,8,'chop');if(s.ended)return endGame();s.holes[fs.b.id]=s.t;save();fishMenu()}
function fishStart(){
 if(!s.hooks)return fishMenu();
 if(fs.bait&&!s.gut)fs.bait=false;
 panel('fish','얼음낚시 · '+fs.b.name,'<canvas id="fcv" width="640" height="300"></canvas><div class="fishline"><span id="fmsg">줄을 내렸다. 찌를 지켜보자.</span><span id="fclock"></span></div>'+
  '<button class="cta reel" id="freel">챔질</button><div class="fishsub"><button class="row" onclick="fishMenu()">'+ic('close')+'<span>그만하고 나가기</span></button></div>');
 let btn=$('freel');
 btn.addEventListener('pointerdown',e=>{e.preventDefault();btn.setPointerCapture?.(e.pointerId);fishPress(true)});
 for(let ev of ['pointerup','pointercancel','lostpointercapture'])btn.addEventListener(ev,()=>fishPress(false));
 Object.assign(fs,{phase:'wait',hold:false,spook:0,nib:0,win:0,msgT:0,quiet:0,fish:null});
 s.holes[fs.b.id]=s.t;minigame=fishStep
}
function fishSay(t,keep=2.4){let m=$('fmsg');if(m)m.textContent=t;fs.msgT=keep}
function pickFish(){
 let w=HUTS[fs.b.id]||HUTS.F,night=climate(s).night>.6,tot=0,list=[];
 for(let [k,v] of Object.entries(w)){let f=FISH[k];let x=f.night?(night?v*2:0):v*(night&&k!=='pike'?.8:1);if(x>0){list.push([k,x]);tot+=x}}
 let r=Math.random()*tot;for(let [k,x] of list){if((r-=x)<=0)return k}return list[0][0]
}
function fishPress(on){
 if(!fs||screen!=='fish')return;
 fs.hold=on;if(!on)return;
 if(fs.phase==='wait'){
  // 헛입질이든 아무 때든 성급하게 채면 물고기가 흩어진다
  fs.spook=6;fishSay(fs.nib>0?'헛입질이었어. 성급하게 채서 물고기가 놀라 흩어졌다.':'아무것도 안 걸렸어. 물고기가 놀라 흩어졌다.');tone(500,.1,.08);fs.nib=0
 }else if(fs.phase==='bite'){
  let k=pickFish(),f=FISH[k],lv=fishLv(),r=Math.random()**1.7;
  let kg=+((f.kg[0]+(f.kg[1]-f.kg[0])*r)*(fs.bait?1.12:1)*(1+.04*lv)).toFixed(2);
  fs.fish={k,kg,f,dist:7+kg*2.6,T:35,stam:1,surge:0,next:.6,slack:0,x:0,vx:0};
  fs.phase='fight';$('freel').textContent='릴 감기 · 누르고 있기';fishSay('걸렸다! '+f.n+' 같다. 줄을 감아!',2);tone(700,.12,.2,true);buzz(80)
 }
}
function fishStep(dt,now){
 if(!fs||screen!=='fish'){minigame=null;return}
 let lv=fishLv(),game=0;
 if(fs.msgT>0&&(fs.msgT-=dt)<=0&&fs.phase==='wait')fishSay(fs.spook>0?'물고기가 다시 모이길 기다리는 중…':'조용하다… 찌를 지켜보자.',99);
 if(fs.phase==='wait'){
  game=dt*1.4;fs.nib=max(0,fs.nib-dt);
  if(fs.spook>0)fs.spook=max(0,fs.spook-game);
  else{
   let rate=.032*biteMood()*(fs.bait?1.8:1)*(1+.08*lv);
   if(Math.random()<.075*game){fs.nib=.32;tone(1300,.05,.04)}
   if(Math.random()<rate*game){fs.phase='bite';fs.win=.72+.08*lv;fishSay('입질이다! 지금 채!',1);tone(880,.15,.3);tone(660,.2,.25,false,.08);buzz([50,30,50])}
  }
 }else if(fs.phase==='bite'){
  game=dt*.5;fs.win-=dt;
  if(fs.win<=0){
   fs.phase='wait';fs.spook=3;
   if(fs.bait&&Math.random()<.4){s.gut--;if(!s.gut)fs.bait=false;fishSay('놓쳤다… 미끼까지 뜯겼다.')}else fishSay('놓쳤다. 물고기가 미끼만 건드리고 갔다.')
  }
 }else if(fs.phase==='fight'){
  game=dt*.5;
  let F=fs.fish,f=F.f,force;
  F.next-=dt;
  if(F.surge>0)F.surge-=dt;else if(F.next<=0){F.surge=.5+Math.random()*.9*f.pow;F.next=1+Math.random()*2.2/f.pow;F.vx=(Math.random()<.5?-1:1)*(1+f.pow)}
  force=f.pow*(.7+F.kg/5)*(1-.07*lv)*(F.surge>0?1:.22)*(.35+.65*F.stam);
  if(fs.hold){F.dist-=dt*(2.3-1.5*(F.surge>0));F.T+=dt*(13+force*85);F.stam=max(0,F.stam-dt*.11/(.6+F.kg/6))}
  else{F.dist+=dt*force*3.4;F.T-=dt*44;F.stam=max(0,F.stam-dt*.04/(.6+F.kg/6))}
  F.T=clamp(F.T,0,120);F.x=clamp(F.x+F.vx*dt*(F.surge>0?1:.3),-1,1);if(F.surge<=0)F.vx*=.97;
  if(F.T>=(f.teeth?93:100)){
   s.hooks=max(0,s.hooks-1);if(fs.bait){s.gut--;if(!s.gut)fs.bait=false}
   fishEnd(false,'팅! 줄이 끊어졌다. 바늘 하나를 잃었어.'+(f.teeth?' (강꼬치고기 이빨에 줄이 약해진다)':''));tone(2200,.15,.3,true);buzz(150);return
  }
  if(F.T<6&&F.dist>1.5){F.slack+=dt;if(F.slack>2.3){fishEnd(false,'줄이 느슨해진 틈에 물고기가 바늘을 털어냈다. ('+f.n+')');return}}else F.slack=0;
  if(F.dist<=0)return fishEnd(true);
 }
 if(game){
  tick(s,game,'idle');s.holes[fs.b.id]=s.t;
  if(s.ended){minigame=null;return endGame()}
  let ck=$('fclock');if(ck)ck.textContent=clock(s.t)+' · 체온 '+s.core.toFixed(1)+'°'+(s.fire?'':' · 난로 꺼짐');
  if(s.core<34.6&&fs.phase==='wait'&&fs.msgT<=0)fishSay('너무 춥다. 난로에 장작을 넣자.',3)
 }
 drawFishing(now)
}
function fishEnd(ok,msg){
 let F=fs.fish;fs.phase='done';fs.hold=false;
 if(ok){
  let portions=max(1,round(F.kg/.5));
  s.fish=(s.fish||0)+portions;s.gut=(s.gut||0)+1;s.fishXP=(s.fishXP||0)+1;
  if(fs.bait){s.gut--;if(!s.gut)fs.bait=false}
  let rec=!(s.best[F.k]>=F.kg);if(rec)s.best[F.k]=F.kg;
  msg=F.f.n+' '+F.kg.toFixed(2)+' kg을 낚았다!'+(rec?' 최고 기록!':'')+' 생선 '+portions+'토막 + 내장 1';tone(660,.2,.2);tone(990,.3,.2,false,.12);buzz(60)
 }
 fishSay(msg,99);save();
 // 줄을 감던 손을 떼는 순간 바로 다시 시작되지 않도록 잠깐 막는다
 let btn=$('freel'),at=performance.now();
 if(btn){btn.textContent=s.hooks?'다시 줄 내리기':'바늘이 없다';btn.classList.add('wait');setTimeout(()=>btn.classList.remove('wait'),900);
  btn.onclick=()=>{if(s.hooks&&fs.phase==='done'&&performance.now()-at>900)fishStart()}}
}
function drawFishing(now){
 let cv=$('fcv');if(!cv)return;
 let q=cv.getContext('2d'),W=640,H=300,F=fs.fish;
 let g=q.createLinearGradient(0,0,0,H);g.addColorStop(0,'#0d2a3a');g.addColorStop(1,'#03111b');q.fillStyle=g;q.fillRect(0,0,W,H);
 // 얼음판과 구멍
 q.fillStyle='#dfeef4';q.fillRect(0,0,W,46);q.fillStyle='#a9c7d3';q.fillRect(0,40,W,8);q.fillStyle='#0d2a3a';q.fillRect(W/2-26,0,52,48);
 // 장식 물고기 그림자
 q.fillStyle='rgba(150,190,200,.13)';
 for(let i=0;i<4;i++){let x=(now*18*(i%2?1:-1)+i*190)%(W+120);if(x<0)x+=W+120;fishShape(q,x-60,150+i*28,14+i*3,i%2?1:-1)}
 let hx=W/2,hy=170,jig=0;
 if(fs.phase==='wait'){jig=fs.nib>0?sin(now*60)*4:sin(now*2)*1.5}
 if(fs.phase==='bite'){jig=12+sin(now*50)*5}
 if(fs.phase==='fight'&&F){hx=W/2+F.x*200;hy=90+min(190,F.dist*9)}
 q.strokeStyle='#e8f2f6';q.lineWidth=1.2;q.beginPath();q.moveTo(W/2,0);q.quadraticCurveTo(W/2,hy*.5,hx,hy+jig);q.stroke();
 if(fs.phase==='fight'&&F){
  q.fillStyle=F.f.col;fishShape(q,hx,hy+8,10+F.kg*4,F.vx>=0?1:-1);
  // 장력 게이지
  let t=clamp(F.T/100),lim=F.f.teeth?.93:1;
  q.fillStyle='#0a1520';q.fillRect(40,262,560,18);
  q.fillStyle='rgba(120,200,140,.25)';q.fillRect(40+560*.2,262,560*.55,18);
  q.fillStyle=t>.8*lim?'#ff4a2a':t>.6?'#ffb347':'#73d9ea';q.fillRect(40,262,560*t,18);
  q.fillStyle='#fff';q.fillRect(40+560*lim-2,258,3,26);
  q.font='bold 15px sans-serif';q.fillStyle='#fff';q.fillText('장력',40,254);q.textAlign='right';q.fillText('남은 줄 '+max(0,F.dist).toFixed(1)+' m · 힘 '+round(F.stam*100)+'%',600,254);q.textAlign='left';
  if(F.slack>0){q.fillStyle='#ffb347';q.fillText('줄이 느슨해! 감아!',40,236)}
 }else{
  q.fillStyle='#ff6a30';q.beginPath();q.arc(hx,hy+jig,6,0,TAU);q.fill();
  if(fs.phase==='bite'){q.font='bold 64px sans-serif';q.fillStyle='#ff6a30';q.textAlign='center';q.fillText('!',W/2,128);q.textAlign='left'}
 }
}
function fishShape(q,x,y,len,dir){
 q.beginPath();q.ellipse(x,y,len,len*.36,0,0,TAU);q.fill();
 q.beginPath();q.moveTo(x-dir*len*.9,y);q.lineTo(x-dir*len*1.5,y-len*.4);q.lineTo(x-dir*len*1.5,y+len*.4);q.fill()
}
