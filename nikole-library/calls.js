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
let settings={words:{},pace:1,aliases:[],lang:"de-DE",verify:false,voiceStart:false,instant:false,hints:true,level:0,volume:true,counts:{}};
try{Object.assign(settings,JSON.parse(localStorage.getItem(prefsKey)||'{}'))}catch{}
function save(){try{localStorage.setItem(prefsKey,JSON.stringify(settings))}catch{notify('Настройки доступны только до закрытия страницы.')}}
let ctx,activeTone=[],phase,who,idx,turn,seq=0,timers=[];
let cam,camSeq=0,currentUrl,previewUrl,voice,playing,cacheDB;
let prev=-1,lastItem=null;
const synth=window.speechSynthesis;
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
  ()=>label('Проверить голос'),
  ()=>{label('Повторить проверку');notify('Не удалось включить запись. Проверьте интернет и нажмите ещё раз.')});
}
function context(){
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
 recorded?.stop();reading=false;
 seq++;timers.forEach(clearTimeout);timers=[];closeMic();
 activeTone.forEach(o=>{try{o.stop()}catch{}});activeTone=[];
 if(voice){voice.onend=voice.onerror=null;voice=null;try{synth.cancel()}catch{}}
 if(playing){playing.onended=playing.onerror=null;playing.pause();playing.removeAttribute('src');playing.hidden=true;playing=null}
 if(currentUrl){URL.revokeObjectURL(currentUrl);currentUrl=null}
 if($('.caller .portrait'))$('.caller .portrait').style.visibility='';
 if($('#mic'))$('#mic').classList.remove('hearing');
}
function stop(s){if(s)s.getTracks().forEach(t=>t.stop())}
function closeCamera(){camSeq++;stop(cam);cam=null;const el=$('#mirror');if(el){el.srcObject=null;el.hidden=true}}
function leave(){
 enabled=false;remote.offer("Ожидаем звонок");
 hush();closeMic();closeCamera();
 if(previewUrl){URL.revokeObjectURL(previewUrl);previewUrl=null}
 document.getElementById('status').textContent='';
}
function show(html){app.innerHTML=html;window.scrollTo(0,0)}
function home(){
 leave();if(!remote.isHost())remote.close();phase='home';who=null;recorded?.warm(0);
 show('<div class="directory"><nav><a href="./">'+icon('back')+'Сказки</a><div class="badge">Мир Николь</div>'+btn('parent','Родителям','parent','',true)+'</nav>'+
 '<header class="lead"><div><h1>Алло, Николь!</h1><p>Кому позвоним сегодня?</p></div><div class="voiceButtons">'+btn('check','Проверить голос','sound','testVoice',true)+btn('incoming','Кто мне звонит?','phone','primary',true)+'</div></header>'+
 '<div class="friends">'+all.map(a=>'<button class="friend" style="--hue:'+a.color+';--delay:-'+a.id*.45+'s" data-do="dial'+a.id+'" aria-label="Позвонить · '+a.name+'"><div class="frame">'+art.portrait(a.id)+'<span class="dial">'+icon('video')+'</span></div><b>'+a.name+'</b></button>').join('')+'</div>'+
 '<div class="smallNote">'+icon('safe')+'Версия 7.1 · Микрофон и камера включаются только по вашему выбору</div></div>');
}
function caller(){
 return '<div class="caller">'+art.portrait(who.id)+'<video class="actorVideo" playsinline hidden></video><div class="prop"></div></div>';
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
 actor.classList.toggle('peeking',who.id===1&&phase==='talk'&&idx===0);
 actor.classList.toggle('flying',who.id===7&&phase==='joy'&&idx!==5);
}
function ring(i,incoming){
 leave();who=all[i];prev=i;phase='ring';context();recorded?.warm(i);
 shell('ring','<div class="ringlabel"><p>'+(incoming?'Тебе звонит':'Звоним…')+'</p><h2>'+who.name+'</h2><p>'+who.title+'</p></div>'+caller()+
 '<div class="actions"><div>'+btn('home','Отмена','phone','round reject')+'<b>Отмена</b></div><div>'+btn('start','Начать разговор','phone','round accept')+'<b>'+(incoming?'Ответить':'Начать')+'</b></div></div>');
 function chime(){tone(incoming?'ring':'dial')}
 chime();
 if(incoming){after(2150,chime);after(4300,chime);after(29000,home)}

}
function start(){
 if(phase!=='ring'&&phase!=='end')return;
 leave();idx=0;lastItem=null;context();actor=who.id;teaching=false;paused=false;lastAction='';turn=null;stack=[];repairUsed=false;
 enabled=!!(settings.voiceStart&&consent&&recognizer);
 shell('conversation','<div class="top"><div class="tag"><i></i>'+who.name+'</div><div class="row">'+btn('tray','Пульт','parent','tool')+btn('audio','Озвучка','sound','tool')+btn('cam','Моя камера','video','tool')+'</div></div><video autoplay muted playsinline id="mirror" hidden></video>'+
 caller()+'<div class="partner"></div><div id="tray" hidden></div><div class="panel"><div id="phrase" aria-live="polite"></div><div id="guide"></div><div class="pick"></div></div>'+
 '<div class="actions">'+btn('replay','Повторить','repeat','round')+'<button id="mic" class="round" data-do="mic"></button>'+
 '<button data-do="no" class="round stopHand" aria-label="Стоп">✋</button>'+btn('end','Завершить звонок','phone','round reject')+'</div>'+
 '<div id="answerTools">'+btn('show','Картинки')+btn('model','Послушать','sound','',true)+btn('demo','Вместе')+(who.id===0?btn('teach','Научи Ася'):'')+btn('undo','Назад')+'</div>');
 ask();
}
function updateTools(){
 const b=$('#mic');if(!b)return;
 b.innerHTML=icon(enabled?'mic':'mute');b.classList.toggle('on',enabled);b.classList.toggle('off',!enabled);
 b.title=listening?'Остановить микрофон':enabled?'Слушать ещё раз':'Включить микрофон';b.setAttribute('aria-label',b.title);b.setAttribute('aria-pressed',!!listening);
 for(const [k,val] of [['cam',!!cam],['audio',settings.volume]]){
  const button=$('[data-do="'+k+'"]');button.classList.toggle('active',val);button.setAttribute('aria-pressed',val);
  if(k==='audio'){button.setAttribute('aria-label',val?'Выключить звук':'Включить звук');button.innerHTML=icon('sound')+(val?'':'Вкл');button.classList.toggle('silenced',!val)}
 }
 $('[data-do="undo"]').hidden=!stack.length;
 $('[data-do="demo"]').hidden=paused||teaching;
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
const current=()=>teaching?D.teach:who.turns;
const inputMenu=()=>paused?[{word:'Играть',item:'▶️'},{word:'Пока',item:'👋'}]:turn.options;
const object=x=>x==='*'?lastItem:x;
const longWord=w=>settings.level===1?D.models[w]||w:w;
function closeMic(){
 const old=listening;listening=null;clearTimeout(micTimer);
 if(old){old.onresult=old.onend=old.onerror=old.onnomatch=old.onstart=null;try{old.abort()}catch{}}
 if($('#mic'))$('#mic').classList.remove('hearing');
}
function resetAnswer(){
 closeMic();recMessage='';confirmation='';attempted=false;
}
function toggleMic(){
 if(phase==='hint'){ask(true);reveal()}
 if(openTray){openTray=false;drawAnswers()}
 if(!recognizer){notify('В этом браузере нет распознавания речи. Выберите картинку или пульт.');reveal();return}
 if(enabled&&listening){enabled=false;settings.voiceStart=false;save();closeMic();recMessage='Микрофон выключен';guide();updateTools();return}
 if(enabled&&phase!=='wait'){enabled=false;settings.voiceStart=false;save();updateTools();return}
 if(!consent){
  if(!confirm('Включить распознавание речи в этой вкладке? Браузер может передавать голос своей службе распознавания. Игра не сохраняет звук или расшифровки. Слушаем одну фразу за раз в паузах. Язык можно выбрать в разделе «Родителям».'))return;
  consent=true;
 }
 enabled=true;resetAnswer();context();updateTools();
 if(phase==='wait'){if(shown)drawAnswers();listen()}else notify('Микрофон включится после реплики.');
}
function listen(){
 if(!enabled||!consent||!recognizer||listening||reading||phase!=='wait'||document.hidden||confirmation||openTray||attempted)return;
 attempted=true;
 const token=seq;
 function failed(message){
  if(token!==seq||phase!=='wait')return;
  closeMic();recMessage=message;reveal();updateTools();guide();
 }
 try{
  const r=listening=new recognizer();r.lang=settings.lang;r.interimResults=false;r.continuous=false;r.maxAlternatives=1;
  const valid=()=>token===seq&&phase==='wait'&&listening===r;
  r.onstart=()=>{if(valid()){recMessage='Слушаю…';guide();$('#mic').classList.add('hearing')}};
  r.onresult=e=>{
   if(!valid())return;
   const result=e.results[e.resultIndex||0];if(!result?.isFinal)return;
   const alt=result[0],raw=alt?.transcript||'';
   const answer=interpret(raw);
   closeMic();updateTools();
   if(!answer){
    recMessage=raw?'Слышу «'+raw.slice(0,42)+'». Можно показать.':'Можно показать или попробовать ещё раз.';
    reveal();guide();
    if(raw&&!repairUsed&&!paused){repairUsed=true;aside(D.repair,null,'',false)}
    return;
   }
   if(settings.verify||!Number.isFinite(alt.confidence)||alt.confidence<.72){
    confirmation=answer;recMessage='Слышу «'+raw.slice(0,42)+'». Верно?';reveal();guide();return;
   }
   answerAction(answer);
  };
  r.onnomatch=()=>{if(valid())failed('Не разобралось. Покажи или нажми микрофон.')};
  r.onerror=e=>{
   if(!valid())return;
   const denied=['not-allowed','service-not-allowed','language-not-supported','audio-capture'].includes(e.error);
   if(denied)enabled=false;
   failed(denied?'Речь недоступна. Можно показать.':e.error==='no-speech'?'Я жду. Можно показать.':'Попробуйте микрофон ещё раз или покажите.');
  };
  r.onend=()=>{if(valid())failed('Я жду. Чтобы сказать ещё раз, нажми микрофон.')};
  micTimer=setTimeout(()=>{if(valid())failed('Я жду. Можно ответить картинкой.')},12500);
  recMessage='Включаю микрофон…';updateTools();guide();r.start();
 }catch{failed('Микрофон недоступен. Можно показать.')}
}
function interpret(raw){
 const normalized=W.norm(raw);
 if(!paused&&turn.options.some(o=>o.word==='Дай')){
  if(/мяч/.test(normalized)&&object(turn.item)!=='⚽')return '';
  if(/яблоко|ням/.test(normalized)&&object(turn.item)!=='🍎')return '';
 }
 let a=W.parse(raw,inputMenu(),settings.aliases);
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
 const extras=Object.entries(D.social).filter(([id,v])=>!picks.some(([,label])=>label===v[1])&&id!=='resume').map(([id,v])=>[id,v[1]]);
 return [...picks,...extras,['replay','Повторить'],['demo','Показать вдвоём'],...(stack.length?[['undo','Шаг назад']]:[])];
}
function share(){remote.offer(who.name+' · '+(paused?'Пауза':turn.line),controls())}
function picture(o,i){
 const w=o.word,kind=({'Да':'yes','Нет':'no','Стой':'no','Всё':'done','Ещё':'more','Пока':'bye','Играть':'yes'})[w]||'item';
 let pic=object(o.item);
 if(kind==='yes'||kind==='no')pic=art.portrait(who.id)+'<em>'+(kind==='yes'?'👍':'✋')+'</em>';
 if(kind==='more')pic='<b>'+pic+'</b>'+icon('repeat');
 if(kind==='done')pic='👐';
 if(w==='В яблоко')pic='🍎';
 const cue=confirmation==='pick'+i?' voiceCue':'';
 return '<div class="choice '+kind+'"><button aria-label="'+w+'" class="tile'+cue+'" data-do="pick'+i+'"><span>'+pic+'</span><strong>'+longWord(w)+'</strong></button>'+
 '<button class="hear" data-do="hear'+i+'" aria-label="Послушать · '+w+'">'+icon('sound')+'</button></div>';
}
function drawAnswers(){
 if(phase!=='wait')return;
 const list=inputMenu();
 const extra=Object.hasOwn(D.social,confirmation)?D.social[confirmation]:null;
 $('.pick').innerHTML=extra?'<button data-do="confirmWord" class="acceptWord"><span>'+extra[0]+'</span>'+extra[1]+'</button>'+btn('retry','По-другому','repeat','',true):
  shown?list.map(picture).join(''):'';
 $('#tray').hidden=!openTray;
 if(openTray)$('#tray').innerHTML=controls().map(([id,label])=>btn('act-'+id,label)).join('');
}
function reveal(){if(phase==='wait'){shown=true;drawAnswers()}}
function guide(){
 if(phase!=='wait')return;
 $('#guide').textContent=recMessage||(paused?'Можно продолжить или попрощаться':shown?'Можно сказать или показать':enabled?'Твоя очередь':'Твоя очередь · можно показать');
}
function sceneProp(){
 if(paused){prop('✋');return}
 const hiding=!teaching&&(who.id===1&&idx===3||who.id===6&&idx===2);
 prop(object(turn.item),hiding?'hiddenProp':!teaching&&who.id===4&&idx===2?'running':'');
 $('.caller').classList.toggle('hiddenFriend',hiding&&who.id===1);
 $('.caller').classList.toggle('walking',!teaching&&who.id===4&&idx===2);
}
function resetStage(){
 $('#answerTools').hidden=true;
 $('[data-do="tray"]').disabled=true;
 hush();resetAnswer();openTray=false;shown=false;
 $('#tray').hidden=true;$('.pick').innerHTML='';$('.partner').innerHTML='';$('.stage').classList.remove('duet','swap');
 selectActor(who.id);$('.caller').className='caller';$('#guide').textContent='';
 remote.offer(who.name+' говорит',[['no','Стоп'],['bye','Пока']]);
 updateTools();$('[data-do="tray"]').disabled=true;
}
function ask(silent=false){
 resetStage();phase='talk';turn=current()[idx];mood('talk'+(idx===0?' wave':''));sceneProp();
 if(silent||paused){wait();return}
 speak(turn.line,wait,turn.key);
}
function wait(){
 phase='wait';mood('wait');sceneProp();
 $('#phrase').textContent=paused?'Хорошо. Остановимся.':turn.line;
 $('#answerTools').hidden=false;updateTools();guide();share();
 if(paused||settings.instant||recMessage){reveal()}
 if(enabled)after(380,listen);
 if(paused)return;
 after(3800,()=>{
  if(phase!=='wait'||openTray||confirmation)return;
  $('.caller').classList.add('listen');if(!shown)reveal();guide();
 });
 after(6500,()=>{
  if(phase!=='wait'||openTray||confirmation||recMessage||remote.ready()||enabled)return;
  if(listening||!settings.hints){reveal();guide();return}
  model();
 });
}
function model(single){
 if(phase==='hint'){hush();phase='wait'}
 if(phase!=='wait')return;
 const list=inputMenu();const words=list.map((o,i)=>({word:longWord(o.word),i})).filter(o=>single===undefined||single===o.i);
 resetStage();phase='wait';reveal();phase='hint';mood('wait');$('#answerTools').hidden=false;updateTools();share();
 function next(){
  if(!words.length){
   phase='wait';$('#answerTools').hidden=false;$('#phrase').textContent=paused?'Хорошо. Остановимся.':turn.line;sceneProp();reveal();guide();share();updateTools();
   if(enabled)after(400,listen);return;
  }
  $('#guide').textContent='Можно вместе';
  const {word,i}=words.shift();
  const card=$('[data-do="pick'+i+'"]');
  if(card)card.classList.add('voiceCue');
  speak(word,()=>after(300,()=>{card?.classList.remove('voiceCue');next()}),null,10);
 }
 next();
}
function remember(){
 stack.push({idx,lastItem,paused,lastAction,teaching});
 if(stack.length>24)stack.shift();
}
function undo(){
 if(!stack.length)return;
 const s=stack.pop();idx=s.idx;lastItem=s.lastItem;paused=s.paused;lastAction=s.lastAction;teaching=s.teaching;repairUsed=false;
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
 if(!paused)remember();paused=true;aside(D.social.no[2],'✋','shake');
}
function goodbye(done=false){
 resetStage();phase='ending';mood('talk wave');prop('👋');remote.offer('До встречи!');
 speak(D.social[done?'done':'bye'][2],finishCall);
}
function answerAction(a){
 if(!turn||!['talk','wait','joy','hint','aside','demo'].includes(phase))return;
 if(a==='no')return stopStory();
 if(a==='bye'||a==='done')return goodbye(a==='done');
 if(a==='undo')return undo();
 if(a==='replay'){context();settings.volume=true;save();ask();return}
 if(a==='demo')return demo();
 if(phase==='hint'&&(a.startsWith('pick')||Object.hasOwn(D.social,a))){hush();phase='wait'}
 if(phase!=='wait')return;
 if(a==='confirmWord'&&confirmation){const accepted=confirmation;confirmation='';answerAction(accepted);return}
 if(a==='retry'){resetAnswer();reveal();guide();if(enabled)listen();return}
 if(a==='hello'&&turn.word==='Привет'&&!paused)a='pick0';
 if(Object.hasOwn(D.social,a)){
  const v=D.social[a];
  const leaf=a==='oh'&&!teaching&&who.id===1&&idx===1&&!paused;
  aside(leaf?D.leaf:v[2],leaf?'🍃':v[0],a==='hello'?'wave':'');return;
 }
 if(!/^pick[01]$/.test(a))return;
 const option=inputMenu()[+a[4]];if(!option)return;
 if(paused){
  if(a==='pick1')return goodbye();
  remember();paused=false;repairUsed=false;ask();return;
 }
 if(option.to==='pause')return stopStory();
 if(option.to==='end')return goodbye(true);
 remember();repairUsed=false;resetStage();phase='joy';
 if(option.keep)lastItem=option.item;
 const effect=option.act==='again'?lastAction:option.act;
 if(['hug','sing'].includes(effect))lastAction=effect;
 const guest=effect==='friend'?who.demo.guest:who.id;
 selectActor(guest);mood(effect==='freeze'?'talk':'joy '+effect);
 const item=object(option.item);
 prop(effect==='sing'?'🎵':effect==='hug'?'🧸':effect==='wave'?'👋':!option.keep&&['give','take'].includes(effect)?object(turn.item):item,effect);
 if(effect==='hide'&&who.id===1)$('.caller').classList.add('duck');
 speak(effect==='sing'||effect==='hug'?who.turns[2].options[effect==='sing'?1:0].reply:option.reply,()=>{
  after(630,()=>{idx=option.to;ask()});
 },option.act==='again'?null:option.key,guest);
}
function demo(){
 if(!turn||paused||teaching)return;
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
function speak(line,done,key,speaker=who.id){
 reading=true;
 const token=seq;
 $('#phrase').textContent=line;
 const duration=Math.max(1450,line.length*94);
 let settled=false;
 function finish(){
  if(settled||seq!==token)return;settled=true;reading=false;
  if(voice){voice.onend=voice.onerror=null;voice=null}
  if(playing){playing.onended=playing.onerror=null;playing.pause();playing.hidden=true;playing=null;$('.portrait').style.visibility=''}
  done();
 }
 function builtIn(){
  if(token!==seq||settled)return;
  if(!settings.volume){$('#guide').textContent='Звук выключен';after(duration,finish);return}
  if(!recorded)return systemVoice();
  const guide=$('#guide'),previous=guide.textContent;
  guide.textContent='Загружаю голос…';
  recorded.play(context(),speaker,line,settings.pace,()=>{guide.textContent=previous},finish,systemVoice);
 }
 function systemVoice(){
  if(token!==seq||settled)return;
  $('#guide').textContent='Системный голос';
  function noSound(){
   if(token!==seq||settled)return;
   $('#guide').textContent='Нет звука. Нажмите «Повторить»';
   notify('Запись недоступна. Проверьте интернет и нажмите круглую стрелку.');
   after(duration,finish);
  }
  if(!synth){noSound();return}
  try{
   const u=new SpeechSynthesisUtterance(line);voice=u;u.lang='ru-RU';u.pitch=who.pitch;u.rate=.86*settings.pace;
   const choices=synth.getVoices().filter(x=>/^ru(-|_|$)/i.test(x.lang)&&x.localService!==false);
   if(choices.length)u.voice=choices[who.id%choices.length];
   u.onend=finish;
   u.onerror=noSound;
   synth.speak(u);
   after(duration+4400,()=>{if(!settled){u.onend=u.onerror=null;synth.cancel();noSound()}});
  }catch{noSound()}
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
 leave();phase='end';tone('bye');settings.counts[who.id]=(settings.counts[who.id]||0)+1;save();
 shell('result',caller()+'<div class="panel"><h2>До встречи, Николь!</h2><p>'+who.tip+'</p><div class="pick">'+btn('home','К друзьям','back','',true)+btn('start','Ещё раз','repeat','',true)+'</div></div>');mood('wave');
}
const vocab=['Дай','На','Ещё','Всё','Я','Привет','Hi','Hallo','Пока','Tschüss','Goodbye','Nein','Чао','Ой','Мне','Можно?','Тоже','Хочу','Играть','Давай','Стой','Иди','Тут','Там','Где?','Смотри','Помоги','Мама','Папа','Обними','Больно','Да','Нет'];
const options=(arr,n)=>arr.map(([val,label])=>'<option value="'+val+'" '+(String(val)===String(n)?'selected':'')+'>'+label+'</option>').join('');
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const words=()=>[...new Set([...vocab,...W.targets,...Object.keys(settings.words)])];
const dateStr=t=>new Date(t).toLocaleDateString('ru-RU',{day:'2-digit',month:'short',year:'numeric'});
function parents(){
 leave();phase='parent';
 const clips=[];
 all.forEach(a=>a.turns.forEach(t=>{
  clips.push([t.key,a.name+' · '+t.line]);
  t.options.forEach(o=>{if(!['friend','again'].includes(o.act)&&Number.isInteger(o.to))clips.push([o.key,a.name+' · '+o.reply])});
 }));
 clips.sort((a,b)=>Number(!a[1].startsWith('Папа')&&!a[1].startsWith('Мама'))-Number(!b[1].startsWith('Папа')&&!b[1].startsWith('Мама')));
 show('<div class="parent"><nav>'+btn('home','К друзьям','back','',true)+'<b>Родителям · 7.1</b></nav>'+
 '<h2>Дай · На · Ещё · Всё · Я</h2><section><p>Попробуйте один звонок, потом повторите игру с настоящей игрушкой. Сядьте лицом друг к другу. Подхватите жест или слог и добавьте одно слово. Не требуйте повторить. Остановитесь, если Николь устала.</p><p>Ладошка останавливает игру. Кнопка «Картинки» открывает картинки сразу. Кнопка «Вместе» показывает диалог двух друзей. В пульте можно выбрать и неожиданный ответ. При шуме лучше отвечать касанием. У воды отложите экран.</p>'+
 '<label class="split">Подсказки<select id="level">'+options([[0,'Слова'],[1,'Короткие фразы']],settings.level)+'</select></label>'+
 '<label class="split">Картинки<select id="instant">'+options([[0,'После паузы'],[1,'Сразу']],+settings.instant)+'</select></label>'+
 '<label class="split">Подсказка голосом после паузы<select id="hints">'+options([[1,'Да, без микрофона'],[0,'Только вручную']],+settings.hints)+'</select></label>'+
 '<label class="split">Темп голоса<select id="pace">'+options([[.88,'Медленнее'],[1,'Обычный'],[1.1,'Быстрее']],settings.pace)+'</select></label></section>'+
 '<h2>Как услышать ответ</h2><section><p>Нажмите микрофон в звонке. Браузер может передавать звук своей службе распознавания. Сама игра не сохраняет голос и расшифровки. Микрофон слушает одну фразу после реплики, пока подсвечен. Для новой попытки нажмите его снова. Чтобы выключить, нажмите во время прослушивания.</p>'+
 '<p>Проверяем целую фразу на выбранном языке. Знакомые варианты «Hallo», «Hi», «nein», «Tschüss», «goodbye», «чао» и русские слова учитываются, если браузер их разобрал. Он может ошибиться или услышать другого человека. На один ход выбирается один язык распознавания. Ответы героев всегда по-русски.</p>'+
 '<p>'+(recognizer?'Распознавание можно попробовать на этом устройстве.':'Браузер не поддерживает распознавание. Доступны картинки и пульт.')+'</p>'+
 '<label class="split">Язык микрофона<select id="lang">'+options([['de-DE','Немецкий'],['ru-RU','Русский'],['en-US','Английский']],settings.lang)+'</select></label>'+
 '<label class="split">Проверять услышанное касанием<select id="verify">'+options([[0,'Если ответ неуверенный'],[1,'Всегда']],+settings.verify)+'</select></label>'+
 '<label class="split">Микрофон в новых звонках<select id="voiceStart">'+options([[0,'Включать вручную'],[1,'После согласия в этой вкладке']],+settings.voiceStart)+'</select></label>'+
 '<p>Если браузер постоянно слышит одно и то же приближение, добавьте его здесь. Знакомые слова имеют приоритет. Варианты хранятся только в этом браузере.</p><div class="row"><input id="form" placeholder="Как услышал iPad" maxlength="32" aria-label="Вариант слова"><select id="target" aria-label="Значение">'+options(W.targets.map(w=>[w,w]),'Дай')+'</select>'+btn('alias','Связать')+'</div><div id="aliases"></div></section>'+
 remote.html()+
 '<h2>Родной голос</h2><section><p>Выберите фразу героя и добавьте аудио или видео до 20 секунд. С аудио останется нарисованный герой. Для мамы и папы можно записать своё видео. Записи хранятся в этом браузере. Сохраните оригиналы отдельно.</p>'+
 '<select id="clip" aria-label="Реплика">'+options(clips,clips[0][0])+'</select><p id="clipMsg"></p><video id="preview" playsinline controls hidden></video><div class="row"><label class="input">'+icon('video')+'Добавить запись<input type="file" accept="video/*,audio/*" id="upload"></label>'+btn('deleteClip','Удалить эту запись')+'</div></section>'+
 '<h2>Словарь Николь</h2><section><p>Отметки ставит взрослый. Слова и приближения на разных языках можно добавлять отдельно. Отмечайте, когда Николь сама употребила слово с другим человеком вне игры. Дата первой отметки каждого уровня сохраняется.</p><div id="recent"></div><div class="row"><input id="newWord" maxlength="40" placeholder="Новое слово или фраза" aria-label="Новое слово">'+btn('addWord','Добавить')+'</div><div id="dictionary"></div></section></div>');
 dictionary();previewClip();
}
function dictionary(){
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
 if(el.id==='clip')return previewClip();
 if(el.id==='upload'){importClip(el.files[0]);el.value='';return}
 if(['instant','hints','verify','voiceStart'].includes(el.id))settings[el.id]=!!Number(el.value);
 if(el.id==='lang')settings.lang=el.value;
 if(el.id==='pace'||el.id==='level')settings[el.id]=Number(el.value);
 if(el.dataset.word!==undefined){
  const k=words()[+el.dataset.word],old=settings.words[k]||{},first=old.first||{},level=+el.value;
  if(old.level&&old.at)first[old.level]??=old.at;
  if(level)first[level]??=Date.now();
  settings.words[k]={level,first,at:Date.now()};dictionary();
 }
 save()
});
app.addEventListener('click',async ev=>{
 const a=ev.target.closest('[data-do]')?.dataset.do;if(!a)return;
 if(a==='home'||a==='end'){home();if(a==='end')tone('bye')}
 else if(a==='check')checkSound();
 else if(a==='parent')parents();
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
 else if(a==='show'){if(phase==='hint')ask(true);if(phase==='wait'){if(confirmation){confirmation='';recMessage=''}reveal();guide()}}
 else if(a==='model')model();
 else if(a.startsWith('hear'))model(+a.slice(4));
 else if(a==='tray'&&phase==='wait'){
  openTray=!openTray;if(openTray){closeMic();recMessage='';updateTools()}drawAnswers();guide();
 }
 else if(a==='teach'&&who.id===0){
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
function suspend(){if(phase!=='home'&&phase!=='parent')home();else hush();if(ctx?.state==='running')ctx.suspend().catch(()=>{})}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&phase!=='parent')suspend()});
window.addEventListener('pagehide',()=>{remote.close();suspend()});
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).catch(()=>{});
home();
})();
