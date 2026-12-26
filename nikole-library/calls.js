(()=>{
'use strict';
const app=document.querySelector('#calls'), all=window.NicoleCalls, art=window.NicoleArt, $=s=>app.querySelector(s);
const icons={
 back:'M20 12H4m7-7-7 7 7 7',
 phone:'M4 3h4l2 5-3 2q2 5 7 7l2-3 5 2v4q-1 3-7 1Q3 16 2 6Q2 3 4 3Z',
 video:'M2 7Q2 5 4 5H14Q16 5 16 7V17Q16 19 14 19H4Q2 19 2 17ZM16 10L22 6V18L16 14',
 mic:'M9 5a3 3 0 1 1 6 0v7a3 3 0 0 1-6 0ZM5 11a7 7 0 0 0 14 0m-7 7v4m-4 0h8',
 mute:'M9 5Q10 1 13 2T15 8M5 11Q5 20 15 18m-3 1v3m-4 0h8M3 3l18 18M19 11v2',
 repeat:'M4 11A8 8 0 1 1 7 19M4 4V11H11',
 parent:'M2 6h8m5 0h7M2 18h4m5 0h11M10 6a2.5 2.5 0 1 1 5 0 2.5 2.5 0 0 1-5 0M6 18a2.5 2.5 0 1 1 5 0 2.5 2.5 0 0 1-5 0',
 stars:'M12 2Q12 12 2 12Q12 12 12 22Q12 12 22 12Q12 12 12 2M20 2v4m-2-2h4',
 safe:'M12 2L3 6v6q1 7 9 10 8-3 9-10V6ZM8 12l3 3 5-6',
 sound:'M3 9h4l5-5v16l-5-5H3ZM16 8q4 4 0 8M19 5q7 7 0 14',
 next:'M5 12H19m-7-7 7 7-7 7'
};
function icon(key){return '<svg viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" fill="none" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="'+icons[key]+'"/></svg>'}
function btn(action,label,symbol,cls='',visible=false){
 return '<button class="'+cls+'" data-do="'+action+'" aria-label="'+label+'" title="'+label+'">'+(symbol?icon(symbol):'')+(visible||!symbol?label:'')+'</button>';
}
let noticeTimer;
function notify(message){
 clearTimeout(noticeTimer);const box=document.getElementById('status');box.textContent=message;
 noticeTimer=setTimeout(()=>box.textContent='',3800);
}
const prefsKey='nicole-call-settings-v1';
let settings={daily:[0,5,4],sessions:0,child:true,mode:"auto",focus:"",words:{},pace:1,aliases:[],lang:"ru-RU",verify:false,voiceStart:false,instant:false,hints:true,level:0,volume:true,counts:{}};
try{const prior=JSON.parse(localStorage.getItem(prefsKey)||'{}');Object.assign(settings,prior);if(!prior.mode&&prior.level===1)settings.mode='phrase'}catch{}
function save(){try{localStorage.setItem(prefsKey,JSON.stringify(settings))}catch{notify('Настройки доступны только до закрытия страницы.')}}
let ctx,activeTone=[],phase,who,idx,turn,seq=0,timers=[];
let cam,camSeq=0,currentUrl,previewUrl,playing,cacheDB;
let prev=-1,lastItem=null;
const recorded=window.NicoleVoice;
let reading=false;
function checkSound(){
 hush();
 settings.volume=true;save();
 const ac=context(),el=$('[data-do="check"]');
 function label(t){if(el)el.innerHTML=icon('sound')+t}
 label('Загружаю голос…');
 if(!recorded){label('Обновите страницу');return}
 recorded.play(ac,0,'Николь, привет!',settings.pace,
  ()=>label('Николь, привет!'),
  ()=>{label('Проверить голос');if(originalType!==undefined)sessionType(originalType)},
  ()=>{label('Повторить проверку');notify('Не удалось включить запись. Проверьте интернет и нажмите ещё раз.')});
}
function context(){
 if(!listening)sessionType('playback');
 try{if(!ctx||ctx.state==='closed')ctx=new(window.AudioContext||window.webkitAudioContext)();
 if(ctx.state==='suspended'||ctx.state==='interrupted')ctx.resume().catch(()=>{});return ctx}catch{return null}
}
function tone(type){
 if(!settings.volume)return;
 const ac=context();if(!ac)return;
 const pitches={ring:[523,659,784,659],yes:[659,880],wait:[622],dial:[440,554],bye:[659,523]};
 pitches[type].forEach((hz,k)=>{
  const t=ac.currentTime+.145*k,g=ac.createGain(),o=ac.createOscillator();
  o.frequency.value=hz;g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(.075,t+.019);g.gain.exponentialRampToValueAtTime(.001,t+.33);
  o.connect(g);g.connect(ac.destination);o.start(t);o.stop(t+.34);activeTone.push(o);
  o.onended=()=>{o.disconnect();g.disconnect();activeTone=activeTone.filter(x=>x!==o)};
 });
}
function after(ms,fn){
 const s=seq;const timer=setTimeout(()=>{if(seq===s)fn()},ms);timers.push(timer);return timer;
}
function hush(){
 window.NicoleForest?.stop();
 recorded?.stop();reading=false;
 seq++;timers.forEach(clearTimeout);timers=[];closeMic();
 activeTone.forEach(o=>{try{o.stop()}catch{}});activeTone=[];
 if(playing){playing.onended=playing.onerror=null;playing.pause();playing.removeAttribute('src');playing.hidden=true;playing=null}
 if(currentUrl){URL.revokeObjectURL(currentUrl);currentUrl=null}
 if($('.caller .portrait'))$('.caller .portrait').style.visibility='';
 if($('#mic'))$('#mic').classList.remove('hearing');
}
function stop(s){if(s)s.getTracks().forEach(t=>t.stop())}
function closeCamera(){camSeq++;stop(cam);cam=null;const el=$('#mirror');if(el){el.srcObject=null;el.hidden=true}}
let originalType;
function sessionType(type){
 try{
  const a=window.navigator?.audioSession;if(!a)return;
  if(originalType===undefined)originalType=a.type;
  a.type=type;
 }catch{}
}
function leave(){
 window.NicoleWorlds?.leave();
 cancelHold();
 enabled=false;remote.offer("Ожидаем звонок");
 hush();closeMic();closeCamera();if(originalType!==undefined)sessionType(originalType);
 if(previewUrl){URL.revokeObjectURL(previewUrl);previewUrl=null}
 document.getElementById('status').textContent='';
}
function show(html){app.innerHTML=html;window.scrollTo(0,0)}
const U=window.NicoleDuet;
const Pond=window.NicolePond;
function drawPond(view,fx='',beat=0){
 const el=$('#pond11');if(!el)return;
 const html=view&&!paused?Pond.scene(who.id,view,fx,beat):'';
 el.innerHTML=html;$('.caller').classList.toggle('hasPond',!!html);
}
function playPond(cues,done){
 if(!cues.length)return done();
 const [cue,...rest]=cues,voice=Pond.speaker(who.id,cue.line);
 mood(voice===73||voice===83?'guestTalk':'talk');
 // Let the speaker and the animation start on the same beat, even on a cold download.
 const next=()=>{if(rest.length)after(210,()=>playPond(rest,done));else done()};
 const forest=window.NicoleForest,spec=forest?.select(cue);
 if(!spec){
  forest?.stop();
  return speak(cue.line,next,null,voice,()=>drawPond(cue.view,cue.fx,cue.beat));
 }
 const token=seq,pace=settings.pace;
 reading=true;$('#phrase').textContent=cue.line;
 let started=false,finished=false;
 function begin(){
  if(token!==seq||started||finished)return;
  started=true;forest.start($('.stage'),spec,pace);
 }
 function finish(){
  if(token!==seq||finished)return;
  finished=true;reading=false;next();
 }
 function silent(){begin();after(spec.seconds*1000/pace,finish)}
 if(!settings.volume)return silent();
 // If the concert pack is unavailable, keep the short original voice as a fallback.
 function fallback(){
  if(token!==seq||finished)return;
  if(started)return finish();
  begin();let voiceDone=false,sceneDone=false;
  speak(cue.line,()=>{voiceDone=true;if(sceneDone)finish()},null,voice);
  after(spec.seconds*1000/pace,()=>{sceneDone=true;if(voiceDone)finish()});
 }
 if(!recorded)return fallback();
 recorded.play(context(),94,spec.key,pace,begin,finish,fallback);
}
// Child taps are word models. Speech, explicit parent controls and the
// remote still route directly to answerAction, without playing a model.
let wordHint=-1;
const practiceWord=()=>game==='duet'&&turn?.pond&&!paused&&settings.practiceWords!==false&&
 (turn.number||['treats','style','garden','island','foam','sound','show','afterDance','afterHop','plan','finish'].includes(turn.step));
function previewWord(i,override){
 const choice=turn.options[i];
 if(!choice||phase!=='wait'||speechInFlight)return;
 const word=override||(['Споём','Песенка'].includes(choice.word)?'Петь':choice.word);
 resetStage();wordHint=i;repairCount=0;phase='hint';
 playPond([{line:word,view:duetState.pond}],wait);
}
function tryCard(i){
 if(!practiceWord()||adultOpen)return false;
 if(phase!=='wait'||!shown||speechInFlight)return true;
 if(confirmation==='pick'+i)return false;
 if(!enabled&&wordHint===i)return false;
 previewWord(i);return true;
}
function askPond(silent){
 const view=duetState.pond;
 turn=Pond.prompt(who.id,view);
 if(paused||silent)return wait();
 drawPond(view);playPond([{line:turn.line,view}],wait);
}
function respondPond(a){
 const result=Pond.move(who.id,duetState.pond,a);
 if(!result)return;
 if(/^pick[01]$|12/.test(a))remember();
 const {d,cues,quiet}=result;
 if(d.step==='sing'){
  duetState.pond=null;countVisit();idx=0;ask();return;
 }
 resetStage();phase='joy';
 const next=()=>{
  if(d.step==='done')return finishCall();
  duetState.pond=d;ask(!!quiet);
 };
 playPond(cues,()=>{if(cues.length)after(350,next);else next()});
}
function countVisit(){
 const visits=settings.duetVisits||[0,0,0];
 duetState.visit=visits[who.id]++;settings.duetVisits=visits;save();
}
let duetState=null;
function home(){
 if(!window.NicoleWorlds||typeof window.location==='undefined')return oldCalls();
 storyBook='';leave();phase='worlds';who=null;
 window.NicoleWorlds.map({show,home,icon,settings,save,context,notify,recognizer,remote,sessionType,
  allow:()=>{
   if(consent)return true;
   consent=confirm('Включить голосовое управление в этой вкладке? В трёх мирах микрофон слушает во время пауз, пока вы его не выключите или не покинете игру. Браузер может передавать речь для распознавания. Игра не сохраняет записи. Добавить вариант слова может только взрослый.');
   return consent;
  }
 });
}
function oldCalls(){
 storyBook='';leave();if(!remote.isHost())remote.close();phase='home';who=null;recorded?.warm(50);recorded?.warm(60);
 show('<div class="directory studio10"><nav><a href="./">'+icon('back')+'Сказки</a><div class="badge">Мир Николь</div>'+btn('parent','Родителям','parent','',true)+'</nav>'+
 btn('home','Три мира','back','',true)+'<header class="lead"><div><h1>Алло, Николь!</h1><p>Кому позвоним сегодня?</p></div></header>'+
 '<div class="friends">'+U.stories.map((s,i)=>'<button class="friend" style="--hue:'+all[i].color+';--delay:-'+i*.45+'s" data-do="duet'+i+'"><div class="frame">'+art.portrait(i)+'<span class="dial">'+icon('phone')+'</span></div><div class="title10"><b>'+all[i].name+'</b><small>'+(['Лодочка · Песенка','Лягушка · Песенка','Праздник · Песенка'][i]||s.title)+'</small></div></button>').join('')+'</div>'+
 '<footer>'+btn('archive','Все друзья и игры','stars','',true)+'<small>Версия 16.0</small></footer></div>');
}
function startDuet(){
 duetState={pond:Pond.initial(who.id),visit:0,level:settings.duetLevel??1,path:0,end:0,soft:false,hits:0,extra:'',lang:'ru-RU'};
 $('.conversation').classList.add('studioCall');
}
function duetVoice(line){return (U.songs.includes(line)?60:50)+who.id}
function singLines(lines,done){
 if(!lines.length)return done();
 const [line,...rest]=lines;
 speak(line,()=>{if(rest.length)after(190,()=>singLines(rest,done));else done()},null,duetVoice(line));
}
function askDuet(silent){
 if(duetState.pond)return askPond(silent);
 turn=U.turn(who.id,idx,duetState);
 if(silent||paused)return wait();
 mood('talk'+(idx===0?' wave':''));sceneProp();
 singLines([turn.lead,turn.line].filter(Boolean),wait);
}
function notes10(line,variant){
 const n=line.split('-').length;
 const notes=$('#notes');
 notes.innerHTML='<i>♪</i>'.repeat(n);
 const j=U.songs.indexOf(line);
 const dt=j>=16?790:(variant?[720,600,710,590]:[580,650,600,690])[(Math.floor(j/2)+who.id)%4];
 for(let k=0;k<n;k++)after(k*dt/settings.pace,()=>notes.children[k]?.classList.add('played'));
}
function respondDuet(a){
 if(duetState.pond)return respondPond(a);
 if(a.startsWith('aside10')||(a==='again10'&&!turn.song&&duetState.last)){
  resetStage();phase='talk';mood('talk');prop(turn.item,'sing');
  const tune=a==='again10'?duetState.last:a.slice(7);
  singLines([tune],()=>after(400,()=>singLines([turn.line],wait)));return;
 }
 if(a==='again10'||a==='greet'){
  resetStage();phase='talk';mood('talk wave');
  singLines([a==='greet'?U.hi:U.again,turn.line],wait);return;
 }
 if(!(/^pick[01]$/.test(a)&&turn.options[+a[4]])&&!(turn.song&&/^(hit10|part10[12]|echo10.+)$/.test(a)))return;
 remember();
 const res=U.advance(who.id,idx,duetState,turn,a);
 resetStage();phase='joy';mood(res.hit?'joy':'talk');prop(res.item,res.hit?'sing':'peek');
 if(res.hit)$('#notes').innerHTML='<i class="played">♥</i><i class="played">♫</i>';
 singLines(res.lines,()=>{
  after(330,()=>{if(res.next===7){
   if(who.id!==2)return finishCall();
   duetState.pond={...Pond.initial(2),step:'beat',food:0};ask();return;
  }idx=res.next;ask()});
 });
}

function archive(){
 storyBook="";
 leave();if(!remote.isHost())remote.close();phase='home';who=null;recorded?.warm(0);
 show('<div class="directory"><nav>'+btn('home','Песенки','back','',true)+'<div class="badge">Мир Николь</div>'+btn('parent','Родителям','parent','',true)+'</nav>'+
 btn('home','Три мира','back','',true)+'<header class="lead"><div><h1>Алло, Николь!</h1><p>Кому позвоним сегодня?</p></div><div class="voiceButtons">'+btn('check','Проверить голос','sound','testVoice',true)+btn('incoming','Кто мне звонит?','phone','primary',true)+'</div></header>'+
 '<div class="gameRow">'+suggested()+'<button class="choir" data-do="concert"><span>♫</span> Споём</button><button class="choir newGames" data-do="games"><span>🪄</span> Игры</button></div><div id="concertList" hidden></div><div class="friends">'+all.map(a=>'<button class="friend" style="--hue:'+a.color+';--delay:-'+a.id*.45+'s" data-do="dial'+a.id+'" aria-label="Позвонить · '+a.name+'"><div class="frame">'+art.portrait(a.id)+'<span class="dial">'+icon('video')+'</span></div><b>'+a.name+'</b></button>').join('')+'</div>'+
 '<div class="smallNote">'+icon('safe')+'Версия 16.0 · Микрофон и камера включаются только по вашему выбору</div></div>');
}
function caller(){
 return '<div class="caller">'+art.portrait(who.id)+'<video class="actorVideo" playsinline hidden></video><div class="prop"></div><div id="pond11"></div></div>';
}
function shell(cls,html){
 show('<div class="stage '+cls+'" style="--hue:'+who.color+'">'+art.scene(who.id)+html+'</div>');
}
function mood(cls){if($('.caller'))$('.caller').className='caller '+cls}
function prop(v,cls=''){
 const el=$('.prop');el.className='prop '+cls;
 if(v==='⚽')el.innerHTML='<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="46" fill="#fffdf4" stroke="#48547b" stroke-width="4"/><path d="M50 30 69 44 62 65H38L31 44ZM10 29 29 13 28 32 12 42ZM90 29 71 13 72 32 88 42ZM5 61 22 69 30 90 13 78ZM95 61 78 69 70 90 87 78ZM35 8 50 18 65 8ZM35 93 50 82 65 93Z" fill="#48547b"/><path d="M50 30V16M31 44 23 32M69 44 78 32M38 65 25 76M62 65 75 76" fill="none" stroke="#48547b" stroke-width="3"/></svg>';
 else el.textContent=v||'';
 const actor=$('.caller .portrait');
 actor.classList.toggle('peeking',!invite&&who.id===1&&phase==='talk'&&idx===0);
 actor.classList.toggle('flying',who.id===7&&phase==='joy'&&idx!==5);
}
function ring(i,incoming,goal=null,singing=false,play=''){
 startPlay=play;if(play==='duet'){recorded?.warm(94);recorded?.warm(50+i);recorded?.warm(60+i);if(i<2)recorded?.warm(70+i);recorded?.warm(73);recorded?.warm(80+i);recorded?.warm(83)}
 startSinging=singing;if(singing)recorded?.warm(22);
 startId=i;target=goal;
 leave();who=all[i];prev=i;phase='ring';context();recorded?.warm(i);
 shell('ring','<div class="ringlabel"><p>'+(incoming?'Тебе звонит':'Звоним…')+'</p><h2>'+who.name+'</h2><p>'+(target?'Игра вместе · '+target.phrase:startSinging?'Споём · '+M.pieces[i][0]:play==='duet'?(['Лодочка или песенка','Лягушка или песенка','Праздник или песенка'][i]||U.stories[i].title):V.deck[play]?.title||who.title)+'</p></div>'+caller()+
 '<div class="actions"><div>'+btn('home','Отмена','phone','round reject')+'<b>Отмена</b></div><div>'+btn('start','Начать разговор','phone','round accept')+'<b>'+(incoming?'Ответить':'Начать')+'</b></div></div>');
 function chime(){tone(incoming?'ring':'dial')}
 chime();
 if(incoming){after(2150,chime);after(4300,chime);after(29000,home)}

}
function start(){
 if(phase!=='ring'&&phase!=='end')return;
 leave();who=all[startId];if(target){target=P.plan(settings);who=all[target.id];startId=who.id}
 invite='';game=target?'lesson':startSinging?'song':startPlay;trail=[];topicsOpen=false;
 lastCmd='';adultOpen=!settings.child;repairCount=0;
 if(activity()?.group==='practice'){settings.sessions=(settings.sessions||0)+1;save()}
 idx=0;lastItem=null;context();actor=who.id;teaching=false;paused=false;lastAction='';turn=null;stack=[];repairUsed=false;
 enabled=!!(settings.voiceStart&&consent&&recognizer);
 shell('conversation','<div class="top"><div class="tag"><i></i>'+who.name+'</div><div class="row">'+btn('adult','Родителям · удерживать','parent','tool lock9')+btn('language','Язык микрофона',null,'tool lang')+btn('tray','Пульт','parent','tool')+btn('audio','Озвучка','sound','tool')+btn('cam','Моя камера','video','tool')+'</div></div><video autoplay muted playsinline id="mirror" hidden></video>'+
 caller()+'<div class="partner"></div><div class="weather" aria-hidden="true"></div><div id="notes" aria-hidden="true"></div><div id="frames"></div><div id="tray" hidden></div><div class="panel"><div id="phrase" aria-live="polite"></div><div id="guide"></div><div class="pick"></div></div>'+
 '<div class="actions">'+btn('replay','Повторить','repeat','round')+'<button id="mic" class="round" data-do="mic"></button>'+
 '<button data-do="no" class="round stopHand" aria-label="Стоп">✋</button>'+btn('end','Завершить звонок','phone','round reject')+'</div>'+
 '<div id="answerTools">'+btn('topics','Друзья','stars','',true)+btn('sing','♫ Споём')+btn('return','Вернуться','back','',true)+btn('show','Картинки')+btn('model','Послушать','sound','',true)+btn('demo','Вместе')+btn('teach','Научи Ася')+btn('undo','Назад')+'</div>');
 if(game==='duet')startDuet();
 updateChild();ask();
}
function updateTools(){
 const b=$('#mic');if(!b)return;
 b.innerHTML=icon(enabled?'mic':'mute');b.classList.toggle('on',enabled);b.classList.toggle('off',!enabled);
 b.title=enabled?'Выключить микрофон':'Включить микрофон';b.setAttribute('aria-label',b.title);b.setAttribute('aria-pressed',String(enabled));
 for(const [k,val] of [['cam',!!cam],['audio',settings.volume]]){
  const button=$('[data-do="'+k+'"]');button.classList.toggle('active',val);button.setAttribute('aria-pressed',val);
  if(k==='audio'){button.setAttribute('aria-label',val?'Выключить звук':'Включить звук');button.innerHTML=icon('sound')+(val?'':'Вкл');button.classList.toggle('silenced',!val)}
 }
 $('[data-do="undo"]').hidden=!stack.length;
 showLanguage();
 $('[data-do="topics"]').hidden=paused||game==='duet';
 $('[data-do="sing"]').hidden=paused||!!invite||game==='song'||game==='duet';
 $('[data-do="return"]').hidden=paused||(!trail.length&&!invite);
 $('[data-do="teach"]').hidden=who.id!==0||!!game||!!invite||paused;
 $('[data-do="demo"]').hidden=!canShowDemo();
 $('[data-do="tray"]').disabled=phase!=='wait';
 $('[data-do="model"]').hidden=phase!=='wait';
 if($('[data-do="teach"]'))$('[data-do="teach"]').textContent=teaching?'К игре':'Научи Ася';
}
async function openCamera(){
 if(cam){closeCamera();updateTools();return}
 const r=++camSeq;
 try{
  const s=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user'},audio:false});
  if(r!==camSeq){stop(s);return}
  cam=s;const el=$('#mirror');el.srcObject=s;el.muted=true;el.hidden=false;await el.play();
  if(r!==camSeq)return;
  s.getVideoTracks()[0].onended=()=>{if(r===camSeq){closeCamera();updateTools()}};
 }catch{if(r===camSeq){closeCamera();notify('Камера недоступна. Игра продолжается без неё.')}}
 updateTools();
}
const D=window.NicoleDialogue, W=window.NicoleWords, remote=window.NicoleRemote;
const recognizer=window.SpeechRecognition||window.webkitSpeechRecognition;
let listening=null,enabled=false,consent=false,paused=false,shown=false,stack=[],teaching=false,lastAction,repairUsed=false;
let actor=0,openTray=false,attempted=false,recMessage='',confirmation='',micTimer;
const P=window.NicolePlan,M=window.NicoleMusic;
const V=window.NicolePlay;
let askedBall=false,startPlay='',lastCmd='',adultOpen=false,heldOpen=false,hold=0,repairCount=0,storyBook='';
const activity=()=>V.deck[game];
function picksToday(){
 const list=Array.isArray(settings.daily)?settings.daily.filter(n=>Number.isInteger(n)&&V.goals[n]):[];
 return list.length===3&&new Set(list).size===3?list:[0,5,4]
}
function pickHero(){
 const n=settings.sessions||0;
 return (Math.floor(n/3)+n%3)%3;
}
function dailyPanel(){
 const panel=$('#daily');
 if(!panel)return;
 const list=picksToday();
 panel.innerHTML=list.map((n,j)=>'<label class="split">Слово '+(j+1)+'<select data-daily="'+j+'">'+options(V.goals.map((v,k)=>[k,v.family+' · '+v.w]),n)+'</select></label>').join('')+
 '<div class="dailyButtons">'+list.map(n=>btn('play-'+V.goals[n].key,V.goals[n].pic+' '+V.goals[n].w)).join('')+'</div>';
}
function choosePlay(group){
 const items=Object.values(V.deck).filter(d=>d.group===group);
 const daily=picksToday().map(i=>V.goals[i].key);
 if(group==='practice')items.sort((a,b)=>Number(daily.includes(b.key))-Number(daily.includes(a.key)));
 const back=group?btn('games','К играм','back','',true):btn('home','К друзьям','back','',true);
 const tile=(key,title,pic,id)=>{
  const figure=id===undefined?'':art.portrait(id);
  return '<button data-do="'+key+'" class="playCard" style="--wash:'+(all[id]?.color||'#e4f6fd')+'"><span>'+figure+'<i>'+pic+'</i></span><b>'+title+'</b></button>';
 };
 const body=group?items.map(d=>tile('play-'+d.key,(group==='practice'&&daily.includes(d.key)?'★ ':'')+d.title,d.pic,group==='practice'?pickHero():d.id)).join(''):
 Object.entries(V.groups).map(([k,title],j)=>tile('set-'+k,title,V.badges[j],[0,5,2,7,1,3][j])).join('');
 show('<div class="directory playRoom"><nav>'+back+'<h2>'+(V.groups[group]||'Во что играем?')+'</h2>'+btn('home','К звонкам','phone')+'</nav><div class="playGrid '+(group?'':'sets')+'">'+body+'</div></div>');
}
function playNow(k){
 const d=V.deck[k];if(!d)return;
 ring(d.group==='practice'?pickHero():d.id,false,null,false,k)
}
function updateChild(){
 const stage=$('.conversation');if(!stage)return;
 stage.classList.toggle('kid',!adultOpen);
 const lock=$('[data-do="adult"]');
 lock.setAttribute('aria-expanded',String(adultOpen));
 lock.innerHTML=icon(adultOpen?'back':'parent');
 lock.title=adultOpen?'Детский экран':'Удерживайте 1,2 секунды для настроек';
}
function switchTools(){
 if(!$('.conversation'))return;
 adultOpen=!adultOpen;
 if(!adultOpen&&(topicsOpen||openTray)){topicsOpen=openTray=false;resetAnswer();drawAnswers();if(enabled)listen()}
 updateChild()
}
let hintHeld=false;
function cancelHold(){clearTimeout(hold);hold=0}
app.addEventListener('pointerdown',e=>{
 hintHeld=false;
 const tile=e.target.closest('button.tile');
 if(tile&&!adultOpen&&phase==='wait'){
  cancelHold();
  const turnId=seq;
  hold=setTimeout(()=>{
   hold=0;
   if(turnId!==seq||phase!=='wait'||!tile.isConnected)return;
   hintHeld=true;
   const i=Number(tile.dataset.do.slice(-1));
   if(practiceWord())previewWord(i);else model(i)
  },630);
  return
 }
 if(e.target.closest('[data-do="adult"]')&&adultOpen)heldOpen=false;
 if(e.target.closest('[data-do="adult"]')&&!adultOpen){
  cancelHold();heldOpen=false;hold=setTimeout(()=>{hold=0;heldOpen=true;switchTools()},1200)
 }
});
for(const event of ['pointerup','pointercancel','pointerleave'])app.addEventListener(event,cancelHold);
app.addEventListener('contextmenu',e=>{if(e.target.closest('[data-do="adult"],button.tile'))e.preventDefault()});
function storyStrip(){
 const strip=$('#frames');
 strip.innerHTML='';
 if(paused||invite||!turn.frames)return;
 strip.innerHTML=turn.frames.map(([pic,w],i)=>'<div class="frame9 '+(i===idx?'now':i<idx?'past':'future')+'">'+art.portrait(who.id)+'<i>'+pic+'</i><b>'+w+'</b></div>').join('')
}
function specialAnswer(raw){
 const x=W.norm(raw);
 if(!x||/\d/.test(raw))return '';
 const is=pattern=>V.exact(x,pattern);
 const choose=w=>{const n=turn.options.findIndex(o=>o.word===w);return n<0?'':'pick'+n};
 const local=!paused&&!invite&&activity()?V.local(turn,x,lastCmd):'';
 if(local)return local;
 if(!paused&&!invite&&activity()?.group==='echo'&&idx<3){
  const next=V.echoes.find(([id,pic,w,alias])=>id!==who.id&&is(w+'|'+alias));
  if(next)return 'imitate'+next[0];
 }
 if(is('неа|не хочу больше|больше не хочу|я не хочу|не дам|не хочу играть больше|не буду больше|не хочу мяч|не хочу яблоко|не хочу грушу|не сейчас|нельзя|не хочу это|нет не надо|не надо пожалуйста|не хочу так|не надо так|хватит уже|не буду|nein papa|nein mama|nein danke schön|lieber nicht|no thank you'))return !paused&&choose('Нет')||'no';
 if(paused)return '';
 if(is('ага|да да|ага да|угу|конечно|ja klar|да папа|папа да|мама да|да мама|да зайчик|да хочу|давай да|ja bitte|ja gerne|да еще раз|еще да|хочу еще раз'))return choose('Да')||choose('Ещё')||(/Дашь/.test(turn.line)?choose('На'):'');
 if(invite)return '';
 if(!game&&!teaching){
  if(who.id===6&&idx===3&&is('спрячь еще|спрячь еще раз'))return choose('Ещё');

 }
 if(turn.tune===0&&W.norm(M.pieces[who.id][1])===x)return 'verse';
 if(turn.tune!==undefined)return '';
 if(is('ку ку|куку|вот я|тут я|вот я тут|да я тут|я вот тут|я здесь|я тут|ку ку я тут|hier bin ich|da bin ich')&&choose('Тут'))return choose('Тут');
 if(choose('Можно?')&&is('можно мне|можно мне тоже|можно я|можно поиграть|можно играть|можно с вами играть|а можно|можно нам|я тоже хочу|ich auch|darf ich mitspielen|can i play'))return choose('Можно?');
 if(!game&&!teaching&&who.id===5&&idx===2&&is('я|тоже|я тоже|играть|хочу играть|хочу|да|мне тоже|давай|me too'))return 'pick0';
 if(choose('Я')&&is('я я|мне тоже|тоже|я хочу тоже|ich auch|я сам|я сама|я помогу'))return choose('Я');
 if(choose('На')&&(/Дашь/.test(turn.line)||object(turn.item)==='🍃')&&is('да|да дам|дам|да на|на тебе|конечно|держи пожалуйста|ja|yes|ага|хорошо'))return choose('На');
 if(object(turn.item)==='🍃'&&choose('На')&&is('листик|лист|вот лист|на лист|держи лист|помогу|на вот|помоги'))return choose('На');
 if(object(turn.item)==='🍐'&&choose('На')&&is('на грушу|на груша|на кусочек|держи грушу'))return choose('На');
 if(object(turn.item)==='🍎'&&choose('На')&&is('на яблоко|держи яблоко|на кусочек|яблочко'))return choose('На');
 if(choose('Ля-ля')&&is('ля|ля ля|ля ля ля|ляля|ляляля|ла ла|ла ла ла|я я я'))return choose('Ля-ля');
 if(choose('Пой')&&is('ля|ля ля|ля ля ля|ляля|ла ла|спеть|песенку|давай споем|sing a song'))return choose('Пой');
 if(choose('Обними')&&is('обнять мишку|обними мишку|пожалей|обнять его|обнять меня'))return choose('Обними');
 if(choose('Смотри')&&is('я|я тоже|вот|я лечу|лечу|и я|так|вот так|смотри как'))return choose('Смотри');
 if(choose('Яблоко')&&choose('Грушу')&&is('ням|ням ням|нямням|дай|да|хочу|это|ам|еще|оба|и то и то'))return 'clarify';
 if(choose('Яблоко')&&choose('Мяч')&&is('ням|ням ням|нямням|яблочко|ам'))return choose('Яблоко');
 if(object(turn.item)==='⚽'){
  if(choose('Дай')&&is('дай мне мячик|дай пожалуйста мяч|мяч дай|мячик дай|хочу|я|я хочу|а мне|дай мне пожалуйста|сюда|давай мяч|дай пожалуйста мячик|gib mir bitte den ball|мне мяч|я хочу мячик')||who.id===0&&choose('Дай')&&is('ась дай|зайчик дай'))return choose('Дай');
  if(choose('Я')&&is('дай мяч|дай мячик|дай|я хочу мяч|мне мяч|я мяч'))return choose('Я');
  if(is('мяч|мячик|ball|бол|бал')&&(choose('Дай')||choose('Я')))return 'ballHere';
 }
 if(choose('Дай')&&object(turn.item)==='🍎'&&is('яблоко|яблочко|ням ням|ням|дай мне яблоко|дай яблочко|apfel'))return choose('Дай');
 if(choose('Стой')&&is('замри|стоп аф|стой аф|аф стой|подожди|стой стой'))return choose('Стой');
 if(choose('Иди')&&is('сюда|иди ко мне|аф иди|иди аф'))return choose('Иди');
 return '';
}

let startSinging=false;
function concert(){
 const box=$('#concertList');
 box.hidden=!box.hidden;
 if(!box.hidden){
  recorded?.warm(22);
  box.innerHTML='<div class="concertTitle"><h2>С кем споём?</h2>'+btn('closeConcert','Закрыть','back','',true)+'</div><div class="topicGrid">'+all.map(c=>'<button data-do="tune'+c.id+'" aria-label="'+c.name+' · '+M.pieces[c.id][0]+'">'+art.portrait(c.id)+'<b>'+M.pieces[c.id][0]+'</b></button>').join('')+'</div><h2 class="songHeading">Слог, слово, фраза</h2><div class="topicGrid">'+V.songs.map(([id,tune,w,phrase])=>'<button data-do="play-melody'+id+'">'+art.portrait(id)+'<b>'+phrase+'</b></button>').join('')+'</div>';
 }
}
function singNow(){
 if(phase==='hint'){hush();phase='wait'}
 if(phase!=='wait'||paused||invite||game==='song')return;
 remember();trail.push(state());if(trail.length>8)trail.shift();
 game='song';teaching=false;lastItem=null;lastAction='';idx=0;repairUsed=false;ask();
}
function beat(){
 const el=$('#notes');
 el.innerHTML='<i>♪</i><i>♫</i><i>♪</i>';
 for(let j=0;j<3;j++)after((75+j*575)/settings.pace,()=>{
  const note=el.children[j];if(note)note.classList.add('played');
 });
}

let target=null,game='',invite='',trail=[],topicsOpen=false,startId=0;
const current=()=>teaching?D.teach:activity()?activity().turns:game==='song'?M.turns(who.id):game==='lesson'?P.lesson(target.key,target.n):P.games[game]||who.turns;
const inputMenu=()=>paused?[{word:'Играть',item:'▶️'},{word:'Пока',item:'👋'}]:turn.options;
const object=x=>x==='*'?lastItem:x;
const longWord=w=>game==='duet'?w:!paused&&!invite&&activity()?(turn?.goal?.w===w&&settings.mode!=='simple'&&(settings.mode==='phrase'||settings.words[w]?.level>=3)?turn.goal.phrase:w):!paused&&turn?.tune!==undefined?w:P.cue(settings,w,{target,object:object(turn?.item),person:who.id,game:invite||teaching?'':game,step:idx});
const topicButton=k=>{
 const [i,emoji,,name]=P.topics[k];
 return '<button data-do="act-'+k+'" aria-label="'+name+'">'+(i===null||k==='eat'?'<span>'+emoji+'</span>':art.portrait(i))+'<b>'+name+'</b></button>';
};
function topicTray(){
 const keys=['moo','meow','bark','rabbit','worm','chick','owl','bird','dad','mom','ball','eat','rain','song'];
 return '<div class="topicGrid">'+keys.filter(k=>P.topics[k][0]!==who.id||k==='eat').map(topicButton).join('')+'</div>'+btn('closeTopics','Закрыть');
}
function showTopics(){
 if(phase==='hint'){hush();phase='wait';$('#phrase').textContent=turn.line}
 if(phase!=='wait'||paused)return;
 topicsOpen=!topicsOpen;openTray=false;resetAnswer();drawAnswers();guide();updateTools();
 if(!topicsOpen&&enabled)listen();
}
function pictureTime(){return settings.thinkMs??8000}
function restoreHero(id){
 if(id!==who.id){
  who=all[id];recorded?.warm(id);
  $('.stage').style.setProperty('--hue',who.color);
  $('.land').outerHTML=art.scene(id);
  selectActor(id);
 }
}
function state(){
 return {id:who.id,idx,lastItem,paused,lastAction,teaching,game,invite,lastCmd,duet:duetState&&{...duetState}};
}
function restore(s){
 restoreHero(s.id);duetState=s.duet;
 ({idx,lastItem,paused,lastAction,teaching,game,invite,lastCmd}=s);
 repairUsed=false;
}
function propose(key){
 if(phase!=='wait'||paused||!Object.hasOwn(P.topics,key))return;
 const [id,item]=P.topics[key];
 if(id===who.id&&key!=='eat'){
  aside(P.own[id],item,'wave');return;
 }
 if(!invite)remember();
 invite=key;repairUsed=false;ask();
}
function join(){
 const key=invite;if(!key)return;
 const [id]=P.topics[key];
 invite='';
 trail.push(state());if(trail.length>8)trail.shift();
 if(id!==null)restoreHero(id);
 game=id===null?key:'';
 teaching=false;lastAction='';paused=false;lastItem=null;
 idx=key==='eat'?1:0;repairUsed=false;
 ask();
}
function returnToFriend(){
 if(phase!=='wait'||paused)return;
 if(invite){decline();return}
 if(!trail.length)return;
 const s=trail.pop();restore(s);
 stack=[];ask();
}
function decline(){
 if(!invite)return;
 invite='';turn=current()[idx];repairUsed=false;
 aside('Хорошо, не будем.',object(turn.item),'shake');
}
function visit(){
 if(!invite)return;
 const [id]=P.topics[invite];
 if(id===null||id===who.id)return;
 $('.partner').innerHTML=art.portrait(id);
 $('.stage').classList.add('visit');
}
function canShowDemo(){return !paused&&!teaching&&!invite&&!game}
function noteWord(w,level){
 const old=settings.words[w]||{},first=old.first||{},now=Date.now();
 if(old.level&&old.at)first[old.level]??=old.at;
 if(level)first[level]??=now;
 settings.words[w]={level,first,at:now};save();
}
function suggested(){
 if(!settings.focus){
  const n=picksToday()[(settings.sessions||0)%3],g=V.goals[n],id=pickHero();
  return '<button class="today" data-do="play-'+g.key+'"><span class="mini">'+art.portrait(id)+'</span><span class="todayText"><small>Мои слова · '+all[id].name+'</small><strong>'+g.w+'</strong></span><span class="todayIcon">'+g.pic+'</span>'+icon('next')+'</button>';
 }
 const p=P.plan(settings);
 return '<button class="today" data-do="lesson" aria-label="Игра вместе · '+p.phrase+'"><span class="mini">'+art.portrait(p.id)+'</span><span class="todayText"><small>Игра вместе · '+all[p.id].name+'</small><strong>'+p.phrase+'</strong></span><span class="todayIcon">'+p.item+'</span>'+icon('next')+'</button>';
}
function planPanel(){
 const p=P.plan(settings);
 const levels=['Пока без отметки','Понимает','С подсказкой','Говорит сама','Сама вне игры'];
 const rows=p.steps.map((w,i)=>{
  const d=settings.words[w]||{},first=d.first?.[d.level]||d.at;
  return '<label class="step '+(p.n===i?'current':'')+'"><i>'+(d.level>=3?'✓':i+1)+'</i><span>'+w+(first&&d.level?'<small>'+dateStr(first)+'</small>':'')+'</span><select data-goal="'+i+'" aria-label="Наблюдение · '+w+'">'+options(levels.map((x,i)=>[i,x]),d.level||0)+'</select></label>';
 }).join('');
 $('#program').innerHTML='<div class="goals">'+P.keys.map((k,i)=>'<button class="'+(k===p.key?'selected':'')+'" data-do="goal'+i+'" aria-pressed="'+(k===p.key)+'">'+k+'</button>').join('')+'</div>'+
  '<p>'+(p.complete?'Все пять фраз отмечены. Можно повторить или выбрать другую игру.':'Сейчас пробуем <b>«'+p.phrase+'»</b>')+'</p>'+rows+
  '<p>'+p.tip+'</p><div class="row">'+btn('lesson','Начать игру','phone','',true)+btn('autoPlan',settings.focus?'Вернуть автоподбор':'Автоподбор включён')+'</div>';
}
const micLang=()=>game==='duet'?duetState.lang:settings.lang;
function showLanguage(){
 const el=$('[data-do="language"]');
 el.textContent=micLang().slice(0,2).toUpperCase();el.title='Язык микрофона · '+el.textContent;
}
function cycleLanguage(){
 const langs=['de-DE','ru-RU','en-US'];
 const lang=langs[(langs.indexOf(micLang())+1)%langs.length];
 if(game==='duet')duetState.lang=lang;else{settings.lang=lang;save()}showLanguage();
 resetAnswer();
 notify('Микрофон · '+({'de-DE':'немецкий','ru-RU':'русский','en-US':'английский'})[micLang()]);
 if(phase==='wait'){drawAnswers();guide();if(enabled)listen()}
}

let speechInFlight=false,waitToken=0,relisten=0,micFaults=0;
const stopRetry=()=>{clearTimeout(relisten);relisten=0};
function rearm(ms=420){
 stopRetry();
 const token=seq,pass=waitToken;
 relisten=setTimeout(()=>{
  if(token!==seq||pass!==waitToken||!enabled||phase!=='wait'||listening||reading)return;
  attempted=false;listen();
 },ms);
}
function confirmChoice(answer){
 const n=/^pick[01]$/.test(answer)?Number(answer[4]):-1;
 const option=n>=0?inputMenu()[n]:null;
 const candidate=option?.word||P.topics[answer]?.[2]||(turn.song?turn.line:'');
 const word=window.NicoleCast?.source(10,candidate)!=null?candidate:'Покажи мне, пожалуйста.';
 confirmation=answer;waitToken++;stopRetry();
 recMessage='Верно? Скажи «да» или «нет»';reveal();guide();
 speak(word,()=>{
  if(phase!=='wait'||confirmation!==answer)return;
  $('#phrase').textContent=word.replace(/[.!?…]+$/,'')+'?';
  guide();rearm(220);
 },null,10);
}
function rejectChoice(){
 hush();resetAnswer();shown=false;drawAnswers();wait();if(!enabled)reveal();
}

const thinking=()=>game==='duet'&&!paused&&!shown&&!confirmation&&phase==='wait';
function closeMic(){
 stopRetry();speechInFlight=false;
 const old=listening;listening=null;clearTimeout(micTimer);
 if(old){old.onspeechstart=old.onspeechend=old.onresult=old.onend=old.onerror=old.onnomatch=old.onstart=null;try{old.abort()}catch{}}
 if($('#mic'))$('#mic').classList.remove('hearing');
}
function resetAnswer(){
 closeMic();recMessage='';confirmation='';attempted=false;
}
function toggleMic(){
 if(phase==='hint'){ask(true);reveal()}
 if(openTray||topicsOpen){openTray=topicsOpen=false;drawAnswers()}
 if(!recognizer){notify('В этом браузере нет распознавания речи. Выберите картинку или пульт.');reveal();return}
 if(enabled&&phase==='wait'){enabled=false;settings.voiceStart=false;save();closeMic();recMessage='Микрофон выключен';reveal();guide();updateTools();return}
 if(enabled&&phase!=='wait'){enabled=false;settings.voiceStart=false;save();updateTools();return}
 if(!consent){
  if(!confirm('Включить распознавание речи в этой вкладке? Браузер может передавать голос своей службе распознавания. Игра не сохраняет звук или расшифровки. В паузах микрофон снова включается после тишины, пока вы не выключите его или не закончите звонок. Язык можно выбрать в разделе «Родителям».'))return;
  consent=true;
 }
 enabled=true;resetAnswer();context();updateTools();
 if(phase==='wait'){if(shown)drawAnswers();listen()}else notify('Микрофон включится после реплики.');
}
function listen(){
 if(!enabled||!consent||!recognizer||listening||reading||phase!=='wait'||document.hidden||openTray||topicsOpen||attempted)return;
 attempted=true;sessionType('auto');
 const token=seq;
 function failed(message,kind='error'){
  if(token!==seq||phase!=='wait')return;
  closeMic();recMessage=message;
  if(kind==='quiet')micFaults=0;
  if(kind==='denied'||(kind==='error'&&++micFaults>=3)){
   enabled=false;confirmation='';reveal();
  }else rearm(kind==='quiet'?400:850);
  updateTools();guide();
 }
 try{
  const r=listening=new recognizer();r.lang=micLang();r.interimResults=false;r.continuous=false;r.maxAlternatives=1;
  const valid=()=>token===seq&&phase==='wait'&&listening===r;
  function watchdog(ms){
   clearTimeout(micTimer);
   micTimer=setTimeout(()=>{if(valid())failed('Слушаю ещё раз…','quiet')},ms);
  }
  r.onspeechstart=()=>{if(valid()){speechInFlight=true;watchdog(20000)}};
  r.onspeechend=()=>{if(valid()){watchdog(4500);recMessage='Секундочку…';guide()}};

  r.onstart=()=>{if(valid()){recMessage=confirmation?'Верно? Скажи «да» или «нет»':'Слушаю…';guide();$('#mic').classList.add('hearing')}};
  r.onresult=e=>{
   if(!valid())return;
   const result=e.results[e.resultIndex||0];if(!result?.isFinal)return;
   const alt=result[0],raw=alt?.transcript||'';
   micFaults=0;
   const answer=interpret(raw);
   closeMic();updateTools();
   if(confirmation){
    const text=W.norm(raw);
    if(V.exact(text,'стоп|стой|хватит|stop|пауза'))return answerAction('no');
    if(V.exact(text,'пока|пока пока|все|tschüss|tschuss|bye|goodbye'))return goodbye();
    if(V.exact(text,'нет|неа|не так|не надо|не хочу|nein|no'))return rejectChoice();
    if(V.exact(text,'да|ага|угу|верно|давай|ja|yes')||answer===confirmation)return answerAction('confirmWord');
    if(!answer){rearm();return}
    confirmation='';
   }
   if(practiceWord()&&/^(ля|ла|la)([ .,!-]*(ля|ла|la)){0,2}[.!]*$/i.test(raw.trim())){
    const index=turn.options.findIndex(o=>o.item==='music');
    if(index>=0){previewWord(index,'Петь');return}
   }
   if(!answer){
    if(game==='duet'&&!paused){
     recMessage='Я жду. Можно попробовать ещё раз.';guide();
     rearm()
     return;
    }
    recMessage='Я слушаю. Можно повторить.';guide();rearm();
    return;
   }
   if(['no','bye','done'].includes(answer))return answerAction(answer);
   if(settings.verify||!Number.isFinite(alt.confidence)||alt.confidence<.67){
    confirmChoice(answer);return;
   }
   answerAction(answer);
  };
  r.onnomatch=()=>{if(valid())failed('Слушаю ещё раз…','quiet')};
  r.onerror=e=>{
   if(!valid())return;
   const denied=['not-allowed','service-not-allowed','language-not-supported','audio-capture'].includes(e.error);
   failed(denied?'Речь недоступна. Можно показать.':'Пробую ещё раз…',denied?'denied':e.error==='no-speech'?'quiet':'error');
  };
  r.onend=()=>{if(valid())failed('Слушаю ещё раз…','quiet')};
  watchdog(15500);
  recMessage='Включаю микрофон…';updateTools();guide();r.start();
 }catch{failed('Микрофон недоступен. Можно показать.')}
}
function interpret(raw){
 // Strip only a matching name, and only in that animal's story.
 if(!paused&&!game&&!teaching&&!invite&&(who.id===6||who.id===7)){
  const name=who.id===6?'(?:совушка|сова|совка)':'(?:птичка тяп тяп|тяп тяп|птичка|птица)';
  const words=W.norm(raw);
  if(who.id===6&&idx===0&&/^(угу|у у|у у у|ух ух|совушка|сова)$/.test(words))return 'pick0';
  if(who.id===7&&idx===0&&/^(лети|полетели|давай летать|летим|тяп тяп лети)$/.test(words))return 'pick0';
  const short=words.replace(new RegExp('^'+name+' | '+name+'$','g'),'');
  if(short&&short!==words)raw=short;
  if(who.id===7&&idx===3&&/^еще( раз)?$/.test(short))return 'pick0';
  if(who.id===7&&idx===5&&/^(я хочу петь|я пою|я буду|я спою)$/.test(short))return 'pick0';
  if(who.id===7&&idx===6&&/^(спой|ты пой|пой ты|ты)$/.test(short))return 'pick1';
  if(who.id===7&&idx===5&&/^(пой|петь|спой|ты пой|тяп тяп)$/.test(short))return 'pick1';
 }
 if(!paused&&!game&&!teaching&&!invite&&who.id===6){
  const words=W.norm(raw);
  if((/звезд/.test(words)&&lastItem==='🌙'||/лун/.test(words)&&lastItem==='⭐')&&[2,4].includes(idx))return '';
 }
 if(game==='duet'&&!paused)return turn.pond?Pond.match(raw,turn,duetState.pond):U.match(raw,turn);
 if(!paused&&!invite&&askedBall&&object(turn.item)==='⚽'&&V.exact(W.norm(raw),'да|ага|хочу|угу|ja|yes')&&turn.options.some(o=>o.word==='Дай'||o.word==='Я'))return 'pick0';
 const special=specialAnswer(raw);
 if(special)return special;
 if(!paused&&turn.tune!==undefined&&M.accepts(raw,who.id,turn.tune))return 'pick0';
 const options=inputMenu();
 if(!paused&&!invite&&activity()&&turn.verse!==undefined&&V.exact(W.norm(raw),'нет|стоп|не хочу|хватит|nein|no|stop'))return 'no';
 let a=P.match(raw,{options,paused,object:object(turn.item),person:who.id,aliases:settings.aliases,cues:options.map(o=>longWord(o.word))});
 if(a==='back'&&(!trail.length&&!invite||paused))return '';
 if(a==='no'&&!paused&&turn.options[1]?.word==='Нет')return 'pick1';
 if(a==='done'&&!paused&&turn.options[1]?.word==='Всё')return 'pick1';
 if(paused&&a==='resume')a='pick0';
 if(paused&&a==='bye')a='pick1';
 if(a==='resume'&&!paused)return '';
 return a;
}
function selectActor(id){
 if(actor!==id){
  $('.caller .portrait').outerHTML=art.portrait(id);actor=id;
 }
 $('.tag').innerHTML='<i></i>'+all[id].name;
}
function controls(){
 const picks=inputMenu().map((o,i)=>['pick'+i,o.word]);
 if(game==='duet')return [...picks,...(!paused&&turn.song?[['hit10','Слышал всю песенку'],['part101','Слышал начало']]:[]),['no','Стоп'],['bye','Пока'],['replay','Повторить'],...(stack.length?[['undo','Назад']]:[])];
 const extras=Object.entries(D.social).filter(([id,v])=>!picks.some(([,label])=>label===v[1])&&id!=='resume').map(([id,v])=>[id,v[1]]);
 const more=Object.entries(P.topics).filter(([key])=>!Object.hasOwn(D.social,key)).map(([k,v])=>[k,v[3]]);
 return [...picks,...(paused?[]:[...extras,...more]),['replay','Повторить'],...(canShowDemo()?[['demo','Показать вдвоём']]:[]),...(!paused&&(trail.length||invite)?[['back','Вернуться']]:[]),...(stack.length?[['undo','Шаг назад']]:[])];
}
function share(){remote.offer(who.name+' · '+(paused?'Пауза':turn.line),controls())}
function gesture(w){
 const chest=w==='Я'||w==='Я тоже',here=w==='Тут';
 if(!chest&&!here)return '';
 const child='<circle cx="70" cy="39" r="28" fill="#ffce96"/><path d="M43 40Q30 8 68 6T99 40Q85 22 77 19Q54 41 43 40" fill="#74412d"/><path d="M35 105Q33 65 70 65T105 105" fill="#268f88"/><g fill="#4a2d33"><circle cx="61" cy="42" r="3"/><circle cx="80" cy="42" r="3"/></g><path d="M64 52q6 7 13 0" fill="none" stroke="#ad514a" stroke-width="3" stroke-linecap="round"/>';
 const mark=chest?'<path class="lift" d="M36 91q12 11 22-5l11-6" fill="none" stroke="#ffce96" stroke-width="12" stroke-linecap="round"/><circle cx="70" cy="79" r="10" stroke="#fff" stroke-width="3" fill="none"/>':'<ellipse cx="70" cy="101" rx="51" ry="6" fill="#b9a2d9"/><g transform="translate(0 0) scale(.86)">'+child+'</g><path class="lift" d="M111 37v38m-13-12 13 14 13-14" stroke="#7149ae" stroke-width="10" stroke-linejoin="round" stroke-linecap="round" fill="none"/>';
 return '<svg class="gesture" viewBox="0 0 140 110" aria-hidden="true">'+(chest?child:'')+mark+'</svg>';
}
function picture(o,i){
 const w=o.word,kind=({'Да':'yes','Нет':'no','Стой':'no','Всё':'done','Ещё':'more','Пока':'bye','Играть':'yes'})[w]||'item';
 let pic=object(o.item);
 pic=turn.pond&&!paused?Pond.icon(pic):gesture(w)||pic;
 if(w==='Пока'||w==='Привет')pic='👋';
 if(turn.commands&&['Прыгай','Беги','Лети','Спи','Вставай','Спрячься','Вылезай','Выше','Сядь','Иди'].includes(w)){
  pic='<i class="actionPreview a'+o.act+'">'+art.portrait(who.id)+'</i><em>'+o.item+'</em>';
 }
 if(kind==='yes'||kind==='no')pic=(turn.pond&&!paused?Pond.icon('guest'):art.portrait(who.id))+'<em>'+(kind==='yes'?'👍':'✋')+'</em>';
 if(kind==='more')pic='<b>'+pic+'</b>'+icon('repeat');
 if(kind==='done')pic='👐';
 if(w==='В яблоко')pic='🍎';
 const cue=confirmation==='pick'+i||wordHint===i&&!confirmation?' voiceCue':'';
 return '<div class="choice '+kind+'"><button aria-label="'+w+'" class="tile'+cue+'" data-do="pick'+i+'"><span>'+pic+'</span><strong>'+longWord(w)+'</strong></button>'+
 '<button class="hear" data-do="hear'+i+'" aria-label="Послушать · '+w+'">'+icon('sound')+'</button></div>';
}
function drawAnswers(){
 if(phase!=='wait')return;
 const list=inputMenu();
 if(confirmation){
  $('.pick').innerHTML='<div class="choice"><button class="tile agree16" data-do="confirmWord" aria-label="Да"><span>👍</span><strong>Да</strong></button></div>'+
   '<div class="choice"><button class="tile deny16" data-do="retry" aria-label="Нет"><span>🙅</span><strong>Нет</strong></button></div>';
  $('#tray').hidden=true;return;
 }
 $('.pick').innerHTML=
  shown?list.map(picture).join(''):thinking()?'<div class="listen12" aria-hidden="true">'+(wordHint>=0?'<span class="sample13">'+Pond.icon(turn.options[wordHint].item)+'</span>':'')+'<span>👂</span><i></i><i></i><i></i></div>':'';
 $('#tray').hidden=!openTray&&!topicsOpen;
 $('#tray').classList.toggle('topicTray',topicsOpen);
 if(topicsOpen)$('#tray').innerHTML=topicTray();
 if(openTray)$('#tray').innerHTML=controls().map(([id,label])=>btn('act-'+id,label)).join('');
}
function reveal(){if(phase==='wait'){shown=true;drawAnswers()}}
function guide(){
 if(phase!=='wait')return;
 if(confirmation){$('#guide').textContent='Верно? Скажи «да» или «нет»';return}
 if(thinking()){
  $('#guide').textContent=listening?'Слушаю…':!enabled?'Твой ход · для ответа голосом включите микрофон':recMessage&&attempted?'Слушаю ещё раз…':'Твой ход';
  return;
 }
 if(practiceWord()&&!confirmation&&!adultOpen){
  $('#guide').textContent=enabled?(listening?'Слушаю · картинка подскажет слово':'Нажми картинку, чтобы услышать слово'):wordHint>=0?'Включите микрофон или коснитесь ещё раз':'Картинка подскажет слово · микрофон выключен';
  return;
 }
 if(askedBall&&!paused)$('#phrase').textContent='Мяч тебе?';
 $('#guide').textContent=recMessage||(!paused&&turn.song?(enabled?'Твой ход · можно подпеть':'Для ответа голосом включите микрофон'):!paused&&(turn.verse!==undefined||turn.tune!==undefined)?'Твоя очередь · можно вместе':paused?'Можно продолжить или попрощаться':shown?'Можно сказать или показать':enabled?'Твоя очередь':'Твоя очередь · можно показать');
}
function sceneProp(){
 if(game==='duet'&&turn.pond&&!paused){prop('');drawPond(duetState.pond);return}
 storyStrip();
 if(!paused&&!invite&&activity()){
  const hero=$('.caller');
  hero.classList.toggle('lost9',!!turn.lost);
  hero.classList.toggle('hiddenFriend',lastCmd==='Спрячься');
  hero.classList.toggle('sleep9',lastCmd==='Спи');
  hero.classList.toggle('sock9',!!turn.joke&&who.id===0);
  hero.classList.toggle('fool9',!!turn.joke);
  if(turn.frames){if(game==='tell1'&&idx===1)hero.classList.add('hiddenFriend');prop('');return}
  if(game==='join'&&idx===0){
   $('.partner').innerHTML=art.portrait(0);
   $('.stage').classList.add('visit');
  }
  if(turn.lost){prop('⚽','rollaway');return}
  if(turn.commands){prop(lastCmd==='Спрячься'?'🍎':turn.item,'commandProp');return}
 }
 if(paused){prop('✋');return}
 if(game==='duet'){
  prop(turn.item,phase==='talk'&&turn.song?'sing':'peek');
  if(phase==='wait')$('#notes').innerHTML='';
  return;
 }
 if(turn.tune!==undefined){
  prop(turn.item,phase==='talk'?'music':'');
  if(phase==='wait')$('#notes').innerHTML='';
  return;
 }
 const normal=!invite&&!game&&!teaching;
 const hiding=normal&&(who.id===1&&idx===3||who.id===6&&[2,7].includes(idx)||who.id===3&&idx===4)||!invite&&game==='lesson'&&target.key==='Ещё'&&idx===1;
 const running=normal&&who.id===4&&idx===2;
 prop(object(turn.item),hiding?'hiddenProp':running?'running':'');
 $('.caller').classList.toggle('hiddenFriend',hiding&&(who.id===1||who.id===6&&idx===7));
 $('.caller').classList.toggle('walking',running);
 if(normal&&who.id===6&&idx===4)prop(object(turn.item),'peek');
 if(normal&&who.id===6&&idx===8)$('.caller').classList.add('sleep9');
 if(invite)visit();
 if(game==='rain'&&!invite)weather();
}
function weather(){
 $('.weather').innerHTML=Array.from({length:21},(_,i)=>'<i style="left:'+((i*37)%99)+'%;animation-delay:-'+(i*.21)+'s"></i>').join('');
}
function resetStage(){
 wordHint=-1;
 $('#answerTools').hidden=true;
 $('[data-do="tray"]').disabled=true;
 hush();resetAnswer();topicsOpen=openTray=false;shown=false;drawPond(null);
 $('.weather').innerHTML='';$('#notes').innerHTML='';
 $('#tray').hidden=true;$('#frames').innerHTML='';$('.pick').innerHTML='';$('.partner').innerHTML='';$('.stage').classList.remove('duet','swap','visit');
 selectActor(who.id);$('.caller').className='caller';$('#guide').textContent='';
 remote.offer(who.name+' говорит',[['no','Стоп'],['bye','Пока']]);
 updateTools();$('[data-do="tray"]').disabled=true;
}
function ask(silent=false){
 askedBall=false;repairCount=0;repairUsed=false;
 resetStage();phase='talk';if(game==='duet')return askDuet(silent);turn=invite?P.invitation(invite):current()[idx];mood('talk'+(idx===0?' wave':''));sceneProp();
 if(silent||paused){wait();return}
 speak(turn.line,wait,turn.key||(!invite&&activity()?'v9-'+game+'-'+who.id+'-'+idx:null),turn.verse!==undefined?23:turn.tune!==undefined?22:who.id);
}
function wait(){
 const pass=++waitToken;micFaults=0;
 phase='wait';mood('wait');sceneProp();
 $('#phrase').textContent=paused?'Хорошо. Остановимся.':turn.line;
 $('#answerTools').hidden=false;updateTools();guide();share();
 if(enabled)after(155,listen);
 // A single hint. The clock never commits an answer.
 if(paused||invite||settings.instant||turn.commands&&lastCmd||settings.thinkMs===0){reveal();return}
 const ready=()=>pass===waitToken&&phase==='wait'&&!topicsOpen&&!openTray&&!confirmation&&!shown;
 function cards(){
  if(!ready())return;
  if(speechInFlight||reading){after(350,cards);return}
  reveal();guide()
 }
 function offer(){
  if(!ready())return;
  if(speechInFlight||reading){after(350,offer);return}
  const word=turn.song||turn.tune!==undefined||turn.verse!==undefined?turn.line:inputMenu()[0]?.word;
  if(wordHint>=0||!word||!settings.volume||!settings.hints||window.NicoleCast.source(10,word)==null)return cards();
  closeMic();attempted=false;recMessage='Можно вместе';guide();
  speak(word,()=>{
   if(phase!=='wait'||pass!==waitToken)return;
   $('#phrase').textContent=turn.line;
   recMessage='';mood('wait');guide();
   if(enabled)rearm(220);
   after(5000,cards);
  },null,10);
 }
 after(pictureTime(),offer);
}
function model(single){
 if(phase==='hint'){hush();phase='wait'}
 if(phase!=='wait')return;
 const list=inputMenu();const words=list.map((o,i)=>({word:longWord(o.word),i})).filter(o=>single===undefined||single===o.i);
 resetStage();phase='wait';reveal();phase='hint';mood('wait');sceneProp();$('#answerTools').hidden=false;updateTools();share();
 function next(){
  if(!words.length){
   phase='wait';$('#answerTools').hidden=false;$('#phrase').textContent=paused?'Хорошо. Остановимся.':turn.line;sceneProp();reveal();guide();share();updateTools();
   if(enabled)after(400,listen);return;
  }
  $('#guide').textContent='Можно вместе';
  const {word,i}=words.shift();
  const card=$('[data-do="pick'+i+'"]');
  if(card)card.classList.add('voiceCue');
  const singing=!paused&&(turn.tune!==undefined||turn.verse!==undefined);
  if(singing)mood('talk');
  speak(singing?turn.line:word,()=>after(300,()=>{mood('wait');$('#notes').innerHTML='';card?.classList.remove('voiceCue');next()}),null,game==='duet'&&!paused?(turn.pond?Pond.speaker(who.id,word):duetVoice(word)):singing?(turn.verse!==undefined?23:22):10);
 }
 next();
}
function remember(){
 stack.push({snapshot:state(),trail:trail.slice()});
 if(stack.length>24)stack.shift();
}
function undo(){
 if(!stack.length)return;
 const s=stack.pop();trail=s.trail;restore(s.snapshot);
 ask(true);reveal();
}
function aside(line,item,act='',restart=true){
 const saved=recMessage;resetStage();phase='aside';mood('talk '+act);
 prop(item||object(turn.item));speak(line,()=>{
  if(!restart){recMessage=saved;attempted=true}
  wait();reveal();
 });
}
function stopStory(){
 if(!turn||phase==='end')return;
 if(!paused)remember();askedBall=false;paused=true;aside(D.social.no[2],'✋','shake');
}
function goodbye(done=false){
 resetStage();phase='ending';mood('talk wave');prop('👋');remote.offer('До встречи!');
 speak(D.social[done?'done':'bye'][2],finishCall);
}
function answerAction(a){
 if(window.NicoleWorlds?.answer(a))return;
 if(!turn||!['talk','wait','joy','hint','aside','demo'].includes(phase))return;
 if(a==='no')return stopStory();
 if(a==='bye'||a==='done')return goodbye(a==='done');
 if(a==='undo')return undo();
 if(a==='replay'){context();settings.volume=true;save();ask();return}
 if(a==='demo')return demo();
 if(phase==='hint'&&(a.startsWith('pick')||Object.hasOwn(D.social,a)||Object.hasOwn(P.topics,a)||a==='back')){hush();phase='wait'}
 if(phase!=='wait')return;
 if(a==='confirmWord'&&confirmation){
  const accepted=confirmation;hush();resetAnswer();answerAction(accepted);return
 }
 if(a==='retry'&&confirmation)return rejectChoice();
 if(a==='retry'){resetAnswer();reveal();guide();if(enabled)listen();return}
 if(!paused&&game==='duet')return respondDuet(a);
 if(!paused&&a==='back')return returnToFriend();
 if(!paused&&a==='wholeStory'&&turn.frames){
  remember();idx=3;ask();return
 }
 if(!paused&&/^imitate[0-9]$/.test(a)&&activity()?.group==='echo'){
  const id=+a.slice(-1);
  if(!V.deck['echo'+id])return;
  remember();resetStage();restoreHero(id);game='echo'+id;idx=0;turn=current()[0];
  phase='joy';mood('talk wave');prop(turn.item);
  speak(turn.options[0].reply,()=>{idx=1;ask(true)});return;
 }
 if(!paused&&a==='clarify'){
  if(!repairCount){repairCount++;aside('Яблоко или груша?','🧺','',true)}
  else{reveal();guide()}
  return
 }
 if(!paused&&a==='ballHere'&&askedBall)a='pick0';
 if(!paused&&a==='ballHere'){
  askedBall=true;repairCount++;aside('Мяч тебе?','⚽','',true)
  return
 }
 if(!paused&&Object.hasOwn(P.topics,a)){
  if(invite===a){ask();return}
  return propose(a);
 }
 if(a==='hello'&&!paused){
  const i=turn.options.findIndex(o=>o.word==='Привет');if(i>=0)a='pick'+i;
 }
 if(Object.hasOwn(D.social,a)){
  const v=D.social[a];
  const leaf=a==='oh'&&!invite&&!game&&!teaching&&who.id===1&&idx===1&&!paused;
  aside(leaf?D.leaf:v[2],leaf?'🍃':v[0],a==='hello'?'wave':'');return;
 }
 const fullSong=a==='fullSong'&&!paused&&turn.verse<2;
 const skipVerse=a==='verse'&&!paused&&turn.tune===0;
 const command=!paused&&turn.commands&&/^cmd[0-2]$/.test(a);
 if(!fullSong&&!skipVerse&&!command&&!/^pick[01]$/.test(a))return;
 const option=fullSong?current()[2].options[0]:skipVerse?current()[1].options[0]:command?turn.commands[+a[3]]:inputMenu()[+a[4]];if(!option)return;
 if(paused){
  if(a==='pick1')return goodbye();
  remember();paused=false;repairUsed=false;ask();return;
 }

 if(invite){if(option.to==='join')join();else decline();return}
 if(option.to==='pause')return stopStory();
 if(option.to==='end'){
  if(turn.goal&&option.reply){resetStage();phase='ending';mood('talk wave');prop(option.item);speak(option.reply,finishCall);return}
  return goodbye(true)
 }
 remember();repairUsed=false;resetStage();phase='joy';
 if(option.act==='echo'){
  mood('wait');tone('yes');after(420,()=>{idx=option.to;ask()});return;
 }
 if(turn.commands)lastCmd=option.word;
 if(option.keep)lastItem=option.item;
 const effect=option.act==='again'?lastAction:option.act;
 if(['hug','sing'].includes(effect))lastAction=effect;
 const guest=effect==='friend'?who.demo.guest:who.id;
 selectActor(guest);mood(effect==='freeze'?'talk':'joy '+effect);
 const item=object(option.item);
 if(activity()&&effect==='freeze')$('.caller').classList.add('freeze');
 if(effect==='drops')weather();
 prop(effect==='sing'?'🎵':effect==='hug'?'🧸':effect==='wave'?'👋':!option.keep&&['give','take'].includes(effect)&&(!activity()||['🤲','🫴','🙋','👍','✋'].includes(item))?object(turn.item):item,effect);
 if(game==='rain')weather();
 if(effect==='hide'&&(who.id===1||option.word==='Спрячься'))$('.caller').classList.add('duck');
 speak(!activity()&&turn.tune===undefined&&(effect==='sing'||effect==='hug')?who.turns[2].options[effect==='sing'?1:0].reply:option.reply,()=>{
  after(520,()=>{idx=option.to;ask(!!turn.commands||activity()?.group==='echo'&&idx>0&&idx<3)});
 },option.act==='again'?null:option.key,turn.verse!==undefined?23:turn.tune!==undefined?22:guest);
}
function demo(){
 if(!turn||!canShowDemo())return;
 resetStage();phase='demo';const {guest,lines,item}=who.demo;
 $('.stage').classList.add('duet');prop(item);
 let n=0;
 function next(){
  if(n===lines.length){ask();return}
  const other=n%2?who.id:guest;
  selectActor(n%2?guest:who.id);mood('talk');
  $('.partner').innerHTML=art.portrait(other);
  $('.stage').classList.toggle('swap',n%2===1);
  $('#guide').textContent='Показываем вдвоём';
  speak(lines[n++],()=>after(440,next),null,actor);
 }
 next();
}

function db(){
 if(!cacheDB)cacheDB=new Promise((resolve,reject)=>{
 const q=indexedDB.open('nicole-local-call-clips',1);
 q.onupgradeneeded=()=>q.result.createObjectStore('clips');
 q.onsuccess=()=>resolve(q.result);q.onerror=()=>reject(q.error)
 });
 return cacheDB;
}
async function media(key,value){
 const d=await db();
 return new Promise((resolve,reject)=>{
  const tx=d.transaction('clips',value===undefined?'readonly':'readwrite'),st=tx.objectStore('clips');
  const req=value===undefined?st.get(key):value===null?st.delete(key):st.put(value,key);
  tx.oncomplete=()=>resolve(req.result);tx.onabort=tx.onerror=()=>reject(tx.error);
 });
}
function speak(line,done,key,speaker=who.id,onVoice){
 let began=false;
 function startVisual(){if(!began){began=true;onVoice?.()}}
 reading=true;
 const token=seq;
 $('#phrase').textContent=line;
 const duration=Math.max(1450,line.length*94);
 let settled=false;
 function finish(){
  if(settled||seq!==token)return;settled=true;reading=false;
  if(playing){playing.onended=playing.onerror=null;playing.pause();playing.hidden=true;playing=null;$('.portrait').style.visibility=''}
  done();
 }
 function builtIn(){
  if(token!==seq||settled)return;
  if(!settings.volume){startVisual();$('#guide').textContent='Звук выключен';after(duration,finish);return}
  if(!recorded)return noSound();
  const guide=$('#guide'),previous=guide.textContent;
  guide.textContent='Загружаю голос…';
  const variant=speaker>=60&&speaker<70&&line.split('-').length===3&&U.songs.indexOf(line)<16&&(idx===5?duetState.end:duetState.visit%2);
  recorded.play(context(),speaker,variant?'~'+line:line,settings.pace,()=>{startVisual();guide.textContent=previous;if(speaker>=60&&speaker<70)notes10(line,variant);if(((speaker===22&&turn.tune===0)||(speaker===23&&turn.verse===0))&&line===turn.line)beat()},finish,noSound);
 }
 function noSound(){
  if(token!==seq||settled)return;
  startVisual();
  $('#guide').textContent='Нет звука. Нажмите «Повторить»';
  notify('Запись недоступна. Проверьте интернет и нажмите круглую стрелку.');
  after(duration,finish);
 }
 if(!key||!settings.volume){builtIn();return}
 media(key).then(blob=>{
  if(token!==seq)return;
  if(!blob){builtIn();return}
  const v=$('.actorVideo');currentUrl=URL.createObjectURL(blob);playing=v;v.src=currentUrl;
  function fallback(){
   if(playing!==v||token!==seq||settled)return;playing=null;v.onerror=v.onended=null;v.hidden=true;$('.portrait').style.visibility='';builtIn();
  }
  v.onended=finish;v.onerror=fallback;v.hidden=!blob.type.startsWith('video/');$('.portrait').style.visibility=v.hidden?'':'hidden';
  v.play().catch(fallback);after(22000,()=>{if(playing===v)finish()});
 }).catch(builtIn);
}
function finishCall(){
 leave();phase='end';tone('bye');after(550,()=>{if(originalType!==undefined)sessionType(originalType)});settings.counts[who.id]=(settings.counts[who.id]||0)+1;save();
 shell('result',caller()+'<div class="panel"><h2>До встречи, Николь!</h2><p>'+(game==='duet'?(duetState.pond?(who.id===2?'Возьмите два фрукта. Пусть Николь решит, сколько положить в корзинку и кого угостить.':who.id===0?'Посадите в коробку одну или две игрушки по выбору Николь. Назовите количество и поменяйтесь ролями.':'Пусть Николь покажет один или два пальца. Столько раз подпрыгните игрушкой. Теперь поменяйтесь ролями!'):U.stories[who.id].tip):activity()?.tip||(target?target.tip:who.tip))+'</p>'+(storyBook?'<p><a href="./?read='+storyBook+'">📖 К сказке</a></p>':'')+(target||activity()?.group==='practice'?'<p class="reportLink">'+btn('parent','Родителям · отметить фразу')+'</p>':'')+'<div class="pick">'+btn('home','К друзьям','back','',true)+btn('start','Ещё раз','repeat','',true)+'</div></div>');mood('wave');
}
const vocab=['Дай','На','Ещё','Всё','Я','Привет','Hi','Hallo','Пока','Tschüss','Goodbye','Nein','Чао','Ой','Мне','Можно?','Тоже','Хочу','Играть','Давай','Стой','Иди','Тут','Там','Где?','Смотри','Помоги','Мама','Папа','Обними','Больно','Да','Нет'];
const options=(arr,n)=>arr.map(([val,label])=>'<option value="'+val+'" '+(String(val)===String(n)?'selected':'')+'>'+label+'</option>').join('');
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const words=()=>[...new Set([...vocab,...V.goals.flatMap(g=>[g.w,g.phrase]),...P.keys.flatMap(k=>P.paths[k].steps),...W.targets,...Object.keys(settings.words)])];
const dateStr=t=>new Date(t).toLocaleDateString('ru-RU',{day:'2-digit',month:'short',year:'numeric'});
async function offlineCheck(retry=false){
 const box=$('#offline16'),sw=window.navigator?.serviceWorker;
 if(!box)return;
 if(!sw){box.textContent='Этот браузер не поддерживает сохранение игры без интернета.';return}
 const fail='Загрузка не завершена. Подключитесь к интернету и нажмите «Проверить и дозагрузить».';
 box.textContent=retry?'Проверяю и загружаю недостающие файлы…':'Проверяю сохранённые файлы…';
 let timer,channel;
 try{
  const ready=async()=>{
   let reg=await sw.getRegistration('./');
   if(retry){
    if(!reg)reg=await sw.register('./sw.js',{updateViaCache:'none'});
    else if(!reg.installing)await reg.update().catch(()=>{});
   }
   reg=await sw.ready;
   const worker=reg.installing||reg.waiting||reg.active;
   if(!worker)throw Error();
   if(worker.state!=='activated')await new Promise((resolve,reject)=>{
    const check=()=>{
     if(worker.state==='activated')resolve();
     if(worker.state==='redundant')reject();
    };
    worker.addEventListener('statechange',check);check();
   });
   channel=new MessageChannel();
   return await new Promise(resolve=>{
    channel.port1.onmessage=e=>resolve(e.data);
    worker.postMessage({type:retry?'OFFLINE16_RETRY':'OFFLINE16_CHECK'},[channel.port2]);
   });
  };
  const result=await Promise.race([ready(),new Promise((_,reject)=>{timer=setTimeout(reject,45000)})]);
  box.textContent=result.ready?'Готово для игры без интернета. Наборы звука — '+result.saved+' из '+result.total+'.':fail;
 }catch{box.textContent=fail}
 finally{clearTimeout(timer);channel?.port1.close()}
}
function parents(){
 leave();phase='parent';
 const clips=[];
 all.forEach(a=>a.turns.forEach(t=>{
  clips.push([t.key,a.name+' · '+t.line]);
  t.options.forEach(o=>{if(!['friend','again'].includes(o.act)&&Number.isInteger(o.to))clips.push([o.key,a.name+' · '+o.reply])});
 }));
 for(const d of Object.values(V.deck)){
  const speakers=d.group==='practice'?[0,1,2]:[d.id];
  for(const id of speakers)d.turns.forEach((t,n)=>clips.push(['v9-'+d.key+'-'+id+'-'+n,all[id].name+' · '+d.title+' · '+t.line]));
 }
 clips.sort((a,b)=>Number(!a[1].startsWith('Папа')&&!a[1].startsWith('Мама'))-Number(!b[1].startsWith('Папа')&&!b[1].startsWith('Мама')));
 show('<div class="parent"><nav>'+btn('home','К друзьям','back','',true)+'<b>Родителям · 16.0</b></nav>'+
 '<h2>Игра без интернета</h2><section><p id="offline16" role="status">Проверяю загрузку…</p>'+btn('cache16','Проверить и дозагрузить','repeat','',true)+'<p>Для распознавания речи может понадобиться интернет. Без связи можно выбирать картинки и слушать сохранённые записи.</p></section>'+
 '<h2>Сначала слово</h2><section><label class="split">Фрукты, количество и движения<select id="practiceWords">'+options([[1,'Подсказать слово'],[0,'Выбрать сразу']],settings.practiceWords===false?0:1)+'</select></label><p>На детском экране включите микрофон. Касание картинки озвучит слово, затем герой снова слушает. Можно ответить иначе. Если голос не распознан, удерживайте кнопку с ползунками и выберите ответ за ребёнка или используйте пульт. При выключенном микрофоне после паузы можно повторно коснуться той же картинки.</p></section>'+
 '<h2>Время на ответ</h2><section><label class="split">Пауза до подсказки<select id="thinkMs">'+options([[8000,'8 секунд'],[6000,'6 секунд'],[9000,'9 секунд'],[12000,'12 секунд'],[3000,'3 секунды'],[0,'Сразу картинки']],settings.thinkMs??8000)+'</select></label><p>После подсказки даём ещё пять секунд. Игра ждёт ответа. Когда микрофон в трёх мирах выключен, картинки видны сразу.</p></section>'+
 '<h2>Николь выбирает</h2><section><p>У Коровы Му можно устроить праздник с угощением и концертом. На сцене можно сказать «танцуй», «прыгай» или «спой». Зайчик предлагает лодочку, Червячок — игру с лягушкой. В обоих звонках можно сразу выбрать песенку. Включите микрофон по желанию. Лягушка откликается на «ква-ква». В игре с количеством это не означает «два».</p><p>Если Николь показывает пальцы, подтвердите её выбор в режиме взрослого или на пульте. Игра не распознаёт пальцы камерой. «Eine, eine» вызывает уточнение. Принимаются «одна», «две», «два», «eine» и «zwei», если браузер их распознал. Для немецких ответов можно выбрать DE. Удерживайте картинку, чтобы услышать пример. Ладонь ставит игру на паузу.</p></section>'+
 '<h2>Песенки с героями</h2><section><label class="split">Дополнительное эхо<select id="duetLevel">'+options([[0,'Только знакомый ритм'],[1,'Ми-ми-ма'],[2,'Ми-ма'],[3,'Та-па'],[4,'Та-па-ля']],settings.duetLevel??1)+'</select></label><p>В конце звонка можно попробовать одну смену звуков, если все три песенки прозвучали целиком. Новый уровень выбираете вы. После короткого ответа герой допоёт и споёт дальше по два слога. Никаких баллов и обязательных повторов.</p><p>Сначала включите микрофон в звонке. Здесь он начинает на русском. Распознавание слышит слова приблизительно и не оценивает произношение. Если Николь спела, а микрофон пропустил, подтвердите на пульте «Слышал всю песенку». Картинка с нотами позволяет спеть вместе. Если во время выбора спеть знакомый мотив, герой подпоёт и вернётся к вопросу. Круглая стрелка повторяет ход.</p></section>'+
 '<h2>Три слова для игры</h2><section><p>В разделе «Все друзья и игры» на карточке слова меняются по очереди. Зайчик, Червячок и Му показывают их в разных звонках. Выберите три слова или закрепите одну цепочку ниже. Касания и ответы микрофона не меняют оценки.</p><div id="daily"></div>'+
 '<label class="split">Экран разговора<select id="child">'+options([[1,'Детский'],[0,'Все инструменты']],+settings.child)+'</select></label><p>Кнопка «Игры» открывает команды, игры с друзьями, шутки, подражание Николь, рассказы и занятия со словами. В игре «Моё эхо» звук выбирает ребёнок, а герой подхватывает его. Удерживайте верхнюю кнопку с ползунками, чтобы открыть инструменты. Короткое нажатие вернёт детский экран. Ладонь всегда останавливает игру. Удерживайте картинку, чтобы послушать пример ответа. В режиме «Сначала слово» у отдельных картинок короткое касание даёт подсказку. Если речь непонятна, после подсказки будет ещё одна попытка. Язык меняется кнопкой RU, DE или EN. Чтобы услышать звуки в Safari, проверьте громкость и беззвучный режим. Можно просто показать картинку.</p></section>'+
 '<h2>Игра вместе</h2><section><p>Выберите, что Николь хочет сказать. Отметьте только то, что слышали сами. «Говорит сама» или «Сама вне игры» открывает следующую подсказку. По касаниям и микрофону отметки не ставятся.</p><div id="program"></div><p>Автоподбор возвращает на главную три выбранных слова. Здесь доступна первая незавершённая цепочка. Выберите другую в любой момент. Длинную фразу можно сократить, а ответить можно и одним словом.</p></section>'+
 '<h2>Споём по очереди</h2><section><p>Нажмите «Споём» и выберите героя. Ниже есть восемь песенок со ступеньками от слога к слову и фразе. Можно сразу ответить целой фразой. Подпевайте вместе с ним, потом дайте Николь время ответить. Одного слога или жеста достаточно. Подхватите её звук и произнесите короткую фразу. Крупная картинка помогает сыграть следующий ход, а динамик повторяет образец.</p><p>Для русских слогов выберите RU. Распознавание может пропустить короткий звук. Произношение не оценивается. Никаких отметок за подпевание не ставится.</p></section>'+
 '<h2>Как играть</h2><section><p>Попробуйте один звонок, потом повторите игру с настоящей игрушкой. Сядьте лицом друг к другу. Подхватите жест или слог и добавьте одно слово. Не требуйте повторить. Остановитесь, если Николь устала.</p><p>Ладошка останавливает игру. Кнопка «Картинки» открывает картинки сразу. Кнопка «Вместе» показывает диалог двух друзей. В пульте можно выбрать и неожиданный ответ. При шуме лучше отвечать касанием. У воды отложите экран.</p>'+
 '<p>Если Николь сменила тему, нажмите «Друзья» и выберите картинку. Герой предложит новую игру и подождёт согласия. «Вернуться» откроет прежний вопрос. Кнопка DE, RU или EN меняет язык микрофона.</p>'+
 '<label class="split">Подсказки в обычных звонках<select id="mode">'+options([['auto','По наблюдениям'],['simple','Слова'],['phrase','Короткие фразы']],settings.mode)+'</select></label>'+
 '<label class="split">Картинки<select id="instant">'+options([[0,'После паузы'],[1,'Сразу']],+settings.instant)+'</select></label>'+
 '<label class="split">Подсказка голосом после паузы<select id="hints">'+options([[1,'Одна подсказка'],[0,'Только вручную']],+settings.hints)+'</select></label>'+
 '<label class="split">Темп голоса<select id="pace">'+options([[.88,'Медленнее'],[1,'Обычный'],[1.1,'Быстрее']],settings.pace)+'</select></label></section>'+
 '<h2>Как услышать ответ</h2><section><p>Нажмите микрофон в звонке. Браузер может передавать звук своей службе распознавания. Сама игра не сохраняет голос и расшифровки. Микрофон слушает одну фразу после реплики, пока подсвечен. Для новой попытки нажмите его снова. Чтобы выключить, нажмите во время прослушивания.</p>'+
 '<p>Проверяем целую фразу на выбранном языке. Знакомые варианты «Hallo», «Hi», «nein», «Tschüss», «goodbye», «чао» и русские слова учитываются, если браузер их разобрал. Он может ошибиться или услышать другого человека. На один ход выбирается один язык распознавания. Ответы героев всегда по-русски.</p>'+
 '<p>'+(recognizer?'Распознавание можно попробовать на этом устройстве.':'Браузер не поддерживает распознавание. Доступны картинки и пульт.')+'</p>'+
 '<label class="split">Язык микрофона<select id="lang">'+options([['de-DE','Немецкий'],['ru-RU','Русский'],['en-US','Английский']],settings.lang)+'</select></label>'+
 '<label class="split">Уточнять ответ голосом или касанием<select id="verify">'+options([[0,'Если ответ неуверенный'],[1,'Всегда']],+settings.verify)+'</select></label>'+
 '<label class="split">Микрофон в новых звонках<select id="voiceStart">'+options([[0,'Включать вручную'],[1,'После согласия в этой вкладке']],+settings.voiceStart)+'</select></label>'+
 '<h2>Слова для трёх миров</h2><p>Лес · «прыгай», «ещё», «высоко», «быстро», «ам», «спать», «вставай», «иди сюда», «подружка», «две лягушки», «три лягушки», «прыгай три раза», «спрячься» и «путаница». Скажите «петь», затем «вместе». Начните с «ми-ми-ми». Лягушка предложит «ми-ма», затем «ми-ма-ми», «та-па» и «та-па-ля». Если Николь начала и замолчала, лягушка может допеть.</p><p>Магазин · «дай арбуз», «две дыни», «на», «помоги», «дай три яблока». Скажите «ещё», когда фруктов два, и решите, нужен ли третий. Площадка · «можно с вами», «я тоже», «моя очередь», «дай мне», «на», «лови». В любом мире работают «стоп», «пока» и названия мест.</p><p>Миры слушают по-русски. По умолчанию после восьми секунд тишины прозвучит пример, ещё через пять появятся картинки. Если микрофон выключен, они доступны сразу. Удерживайте ползунки в паузе, чтобы подтвердить жест или добавить нераспознанное слово. Голос ребёнка игра не записывает.</p>'+
 '<p>Если браузер постоянно слышит одно и то же приближение, добавьте его здесь. Знакомые слова имеют приоритет. Варианты хранятся только в этом браузере.</p><div class="row"><input id="form" placeholder="Как услышал iPad" maxlength="32" aria-label="Вариант слова"><select id="target" aria-label="Значение">'+options([...new Set([...Object.values(window.WorldGame?.labels||{}),...W.targets])].map(w=>[w,w]),'Дай')+'</select>'+btn('alias','Связать')+'</div><div id="aliases"></div></section>'+
 remote.html()+
 '<h2>Родной голос</h2><section><p>Выберите фразу героя и добавьте аудио или видео до 20 секунд. С аудио останется нарисованный герой. Для мамы и папы можно добавить короткое видео с лицом крупным планом. У рисунков движение губ приблизительное. Записи хранятся в этом браузере. Сохраните оригиналы отдельно.</p>'+
 '<select id="clip" aria-label="Реплика">'+options(clips,clips[0][0])+'</select><p id="clipMsg"></p><video id="preview" playsinline controls hidden></video><div class="row"><label class="input">'+icon('video')+'Добавить запись<input type="file" accept="video/*,audio/*" id="upload"></label>'+btn('deleteClip','Удалить эту запись')+'</div></section>'+
 '<h2>Словарь Николь</h2><section><p>Отметки ставит взрослый. Слова и приближения на разных языках можно добавлять отдельно. Отмечайте, когда Николь сама употребила слово с другим человеком вне игры. Дата первой отметки каждого уровня сохраняется.</p><div id="recent"></div><div class="row"><input id="newWord" maxlength="40" placeholder="Новое слово или фраза" aria-label="Новое слово">'+btn('addWord','Добавить')+'</div><div id="dictionary"></div></section></div>');
 dictionary();previewClip();offlineCheck();
}
function dictionary(){
 planPanel();dailyPanel();
 $('#aliases').innerHTML=settings.aliases.map((a,i)=>'<div class="split">'+esc(a.form)+' → '+esc(a.target)+btn('delAlias'+i,'Убрать')+'</div>').join('');
 $('#dictionary').innerHTML=words().map((w,n)=>{
  const d=settings.words[w],when=d?.first?.[d.level]||d?.at;
  return '<label class="split"><span>'+esc(w)+(when&&d.level?'<br><small>'+dateStr(when)+'</small>':'')+'</span><select data-word="'+n+'">'+options([[0,'Нет отметки'],[1,'Понимает'],[2,'С подсказкой'],[3,'Говорит сама'],[4,'Сама вне игры']],d?.level||0)+'</select></label>'
 }).join('');
 const week=Object.entries(settings.words).filter(([w,d])=>d.level>=3&&Date.now()-(d.first?.[d.level]||d.at)<7*86400000).map(([w,d])=>w+(d.level===4?' (вне игры)':''));
 $('#recent').textContent='Впервые за неделю на самостоятельном уровне — '+(week.join(', ')||'пока нет');
}
function addWord(alias){
 const el=$(alias?'#form':'#newWord'),form=el.value.trim();
 if(!W.norm(form)||['__proto__','constructor','prototype'].includes(form))return;
 if(alias){
  if(settings.aliases.some(a=>W.norm(a.form)===W.norm(form))){notify('Такой вариант уже есть.');return}
  settings.aliases.push({form,target:$('#target').value});
 }else if(!Object.hasOwn(settings.words,form))settings.words[form]={level:0};
 el.value='';save();dictionary();
}

async function previewClip(){
 const key=$('#clip').value,v=$('#preview');
 if(previewUrl)URL.revokeObjectURL(previewUrl);previewUrl=null;
 v.hidden=true;v.removeAttribute('src');v.load();$('[data-do="deleteClip"]').hidden=true;
 try{
  const blob=await media(key);
  if(phase!=='parent'||$('#clip').value!==key)return;
  $('#clipMsg').textContent=blob?'Запись на устройстве':'Сейчас говорит аватар';
  if(blob){v.src=previewUrl=URL.createObjectURL(blob);v.hidden=false;$('[data-do="deleteClip"]').hidden=false}
 }catch{notify('Хранилище видео недоступно. Аватары будут работать.')}
}
async function importClip(f){
 if(!f)return;
 const key=$('#clip').value,url=URL.createObjectURL(f),v=document.createElement('video');
 try{
  if(f.size>45*1024*1024||!/^(audio|video)\//.test(f.type))throw Error();
  await new Promise((ok,fail)=>{v.onloadedmetadata=ok;v.onerror=fail;v.preload='metadata';v.src=url;setTimeout(fail,10000)});
  if((!v.videoWidth&&!f.type.startsWith('audio/'))||!isFinite(v.duration)||v.duration>20)throw Error();
  const existing=await media(key);
  if(phase!=='parent'||$('#clip').value!==key)return;
  if(existing&&!confirm('Заменить видео этой реплики?'))return;
  await media(key,f);
  if(phase==='parent'){notify('Сохранено на устройстве');previewClip()}
 }catch{notify('Не удалось сохранить запись. Проверьте формат, место и длину до 20 секунд, максимум 45 МБ.')}
 finally{URL.revokeObjectURL(url)}
}
app.addEventListener('change',ev=>{
 const el=ev.target;
 if(el.dataset.daily!==undefined){
  const list=picksToday(),i=+el.dataset.daily,j=list.indexOf(+el.value);
  if(j!==-1)list[j]=list[i];
  list[i]=+el.value;settings.daily=list;settings.focus='';settings.sessions=0;save();dailyPanel();planPanel();return
 }
 if(el.id==='clip')return previewClip();
 if(el.id==='upload'){importClip(el.files[0]);el.value='';return}
 if(['instant','hints','verify','voiceStart','child'].includes(el.id))settings[el.id]=!!Number(el.value);
 if(el.id==='lang'||el.id==='mode')settings[el.id]=el.value;
 if(el.id==='practiceWords')settings.practiceWords=el.value==='1';
 if(el.id==='thinkMs')settings.thinkMs=+el.value;
 if(el.id==='duetLevel')settings.duetLevel=+el.value;
 if(el.dataset.goal!==undefined){
  const p=P.plan(settings);noteWord(p.steps[+el.dataset.goal],+el.value);dictionary();return;
 }
 if(el.id==='pace'||el.id==='level')settings[el.id]=Number(el.value);
 if(el.dataset.word!==undefined){
  noteWord(words()[+el.dataset.word],+el.value);dictionary();
 }
 save()
});
app.addEventListener('click',async ev=>{
 const a=ev.target.closest('[data-do]')?.dataset.do;if(!a)return;
 if(hintHeld&&/^pick[01]$/.test(a)&&ev.detail!==0){hintHeld=false;return}
 if(/^pick[01]$/.test(a)&&tryCard(+a[4]))return;
 if(a==='adult'){
  if(ev.detail===0||adultOpen&&!heldOpen)switchTools();
  else if(!adultOpen)notify('Удерживайте кнопку для настроек');
  heldOpen=false;return
 }
 if(a==='oldcalls')return oldCalls();
 if(a==='archive')return archive();
 if(/^duet[012]$/.test(a))return ring(+a[4],false,null,false,'duet');
 if(a==='games')return choosePlay('');
 if(a.startsWith('set-'))return choosePlay(a.slice(4));
 if(a.startsWith('play-'))return playNow(a.slice(5));
 if(a==='end'&&(game==='duet'||activity()||storyBook)&&phase!=='ring'&&phase!=='end'){finishCall();return}
 if(a==='home'||a==='end'){home();if(a==='end'){tone('bye');after(550,()=>{if(originalType!==undefined)sessionType(originalType)})}}
 else if(a==='check')checkSound();
 else if(a==='parent')parents();
 else if(a==='cache16')offlineCheck(true);
 else if(a==='concert'||a==='closeConcert')concert();
 else if(a.startsWith('tune'))ring(+a.slice(4),false,null,true);
 else if(a==='sing')singNow();
 else if(a==='lesson'){const p=P.plan(settings);ring(p.id,false,p)}
 else if(a.startsWith('goal')||a==='autoPlan'){settings.focus=a==='autoPlan'?'':P.keys[+a.slice(4)];save();planPanel()}
 else if(a==='language')cycleLanguage();
 else if(a==='topics'||a==='closeTopics')showTopics();
 else if(a==='return')answerAction('back');
 else if(a==='incoming'){
  let next=all.filter(x=>x.id!==prev);
  const focus=next.filter(x=>x.turns.some(t=>[1,2].includes(settings.words[t.word]?.level)));
  if(focus.length&&Math.random()<.55)next=focus;
  ring(next[Math.floor(Math.random()*next.length)].id,true)
 }
 else if(a.startsWith('dial'))ring(+a.slice(4),false);
 else if(a==='start')start();
 else if(a==='audio'){context();settings.volume=!settings.volume;save();if(phase!=='ending')ask()}
 else if(a==='mic'&&phase!=='ending')toggleMic();
 else if(a==='cam')openCamera();
 else if(a==='show'){if(phase==='hint')ask(true);if(phase==='wait'){topicsOpen=openTray=false;if(confirmation)return rejectChoice();reveal();guide()}}
 else if(a==='model')model();
 else if(a.startsWith('hear'))model(+a.slice(4));
 else if(a==='tray'&&phase==='wait'){
  topicsOpen=false;openTray=!openTray;if(openTray){closeMic();recMessage='';updateTools()}drawAnswers();guide();
 }
 else if(a==='teach'&&who.id===0&&!game&&!invite&&!paused){
  remember();teaching=!teaching;idx=0;paused=false;lastItem=null;ask()
 }
 else if(a==='alias'||a==='addWord')addWord(a==='alias');
 else if(a.startsWith('delAlias')){settings.aliases.splice(+a.slice(8),1);save();dictionary()}
 else if(a.startsWith('pair'))remote.action(a,answerAction);
 else if(a==='deleteClip'){
  if(confirm('Удалить эту запись с устройства?'))try{await media($('#clip').value,null);previewClip()}catch{notify('Не удалось удалить запись.')}
 }
 else answerAction(a.replace(/^act-/,''));
});
window.addEventListener('keydown',e=>{if(e.key==='Escape')home()});
window.NicoleWorlds?.bind(app);
function suspend(){if(phase==='worlds'){window.NicoleWorlds?.suspend();leave();phase='home';if(ctx?.state==='running')ctx.suspend().catch(()=>{});return}if(phase!=='home'&&phase!=='parent')home();else hush();if(ctx?.state==='running')ctx.suspend().catch(()=>{})}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&phase!=='parent')suspend()});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&phase==='home'&&document.querySelector('.map14,.universe14,.end14'))home()});
window.addEventListener('pageshow',e=>{if(e.persisted&&phase==='home'&&document.querySelector('.map14,.universe14,.end14'))home()});
window.addEventListener('pagehide',()=>{remote.close();suspend()});
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).catch(()=>{});
home();
if(window.location){
 const q=new URLSearchParams(location.search);
 const id=q.get('friend'),book=q.get('book');
 if(book&&/^[a-z]{2,18}$/.test(book)&&/^[0-9]$/.test(id)){
  storyBook=book;
  if(q.get('tell')==='1'&&V.deck['tell'+id])playNow('tell'+id);
  else ring(+id,false);
 }
}
})();
