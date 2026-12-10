'use strict';
// 야생동물과 손 도구.
// 토끼: 돌로 기절시키거나 활로 잡는다 → 손질하면 고기·가죽·내장(낚시 미끼).
// 늑대: 배회 → 냄새/시야로 감지 → 거리를 두고 따라옴(추적) → 돌진 → 몸싸움.
//   불(모닥불 7m 안)·횃불·실내가 막아 주고, 활을 겨누면 오히려 돌진할 수 있다.
// 모델은 임시 로우폴리. 나중에 사용자 3D 모델로 바꾼다(wolfT/rabbitT 자리).
let fauna=[],shots=[],wildBuilt=false,wolfT,rabbitT,arrowT,stoneT,bloodT,RIG={},CARC={},fpArms=null,minigame=null,drawing=0,drawHeld=false,useCool=0,threat=null,howlAt=0,struggleState=null,swing=0;
const handName={none:'빈손',stone:'돌',bow:'활',torch:'횃불'},handIcon={none:'hand',stone:'stone',bow:'bow',torch:'torch'},useName={stone:'던지기',bow:'당기기',torch:'휘두르기'};

function wildModels(){
 wolfT={body:group(null),leg:group(null)};
 let b=wolfT.body;
 soft(b,[0,.63,.02],[.36,.4,1.02],0x77726b,0,.7);
 soft(b,[0,.7,-.4],[.36,.46,.44],0x8b857c,0,.72);
 soft(b,[0,.86,-.66],[.25,.25,.32],0x6c6760,0,.72);
 box(b,[0,.82,-.86],[.11,.1,.2],0x4b4743,3);
 box(b,[0,.85,-.965],[.05,.04,.03],0x111111,3);
 for(let u of [-1,1]){box(b,[u*.075,1.0,-.62],[.05,.12,.05],0x3f3b38,3);box(b,[u*.07,.9,-.79],[.028,.022,.01],0xffcf5a,6)}
 rod(b,[0,.67,.5],[0,.44,.86],.075,.04,0x5e5953,0,6);
 rod(wolfT.leg,[0,0,0],[0,-.55,0],.055,.045,0x5f5a54,0,6);box(wolfT.leg,[0,-.57,-.03],[.08,.05,.12],0x3c3835,3);
 rabbitT={body:group(null)};
 let r=rabbitT.body;
 soft(r,[0,.15,.02],[.2,.21,.34],0xeeece6,0,.75);
 soft(r,[0,.24,-.16],[.13,.13,.15],0xf3f1ec,0,.75);
 for(let u of [-1,1]){box(r,[u*.03,.37,-.14],[.03,.14,.05],0xe9e6df,3,[.2,0,u*.15]);box(r,[u*.033,.44,-.125],[.031,.03,.051],0x3a3530,3,[.2,0,u*.15]);box(r,[u*.04,.25,-.235],[.02,.02,.01],0x111111,3)}
 soft(r,[0,.17,.19],[.07,.07,.07],0xffffff,0,.8);
 arrowT=group(null);rod(arrowT,[0,0,.35],[0,0,-.35],.011,.011,0x8a6a45,3,5);box(arrowT,[0,0,.3],[.003,.05,.1],0xd24a26,3);box(arrowT,[0,0,-.37],[.02,.02,.05],0x9aa4ab,4);
 stoneT=group(null);soft(stoneT,[0,0,0],[.09,.075,.085],0x6d7075,10,.9,null,.1,6);
 bloodT=group(null);
 if(pix.blood){installTexture(21,pix.blood,256);quad(bloodT,21,[[-.6,.03,-.6],[.6,.03,-.6],[.6,.03,.6],[-.6,.03,.6]],[.62,.06,.05],[0,1,0],[[0,0],[1,0],[1,1],[0,1]])}
 else quad(bloodT,3,[[-.5,.03,-.4],[.5,.03,-.4],[.5,.03,.4],[-.5,.03,.4]],0x7d1a14,[0,1,0]);
 // 에셋 팩 모델(있으면): 뼈대 동물, 사체(통째·손질 후), 화살
 for(let [kind,id] of [['wolf','wolf'],['rabbit','hare']]){
  if(GLB['ani_'+id])RIG[kind]=glbRig(GLB['ani_'+id]);
  let c=GLB['carc_'+id];if(c)CARC[kind]={whole:glbBatches(c),done:glbBatches(c,{only:['butchered']})}
 }
 if(GLB.itm_arrow)arrowT={batches:glbBatches(GLB.itm_arrow,{rot:[-PI/2,0,0],at:[0,0,.36]})};
 buildArms();
 wildBuilt=true
}

function spawnWild(){
 for(let a of fauna){world3.remove(a.n);if(a.blood)world3.remove(a.blood)}
 for(let o of shots)world3.remove(o.n);
 fauna=[];shots=[];threat=null;
 let r=rng(7000+floor(Math.random()*9999));
 // 늑대 영역: 산장에서 230m 이상 떨어진 숲·가장자리
 let dens=[[-380,330],[470,250],[-560,-120],[310,-470],[150,650],[-250,690],[600,-30]];
 let picks=dens.filter(([x,y])=>hypot(x,y)>230&&hypot(x-s.x,y-s.y)>170).sort(()=>r()-.5).slice(0,s.endless?6:4);
 for(let [x,y] of picks)addAnimal('wolf',x+(r()-.5)*40,y+(r()-.5)*40,{x,y});
 for(let i=0,tries=0;i<28&&tries<1500;tries++){
  let x=r()*1300-650,y=r()*1250-470;
  if(lake(x,y)<1.1||height(x,y)>150||hypot(x-s.x,y-s.y)<45||blocked(x,y)||shelter(x,y))continue;
  addAnimal('rabbit',x,y,{x,y});i++
 }
}
function addAnimal(kind,x,y,home){
 let t=kind==='wolf'?wolfT:rabbitT,n=group(world3,x,groundAt(x,y),-y),rig=RIG[kind];
 n.radius=kind==='wolf'?1.6:.6;n.center=.4;n.cast=true;n.rotation.order='YXZ';
 let legs=[];
 if(rig){n.batches=rig.batches;n.joints=new Float32Array(16*rig.joints)}
 else{n.batches=t.body.batches;if(kind==='wolf')for(let [lx,lz] of [[-.12,-.4],[.12,-.4],[-.12,.36],[.12,.36]]){let g=group(n,lx,.6,lz);g.batches=t.leg.batches;legs.push(g)}}
 let a={kind,x,y,dir:Math.random()*TAU,home,state:'idle',timer:1+Math.random()*3,n,legs,rig,anim:rig?.state('idle'),phase:0,spd:0,hp:kind==='wolf'?2:1,tx:x,ty:y,cool:0};
 if(rig)rig.update(a.anim,n.joints);
 fauna.push(a);return a
}
function respawn(a){
 for(let k=0;k<40;k++){
  let ang=Math.random()*TAU,rr=Math.random()*90,x=a.home.x+sin(ang)*rr,y=a.home.y+cos(ang)*rr;
  if(hypot(x-s.x,y-s.y)<120||blocked(x,y)||lake(x,y)<1.05)continue;
  Object.assign(a,{x,y,state:'idle',timer:2,hp:a.kind==='wolf'?2:1,gone:false,respawn:0,arrows:0,cool:0,spd:0});
  a.n.rotation.z=0;if(a.blood){world3.remove(a.blood);a.blood=null}
  if(a.rig){a.n.batches=a.rig.batches;a.anim=a.rig.state('idle');a.carcAt=0}return
 }
}

function wildStep(dt,now){
 if(!wildBuilt||!s)return;
 let c=climate(s),inside=s.inside||!!shelter(s.x,s.y);
 useCool=max(0,useCool-dt);swing=max(0,swing-dt);
 if(s.torch>0&&s.hand==='torch'){
  s.torch=max(0,s.torch-dt*.188);
  if(!s.torch){s.hand='none';toast('횃불이 다 타서 꺼졌어.',2);handUI()}
 }
 if(drawHeld&&s.hand==='bow')drawing=min(2.2,drawing+dt/1.05);
 threat=null;
 for(let a of fauna){
  let d=hypot(a.x-s.x,a.y-s.y);
  if(a.state==='dead'){
   a.n.visible=d<180;
   if(a.rig&&a.carcAt){if(now<a.carcAt){a.rig.step(a.anim,dt);a.rig.update(a.anim,a.n.joints)}else if(CARC[a.kind]){a.carcAt=0;a.n.batches=a.gone?CARC[a.kind].done:CARC[a.kind].whole;a.n.position.y=groundAt(a.x,a.y)}}
   if(a.gone&&a.respawn&&s.t>a.respawn)respawn(a);continue}
  if(d>420){a.n.visible=false;continue}
  (a.kind==='wolf'?wolfThink:rabbitThink)(a,dt,d,c,inside);
  if(screen)return;
  moveAnimal(a,dt);
  a.n.visible=d<(a.kind==='wolf'?230:120)*(1-c.storm*.55)+15;
 }
 stepShots(dt);
 if(c.night>.7&&now>howlAt){
  howlAt=now+45+Math.random()*90;
  let w=fauna.filter(a=>a.kind==='wolf'&&a.state!=='dead').sort((p,q)=>dist(p,s)-dist(q,s))[0];
  if(w&&dist(w,s)<800){howl(dist(w,s));if(w.state==='idle'||w.state==='roam'){w.state='idle';w.timer=3.6;w.howl=3.4}}
 }
}
function moveAnimal(a,dt){
 let sp=a.spd;
 if(sp>0){
  let nx=a.x+sin(a.dir)*sp*dt,ny=a.y+cos(a.dir)*sp*dt;
  if(okGround(a,nx,ny)){a.x=nx;a.y=ny}else{a.dir+=PI*(.5+Math.random());if(a.state==='hop'||a.state==='roam')a.timer=min(a.timer,.4)}
 }
 a.phase+=dt*(a.kind==='wolf'?sp*2.4:sp*4.6);
 let z=groundAt(a.x,a.y);
 if(a.kind==='rabbit'&&sp>0)z+=abs(sin(a.phase))*min(.25,sp*.05);
 if(a.rig){
  // 에셋 모델은 앞쪽이 +Z: 방향각을 그대로 쓰려면 PI−dir. 경사에 맞춰 살짝 기울인다.
  a.n.position.set(a.x,groundAt(a.x,a.y),-a.y);a.n.rotation.y=PI-a.dir;
  a.n.rotation.x=-Math.atan2(groundAt(a.x+sin(a.dir)*.6,a.y+cos(a.dir)*.6)-groundAt(a.x-sin(a.dir)*.6,a.y-cos(a.dir)*.6),1.2);
  let [clip,ref]=animClip(a,sp);a.rig.play(a.anim,clip);a.rig.step(a.anim,dt,ref?clamp(sp/ref,.5,1.6):1);
  if(a.n.visible)a.rig.update(a.anim,a.n.joints);
  return
 }
 a.n.position.set(a.x,z,-a.y);a.n.rotation.y=-a.dir;
 for(let i=0;i<a.legs.length;i++)a.legs[i].rotation.x=sin(a.phase+(i%2?PI:0)+(i>1?PI/2:0))*min(.8,sp*.13)
}
// 상태 → 동작 클립과 기준 속도(m/s, 이 속도일 때 클립을 원래 빠르기로 재생)
function animClip(a,sp){
 if(a.kind==='wolf'){
  if(a.hurtT>0)return ['hit',0];
  if(a.state==='charge')return [hypot(a.x-s.x,a.y-s.y)<4?'lunge':'run',9];
  if(a.state==='flee')return ['flee',8];
  if(a.state==='stalk')return sp>.1?['stalk',2.6]:['growl',0];
  if(a.howl>0)return ['howl',0];
  return sp>.1?['walk',1.6]:['idle',0]
 }
 if(a.state==='stun')return ['freeze',0];
 if(a.state==='flee')return ['run',5.6];
 return sp>.1?['hop',1.5]:['idle',0]
}
function okGround(a,x,y){
 if(x< -740||x>740||y< -590||y>890||shelter(x,y)||blocked(x,y))return false;
 if(a.kind==='rabbit'&&lake(x,y)<1.03)return false;
 return abs(height(x,y)-height(a.x,a.y))<1.25*max(.25,hypot(x-a.x,y-a.y))+.05
}
const turnTo=(a,b,k)=>a+rad(b-a)*min(1,k);
function sight(a){
 let z0=groundAt(a.x,a.y)+.8,z1=groundAt(s.x,s.y)+1.6;
 for(let u=.1;u<.95;u+=.1){let x=a.x+(s.x-a.x)*u,y=a.y+(s.y-a.y)*u;if(height(x,y)>z0+(z1-z0)*u+.4)return false}
 return true
}

function rabbitThink(a,dt,d,c,inside){
 a.timer-=dt;
 if(a.state==='stun'){a.spd=0;if(a.timer<=0){a.state='flee';a.timer=4;a.dir=atan2(a.x-s.x,a.y-s.y)}return}
 let scare=running?17:moving?9:5.5;
 if(a.state!=='flee'&&d<scare&&!inside){a.state='flee';a.timer=3+Math.random()*2;a.dir=atan2(a.x-s.x,a.y-s.y)+(Math.random()-.5)*.8}
 if(a.state==='flee'){a.spd=5.6;if(a.timer<=0){a.state='idle';a.timer=1+Math.random()*2}return}
 if(a.state==='idle'){
  a.spd=0;
  if(a.timer<=0){a.state='hop';a.timer=1.5+Math.random()*3;let g=Math.random()*TAU,rr=Math.random()*32;a.tx=a.home.x+sin(g)*rr;a.ty=a.home.y+cos(g)*rr;a.dir=atan2(a.tx-a.x,a.ty-a.y)}
  return
 }
 a.spd=1.5;
 if(a.timer<=0||hypot(a.tx-a.x,a.ty-a.y)<1){a.state='idle';a.timer=1+Math.random()*4}
}

function wolfThink(a,dt,d,c,inside){
 a.timer-=dt;if(a.hurtT>0)a.hurtT-=dt;if(a.howl>0)a.howl-=dt;
 let fire=s.camp?.fuel>0&&dist(s,s.camp)<7,torch=s.hand==='torch'&&s.torch>0;
 if(a.state==='flee'){a.spd=8;if(a.timer<=0){a.state='roam';a.timer=3}return}
 if(a.state==='roam'||a.state==='idle'){
  // 감지 거리: 달리면 1.5배, 밤·눈보라에는 줄어든다
  let range=58*(running?1.5:1)*(1-.45*c.night)*(1-.4*c.storm);
  if(!inside&&s.t>a.cool&&d<range&&sight(a)){
   a.state='stalk';a.timer=7+Math.random()*9;a.side=Math.random()<.5?-1:1;a.hold=0;
   tone(92,.9,.22,true);tone(70,1.1,.16,true,.2);toast('늑대가 나를 봤어. 불·횃불을 준비하거나 실내로 피하자.',3);return
  }
  if(a.state==='idle'){
   a.spd=0;
   if(a.timer<=0){a.state='roam';a.timer=5+Math.random()*7;let g=Math.random()*TAU,rr=Math.random()*110;a.tx=a.home.x+sin(g)*rr;a.ty=a.home.y+cos(g)*rr}
   return
  }
  a.spd=1.6;a.dir=turnTo(a.dir,atan2(a.tx-a.x,a.ty-a.y),dt*2);
  if(a.timer<=0||hypot(a.tx-a.x,a.ty-a.y)<3){a.state='idle';a.timer=2+Math.random()*5}
  return
 }
 // 쫓는 중: 실내로 들어가거나 멀리 벗어나면 포기한다
 if(inside||d>130){a.state='roam';a.cool=s.t+90;a.timer=3;return}
 threat=a;
 if(a.state==='stalk'){
  let want=fire?18:22,ang=atan2(s.x-a.x,s.y-a.y);
  let target=ang+(d<want?PI*.6*a.side:d<want+8?PI*.5*a.side:0);
  a.dir=turnTo(a.dir,target,dt*3);a.spd=d>want+8?3.4:2.2;
  if(torch&&d<15&&Math.random()<dt*.6)return scare(a,'횃불을 본 늑대가 물러났어.');
  if(fire){a.hold+=dt;if(a.hold>12){a.state='roam';a.cool=s.t+120;toast('늑대가 불을 피해 숲으로 돌아갔어.',2.4)}return}
  if(a.timer<=0){a.state='charge';a.timer=6;a.tested=false;tone(150,.5,.34,true);tone(95,.6,.3,true,.1);toast('늑대가 달려든다!',1.8);buzz([60,40,60])}
  return
 }
 if(a.state==='charge'){
  a.dir=turnTo(a.dir,atan2(s.x-a.x,s.y-a.y),dt*6);a.spd=9.5;
  if(!a.tested&&d<9){
   a.tested=true;
   if(torch&&Math.random()<.8)return scare(a,'횃불을 휘둘러 늑대를 쫓아냈어!');
   if(fire&&Math.random()<.9)return scare(a,'늑대가 불 앞에서 멈칫하더니 달아났어.')
  }
  if(d<1.7)return struggle(a);
  if(a.timer<=0){a.state='stalk';a.timer=5}
 }
}
function scare(a,msg){a.state='flee';a.timer=6+Math.random()*3;a.dir=atan2(a.x-s.x,a.y-s.y);a.cool=s.t+150;if(msg)toast(msg,2.4)}

// ── 몸싸움: 5.5초 안에 연타로 게이지를 채운다. 늦을수록 크게 다친다.
function struggle(a){
 if(screen)return;
 a.state='stalk';a.spd=0;
 reset();
 let st=struggleState={a,p:30,t:0};
 panel('struggle','늑대와 몸싸움',note('화면의 버튼(또는 Space·E)을 빠르게 연타해서 늑대를 떼어내!'+(s.tools.axe?' 도끼가 있어 더 세게 밀어낸다.':''))+
  '<div class="meter big"><i id="sbar"></i></div><button class="cta hit" id="shake">뿌리치기!</button>',true);
 $('shake').addEventListener('pointerdown',e=>{e.preventDefault();struggleTap()});
 minigame=dt=>struggleStep(st,dt);buzz(220);tone(120,.4,.4,true);tone(240,.3,.3,true,.15)
}
function struggleTap(){
 let st=struggleState;if(!st||st.done)return;
 st.p+=s.tools.axe?11:8;tone(180+Math.random()*120,.06,.14,true);buzz(15)
}
function struggleStep(st,dt){
 if(st.done)return;
 st.t+=dt;st.p=max(0,st.p-24*dt);
 let bar=$('sbar');if(bar)bar.style.width=clamp(st.p/100)*100+'%';
 if(st.p<100&&st.t<5.5)return;
 st.done=true;minigame=null;struggleState=null;
 let won=st.p>=100,dmg=round(won?6+st.t*3.5:22+st.t*4),bleed=!won||Math.random()<.7;
 s.cond=max(0,s.cond-dmg);s.wet=min(100,s.wet+12);
 if(bleed)s.aff.bleed=1;
 st.a.hp--;
 if(st.a.hp<=0)kill(st.a,'');else scare(st.a,'');
 tick(s,3,'idle');
 if(s.cond<=0){s.ended='늑대 습격';return endGame()}
 panel('hurt',won?'늑대를 떼어냈다':'겨우 살아남았다',note('상태 −'+dmg+'% → '+round(s.cond)+'%'+(bleed?'<br><b class="warn">출혈 중 · 시간당 상태 −18%</b>':''))+
  '<p>'+(bleed?'배낭을 열고 약초(마른 이끼)로 상처를 막자. 약초가 없으면 땔감 주변을 뒤져야 한다.':'다행히 깊게 물리지는 않았다.')+(st.a.state==='dead'?' 늑대는 쓰러졌다.':' 늑대는 숲으로 달아났다.')+'</p>'+
  cta('일어나기',bleed?'pack()':'closeUI()'),true);
 save()
}

// ── 손 도구: 돌(무한) · 활(화살 소모) · 횃불(50분, 들고 있을 때만 탄다)
function handList(){let l=['none','stone'];if(s.tools.bow)l.push('bow');if(s.torch>0||s.torches)l.push('torch');return l}
function cycleHand(){
 if(!playing||screen)return;
 let l=handList(),next=l[(l.indexOf(s.hand)+1)%l.length];
 setHand(next)
}
function setHand(next){
 if(next==='torch'&&!(s.torch>0)){
  if(!s.torches)return toast('횃불이 없어. 배낭에서 장작으로 만들 수 있어.');
  s.torches--;s.torch=50;toast('횃불에 불을 붙였어 · 50분 · 늑대가 다가오지 못한다.',2.4);tone(1300,.4,.3,true)
 }else if(s.hand==='torch'&&next!=='torch'&&s.torch>0)toast('횃불을 눈에 꽂아 껐어. 다시 들면 남은 '+round(s.torch)+'분 탄다.',2);
 s.hand=next;drawing=0;drawHeld=false;handUI();save()
}
function handUI(){
 if(!s)return;
 let h=s.hand||'none';
 $('hand').innerHTML=ic(handIcon[h])+'<small>'+handName[h]+'</small>';
 $('use').hidden=h==='none'||s.inside;$('hand').hidden=s.inside;
 if(h!=='none')$('use').innerHTML=ic(handIcon[h])+'<small>'+useName[h]+(h==='bow'?' '+qty('arrows'):h==='torch'?' '+round(s.torch)+'분':'')+'</small>'
}
function useDown(){
 if(!playing||screen||s.inside)return;
 let h=s.hand;
 if(h==='stone'){if(useCool>0)return;armsAct('fp_reach',.5);throwShot('stone',18);useCool=.85;tone(420,.08,.08,true);return}
 if(h==='bow'){
  if(!qty('arrows'))return toast('화살이 없어. 작업대에서 장작+고철로 만들 수 있어.');
  drawHeld=true;drawing=0;tone(300,.25,.06);
  // 겨누면 따라오던 늑대가 달려들 수 있다(더 롱 다크 규칙)
  for(let a of fauna)if(a.kind==='wolf'&&a.state==='stalk'&&dist(a,s)<45&&Math.random()<.45){a.timer=0}
  return
 }
 if(h==='torch'){
  if(swing>0)return;swing=.6;armsAct('fp_reach',.6);tone(900,.25,.18,true);
  for(let a of fauna)if(a.kind==='wolf'&&(a.state==='stalk'||a.state==='charge')&&dist(a,s)<11&&Math.random()<.7)scare(a,'횃불을 휘둘러 늑대를 물리쳤어!');
  return
 }
 toast('손이 비었어. 손 버튼(Q)으로 돌·활·횃불을 골라.',1.8)
}
function useUp(){
 if(s?.hand!=='bow'||!drawHeld)return;
 drawHeld=false;
 if(drawing>.28&&qty('arrows')){adjustItem('arrows',-1);throwShot('arrow',14+30*min(1,drawing));tone(240,.12,.2,true);handUI();save();armsAct('fp_bow_release',.5)}
 drawing=0
}
function throwShot(kind,speed){
 let f=V(0,0,-1).applyQuaternion(cam.quaternion),cp=cam.position;
 // 오래 당기고 있으면 팔이 떨려 빗나간다
 let shake=kind==='arrow'?max(0,.035*(1-min(1,drawing)))+(drawing>1.4?.03*(drawing-1.4):0):.02;
 f.x+=(Math.random()-.5)*shake*2;f.y+=(Math.random()-.5)*shake*2;f.z+=(Math.random()-.5)*shake*2;f.normalize();
 let o={kind,x:cp.x+f.x*.5,y:-(cp.z+f.z*.5),z:cp.y-.12,vx:f.x*speed,vy:-f.z*speed,vz:f.y*speed+(kind==='stone'?1.6:.4),t:0,n:group(world3)};
 o.n.batches=(kind==='arrow'?arrowT:stoneT).batches;o.n.rotation.order='YXZ';shots.push(o)
}
function stepShots(dt){
 for(let i=shots.length-1;i>=0;i--){
  let o=shots[i],done=false,h=dt/5;
  for(let k=0;k<5&&!done;k++){
   o.vz-=9.8*h;o.x+=o.vx*h;o.y+=o.vy*h;o.z+=o.vz*h;o.t+=h;
   for(let a of fauna){
    if(a.state==='dead'||abs(a.x-o.x)>2||abs(a.y-o.y)>2)continue;
    let cz=groundAt(a.x,a.y)+(a.kind==='wolf'?.65:.18),r=a.kind==='wolf'?.6:.32;
    if((o.x-a.x)**2+(o.y-a.y)**2+(o.z-cz)**2<r*r){hitAnimal(a,o);done=true;break}
   }
   if(!done&&(o.t>4||o.z<groundAt(o.x,o.y))){
    done=true;
    for(let a of fauna)if(a.kind==='rabbit'&&a.state!=='dead'&&a.state!=='stun'&&hypot(a.x-o.x,a.y-o.y)<4){a.state='flee';a.timer=3;a.dir=atan2(a.x-o.x,a.y-o.y)}
    if(o.kind==='arrow'&&Math.random()<.5){adjustItem('arrows',1);toast('빗나간 화살을 주워 왔어.',1.2);handUI()}
   }
  }
  o.n.position.set(o.x,o.z,-o.y);o.n.rotation.y=-atan2(o.vx,o.vy);o.n.rotation.x=atan2(o.vz,hypot(o.vx,o.vy));
  if(done){world3.remove(o.n);shots.splice(i,1)}
 }
}
function hitAnimal(a,o){
 tone(320,.12,.22,true);
 if(o.kind==='arrow')a.arrows=(a.arrows||0)+(Math.random()<.7?1:0);
 if(a.kind==='rabbit'){
  if(o.kind==='arrow'||Math.random()<.3)kill(a,'토끼를 잡았어. 다가가서 손질하자.');
  else{a.state='stun';a.timer=6;a.spd=0;toast('토끼가 기절했어! 6초 안에 다가가서 잡자.',2)}
  return
 }
 if(o.kind==='stone'){
  if(Math.random()<.5)scare(a,'돌에 맞은 늑대가 물러났어.');
  else{a.state='charge';a.timer=6;a.tested=true;toast('화가 난 늑대가 달려든다!',1.8)}
  return
 }
 a.hp--;if(a.hp<=0)kill(a,'늑대를 쓰러뜨렸어. 손질하면 고기와 가죽 2장.');else{scare(a,'화살을 맞은 늑대가 피를 흘리며 달아났어.');a.hurtT=.5}
}
function kill(a,msg){
 a.state='dead';a.spd=0;
 if(a.rig){a.rig.play(a.anim,'death');a.carcAt=performance.now()/1000+1.35;a.n.rotation.x=0}
 else{a.n.rotation.z=1.45;a.n.position.y+=a.kind==='wolf'?.25:.06;for(let g of a.legs)g.rotation.x=.3}
 if(!a.blood){a.blood=group(world3,a.x,groundAt(a.x,a.y),-a.y);a.blood.batches=bloodT.batches;a.blood.scale.setScalar(a.kind==='wolf'?1.4:.7)}
 if(msg)toast(msg,2.6)
}
function wildAction(){
 for(let a of fauna){
  if(a.gone||hypot(a.x-s.x,a.y-s.y)>2.4)continue;
  if(a.state==='dead')return {ico:'knife',text:(a.kind==='wolf'?'늑대':'토끼')+' 손질',fn:()=>harvestUI(a)};
  if(a.state==='stun')return {ico:'hand',text:'토끼 잡기',fn:()=>kill(a,'토끼를 잡았어. 손질하자.')};
 }
}
function harvestUI(a){
 let wolf=a.kind==='wolf',meat=wolf?6+floor(Math.random()*3):2+floor(Math.random()*2),t=(wolf?45:15)*(s.tools.axe?.7:1);
 a.meat=a.meat||meat;meat=a.meat;t=round(t);
 panel('harvest',(wolf?'늑대':'토끼')+' 손질',note('날고기 '+meat+'토막 ('+(meat*.5).toFixed(1)+' kg) · 가죽 '+(wolf?2:1)+' · 내장 '+(wolf?2:1)+(a.arrows?' · 화살 '+a.arrows:'')+'<br>배낭 '+loadKg(s).toFixed(1)+' / '+capacity(s)+' kg')+
  '<p>'+(s.tools.axe?'도끼로 빠르게 손질한다.':'칼이 없어 시간이 걸린다. 도끼가 있으면 30% 빨라진다.')+' 날고기는 불에 구워야 안전하고, 내장은 낚시 미끼가 된다.</p>'+
  cta('손질하기 · '+t+'분','harvest('+fauna.indexOf(a)+','+t+')'))
}
function harvest(i,t){
 let a=fauna[i];if(!a||a.state!=='dead'||a.gone)return closeUI();
 let wolf=a.kind==='wolf';
 tick(s,t,'idle');if(s.ended)return endGame();
 s.meat=(s.meat||0)+a.meat;adjustItem('skin',wolf?2:1);s.gut=(s.gut||0)+(wolf?2:1);if(a.arrows)adjustItem('arrows',a.arrows);
 a.gone=true;a.respawn=s.t+(s.endless?1440:2880);
 if(CARC[a.kind]&&!a.carcAt)a.n.batches=CARC[a.kind].done;else if(!CARC[a.kind])a.n.visible=false;
 closeUI();save();handUI();
 toast('고기 '+a.meat+'토막·가죽·내장을 챙겼어.'+(loadKg(s)>capacity(s)?' 짐이 무거워 걸음이 느려졌어.':' 불에 구워 먹자.'),3)
}

// ── 화면 위 손 표시(임시 2D). 3D 손 모델이 오면 교체.
function wildOverlay(now){
 if(!playing||screen||!s||s.inside)return;
 let w=fx.canvas.width,h=fx.canvas.height,q=fx,u=min(w,h);
 q.save();
 if(s.hand==='stone'&&fpArms)cross(q,w/2,h/2,8);
 else if(s.hand==='stone'){
  q.fillStyle='#6c7178';q.strokeStyle='#2b3036';q.lineWidth=2;q.beginPath();q.ellipse(w*.64,h-u*.06,u*.07,u*.055,.4,0,TAU);q.fill();q.stroke();
  cross(q,w/2,h/2,8)
 }
 if(s.hand==='bow'){
  let pull=min(1,drawing),sway=drawing>1.4?(drawing-1.4)*u*.012:0,cx=w/2+sin(now*7)*sway,cy=h/2+cos(now*5.3)*sway;
  let bx=w*.66,by=h+u*.02;
  if(!fpArms){q.strokeStyle='#5a3d27';q.lineWidth=u*.016;q.beginPath();q.moveTo(bx+u*.02,by-u*.42);q.quadraticCurveTo(bx-u*.12,by-u*.21,bx+u*.02,by);q.stroke();
  q.strokeStyle='#ddd';q.lineWidth=1.5;q.beginPath();q.moveTo(bx+u*.02,by-u*.42);q.lineTo(bx+u*.02+pull*u*.1,by-u*.21);q.lineTo(bx+u*.02,by);q.stroke();
  if(drawHeld){q.strokeStyle='#8a6a45';q.lineWidth=3;q.beginPath();q.moveTo(bx+u*.02+pull*u*.1,by-u*.21);q.lineTo(bx-u*.17,by-u*.25);q.stroke()}}
  cross(q,cx,cy,drawHeld?22-16*pull:12,drawHeld&&pull>=1?'#ff7437':'#fff')
 }
 if(s.hand==='torch'&&s.torch>0){
  let tx=w*.66+(swing>0?-sin(swing/.6*PI)*u*.25:0),ty=h-u*.06,f=1+.12*sin(now*13)+.08*sin(now*29);
  if(!fpArms){q.strokeStyle='#4a3324';q.lineWidth=u*.03;q.beginPath();q.moveTo(tx+u*.05,h+4);q.lineTo(tx,ty-u*.12);q.stroke();
  let g=q.createRadialGradient(tx,ty-u*.17,0,tx,ty-u*.17,u*.13*f);g.addColorStop(0,'rgba(255,245,200,.95)');g.addColorStop(.35,'rgba(255,140,40,.8)');g.addColorStop(1,'rgba(255,80,20,0)');
  q.fillStyle=g;q.fillRect(tx-u*.2,ty-u*.35,u*.4,u*.36)}
  let glow=q.createRadialGradient(w*.8,h*.8,0,w*.8,h*.8,max(w,h)*.7);glow.addColorStop(0,'rgba(255,120,40,.13)');glow.addColorStop(1,'rgba(255,120,40,0)');q.fillStyle=glow;q.fillRect(0,0,w,h)
 }
 if(threat){
  let v=threat.state==='charge'?.35:.12+.06*sin(now*4),g=q.createRadialGradient(w/2,h/2,u*.35,w/2,h/2,max(w,h)*.7);
  g.addColorStop(0,'rgba(120,0,0,0)');g.addColorStop(1,'rgba(120,10,0,'+v+')');q.fillStyle=g;q.fillRect(0,0,w,h)
 }
 q.restore()
}
function cross(q,x,y,r,c='#fff'){q.strokeStyle=c;q.globalAlpha=.85;q.lineWidth=1.6;q.beginPath();q.arc(x,y,r,0,TAU);q.stroke();q.globalAlpha=1}
function buzz(p){try{navigator.vibrate&&navigator.vibrate(p)}catch{}}
function howl(d){
 if(!audio||!prefs.volume)return;
 try{
  let t=audio.currentTime,o=audio.createOscillator(),g=audio.createGain(),v=clamp(.16-d/6000,.02,.16);
  o.type='sine';o.frequency.setValueAtTime(380,t);o.frequency.linearRampToValueAtTime(560,t+.9);o.frequency.linearRampToValueAtTime(520,t+2.4);o.frequency.linearRampToValueAtTime(330,t+3.4);
  g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+.5);g.gain.linearRampToValueAtTime(v*.8,t+2.6);g.gain.exponentialRampToValueAtTime(.0001,t+3.6);
  o.connect(g);g.connect(master);o.start(t);o.stop(t+3.7)
 }catch{}
}

// ── 1인칭 팔(fp_arms.glb): 손에 무언가 들었을 때만 보인다. 활·돌·횃불은 손 소켓에 붙인다.
function buildArms(){
 let rig=GLB.fp_arms&&glbRig(GLB.fp_arms);if(!rig)return;
 let n=group(world3);n.batches=rig.batches;n.joints=new Float32Array(16*rig.joints);n.visible=false;
 let L=group(world3),R=group(world3);L.visible=R.visible=false;
 let items={};
 if(GLB.itm_bow)items.bow=glbBatches(GLB.itm_bow,{at:[0,-.4,0],scale:.55});
 if(GLB.nat_rock_s)items.stone=glbBatches(GLB.nat_rock_s,{scale:.2});
 let torch=group(null);rod(torch,[0,-.2,0],[0,.12,0],.016,.02,0x5a3d27,3,6);soft(torch,[0,.14,0],[.05,.07,.05],0x3a2a1e,0,.6);
 soft(torch,[0,.22,0],[.07,.16,.07],0xffa040,6,.8);soft(torch,[0,.21,0],[.04,.1,.04],0xfff0b0,6,.8);items.torch=torch.batches;
 fpArms={rig,n,L,R,items,st:rig.state('fp_idle'),act:0,hand:'',m:new T.Matrix4(),q:new T.Quaternion(),flip:new T.Quaternion().setFromAxisAngle(V(0,1,0),PI)};
 rig.update(fpArms.st,n.joints)
}
function armsAct(clip,len){if(!fpArms)return;fpArms.rig.play(fpArms.st,clip);fpArms.act=len}
function poseArms(dt,now){
 if(!fpArms)return;
 let h=playing&&!s.inside&&!screen&&s.hand!=='none'&&s.hand;
 fpArms.n.visible=fpArms.L.visible=fpArms.R.visible=!!h;
 if(!h)return;
 let A=fpArms,st=A.st;
 // 동작 고르기: 특별 동작 > 활 당기기 > 떨림 > 걷기·달리기·대기
 A.act=max(0,A.act-dt);
 if(A.act<=0){
  let want=s.hand==='bow'&&drawHeld?'fp_bow_draw':s.core<35.3&&!moving?'fp_shiver':running?'fp_run':moving?'fp_walk':'fp_idle';
  A.rig.play(st,want)
 }
 A.rig.step(st,dt);A.rig.update(st,A.n.joints);
 // 카메라에 붙인다(모델 앞쪽 +Z를 카메라 앞쪽으로)
 A.n.position.copy(cam.position);A.n.quaternion.copy(cam.quaternion).multiply(A.flip);
 A.aim=clamp((A.aim||0)+(s.hand==='bow'&&drawHeld?dt:-dt)*3,0,1);
 A.n.translateY(-.27-.04*A.aim);A.n.translateZ(.2+.17*A.aim);A.n.scale.setScalar(.9);
 A.n.updateMatrixWorld(true);
 // 손 소켓 = 팔 노드 × 관절 세계행렬 × 소켓
 for(let [side,g,key] of [['hand_L_socket',A.L,s.hand==='bow'?'bow':''],['hand_R_socket',A.R,s.hand==='bow'?'':s.hand]]){
  let sock=A.rig.byName[side];g.batches=(key&&A.items[key])||{};g.visible=!!key;
  if(!key||!sock)continue;
  A.m.multiplyMatrices(A.n.matrixWorld,A.rig.world[sock.i]);
  A.m.decompose(g.position,g.quaternion,g.scale);
  if(key==='bow'){g.rotateZ(-.25)}
 }
}
