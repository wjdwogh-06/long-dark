'use strict';
const {sin,cos,hypot,min,max,abs,floor,round,atan2,PI,exp}=Math,TAU=2*PI;
const clamp=(x,a=0,b=1)=>max(a,min(x,b)),dist=(a,b)=>hypot(a.x-b.x,a.y-b.y),rad=a=>atan2(sin(a),cos(a)),clock=t=>[floor(t/60)%24,floor(t)%60].map(x=>String(x).padStart(2,'0')).join(':'),day=t=>floor(t/1440)+1;
function rng(a){return ()=>{a=(Math.imul(1664525,a)+1013904223)>>>0;return a/4294967296}}
const start=780,dawn=2070,deadline=2280;
function fresh(endless=false){
 return {v:3,base:0,loft:false,stoveBank:{},stashes:{},found:{},materials:{},tools:{},endless,t:start,x:0,y:-27,dir:0,tilt:0,inside:false,room:-18,core:37,wet:2,water:86,food:88,rest:89,stam:100,fire:0,wood:0,rations:2,bottle:2,fish:0,cooked:0,parts:[false,false],radio:false,visited:false,collected:{},target:0,meters:0,low:37,used:0,shelf:0,vent:false,falls:0,ended:'',freq:floor(Math.random()*67)+16}
}
function climate(s){
 let m=s.t%1440,d=day(s.t),shift=s.endless?sin((d-1)*2)*55:0;
 let night=1-min(clamp((m-510)/110),clamp((1010-m)/120));
 let storm=1-min(clamp((m-380-shift)/225),clamp((1185-m-shift)/165));
 let temp=-24-6*night-4*storm+1.5*sin((s.t-780)*.016);
 let wind=18+35*storm+5*sin((s.t-780)*.04);
 let gold=max(clamp(1-abs(m-915)/112),clamp(1-abs(m-611)/88));return {temp,wind,storm,night,gold}
}
function shelterEffect(x,y){
 let b=shelter(x,y);if(!b)return {e:1,warm:0};
 let p=relAt(b,x,y),l=ease(p.y/(b.ext[1]-.9));
 if(b.type==='cave')return {e:.44-.42*l,warm:4+17*l};
 if(b.type==='ruin')return {e:.7-.44*l,warm:2+3*l};
 if(b.type==='vehicle'||b.type==='container')return {e:.072,warm:6};
 return {e:b.type==='lookout'?1:.54,warm:0}
}
function exposure(s){
 if(s.inside)return 0;
 let e=shelterEffect(s.x,s.y).e,count=0;
 for(let b of tile(s.x,s.y).near){
 let dx=s.x-b.x,dy=s.y-b.y,along=.78*dx+.63*dy;
 if(b.type==='rock'&&b.h>=1.15&&along>=0&&along<2*b.h&&abs(.63*dx-.78*dy)<b.c+.55)e=min(e,.31+.11*along/b.h);
 if(b.h>3&&b.type!=='rock'&&dx*dx+dy*dy<121)count++
 }
 return min(e,max(.38,1-count*.085))
}
function ambient(s,c=climate(s),e=exposure(s)){
 let t=s.inside?s.room:c.temp+shelterEffect(s.x,s.y).warm-.005*max(0,height(s.x,s.y)-60),v=e*c.wind;
 return {t,v,chill:v<5?t:13.12+.6215*t-11.37*v**.16+.3965*t*v**.16}
}
function loadKg(s){return materialMass(s)+3.6+1.8*s.wood+.3*s.rations+.45*s.bottle+.58*s.fish+.44*s.cooked+(s.radio?0:1.6*s.parts[0]+.7*s.parts[1])}
function next(s){return !s.visited?0:s.endless?-1:!s.parts[0]?1:!s.parts[1]?2:!s.radio||s.t<dawn?0:3}
function available(s,i){return i>=places.length?(!s.collected[i]||s.t>=s.collected[i]):i===1||i===2?!s.parts[i-1]:true}
function tick(s,minutes,mode,e=exposure(s)){
 while(minutes>1e-8&&!s.ended){
  let dt=min(1,minutes);minutes-=dt;
  let c=climate(s),burn=min(s.fire,dt)/dt;
  for(let id in s.stoveBank){
   if(id==s.base)continue;
   let b=s.stoveBank[id],warm=min(b.fire,dt)/dt;
   b.room+=(c.temp-b.room+53*warm)*(1-exp(-dt/46));b.fire=max(0,b.fire-dt);
  }
  s.room+=(c.temp-s.room+53*burn)*(1-exp(-dt/46));
  s.fire=max(0,s.fire-dt);
  let wild=campPower(s);
  if(s.camp?.fuel)s.camp.fuel=max(0,s.camp.fuel-dt*burnRate(s,c));
  let {t,v}=ambient(s,c,e);
  let act=mode==='run'?2.3:mode==='walk'||mode==='chop'?1:0,
   sleep=mode==='sleep',fire=s.inside?burn:0;
  s.wet=clamp(s.wet+dt*(max(0,act-1)*(s.vent?.36:.94)+(s.vent?.02:.09)*act-.042-fire*.66-wild*.89),0,100);
  let shiver=clamp((36.85-s.core)/.92),
    fuel=clamp(s.food/25),
    watts=(sleep?77:98)+act*(81+loadKg(s)*1.6)+shiver*(sleep?20:51+57*fuel);
  // Approximate thermal balance: clothing + boundary layer in series, wet insulation, evaporative and respiratory loss.
  let insulation=((s.vent?.375:.49)+(s.tools?.liner?.053:0))*(1-s.wet*.0063)/(1+v*.008)+(sleep?.12:0)+1/(7+4*Math.sqrt(v));
  let loss=1.78*(s.core-5-t)/insulation+16+act*9+s.wet*.18;
  s.balance=watts+fire*48+wild*310-loss;
  s.core=clamp(s.core+dt*s.balance*60/225000,28,37.15);
  s.low=min(s.low,s.core);
  s.food-=dt*(watts*.00060);
  s.water-=dt*((sleep?.059:.092)+act*.072+fire*.009);
  s.rest=clamp(s.rest+dt*(sleep?.215:-(.073+.056*act)),0,100);
  s.stam=clamp(s.stam+dt*(mode==='run'?-9:mode==='walk'?3:7),0,100);
  s.t+=dt;
  s.ended=s.core<=32?'저체온':s.water<=0?'탈진 · 수분 부족':s.food<=0?'탈진 · 열량 부족':s.rest<=0?'탈진 · 수면 부족':!s.endless&&s.t>=deadline?'구조 시간 초과':'';
 }
}
function consume(s,key){
 if(!s[key]||s.ended)return;
 s[key]--;
 if(key==='bottle')s.water=min(100,s.water+31);
 else s.food=min(100,s.food+(key==='cooked'?36:29))
}
function task(s,k,i){
 let duration={wood:s.tools?.axe?11:s.tools?.saw?14:22,part:34,water:31,cook:26,fish:24,tune:19,fire:4}[k];
 if(k==='wood'){s.wood+=2;s.collected[i]=s.endless?s.t+2880:1e8}
 if(k==='part'){s.parts[i-1]=true;s.rations++;s.bottle=min(4,s.bottle+1)}
 if(k==='fire'){if(s.wood)s.wood--;else s.shelf--;s.used++;s.fire+=148}
 if(k==='cook'){s.cooked++;s.fish--}
 if(k==='water')s.bottle=min(4,s.bottle+2);
 if(k==='fish'&&i)s.fish++;
 if(k==='tune')s.radio=true;
 tick(s,duration,k==='wood'?'chop':'idle')
}
function campPower(s){
 return !s.inside&&s.camp?.fuel>0?1/(1+(dist(s,s.camp)/1.55)**2.3):0
}
function burnRate(s,cl=climate(s)){
 return 1+.019*(cl.wind*(s.camp?.exposed||1))**1.19
}
function campSpot(s){
 let x=s.x+1.42*sin(s.dir),y=s.y+1.42*cos(s.dir),p={x,y};
 for(let loc of [shelter(x,y),shelter(s.x,s.y)])if(loc&&!['ruin','cave'].includes(loc.type))return '이 구조물 안에서는 화기를 사용할 수 없어.';
 if(lake(x,y)<1.02)return '얼음 위에는 불을 피울 수 없어.';
 if(blocked(x,y)||tile(x,y).near.some(o=>dist(o,p)<.63+o.c)||sites.some(q=>dist(q,p)<1.15))return '앞에 장애물이 있어. 고개를 돌려 빈자리를 찾아 줘.';
 p.exposed=exposure(p);p.fuel=92;
 if(p.exposed*climate(s).wind>=35)return '바람이 너무 세. 나무가 빽빽한 곳이나 바위 뒤로 이동해 줘.';
 return p
}
