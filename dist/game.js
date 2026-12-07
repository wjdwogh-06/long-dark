const paths={
 play:'M6 3L21 12 6 21Z',book:'M12 6Q8 2 2 5V20Q8 17 12 21Q16 17 22 20V5Q16 2 12 6V21',
 cog:'M10 2H14L15 5 17 6 20 5 22 9 20 11V13L22 15 20 19 17 18 15 19 14 22H10L9 19 7 18 4 19 2 15 4 13V11L2 9 4 5 7 6 9 5ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 pause:'M8 5V19M16 5V19',sound:'M3 9H7L12 5V19L7 15H3ZM16 8Q20 12 16 16M19 5Q26 12 19 19',mute:'M3 9H7L12 5V19L7 15H3ZM16 9L22 15M22 9L16 15',
 full:'M4 9V4H9M15 4H20V9M20 15V20H15M9 20H4V15',snow:'M12 1V23M3 6L21 18M3 18L21 6M9 3L12 6 15 3M9 21L12 18 15 21M3 10L7 9 6 5M21 14L17 15 18 19M6 19L7 15 3 14M18 5L17 9 21 10',
 wind:'M2 8H14A3 3 0 1 0 11 5M2 12H19A3 3 0 1 0 16 9M5 16H13A3 3 0 1 1 10 19',temp:'M9 14V5a3 3 0 0 1 6 0V14a5 5 0 1 1-6 0ZM12 9V18M18 6H20M18 10H20',
 close:'M5 5L19 19M19 5L5 19',map:'M2 5L9 2 16 5 22 2V19L16 22 9 19 2 22ZM9 2V19M16 5V22',
 home:'M2 11L12 3 22 11M5 10V21H19V10M10 21V14H14V21',pack:'M5 10a7 7 0 0 1 14 0V21H5ZM9 4Q10 0 15 3M8 19V13H16V19ZM9 9H15M2 12V18M22 12V18',
 battery:'M4 6H20V21H4ZM8 3H16M13 9L10 14H14L11 18',signal:'M12 10L8 21M12 10L16 21M10 17H14M6 3Q0 9 6 15M9 6Q6 9 9 12M18 3Q24 9 18 15M15 6Q18 9 15 12',
 flag:'M5 22V3Q9 1 13 4T21 4V15Q18 17 13 14T5 14',log:'M4 13L15 4Q21 3 22 11L11 21M12 17a5 5 0 1 1-10 0 5 5 0 1 1 10 0M7 16V18M12 10L17 6',
 fish:'M3 12Q10 2 17 11L22 7V17L17 13Q10 22 3 12ZM8 11V12',
 rest:'M20 15A9 9 0 1 1 9 3Q6 16 20 15Z',water:'M12 2Q19 11 19 15a7 7 0 0 1-14 0Q5 11 12 2Z',
 food:'M4 3V9Q7 14 10 9V3M7 3V21M19 3Q14 4 14 14H19V3 21',
 fire:'M12 2Q22 11 19 17C16 24 4 23 4 14L7 8 9 12Q13 8 12 2ZM11 21Q8 18 13 14Q16 20 13 21',
 exit:'M3 20H21M6 20V4H18V20M14 12H15',stam:'M14 2L4 14H11L10 22 20 10H13Z',plus:'M4 12H20M12 4V20'
}
function ic(k){return '<svg aria-hidden="true" class="ico" viewBox="0 0 24 24" fill="'+(k==='play'?'currentColor':'none')+'" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[k]+'"/></svg>'}
function get(k){try{return JSON.parse(localStorage.getItem('whiteout-'+k))}catch{return null}}
function put(k,v){try{localStorage.setItem('whiteout-'+k,JSON.stringify(v));return true}catch{return false}}
let prefs=get('options')||{quality:1,motion:true,volume:52,look:50,hints:true},saved=get('game'),s,playing=false,running=false,screen='',step=0,near=-1,tipTime=0,chooseMode=false,held={},joy=[0,0],stickId,lookId,lx,ly,risk=0,bank,notice={},audio,master,gust,windGain,noiseBuf,fishing,localWarn=false;
let touch=innerWidth<=700||matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>0;
if(touch)document.body.classList.add('touch');
function sound(){
 try{
 if(!audio){
 audio=new AudioContext();master=audio.createGain();master.connect(audio.destination);
 let n=audio.sampleRate*4;noiseBuf=audio.createBuffer(1,n,audio.sampleRate);let b=noiseBuf.getChannelData(0);for(let i=0;i<n;i++)b[i]=Math.random()*2-1;
 let src=audio.createBufferSource();src.buffer=noiseBuf;src.loop=true;
 gust=audio.createBiquadFilter();gust.type='bandpass';gust.Q.value=.6;gust.frequency.value=380;
 windGain=audio.createGain();windGain.gain.value=.1;src.connect(gust);gust.connect(windGain);windGain.connect(master);src.start()
 }
 master.gain.value=prefs.volume*.01;if(audio.state==='suspended')audio.resume()
 }catch{}
}
function tone(f,d=.13,v=.08,rough=false,delay=0){
 if(!audio||!prefs.volume)return;
 let t=audio.currentTime+delay,o=rough?audio.createBufferSource():audio.createOscillator(),a=audio.createGain();
 if(rough){o.buffer=noiseBuf;let q=audio.createBiquadFilter();q.type='lowpass';q.frequency.value=f;o.connect(q);q.connect(a)}
 else{o.frequency.value=f;o.connect(a)}
 a.gain.setValueAtTime(.0001,t);a.gain.linearRampToValueAtTime(v,t+min(.045,d*.14));a.gain.exponentialRampToValueAtTime(.0001,t+d);
 a.connect(master);o.start(t);o.stop(t+d)
}
function chord(){[130.81,196,293.66,329.63].forEach((f,i)=>tone(f,3,.08,false,.15*i))}
document.addEventListener('pointerdown',e=>{sound();if(!touch&&e.pointerType==='touch'){touch=true;document.body.classList.add('touch')}});
document.addEventListener('click',e=>{if(e.target.closest('button')){sound();tone(370,.07,.052)}});
function circle(k,name,fn){return '<button class="circle" aria-label="'+name+'" title="'+name+'" onclick="'+fn+'">'+ic(k)+'</button>'}
function menu(){
 playing=false;reset();screen='';document.body.classList.remove('play','finish');
 $('back').style.backgroundImage='';$('home').hidden=false;$('hud').hidden=true;$('layer').hidden=true;$('hud').inert=$('home').inert=false;
 toolsUI();
 let list=[['play',saved?'이어서 생존':'생존 시작',saved?'begin(true)':'modes()']];
 if(saved)list.push(['plus','새 게임','modes()']);
 list.push(['book','생존 수첩','guide()'],['cog','설정','settings()']);
 $('options').innerHTML=list.map(([k,t,f],i)=>'<button onclick="'+f+'" class="'+(i?'':'primary')+'">'+ic(k)+t+'</button>').join('');
 $('weather').innerHTML='<span>'+ic('snow')+' 약한 눈</span><span>'+ic('temp')+' −24°C</span><span>'+ic('wind')+' 18 km/h</span>'
}
function toolsUI(){$('tools').innerHTML=circle(prefs.volume?'sound':'mute',prefs.volume?'음소거':'소리 켜기','mute()')+circle('full','전체 화면','full()')}
function mute(){prefs.volume=prefs.volume?0:52;optionsChanged()}
function optionsChanged(){put('options',prefs);toolsUI();sound()}
async function full(){try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{toast('이 환경에서는 전체 화면을 사용할 수 없어. 브라우저에서 열어 줘.')}}
function toast(t,d=3){$('toast').textContent=t;tipTime=d;$('toast').style.opacity=1}
function save(){
 if(!s||s.ended)return;
 saved=JSON.parse(JSON.stringify(s));if(!put('game',saved)&&!localWarn){localWarn=true;toast('브라우저 저장이 차단됐어. 창을 닫으면 진행 기록이 사라져.',5)}
}
function panel(id,title,html,locked=false){
 reset();screen=id;$('layer').hidden=false;$('hud').inert=$('home').inert=true;
 $('layer').innerHTML='<section class="panel" role="dialog" aria-label="'+title+'"><div class="summary"><h2>'+title+'</h2>'+(locked?'':'<button onclick="closeUI()" aria-label="닫기">'+ic('close')+'</button>')+'</div>'+html+'</section>'
}
function closeUI(){
 if(screen==='loading')return;
 if(screen==='end')return menu();
 if(playing&&['guide','settings'].includes(screen))return pause();
 screen='';$('layer').hidden=true;$('hud').inert=$('home').inert=false;if(playing){hud();save()}
}
$('layer').onclick=e=>{if(e.target===$('layer')&&screen!=='end')closeUI()};
const note=t=>'<div class="note">'+t+'</div>',cta=(t,f)=>'<button class="cta" onclick="'+f+'">'+t+'</button>',
 row=(k,t,sub,f,side='',disabled=false)=>'<button class="row" '+(disabled?'disabled':'')+' onclick="'+f+'">'+ic(k)+'<span>'+t+(sub?'<small>'+sub+'</small>':'')+'</span>'+side+'</button>';
function modes(b=false){
 chooseMode=b;
 let best=get('best')||0;
 panel('mode','생존 모드',[[false,'signal','마지막 교신','무전기를 복구하고 다음 날 구조 헬기를 만나세요.'],[true,'snow','끝없는 겨울','구조 없이 버티세요. 최장 생존 '+duration(best)+'']].map(([mode,k,t,desc])=>'<button class="choice '+(b===mode?'chosen':'')+'" onclick="modes('+mode+')">'+ic(k)+'<span><strong>'+t+'</strong><small>'+desc+'</small></span></button>').join('')+(saved?'<p class="warn">시작하면 현재 저장된 게임이 대체됩니다.</p>':'')+cta(saved?'새 기록으로 시작':'설원에 들어가기','begin(false)'))
}
function settings(){
 let p=prefs;
 panel('settings','설정','<label class="row"><span>소리 크기</span><input type="range" value="'+p.volume+'" oninput="prefs.volume=+this.value;optionsChanged()"></label><label class="row"><span>시점 감도</span><input type="range" value="'+p.look+'" oninput="prefs.look=+this.value;optionsChanged()"></label>'+
 row('snow','그래픽 품질','엔진 '+(gl?'WebGL':'호환 모드')+' · 자동은 해상도를 조절합니다.','prefs.quality=(prefs.quality+1)%3;size();optionsChanged();settings()',['절전','자동','높음'][p.quality])+
 row('map','1인칭 시야각','넓히면 주변 지형이 더 많이 보입니다.','prefs.wide=!prefs.wide;optionsChanged();settings()',p.wide?'넓게':'기본')+
 row('map','목적지 표시','끄면 지도와 나침반으로만 길을 찾습니다.','prefs.hints=!prefs.hints;optionsChanged();settings()',p.hints?'켜짐':'꺼짐')+
 row('stam','걸을 때 시점 흔들림','','prefs.motion=!prefs.motion;optionsChanged();settings()',p.motion?'켜짐':'꺼짐')+
 row('full','전체 화면 전환','','full()'))
}
function guide(){
 panel('guide','생존 수첩','<h3>마지막 교신</h3><p>산장 남쪽 문으로 걸어 들어가세요. 실내에서는 물건에 다가가 이름을 누르거나 E를 누르세요. 남서쪽 호수의 얼어붙은 바지선의 배터리와 북쪽 송신탑의 안테나를 모아 무전기를 복구하세요. 둘째 날 10시 30분부터 14시 전까지 구조 공터에서 신호를 보내면 탈출합니다.</p><h3>이동과 탐색</h3><p>시점은 1인칭으로 고정됩니다. 휴대폰은 왼쪽 스틱으로 이동하고 화면을 밀어 둘러보세요. PC는 WASD로 이동하고 화면을 드래그하거나 방향키로 시점을 돌리세요. Shift를 누르면 달립니다. R로 자동 걷기를 켜고 끕니다. E는 상호작용, M은 지도, B는 배낭, Esc는 일시정지입니다. 지도에서 목적지를 정하면 주황색 선과 마름모가 다음 굽이를 알려줍니다. 자동 걷기는 앞으로만 걸으니 직접 방향을 바꾸세요.</p><h3>눈보라와 얼음</h3><p>해질 무렵 시야가 나빠집니다. 숲과 바위 뒤는 바람이 약합니다. 배낭에서 야외 모닥불(F)을 골라 짐 속 장작으로 불을 피우세요. 가까울수록 몸이 빨리 데워집니다. 달리면 옷이 젖습니다. 지도에서 붉게 표시한 짙은 얼음은 무게가 실릴수록 빨리 깨집니다. 얼음 위에서는 방향을 바꿔도 잠시 미끄러집니다.</p><h3>산장에서 보내는 밤</h3><p>문밖에서 땔감을 모으세요. 난로에 장작을 넣어 옷을 말리고 눈을 녹여 끓이세요. 체온이 32°C까지 내려가거나 수분·열량·휴식 중 하나라도 바닥나면 생존이 끝납니다. 중앙 산장 왼쪽 계단을 오르면 침대가 나옵니다. 초소의 침대나 차량에서도 잘 수 있습니다. 난로와 수납함은 장소별로 따로 유지됩니다. 작업대에서 배낭 프레임, 내피, 아이젠을 만들 수 있습니다.</p><h3>끝없는 겨울</h3><p>땔감은 이틀 뒤 다시 모을 수 있습니다. 얼음낚시로 식량을 보충하세요. 배낭과 지도, 작업 선택창을 열면 시간이 멈춥니다.</p>'+note('가상 지형과 단순화한 생존 모형을 사용합니다. 탐색 시간과 거리를 압축했습니다. 실제 야외 안전 지침으로 사용할 수 없습니다.'))
}
function pause(){
 save();panel('pause','일시정지',note((s.endless?'끝없는 겨울':'마지막 교신')+' &nbsp; · &nbsp; '+day(s.t)+'일차 &nbsp; '+clock(s.t))+
 row('book','생존 수첩','','guide()')+row('cog','설정','','settings()')+row('exit','저장하고 첫 화면으로','','menu()')+cta('계속하기','closeUI()'))
}
async function begin(resume){
 if(screen==='loading')return;
 panel('loading','데날리 산맥','<p>설원을 준비하는 중…</p>',true);
 try{await loadArt()}catch{menu();toast('이미지를 불러오지 못했어. 연결을 확인하고 다시 시작해 줘.');return}
 s=resume?saved:fresh(chooseMode);migrate();marks=[];step=0;s.shelf=s.shelf||0;risk=s.risk||0;bank=s.bank||{x:-48,y:21};notice={};
 if(!s.v||s.v<2){s.v=2;if(s.inside){s.x=0;s.y=2.22;s.tilt=s.dir=0}}
 s.poseTime=null;heading=s.heading??s.dir;gait=pace=0;elev=null;boom=1;door.rotation.y=0;
 playing=true;document.body.classList.add('play');$('home').hidden=true;$('hud').hidden=false;
 $('bar').innerHTML=circle('map','지도 (M)','atlas()')+circle('pack','배낭 (B)','pack()')+circle('pause','일시정지 (Esc)','pause()');
 screen='';sceneChange();closeUI();chord();
 if(!resume)toast(touch?'왼쪽 스틱으로 이동 · 화면을 밀어 시점 변경':'WASD 이동 · 화면 드래그 또는 방향키로 시점 변경',4)
}
function sceneChange(){
 for(let id of ['run','markers','auto'])$(id).hidden=s.inside;
 $('hot').hidden=false;lastProps=null;$('indoor').hidden=true;
 $('keys').innerHTML='<kbd>WASD</kbd> 이동 &nbsp; 드래그 시점 &nbsp; <kbd>Shift</kbd> 달리기 &nbsp; <kbd>R</kbd> 자동 걷기 &nbsp; <kbd>M</kbd> 지도';
}
function autoWalk(){
 held.auto=!held.auto;hud();if(held.auto)toast('자동 걷기 · 화면을 밀어 방향을 잡아 줘.',1.5)
}
const duration=m=>floor(m/60)+'시간 '+floor(m%60)+'분',deg=t=>round(t)+'°C';
function objective(){
 if(!s.visited)return '개울 산장 남쪽 문으로 들어가기';
 if(s.endless)return '끝없는 겨울 · '+duration(s.t-start)+' 생존';
 if(!s.parts.every(Boolean))return '무전기 부품 찾기 &nbsp; '+s.parts.filter(Boolean).length+' / 2';
 return !s.radio?'산장에서 무전기 복구하기':s.t<dawn?'2일차 10시 30분까지 버티기':'14시 전까지 공터에서 구조 신호 보내기'
}
const gaugeList=['water','food','rest','stam'],labels=['수분','열량','휴식','기력'];
function bar(k){return '<i style="--amount:'+s[k]+'%"></i>'}
function hud(){
 let c=climate(s),a=ambient(s,c);
 $('scene').innerHTML=ic(s.inside?'home':c.night>.6?'rest':'snow')+' &nbsp;'+day(s.t)+'일차 &nbsp; '+clock(s.t)+'<small>'+(s.inside?places[s.base].name+(s.loft?' 2층 ':' ')+deg(a.t)+' · '+(s.fire?'불 '+duration(s.fire):'난로 꺼짐'):deg(a.t)+' &nbsp; 체감 '+deg(a.chill)+' &nbsp; '+round(a.v)+' km/h'+(air<.55?' · 방풍':''))+'</small>';
 $('vitals').innerHTML='<span class="'+(s.core<35?'warn':'')+'">'+ic('temp')+' <b>'+s.core.toFixed(1)+'°'+(campPower(s)>.1?' ♨':s.balance<-38?' ↓':s.balance>35&&s.core<37.14?' ↑':'')+'</b> <small>젖음 '+round(s.wet)+'%</small></span><div class="gauges">'+gaugeList.map(k=>'<span class="'+(s[k]<25?'warn':'')+'">'+ic(k)+bar(k)+'</span>').join('')+'</div>';
 $('objective').innerHTML=risk>0&&!s.inside?'<b class="warn">얇은 얼음 · 붕괴 위험 '+round(risk)+'%</b>':objective();
 let act=currentAction();
 $('action').hidden=!act;if(act)$('action').innerHTML='<kbd>E</kbd> '+ic(act.ico)+' '+act.text;
 $('auto').textContent=held.auto?'멈추기':'자동 걷기';
 $('run').innerHTML=ic('stam')+(running?'걷기':'달리기');$('run').style.borderColor=running?'#ff682c':'';
}
function bearing(){
 let dirs=['N','NE','E','SE','S','SW','W','NW'],html='',n=s.dir*180/PI;
 for(let i=round(n/5)-14;i<=round(n/5)+14;i++){
 let x=50+(i*5-n)*.83;
 html+='<i style="left:'+x+'%"></i>';
 if(i%9===0)html+='<span style="left:'+x+'%">'+dirs[(i/9+16)%8]+'</span>'
 }
 $('compass').innerHTML=html;
 drawBearing()
}
function pick(i,closest=false){
 if(closest&&i===5){
 let b=logs.filter(b=>available(s,b.index)).sort((a,b)=>dist(a,s)-dist(b,s))[0];
 if(!b)return toast('가까이에 남은 땔감이 없어.');i=b.index
 }
 s.target=i;routeCache=null;save();closeUI();toast(sites[i].name+' · '+round(dist(s,sites[i]))+' m'+(!prefs.hints?' · 목적지 표시 꺼짐':''),1.5)
}
function stats(){return '<div class="grid">'+gaugeList.map((k,i)=>'<div class="stat '+(s[k]<25?'warn':'')+'">'+labels[i]+' <strong>'+round(s[k])+'%</strong>'+bar(k)+'</div>').join('')+'</div>'}
function pack(){
 panel('pack','배낭 · '+loadKg(s).toFixed(1)+' / '+capacity(s)+' kg',
 note('체온 '+s.core.toFixed(1)+'°C &nbsp; · &nbsp; 옷 젖음 '+round(s.wet)+'% &nbsp; · &nbsp; '+(s.inside?'실내':'방풍 '+round((1-exposure(s))*100)+'%'))+stats()+'<p></p>'+
 (!s.inside?row('fire','야외 모닥불','장작 1개 · 몸 녹이기 · 물 끓이기 · 송어 굽기','campMenu()',s.camp?.fuel?round(dist(s,s.camp))+' m':''): '')+
 row('wind','파카 지퍼 '+(s.vent?'잠그기':'열기'),s.vent?'현재 열림 · 열 손실이 빠릅니다.':'현재 잠김 · 열면 땀이 덜 납니다.','s.vent=!s.vent;save();pack()')+
 [['bottle','water','물 마시기','수분 +31'],['rations','food','비상식량 먹기','열량 +29'],['cooked','fish','구운 송어 먹기','열량 +36']].map(([k,l,t,f])=>row(l,t,f,"useItem('"+k+"')",'× '+s[k],!s[k])).join('')+
 note(materials())+note('장작 '+s.wood+'개 ('+places[s.base].name+' '+s.shelf+') · 생송어 '+s.fish+'마리<br>'+(s.radio?'무전기 복구 완료':'배터리 '+(s.parts[0]?'확보':'없음')+' &nbsp; · &nbsp; 안테나 '+(s.parts[1]?'확보':'없음')))+(!s.inside||!candidates().some(p=>p.kind==='fire'&&dist(s,p)<2.4)?'':row('fire','난로 열기','','stove()')))
}
function useItem(k){
 if(s[k==='bottle'?'water':'food']>96)return toast('지금은 충분해.');
 consume(s,k);tone(550,.24,.28,true);save();pack()
}
function fit(kg){if(loadKg(s)+kg>capacity(s)+.00001){toast('배낭이 너무 무거워. 산장에 장작을 내려놓거나 식량을 먹어 짐을 줄여 줘.');return false}return true}
function takeSite(i){
 if(i===3){
 if(s.endless)return toast('끝없는 겨울에는 구조대가 오지 않아.');
 if(!s.radio)return toast('산장 무전기로 구조 요청을 먼저 보내야 해.');
 if(s.t<dawn)return toast('2일차 10시 30분부터 14시 전까지 다시 오자.');
 s.ended='구조 성공';endGame()
 }else if(i===4){if(fit(.58))angling()}
 else{
 let wood=i>=5,k=wood?'wood':'part',mass=wood?3.6:(i===1?1.6:.7)+.3+(s.bottle<4?.45:0);
 if(!fit(mass))return;
 panel('loot',sites[i].name,note(wood?'장작 2개 · 3.6 kg':'비상식량 1개'+(s.bottle<4?' · 물 1병':'')+' · '+(i===1?'배터리':'안테나'))+'<p>'+(wood?'마른 나무를 잘라 배낭에 묶는다.':'눈과 얼음을 걷어내고 장비를 꺼낸다.')+'</p>'+cta(wood?'장작 묶기 · '+(s.tools.axe?11:s.tools.saw?14:22)+'분':'보급품 꺼내기 · 34분',"perform('"+k+"',"+i+")"))
 }}
function perform(k,i){
 if(k==='water'&&!fit(min(4-s.bottle,2)*.45))return;
 if(k==='wood'||k==='part'||k==='fish')actOn(sites[k==='fish'?4:i],true);
 if(k==='fire')actOn({x:-1.32,y:4.45},true);
 reach=1;task(s,k,i);
 if(s.ended)return endGame();
 if(k==='part'||k==='tune'||(k==='wood'&&s.target===i))s.target=next(s);
 advance();save();
 if(['water','fire','cook'].includes(k)){stove();tone(1700,.44,.38,true)}
 else{
 closeUI();
 if(k==='tune'){chord();radio()}
 else toast(k==='fish'?(i?'송어 1마리 확보. 난로에서 익혀 먹자.':'놓쳤다. 다시 낚을 수 있어.'):k==='part'?(i===1?'배터리':'안테나')+'와 보급품을 확보했어.':'장작 2개를 챙겼어.')
 }}
function stove(){
 panel('fire','주철 난로',note('실내 '+deg(s.room)+' &nbsp; · &nbsp; 옷 젖음 '+round(s.wet)+'%<br>남은 연소 시간 &nbsp; <b class="warn">'+duration(s.fire)+'</b>')+
 row('log',s.fire?'장작 한 개 넣기':'불 피우기','장작 '+(s.wood+s.shelf)+'개 · 작업 4분 · 연소 2시간 28분',"perform('fire')",'',!(s.wood+s.shelf)||s.fire>450)+
 (s.materials.fuel?row('fire','고체 연료 넣기','작업 3분 · 연소 96분','fuelStove()','× '+s.materials.fuel,s.fire>450):'')+
 row('log','선반에 장작 전부 놓기','배낭 '+s.wood+'개 · 선반 '+s.shelf+'개 · 난로에서 바로 사용','s.shelf+=s.wood;s.wood=0;save();stove()','',!s.wood)+
 row('water','눈 녹여 끓이기','불 31분 필요 · 물 '+s.bottle+'/4병 · 최대 2병 보충',"perform('water')",'',s.fire<31||s.bottle===4)+
 row('fish','송어 굽기','불 26분 필요 · 생송어 '+s.fish+'마리',"perform('cook')",'',s.fire<26||!s.fish)+
 row('fire','불 옆에서 옷 말리기','30분 소요 · 불이 있는 동안 자동으로도 마릅니다.',"restFor(30,false)",'',s.fire<30)+
 row('pack','배낭 열기','물 마시기 · 식사하기','pack()')+
 (s.fire>450?note('지금은 난로에 더 넣을 수 없습니다.'):!(s.wood+s.shelf)?row('map','땔감 위치 찾기','','atlas()'):''))
}
function bed(){
 panel('bed',places[s.base].name+' 침대',note(day(s.t)+'일차 '+clock(s.t)+' &nbsp; · &nbsp; '+(s.fire?'남은 불 '+duration(s.fire):'불이 꺼져 있습니다.')+'<br>불이 꺼지거나 체온·수분·열량이 낮아지면 잠에서 깹니다.')+stats()+'<p></p>'+
 [60,180,360,...(!s.endless&&s.radio&&s.t<dawn?[dawn-s.t]:[])].map((t,i)=>row('rest',i===3?'구조 시작 시간까지 자기':t/60+'시간 자기','', 'restFor('+t+',true)',day(s.t+t)+'일차 '+clock(s.t+t))).join('')+row('pack','먹고 마시기','','pack()'))
}
function restFor(n,sleep){
 let stop=s.t+n,burning=s.inside&&s.fire>0,wake='';
 if(!s.endless&&s.radio&&s.t<dawn)stop=min(stop,dawn);
 while(s.t<stop-.00001&&!s.ended){
 tick(s,min(1,stop-s.t),sleep?'sleep':'idle',exposure(s));
 if(sleep&&(s.core<34||s.water<10||s.food<10||burning&&!s.fire)){
 wake=s.core<34?'추위':s.water<10?'갈증':s.food<10?'허기':'꺼진 난로';break
 }}
 if(s.ended)return endGame();
 closeUI();advance();save();toast(clock(s.t)+' · '+(wake?wake+' 때문에 깼어.':sleep?'잠에서 깼어.':'젖음 '+round(s.wet)+'%'))
}
function radio(){
 if(s.radio){
 panel('radio','교신 기록',s.endless?note('기상 방송을 수신 중입니다. 저녁부터 강풍과 폭설이 예상됩니다.'):note('데날리 구조대 · 응답 수신')+'<p>“위치 확인. 2일차 10시 30분부터 14시 전까지 남동쪽 공터에서 신호를 보내세요.”</p>'+cta('구조 공터 확인','atlas()'));return
 }
 if(!s.parts.every(Boolean)){
 panel('radio','고장 난 무전기',note(s.endless?'기상 방송을 수신할 수 있습니다. 이 모드에는 구조대가 없습니다.':'두 부품을 챙겨 돌아오면 구조대에 연락할 수 있습니다.')+
 [1,2].map(i=>row(places[i].ico,i===1?'배터리':'안테나',places[i].name,'pick('+i+')',s.parts[i-1]?'확보':'목적지 설정',s.parts[i-1])).join(''));return
 }
 panel('tune','무전기 조율',note('다이얼을 움직여 수신 강도가 90% 이상일 때 연결하세요. 부품 설치와 교신에 19분이 듭니다.')+'<canvas id="wave" width="680" height="120"></canvas><div class="read" id="strength"></div><input type="range" aria-label="주파수" id="dial" value="0" oninput="wave(true)">'+cta('채널 연결','transmit()'));wave()
}
function strength(){return round(100*exp(-abs(+$('dial').value-s.freq)/29))}
function wave(snd){
 let v=strength(),q=$('wave').getContext('2d');$('strength').textContent=v+' %';
 q.clearRect(0,0,680,120);q.strokeStyle=v>=90?'#ff7437':'#73d9ea';q.lineWidth=2;q.beginPath();
 for(let i=0;i<680;i++)q.lineTo(i,60+sin(i*.077)*v*.46+(Math.random()-.5)*(100-v)*.62);q.stroke();
 if(snd&&Math.random()<.28)tone(v>=90?740:3000,.12,.05,v<90)
}
function transmit(){if(strength()<90)return toast('잡음이 심해. 수신 강도가 높아지는 쪽으로 돌려 봐.');perform('tune')}
function angling(){
 let pos=23+Math.random()*52;
 panel('fish','얼음낚시',note('주황색 바늘이 파란 영역에 들어오면 낚아채세요. 한 번 시도할 때 24분이 흐릅니다.')+'<div class="track"><i style="left:'+(pos-13)+'%;width:26%"></i><b id="hook"></b></div>'+cta('낚아채기','catchFish()'));
 fishing={pos,p:0}
}
function catchFish(){if(screen==='fish')perform('fish',abs(fishing.pos-fishing.p)<=13)}
function advance(){
 if(!s.endless&&s.radio&&s.t>=dawn&&!s.alert){
 s.alert=true;s.target=3;chord();toast('구조대가 접근 중이야. 남동쪽 공터로 가자.',5)
 }}
function endGame(){
 let ok=s.ended==='구조 성공';
 if(s.endless)put('best',max(s.t-start,get('best')||0));
 saved=null;put('game',null);playing=false;
 document.body.classList.remove('play');document.body.classList.add('finish');
 $('back').style.backgroundImage=ok?'url(img/rescue.webp)':'';$('hud').hidden=true;
 if(ok)chord();else tone(98,3,.26);
 panel('end',ok?'무사히 구조되었습니다':'생존 종료',note(ok?'데날리 구조대 · 탑승 완료':s.ended)+'<p>생존 시간 &nbsp; '+duration(s.t-start)+'<br>이동 거리 &nbsp; '+round(s.meters)+' m<br>최저 체온 &nbsp; '+s.low.toFixed(1)+'°C<br>태운 장작 &nbsp; '+s.used+'개</p>'+cta('첫 화면으로','menu()'),true)
}
let vx=0,vy=0;
function reset(){
 held={};stickId=lookId=null;joy=[0,0];moving=running=false;vx=vy=0;
 $('stick').firstChild.style.transform=''
}
function toggleRun(){
 if(!running&&s.stam<14)return toast('잠시 걸으며 기력을 회복하자.');
 running=!running;hud()
}
window.onkeydown=e=>{
 if(e.ctrlKey||e.altKey||e.metaKey)return;
 let k=e.code;
 if(k==='Escape'&&!e.repeat){if(screen)closeUI();else if(playing)pause();return}
 if(!playing)return;
 if(screen){if(!e.repeat&&((screen==='atlas'&&k==='KeyM')||(screen==='pack'&&k==='KeyB')))closeUI();return}
 held[k]=true;if(e.repeat)return;
 if(k==='KeyR'&&!s.inside){held.auto=!held.auto;toast(held.auto?'자동 걷기 · R로 멈추기':'자동 걷기 중지',1.4)}
 if(k==='KeyS')held.auto=false;
 if(k==='KeyF'&&!s.inside)campMenu();
 
 if(k==='KeyE')interact()
 if(k==='KeyB'||k==='KeyI')pack();
 if(k==='KeyM')atlas();
 if(k.startsWith('Shift')&&s.stam>14)running=true;
 if(k.startsWith('Arrow'))e.preventDefault()
};
window.onkeyup=e=>{delete held[e.code];if(e.code.startsWith('Shift'))running=false};
window.onblur=()=>{reset();if(playing&&!screen)pause()};
document.onvisibilitychange=()=>{if(document.hidden){if(playing&&!screen)pause();if(audio)audio.suspend()}else if(audio)sound()};
window.onpagehide=()=>{if(playing)save()};
function aim(x,y){
 s.dir=rad(s.dir+x);
 s.tilt=clamp(s.tilt+y,prefs.first?-1.35:-.83,prefs.first?1.24:.51)
}
$('world').onpointerdown=e=>{
 if(lookId!=null)return;
 lookId=e.pointerId;lx=e.clientX;ly=e.clientY;e.target.setPointerCapture(lookId)
};
$('world').onpointermove=e=>{
 if(e.pointerId!==lookId)return;
 let v=(.0025+.000067*prefs.look)*min(1,930/innerWidth);
 aim((e.clientX-lx)*v,(ly-e.clientY)*v*.54);lx=e.clientX;ly=e.clientY
};
$('world').onlostpointercapture=e=>{if(e.pointerId===lookId)lookId=null};
$('stick').onpointerdown=e=>{
 if(stickId!=null)return;
 stickId=e.pointerId;$('stick').setPointerCapture(stickId);steer(e)
};
function steer(e){
 if(stickId!==e.pointerId)return;
 let r=$('stick').getBoundingClientRect(),dx=e.clientX-r.left-r.width/2,dy=e.clientY-r.top-r.height/2,len=r.width*.33,mag=max(hypot(dx,dy),len);
 held.auto=false;joy=[dx/mag,-dy/mag];$('stick').firstChild.style.transform='translate('+joy[0]*len+'px,'+(-joy[1]*len)+'px)'
}
$('stick').onpointermove=steer;
$('stick').onlostpointercapture=e=>{if(e.pointerId===stickId){stickId=null;joy=[0,0];$('stick').firstChild.style.transform=''}};
function warn(k,text,delay=32){
 if((notice[k]||0)>s.t)return;
 notice[k]=s.t+delay;toast(text);tone(171,.23,.14)
}
function traverse(dt){
 const key=k=>held[k]?1:0;
 aim((key('ArrowRight')-key('ArrowLeft'))*dt*1.85,(key('ArrowUp')-key('ArrowDown'))*dt*.67);
 if(s.inside)running=false;
 let x=s.x,y=s.y,ice=lake(x,y),r=joy[0]+key('KeyD')-key('KeyA'),f=joy[1]+max(key('auto'),key('KeyW'))-key('KeyS'),m=max(1,hypot(r,f)),dx=(sin(s.dir)*f+cos(s.dir)*r)/m,dy=(cos(s.dir)*f-sin(s.dir)*r)/m;
 if(s.stam<2&&running){running=false;toast('기력이 떨어져서 걷기 시작했어.',1.6)}
 let slope=height(x+dx,y+dy)-height(x,y);
 let speed=(s.inside?1.57:running?4.28:2.27)*(1-loadKg(s)*.016)*clamp(1-slope*.72,.46,1.16)*(s.core<34?.72:1)*(s.rest<20?.84:1);
 let k=1-exp(-dt*(ice<.98&&!s.inside?(s.tools.spikes?10:2.25):15));
 vx+=(dx*speed-vx)*k;vy+=(dy*speed-vy)*k;
 const obstacle=(x,y)=>blocked(x,y)||(!s.inside&&abs(height(x,y)-height(s.x,s.y))>max(.06,1.21*hypot(x-s.x,y-s.y)))||s.camp?.fuel>0&&hypot(x-s.camp.x,y-s.camp.y)<.69;
 if(!obstacle(s.x+vx*dt,s.y))s.x+=vx*dt;else vx=0;
 if(!obstacle(s.x,s.y+vy*dt))s.y+=vy*dt;else vy=0;
 let length=hypot(x-s.x,y-s.y);
 moving=length>dt*.2;s.meters+=length;
 if(!moving&&held.auto&&hypot(vx,vy)<.09){held.auto=false;toast('장애물 앞에서 멈췄어.',1.4)}
 if(!moving&&(abs(s.x)>749.2||s.y< -599.2||s.y>899.2))warn('edge','계곡의 끝이야. 산장 쪽으로 돌아가자.',4);
 if(moving){
 step+=length;bob+=length*2.67;
 if(step>(running?1.21:.81)){
 step=0;tone(s.inside?380:ice<1?900:1550+Math.random()*670,.3,.47,true);tone(79,.11,.09);
 if(ice>=1&&!s.inside){
 let a=sin(travel)>0?.095:-.095;
 marks.push({a:heading,x:x+a*cos(heading),y:y-a*sin(heading),z:height(x,y)+.019});if(marks.length>200)marks.shift()
 }}}
 changePlace();
 if(!weakIce(x,y))bank={x,y};
 if(weakIce(s.x,s.y)&&!s.inside){
 held.auto=false;
 if(!risk){tone(2400,.17,.84,true);toast('얼음이 갈라진다. 밝은 가장자리로 나가자.',2.4)}
 risk+=dt*(14+loadKg(s)*.7+(running?12:0));
 if(risk>=100){
 s.falls++;risk=0;s.wet=100;s.core-=1.15;s.x=bank.x;s.y=bank.y;s.target=0;tick(s,7,'walk');tone(700,.8,.9,true);
 panel('fall','얼음이 무너졌다',note('물에서 빠져나와 단단한 얼음까지 올라왔습니다. 옷 젖음 100%.')+'<p>산장에서 난로를 피워 옷을 말리자.</p>'+cta('산장으로 향하기','closeUI()'));s.dir=atan2(-s.x,-1-s.y)
 }}else risk=0;
 s.risk=risk;s.bank=bank
}
let last=0,ui=0,autosave=0,slow=0,air=1;
function frame(time){
 requestAnimationFrame(frame);
 let raw=(time-last)*.001;if(raw<.015||document.hidden)return;
 let dt=min(.062,raw),now=time/1000;last=time;
 if(tipTime>0&&(tipTime-=dt)<=0)$('toast').style.opacity=0;
 let c=playing?climate(s):null;
 if(playing){
 if(!screen){
 traverse(dt);if(ui<=0)air=exposure(s);
 tick(s,dt*.188,moving?(running?'run':'walk'):'idle',s.inside?0:air);
 if(s.ended){endGame();return}
 advance();
 if(s.water<20)warn('w','수분이 부족해. 배낭에서 물을 마시자.');
 else if(s.food<20)warn('f','열량이 부족해. 배낭에서 식량을 먹자.');
 else if(s.core<34.5)warn('c','체온이 위험해. 산장 난로에서 몸을 녹이자.');
 else if(s.rest<20)warn('r','기진맥진해. 침대에서 쉬자.');
 if(s.wet>50&&!s.inside)warn('wet','옷이 젖어 열을 빠르게 잃고 있어.',65);
 if((autosave+=dt)>5){save();autosave=0}
 if(prefs.quality===1&&perfScale>.73){slow=clamp(slow+(raw>(gl?.044:.082)?1:-.5),0,90);if(slow===90){perfScale-=.14;size();slow=0}}
 }
 if(!screen||ui<=0){
 drawScene(c,now,dt);if(!screen)bearing()
 }
 if(ui<=0)hud();
 if(screen==='fish'){fishing.p=50+48*sin(now*3);$('hook').style.left=fishing.p+'%'}
 }
 if(ui<=0){
 ui=.22;
 if(audio){
 let storm=c?.storm||0,inside=playing&&s.inside;
 windGain.gain.setTargetAtTime((inside?.038:playing?.17*air:.082)*(1+.17*sin(now)+storm*.77),audio.currentTime,.24);
 gust.frequency.setTargetAtTime((inside?210:435)+sin(now*.6)*86+storm*230,audio.currentTime,.24);
 if((inside&&s.fire||playing&&campPower(s)>.16)&&Math.random()<.45)tone(2100,.06,.15,true)
 }}
 ui-=dt;atmosphere(dt,now,c);effects(c,now)
}
window.onresize=()=>{size();if(screen==="atlas")drawAtlas();touch=innerWidth<=700||navigator.maxTouchPoints>0||matchMedia('(pointer:coarse)').matches;document.body.classList.toggle('touch',touch)};
menu();size();requestAnimationFrame(frame);
setTimeout(()=>loadArt().catch(()=>{}),950)
function campMenu(){
 let b=s.camp,alive=b?.fuel>0,beside=b&&dist(s,b)<3.25;
 if(s.inside)return;
 if(!beside||!alive){
 let spot=campSpot(s),reason=typeof spot==='string'?spot:'',life=reason?0:92/burnRate({...s,camp:spot});
 panel('bonfire','야외 모닥불',note('배낭에 장작 '+s.wood+'개 · 내 앞에 불을 놓습니다. 바람이 강하면 더 빨리 꺼집니다.')+
 '<p>'+(reason||'이 자리의 예상 연소 시간은 '+duration(life)+'입니다.')+'</p>'+
 (alive?'<p class="warn">새 불을 피우면 '+round(dist(b,s))+'m 밖 기존 모닥불을 포기합니다.</p>':'')+
 (!s.wood?row('log','장작이 필요해요','지도에서 가까운 땔감 찾기','pick(5,true)'):reason?'':cta('장작 1개로 불 피우기 · 6분',"atFire('start')")))
 return
 }
 let life=b.fuel/burnRate(s);
 panel('bonfire','모닥불 옆',note('남은 불 약 '+duration(life)+' · 방풍 '+round(100*(1-b.exposed))+'%<br>체온 '+s.core.toFixed(1)+'°C · 옷 젖음 '+round(s.wet)+'% · 거리 '+dist(b,s).toFixed(1)+'m')+
 row('log','장작 더 넣기','배낭 '+s.wood+'개 · 2분',"atFire('add')",'',!s.wood||b.fuel>225)+
 row('fire','불 옆에서 쉬기','최대 20분 · 가까울수록 더 따뜻합니다.',"atFire('warm')")+
 row('water','눈 녹여 끓이기','물 1병 · 불 34분 필요',"atFire('water')",'',life<34||s.bottle===4)+
 row('fish','송어 굽기','생송어 '+s.fish+'마리 · 불 27분 필요',"atFire('cook')",'',!s.fish||life<27))
}
function atFire(k){
 if(k==='start'){let p=campSpot(s);if(typeof p==='string'||!s.wood)return;s.camp=p}
 if(k==='add')s.camp.fuel+=92;
 if(k==='add'||k==='start'){s.wood--;s.used++}
 if(k==='water'&&!fit(.45))return;
 let t={add:2,start:6,warm:20,water:34,cook:27}[k],core=s.core;
 for(let i=0;i<t;i++){
 if(!s.camp.fuel)break;
 tick(s,1,'idle');if(s.ended)return endGame();
 if(i===t-1){if(k==='cook'){s.fish--;s.cooked++}else if(k==='water')s.bottle++}
 }
 actOn(s.camp,true);closeUI();advance();save();tone(1480,.37,.33,true);
 toast(!s.camp.fuel?'모닥불이 꺼졌어.':k==='warm'?'체온 '+core.toFixed(1)+'°C → '+s.core.toFixed(1)+'°C':k==='cook'?'송어를 구웠어.':k==='water'?'물 한 병을 끓였어.':'불이 붙었어. 가까이 가면 더 따뜻해.',2.4)
}
function actOn(p,low){
 if(!p)return;
 s.poseTime=performance.now();s.lowPose=low;
 if(!prefs.first&&dist(p,s)>.2)heading=atan2(p.x-s.x,p.y-s.y)
}
