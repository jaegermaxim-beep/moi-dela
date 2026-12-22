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
let settings={words:{},pace:1,auto:false,level:0,volume:true,counts:{}};
try{Object.assign(settings,JSON.parse(localStorage.getItem(prefsKey)||'{}'))}catch{}
function save(){try{localStorage.setItem(prefsKey,JSON.stringify(settings))}catch{notify('Настройки доступны только до закрытия страницы.')}}
let ctx,activeTone=[],phase,who,idx,turn,seq=0,timers=[],choiceReady=false;
let voiceStream,cam,analyser,processor,input,frame,micSeq=0,camSeq=0;
let currentUrl,previewUrl,voice,playing,cacheDB,noise=0,calibrated=false;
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
 seq++;timers.forEach(clearTimeout);timers=[];cancelAnimationFrame(frame);choiceReady=false;
 activeTone.forEach(o=>{try{o.stop()}catch{}});activeTone=[];
 if(voice){voice.onend=voice.onerror=null;voice=null;try{synth.cancel()}catch{}}
 if(playing){playing.onended=playing.onerror=null;playing.pause();playing.removeAttribute('src');playing.hidden=true;playing=null}
 if(currentUrl){URL.revokeObjectURL(currentUrl);currentUrl=null}
 if($('.caller .portrait'))$('.caller .portrait').style.visibility='';
 if($('#mic'))$('#mic').classList.remove('hearing');
}
function stop(s){if(s)s.getTracks().forEach(t=>t.stop())}
function closeMic(){
 micSeq++;cancelAnimationFrame(frame);stop(voiceStream);voiceStream=null;
 if(input)input.disconnect();if(processor)processor.disconnect();if(analyser)analyser.disconnect();
 input=processor=analyser=null;calibrated=false;
}
function closeCamera(){camSeq++;stop(cam);cam=null;const el=$('#mirror');if(el){el.srcObject=null;el.hidden=true}}
function leave(){
 hush();closeMic();closeCamera();
 if(previewUrl){URL.revokeObjectURL(previewUrl);previewUrl=null}
 document.getElementById('status').textContent='';
}
function show(html){app.innerHTML=html;window.scrollTo(0,0)}
function home(){
 leave();phase='home';who=null;recorded?.warm(0);
 show('<div class="directory"><nav><a href="./">'+icon('back')+'Сказки</a><div class="badge">Мир Николь</div>'+btn('parent','Родителям','parent','',true)+'</nav>'+
 '<header class="lead"><div><h1>Алло, Николь!</h1><p>Кому позвоним сегодня?</p></div><div class="voiceButtons">'+btn('check','Проверить голос','sound','testVoice',true)+btn('incoming','Кто мне звонит?','phone','primary',true)+'</div></header>'+
 '<div class="friends">'+all.map(a=>'<button class="friend" style="--hue:'+a.color+';--delay:-'+a.id*.45+'s" data-do="dial'+a.id+'" aria-label="Позвонить · '+a.name+'"><div class="frame">'+art.portrait(a.id)+'<span class="dial">'+icon('video')+'</span></div><b>'+a.name+'</b></button>').join('')+'</div>'+
 '<div class="smallNote">'+icon('safe')+'Версия 7.0.1 · Микрофон и камера включаются только по вашему выбору</div></div>');
}
function caller(){
 return '<div class="caller">'+art.portrait(who.id)+'<video class="actorVideo" playsinline hidden></video><div class="prop"></div></div>';
}
function shell(cls,html){
 show('<div class="stage '+cls+'" style="--hue:'+who.color+'">'+art.scene(who.id)+html+'</div>');
}
function mood(cls){if($('.caller'))$('.caller').className='caller '+cls}
function prop(v,cls=''){
 const el=$('.prop');el.className='prop '+cls;el.textContent=v||'';
 const actor=$('.caller .portrait');
 actor.classList.toggle('peeking',who.id===1&&phase==='talk'&&(idx===0||idx===3));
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
 leave();idx=0;lastItem=null;context();
 shell('conversation','<div class="top"><div class="tag"><i></i>'+who.name+'</div><div class="row">'+btn('audio','Озвучка','sound','tool')+btn('cam','Моя камера','video','tool')+'</div></div><video autoplay muted playsinline id="mirror" hidden></video>'+
 caller()+'<div class="panel"><div id="phrase" aria-live="polite"></div><div id="guide"></div><div class="pick"></div></div>'+
 '<div class="actions">'+btn('replay','Повторить','repeat','round')+'<button id="mic" class="round" data-do="mic"></button>'+btn('end','Завершить звонок','phone','round reject')+'</div>');
 updateTools();if(settings.auto)openMic();ask();
}
function updateTools(){
 if(!$('#mic'))return;
 const b=$('#mic');b.innerHTML=icon(voiceStream?'mic':'mute');b.className='round '+(voiceStream?'on':'off');
 b.title=voiceStream?'Выключить микрофон':'Включить микрофон';b.setAttribute('aria-label',b.title);b.setAttribute('aria-pressed',!!voiceStream);
 for(let [k,val] of [['cam',!!cam],['audio',settings.volume]]){
 const b=$('[data-do="'+k+'"]');b.classList.toggle('active',val);b.setAttribute('aria-pressed',val);
 if(k==='audio'){
  const label=val?'Выключить звук':'Включить звук';
  b.innerHTML=icon('sound')+(val?'':'Включить звук');b.title=label;b.setAttribute('aria-label',label);
  b.classList.toggle('silenced',!val);
 }}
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
async function openMic(){
 if(voiceStream){closeMic();updateTools();if(phase==='wait')guide();return}
 const r=++micSeq,ac=context();
 try{
  if(!ac)throw Error();
  const s=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true},video:false});
  if(r!==micSeq){stop(s);return}
  voiceStream=s;input=ac.createMediaStreamSource(s);processor=ac.createBiquadFilter();processor.type='highpass';processor.frequency.value=155;
  analyser=ac.createAnalyser();analyser.fftSize=1024;input.connect(processor);processor.connect(analyser);
  s.getAudioTracks()[0].onended=()=>{if(r===micSeq){closeMic();updateTools();if(phase==='wait')guide()}};
  updateTools();if(phase==='wait'){guide();listen()}
 }catch{if(r===micSeq){closeMic();updateTools();notify('Нет доступа к микрофону. Можно отвечать касанием.')}}
}
// Short, locally measured energy bursts. Never transcribe, upload or classify words.
function listen(){
 cancelAnimationFrame(frame);if(!analyser||phase!=='wait'||choiceReady||voice||reading)return;
 const sample=new Float32Array(analyser.fftSize),begin=performance.now(),token=seq;
 let loud=0,quiet=0,last=begin;
 if(!calibrated)noise=.003;
 function tick(now){
  if(!analyser||phase!=='wait'||token!==seq||choiceReady)return;
  analyser.getFloatTimeDomainData(sample);let sum=0;for(const s of sample)sum+=s*s;
  const rms=Math.sqrt(sum/sample.length),dt=Math.min(48,now-last);last=now;
  if(now-begin<240){if(!calibrated)noise=.8*noise+.2*Math.min(.022,rms)}
  else{
   calibrated=true;
   const strong=rms>Math.max(.012,noise*2.65);
   if(strong){loud+=dt;quiet=0}
   else{noise=noise*.98+.02*rms;quiet+=dt;if(quiet>95&&loud<105)loud=0}
   $('#mic').classList.toggle('hearing',strong);
   if(loud>=105&&quiet>175&&loud<2800){
    if(turn.options){choiceReady=true;$('#mic').classList.remove('hearing');guide();mood('joy');return}
    respond();return;
   }
   if(loud>=2800){loud=0;noise=Math.max(noise,rms*.68)}
  }
  frame=requestAnimationFrame(tick);
 }
 frame=requestAnimationFrame(tick);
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
function speak(line,done,key){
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
  recorded.play(context(),who.id,line,settings.pace,()=>{guide.textContent=previous},finish,systemVoice);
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
 if(who.id<8||!key||!settings.volume){builtIn();return}
 media(key).then(blob=>{
  if(token!==seq)return;
  if(!blob){builtIn();return}
  const v=$('.actorVideo');currentUrl=URL.createObjectURL(blob);playing=v;v.src=currentUrl;
  function fallback(){
   if(playing!==v||token!==seq||settled)return;playing=null;v.onerror=v.onended=null;v.hidden=true;$('.portrait').style.visibility='';builtIn();
  }
  v.onended=finish;v.onerror=fallback;v.hidden=false;$('.portrait').style.visibility='hidden';
  v.play().catch(fallback);after(22000,()=>{if(playing===v)finish()});
 }).catch(builtIn);
}
function sceneTurn(original){
 const t={...original};
 if(!lastItem)return t;
 if((who.id===0&&[3,4].includes(idx))||(who.id===3&&idx>=2&&idx<=4)||(who.id===6&&[2,3,4].includes(idx))||(who.id===8&&[3,4].includes(idx))||(who.id===2&&idx===3)){
   t.item=lastItem;
   if(t.options)t.options=[[lastItem,...t.options[0].slice(1,3),lastItem],t.options[1]];
 }
 if(who.id===0&&lastItem==='🫧'&&idx===3){t.line='Теперь ты! Дуем вместе?';t.word='Давай';t.reply='Как много пузырей!'}
 if(who.id===6&&idx===2)t.line='Ой! Куда она делась?';
 return t;
}
function ask(){
 hush();phase='talk';turn=sceneTurn(who.turns[idx]);
 mood('talk'+(idx===0||idx===who.turns.length-1?' wave':''));
 $('.pick').innerHTML='';$('#guide').textContent=who.title;
 prop(turn.item,who.id===6&&idx===2?'hide':'');
 speak(turn.line,wait,turn.key);
}
function guide(){
 const model=settings.level===1?'«'+extended(turn.word)+'»':'«'+turn.word+'»';
 $('#guide').textContent=choiceReady?'Покажи свой выбор':turn.options?'Выбери картинку':voiceStream?'Слушаю…  '+model:'Можно ответить и коснуться кнопки';
}
function extended(w){
 return ({'Привет':'Привет, '+['Ась','Червячок','Му','Клео','Аф','Пи','Сова','птичка','папа','мама'][who.id]+'!','Дай':'Дай мне','На':'На, держи','Ещё':'Давай ещё','Пока':'Пока-пока','Мне':'Дай мне','Я':'Я тоже','Помоги':'Помоги мне','Иди':'Иди сюда','Туда':'Пойдём туда','Можно?':'Можно с вами?','Тут':'Я тут','Где?':'Где она?','Смотри':'Смотри, я!','Обними':'Обними меня','Давай':'Давай играть'})[w]||w
}
function wait(){
 phase='wait';$('.caller .portrait').classList.remove('peeking');mood('wait');guide();
 $('.pick').innerHTML=turn.options?turn.options.map(([sym,label],n)=>'<button data-do="pick'+n+'"><span>'+sym+'</span>'+label+'</button>').join(''):
 '<button data-do="respond"><span>'+turn.item+'</span>'+(settings.level?extended(turn.word):turn.word)+'</button>';
 listen();
 after(5000,()=>{if(phase==='wait'&&!choiceReady)mood('listen')});
 after(10000,()=>{
  if(phase!=='wait'||choiceReady)return;
  cancelAnimationFrame(frame);$('#mic').classList.remove('hearing');
  $('#guide').textContent='Можно показать или ответить вместе';
  if(turn.options){listen();return}
  const original=turn.line;
  mood('talk');speak(settings.level?extended(turn.word):turn.word,()=>{
    mood('listen');$('#phrase').textContent=original;listen()
  });
 });
}
function respond(n){
 if(phase!=='wait'||(turn.options&&!turn.options[n]))return;
 const opt=turn.options?.[n];
 hush();phase='joy';mood('joy');$('.pick').innerHTML='';$('#guide').textContent='♡';
 if(opt&&!opt[4])lastItem=opt[3];
 const iconItem=opt?.[3]||turn.item;
 prop(iconItem,'fly');
 const end=opt?.[4]==='end';const reply=opt?.[2]||turn.reply;
 speak(reply,()=>after(590,()=>{if(end||++idx>=who.turns.length)finishCall();else ask()}),turn.key+'r'+(opt?n:''));
}
function finishCall(){
 leave();phase='end';tone('bye');settings.counts[who.id]=(settings.counts[who.id]||0)+1;save();
 shell('result',caller()+'<div class="panel"><h2>До встречи, Николь!</h2><p>'+who.tip+'</p><div class="pick">'+btn('home','К друзьям','back','',true)+btn('start','Ещё раз','repeat','',true)+'</div></div>');mood('wave');
}
const vocab=['Привет','Hi','Пока','Я','На','Дай','Мне','Ещё','Всё','Можно?','Тоже','Хочу','Играть','Давай','Стой','Иди','Тут','Там','Где?','Смотри','Помоги','Мама','Папа','Обними','Больно','Да','Нет'];
const options=(arr,n)=>arr.map(([val,label])=>'<option value="'+val+'" '+(String(val)===String(n)?'selected':'')+'>'+label+'</option>').join('');
function parents(){
 leave();phase='parent';
 const clips=[];
 all.slice(8).forEach(a=>a.turns.forEach(t=>{
  clips.push([t.key,a.name+' · '+t.line]);
  if(!t.options)clips.push([t.key+'r',a.name+' · '+t.reply]);
  else t.options.forEach((o,n)=>clips.push([t.key+'r'+n,a.name+' · '+o[2]]));
 }));
 show('<div class="parent"><nav>'+btn('home','К друзьям','back','',true)+'<b>Родителям</b></nav>'+
 '<h2>Разговор по очереди</h2><section><p>Сядьте так, чтобы Николь видела ваше лицо. После реплики дайте ей время. Подойдёт и взгляд, и жест, и слог. Подхватите её ответ и добавьте одно слово.</p>'+
 '<p>Включите микрофон на экране звонка, если хотите продолжать голосом. Игра замечает звук, включая чужие голоса и шум. Она не оценивает произношение. На развилке выберите картинку. В остальных паузах можно нажать на слово.</p>'+
 '<p>Звонки игровые. Камера показывает только своё отражение. Игра не записывает поток камеры и микрофона. Реплики воспроизводятся из готовых русских аудиозаписей. Если запись недоступна, игра попробует системный голос.</p>'+
 '<label class="split">Микрофон в начале звонка<select id="auto">'+options([[0,'Выключен'],[1,'Включать с разрешения']],+settings.auto)+'</select></label>'+
 '<label class="split">Темп голоса<select id="pace">'+options([[.83,'Медленнее'],[1,'Обычный'],[1.12,'Быстрее']],settings.pace)+'</select></label>'+
 '<label class="split">Подсказки<select id="level">'+options([[0,'Слова'],[1,'Короткие фразы']],settings.level)+'</select></label></section>'+
 '<h2>Видео мамы и папы</h2><section><p>Выберите фразу. Снимите или добавьте короткое видео до 20 секунд. При следующем звонке оно заменит эту реплику. Для остальных останется озвученный аватар.</p><p>Видео хранятся в этом браузере на этом устройстве. Оставьте себе оригиналы. При очистке данных сайта записи могут исчезнуть.</p>'+
 '<select id="clip" aria-label="Реплика">'+options(clips,clips[0][0])+'</select><p id="clipMsg"></p><video id="preview" playsinline controls hidden></video><div class="row"><label class="input">'+icon('video')+'Добавить видео<input type="file" accept="video/*" id="upload"></label>'+btn('deleteClip','Удалить эту запись')+'</div></section>'+
 '<h2>Словарь Николь</h2><section><p>Отмечайте сами, как Николь использует слово в жизни. Выбор картинки и реакция микрофона не меняют отметки.</p><div id="recent"></div>'+
 vocab.map((w,n)=>'<label class="split">'+w+'<select data-word="'+n+'">'+options([[0,'Нет отметки'],[1,'Понимает'],[2,'Повторяет'],[3,'Говорит сама']],settings.words[w]?.level||0)+'</select></label>').join('')+'</section></div>');
 recent();previewClip();
}
function recent(){
 const week=Object.entries(settings.words).filter(([w,d])=>d.level===3&&Date.now()-d.at<7*86400000).map(([w])=>w);
 $('#recent').textContent='Отмечены за неделю как самостоятельные слова — '+(week.join(', ')||'пока нет');
}
async function previewClip(){
 const key=$('#clip').value,v=$('#preview');
 if(previewUrl)URL.revokeObjectURL(previewUrl);previewUrl=null;
 v.hidden=true;v.removeAttribute('src');v.load();$('[data-do="deleteClip"]').hidden=true;
 try{
  const blob=await media(key);
  if(phase!=='parent'||$('#clip').value!==key)return;
  $('#clipMsg').textContent=blob?'Видео на устройстве':'Сейчас говорит аватар';
  if(blob){v.src=previewUrl=URL.createObjectURL(blob);v.hidden=false;$('[data-do="deleteClip"]').hidden=false}
 }catch{notify('Хранилище видео недоступно. Аватары будут работать.')}
}
async function importClip(f){
 if(!f)return;
 const key=$('#clip').value,url=URL.createObjectURL(f),v=document.createElement('video');
 try{
  if(f.size>45*1024*1024||!f.type.startsWith('video/'))throw Error();
  await new Promise((ok,fail)=>{v.onloadedmetadata=ok;v.onerror=fail;v.preload='metadata';v.src=url;setTimeout(fail,10000)});
  if(!v.videoWidth||!isFinite(v.duration)||v.duration>20)throw Error();
  const existing=await media(key);
  if(phase!=='parent'||$('#clip').value!==key)return;
  if(existing&&!confirm('Заменить видео этой реплики?'))return;
  await media(key,f);
  if(phase==='parent'){notify('Сохранено на устройстве');previewClip()}
 }catch{notify('Не удалось сохранить видео. Проверьте формат, место и длину до 20 секунд, максимум 45 МБ.')}
 finally{URL.revokeObjectURL(url)}
}
app.addEventListener('change',ev=>{
 const el=ev.target;
 if(el.id==='clip')return previewClip();
 if(el.id==='upload'){importClip(el.files[0]);el.value='';return}
 if(el.id==='auto')settings.auto=!!Number(el.value);
 if(el.id==='pace')settings.pace=Number(el.value);
 if(el.id==='level')settings.level=Number(el.value);
 if(el.dataset.word!==undefined){settings.words[vocab[+el.dataset.word]]={level:+el.value,at:Date.now()};recent()}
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
 else if(a==='audio'){context();settings.volume=!settings.volume;save();updateTools();ask()}
 else if(a==='mic')openMic();
 else if(a==='cam')openCamera();
 else if(a==='replay'){context();settings.volume=true;save();updateTools();ask()}
 else if(a==='respond')respond();
 else if(a.startsWith('pick'))respond(+a.slice(4));
 else if(a==='deleteClip'&&confirm('Удалить видео выбранной реплики с этого устройства?')){
  try{await media($('#clip').value,null);previewClip()}catch{notify('Не удалось удалить запись.')}
 }
});
window.addEventListener('keydown',e=>{if(e.key==='Escape')home()});
function suspend(){if(phase!=='home')home();if(ctx?.state==='running')ctx.suspend().catch(()=>{})}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&phase!=='parent')suspend()});
window.addEventListener('pagehide',suspend);
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).catch(()=>{});
home();
})();
