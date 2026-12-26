window.NicoleWorlds=(()=>{
 const G=window.WorldGame,Art=window.WorldArt,F=window.NicoleForest,V=window.NicoleVoice;
 const names=Art.names,worlds=Object.keys(names),$=s=>document.querySelector(s);
 let env,epoch=0,rec=null,busy=false,micOn=false,open=false,screen='',state=null;
 let current,waiting=false,hasHelp=false,modelled='',promptTimer,retry,recognitionTimer,failures=0,hearing=false;
 let active=false;
 let tasks=[],confirming='',lastMiss='',adult=false,hold=0;
 const btn=(w,label,html,c='')=>'<button class="'+c+'" data-w="'+w+'" aria-label="'+label+'">'+html+'</button>';
 const steps={forest:['Прыгни вместе с папой!','Покажите один прыжок и подождите. Пусть Николь сама попросит ещё или покажет два пальца.'],
 shop:['Откроем магазин на столе?','Предложите один фрукт. Пусть Николь решит, добавить ли второй и третий.'],
 park:['Теперь поиграем в мяч!','Покатите Николь настоящий мяч. Подождите, пока она сама захочет вернуть его или попросить ещё.']};
 const tips={forest:'Прыгай · Ещё · Две лягушки · Три · Подружка · Путаница · Петь · Вместе · Спать · Вставай · Ам · Иди сюда',shop:'Арбуз · Дай дыню · Два арбуза · Ещё · Три · На · Помоги',park:'Привет · Можно · Я тоже · Моя очередь · Дай мяч · На · Помоги'};
 function delay(ms,f){const id=epoch;tasks.push(setTimeout(()=>{if(id===epoch)f()},ms))}
 function close(){
  clearTimeout(retry);clearTimeout(recognitionTimer);
  const old=rec;rec=null;hearing=false;active=false;
  if(old){old.onresult=old.onerror=old.onend=old.onstart=old.onspeechstart=old.onspeechend=null;try{old.abort()}catch{}}
 }
 function cancel(){
  epoch++;close();clearTimeout(hold);clearTimeout(promptTimer);tasks.forEach(clearTimeout);tasks=[];
  waiting=false;busy=false;confirming='';V.stop();F.stop();$('.scene14')?.classList.remove('talk');
 }
 function leave(){if(!open)return;cancel();open=false;screen='';adult=false;state=null;lastMiss='';env.remote.offer('Ожидаем звонок')}
 const icon=k=>env.icon(k);
 function bar(){
  return '<div class="wbar">'+btn('home','К мирам',icon('back'))+'<b>'+names[state.world]+'</b>'+btn('tools','Для взрослых, удерживайте',icon('parent'))+'</div>';
 }
 function micLabel(){
  const b=$('[data-w="mic"]');if(!b)return;
  b.classList.toggle('active14',active);b.classList.toggle('on14',micOn);b.setAttribute('aria-pressed',String(micOn));
  b.innerHTML=icon(micOn?'mic':'mute')+(screen==='map'?'<span>'+(active?'Слушаю':micOn?'Включаю…':'Играть голосом')+'</span>':'');
 }
 function map(opts){
  env=opts;open=true;screen='map';state=null;adult=false;
  const copy=['Прыгай, пой, лови комаров','Выбирай и угощай','Сыграем в мяч?'];
  env.show('<div class="map14"><nav><a href="./">'+icon('back')+'Сказки</a><b>Мир Николь</b><button data-do="parent" aria-label="Родителям">'+icon('parent')+'</button></nav>'+
   '<header><h1>Куда отправимся?</h1></header><div class="worlds14">'+worlds.map((k,i)=>btn('go:'+k,names[k],'<div class="cover14">'+Art.stage({s:G.init(k)},true)+'</div><div class="label14"><b>'+names[k]+'</b><small>'+copy[i]+'</small></div>','destination14')).join('')+'</div>'+
   '<footer>'+btn('mic','Голосовое управление','', 'mic14')+'<button data-do="oldcalls">'+icon('phone')+'Звонки</button></footer><p class="info14" role="status"></p><small class="ver14">16.0</small></div>');
  micLabel();status('Скажите «лес», «магазин» или «площадка»');
  waiting=true;if(micOn)listen();
 }
 function status(t){const el=$('.info14');if(el)el.textContent=t}
 function caption(t){const el=$('.line14');if(el)el.textContent=t}
 function start(world){env.context();play(G.begin(world))}
 function mount(r){
  env.show('<section class="universe14">'+bar()+'<div class="scene14">'+Art.stage(r)+'</div>'+
   btn('worm','Червячок, перейти в другой мир',NicoleArt.portrait(1),'worm14')+
   '<div class="bubble14"><div class="line14" aria-live="polite"></div><div class="info14" role="status"></div><div class="options14"></div></div><div class="dock14">'+btn('repeat','Повторить',icon('repeat'))+btn('mic','Микрофон','','mic14')+btn('stop','Стоп','✋')+btn('bye','Закончить',icon('phone'),'finish14')+'</div><aside class="coach14" hidden></aside></section>');
  micLabel();caption(r.title||r.lines.at(-1)||names[state.world]);
 }
 function say(list,done){
  const token=epoch;
  const parts=list.flatMap(line=>window.WorldClips.resolve(line,state.world));
  let index=0;
  const next=()=>{
   if(epoch!==token)return;
   if(!parts.length){$('.scene14')?.classList.remove('talk');done();return}
   const [id,key,title]=parts.shift();
   const scene=$('.scene14');
   caption(title||key);
   if(current?.counting&&state.world==='shop'&&list===current.lines){
    const n=++index;
    scene?.querySelectorAll?.('.basket14 div svg').forEach((el,i)=>{
     el.classList.toggle('nextFruit16',i>=n);
     el.classList.toggle('countFruit16',i===n-1);
    });
    if(n===3)caption(G.countLabel(state.item,3)+'!');
   }
   const end=()=>{if(token!==epoch)return;scene?.classList.remove('talk');delay(145,next)};
   if(!env.settings.volume){delay(1050,end);return}
   V.play(env.context(),id,key,env.settings.pace,()=>{if(token===epoch)scene?.classList.add('talk')},end,()=>{
    env.notify('Запись не загрузилась. Нажмите повтор.');delay(900,end);
   });
  };
  next();
 }
 function perform(r,done){
  const kind=({triple:'jump',jump:'jump',high:'jump',low:'jump',fast:'jump',double:'jump',dance:'spin',stamp:'stamp',eat:'jump'})[r.fx];
  if(!kind)return say(r.lines,done);
  const stage=$('.universe14'),token=epoch;
  let beat=0;
  function one(){
   if(token!==epoch)return;
   const reverse=!!((state.visits+beat)%2===0),speed=(r.fx==='fast'?1.42:1)*env.settings.pace;
   const spec={world:true,kind,key:kind+Number(reverse),low:r.fx==='low',count:state.count,reverse,seconds:4.2,still:r.fx==='eat',high:r.fx==='high'};
   const begin=()=>{
    if(token!==epoch)return;
    if(r.times>1)caption(['Один','Два','Три'][beat]);
    else if(state.count>1&&['jump','dance'].includes(r.fx))caption(G.countLabel('',state.count)+(r.fx==='jump'?' прыгают!':' танцуют!'));
    F.start(stage,spec,speed);
   };
   const end=()=>{
    if(epoch!==token)return;
    if(++beat<r.times)return delay(150,one);
    F.stop();caption('Ещё?');done();
   };
   const silent=()=>{begin();delay(4200/speed,end)};
   if(env.settings.volume)V.play(env.context(),94,spec.key,speed,begin,end,silent);else silent();
  }
  if(r.lines.length)say(r.lines,one);else one();
 }
 function play(r){
  cancel();adult=false;state=r.s;current=r;modelled='';lastMiss='';hasHelp=false;failures=0;busy=true;screen='game';
  env.remote.offer(names[state.world],[['stop','Стоп'],['bye','Пока']]);
  mount(r);
  if(state.mode==='end'){
   say(r.lines,finish);return
  }
  perform(r,()=>waitTurn(false));
 }
 function finish(){
  cancel();screen='finish';
  const [heading,p]=steps[state.world];
  env.show('<div class="end14"><div>'+NicoleArt.portrait(1)+'<h1>'+heading+'</h1><p>'+p+'</p>'+btn('home','К мирам',icon('back')+'К мирам')+'</div></div>');
 }
 function showChoices(only){
  if(screen!=='game'||!waiting)return;
  hasHelp=true;const s=state;
  if(only&&confirming){
   $('.options14').innerHTML=btn('card:'+confirming,'Да',Art.picture('yes',s)+'<small>Да</small>','agree16')+btn('card:no','Нет',Art.picture('no',s)+'<small>Нет</small>','deny16');return;
  }
  const list=only||G.choices(s);
  $('.options14').innerHTML=list.map(a=>btn('card:'+a,G.labels[a]||'Повторить',Art.picture(a.split(':')[0],s)+'<small>'+label(a)+'</small>',a===modelled?'suggest14':'')).join('');
 }
 function label(a){
  if(a.startsWith('group:'))return G.countLabel('',+a.split(':')[1]);
  if(a.includes(':')&&!a.startsWith('echo:'))return G.countLabel(a.split(':')[0],+a.split(':')[1]);
  if(a.includes(':'))return a.startsWith('echo:')?a.slice(5):G.labels[a.split(':')[0]];
  if(a==='double')return 'Два прыжка';
  if(a==='one'||a==='two'||a==='three')return G.model(state,a)[0];
  if(a==='train')return 'Вместе';
  return G.labels[a]||'Повторить';
 }
 function waitTurn(afterHint){
  clearTimeout(promptTimer);
  busy=false;waiting=true;
  if(!afterHint)hasHelp=false;
  env.remote.offer(names[state.world],G.choices(state).map(k=>['world:'+k,label(k)]).concat([['stop','Стоп'],['bye','Пока']]));
  status(micOn?'Включаю микрофон…':'Можно включить микрофон или выбрать картинку');
  if(!micOn||env.settings.instant||env.settings.thinkMs===0||state.mode==='pause'||state.mode==='travel'){showChoices();if(micOn)delay(220,listen);return}
  if(micOn)delay(220,listen);
  // One invitation at most. A timeout only changes the help available.
  const token=epoch;
  function help(){
   if(token!==epoch||!waiting||adult||confirming||hasHelp)return;
   if(hearing)return void(promptTimer=setTimeout(help,450));
   if(afterHint||!micOn||!env.settings.volume||env.settings.hints===false)return showChoices();
   preview('',G.hint(state));
  }
  promptTimer=setTimeout(help,afterHint?5000:(env.settings.thinkMs??8000));
 }
 function preview(k,line){
  cancel();busy=true;modelled=k;hasHelp=false;$('.options14').replaceChildren();micLabel();status('Твоя очередь');
  say([line],()=>waitTurn(true));
 }
 function handle(a){
  if(!open||!a)return false;
  if(screen==='map'){
   const dest=({frog:'forest',cow:'shop',give:'park',jump:'forest'})[a]||a;
   if(!worlds.includes(dest))return false;
   start(dest);return true;
  }
  if(screen!=='game'||busy&&!['stop','bye','worm'].includes(a))return false;
  const r=G.move(state,a);if(!r)return false;
  play(r);return true;
 }
 function toggle(){
  if(!env.recognizer){env.notify('В этом браузере нет распознавания речи. Доступны картинки.');return}
  if(!micOn&&!env.allow())return;
  micOn=!micOn;failures=0;close();micLabel();
  if(!micOn){
   confirming='';status('Микрофон выключен');if(screen==='game'&&waiting)showChoices();
  }else{
   env.context();
   if(waiting){if(screen==='game'&&!confirming){$('.options14').replaceChildren();waitTurn(false)}else listen()}
   else status('Слушаю после реплики');
  }
 }
 function listen(){
  if(!open||!waiting||busy||rec||adult||!micOn||document.hidden)return;
  env.sessionType('auto');
  let r;
  function valid(){return open&&rec===r&&waiting&&!adult}
  function failure(fatal=false,quiet=false){
   if(!valid())return;close();micLabel();
   if(!quiet)failures++;
   if(fatal||failures>=3){
    micOn=false;confirming='';micLabel();status('Микрофон недоступен. Можно выбрать картинку.');showChoices();return;
   }
   status(quiet?'Включаю микрофон…':'Пробую ещё раз…');retry=setTimeout(listen,quiet?350:850);
  }
  try{
   r=rec=new env.recognizer();r.lang='ru-RU';r.interimResults=false;r.continuous=false;r.maxAlternatives=1;
   r.onstart=()=>{if(valid()){active=true;micLabel();status(confirming?'Верно? Да или нет?':screen==='map'?'Лес, магазин или площадка?':hasHelp?'Слушаю. Можно и показать.':'Слушаю…')}};
   r.onspeechstart=()=>{if(valid()){
    hearing=true;
    clearTimeout(recognitionTimer);
    recognitionTimer=setTimeout(()=>failure(false,true),20000);
   }};
   r.onspeechend=()=>{if(valid()){
    status('Секундочку…');
    clearTimeout(recognitionTimer);recognitionTimer=setTimeout(()=>failure(false,true),4500);
   }};
   r.onend=()=>failure(false,true);r.onnomatch=()=>failure(false,true);
   r.onerror=e=>failure(['not-allowed','service-not-allowed','language-not-supported','audio-capture'].includes(e.error),e.error==='no-speech');
   r.onresult=e=>{
    if(!valid())return;
    const item=e.results[e.resultIndex||0];if(!item?.isFinal)return;
    const {transcript,confidence}=item[0];close();micLabel();failures=0;
    const a=G.parse(transcript,env.settings.aliases,state||{});
    if(confirming){
     const previous=confirming;
     if(a==='yes'||a===previous)return handle(previous);
     if(a==='no'){confirming='';modelled='';$('.options14').replaceChildren();waitTurn(true);return}
     if(!a||!G.move(state,a)){retry=setTimeout(listen,400);return}
     confirming='';modelled='';$('.options14').replaceChildren();
    }
    const legal=screen==='game'&&a&&G.move(state,a);
    if(legal&&!['stop','bye','no','pair'].includes(a)&&(env.settings.verify||!Number.isFinite(confidence)||confidence<.67)){
     confirming=a;modelled=a;status('Верно?');caption(G.labels[a]||a.split(':')[1]||'Повторить?');
     clearTimeout(promptTimer);showChoices([a,'no']);
     const model=G.model(state,a);
     waiting=false;busy=true;
     say(model,()=>{busy=false;waiting=true;if(micOn){status('Верно? Да или нет?');delay(200,listen)}else showChoices()});
     return;
    }
    if(!handle(a)){
     lastMiss=G.norm(transcript).slice(0,32);status('Я слушаю. Попробуй ещё раз.');retry=setTimeout(listen,400);
    }
   };
   recognitionTimer=setTimeout(()=>failure(false,true),15500);
   r.start();
  }catch{failure(true)}
 }
 function coach(){
  if(screen!=='game'||!waiting)return;
  clearTimeout(promptTimer);adult=true;close();micLabel();
  const el=$('.coach14');el.hidden=false;
  const keys=[...new Set([...G.choices(state),...(state.world==='forest'?['friend','one','two','three','hide','mix','jump','high','fast','sing','train','dance','sleep','wake','come','eat']:state.world==='shop'?[...G.fruit,'one','two','three']:['join','mine','take','give','help']),'more','yes','no','stop','bye'])];
  el.innerHTML='<div><h2>Помочь с ответом</h2><p>Подтвердите жест или слово. Можно и просто показать варианты.</p><div>'+keys.map(k=>btn('adult:'+k,label(k),label(k))).join('')+'</div><p>'+tips[state.world]+'</p>'+
   (lastMiss?'<p>Добавить в словарь на этом устройстве</p><div><input id="heard14" maxlength="32" aria-label="Как услышал микрофон"><select id="meaning14">'+Object.keys(G.models).filter(k=>!['bye','stop','no'].includes(k)).map(k=>'<option value="'+G.labels[k]+'">'+G.labels[k]+'</option>').join('')+'</select>'+btn('learn','Сохранить','Сохранить')+'</div>':'')+
   btn('cards','Показать картинки','Показать картинки')+btn('close','Закрыть','Закрыть')+'</div>';
  if(lastMiss)$('#heard14').value=lastMiss;
 }
 function resume(cards=false){adult=false;$('.coach14').hidden=true;confirming='';waitTurn(true);if(cards)showChoices()}
 function click(a){
  if(!open)return;
  if(a==='home')return env.home();
  if(a.startsWith('go:'))return start(a.slice(3));
  if(a==='mic')return toggle();
  if(a==='tools'){if(!adult)env.notify('Удерживайте кнопку, пока герой слушает.');return}
  if(a==='repeat'){if(state.mode!=='end')play(current);return}
  if(a==='close'||a==='cards')return resume(a==='cards');
  if(a==='learn'){
   const form=G.norm($('#heard14').value),target=$('#meaning14').value;
   if(!form||G.parse(form)||env.settings.aliases.some(v=>G.norm(v.form)===form))return env.notify('Уже знакомое слово или пустое поле.');
   env.settings.aliases.push({form,target});env.save();lastMiss='';env.notify('Слово сохранено');return resume();
  }
  if(a.startsWith('adult:'))return handle(a.slice(6));
  if(a.startsWith('obj:')||a.startsWith('card:')){
   if(!waiting||adult)return;
   const k=a.slice(a.indexOf(':')+1);
   if(confirming){
    if(k===confirming)return handle(k);
    if(k==='no'){close();confirming='';modelled='';$('.options14').replaceChildren();waitTurn(true)}
    return;
   }
   if(a.startsWith('obj:')&&micOn&&!hasHelp&&state.mode!=='travel'){
    status('Слушаю…');return;
   }
   if(!handle(k))env.notify('Попробуйте другую картинку.');
   return;
  }
  handle(a);
 }
 function bind(app){
  app.addEventListener('click',e=>{const a=e.target.closest('[data-w]')?.dataset.w;if(a)click(a)});
  app.addEventListener('pointerdown',e=>{if(e.target.closest('[data-w="tools"]'))hold=setTimeout(coach,700)});
  app.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.closest('[data-w="tools"]'))coach()});
  for(const ev of ['pointercancel','pointerup','pointerleave'])app.addEventListener(ev,()=>clearTimeout(hold));
 }
 return {map,bind,leave,suspend:()=>{micOn=false;leave()},answer:a=>{if(!open||!state)return false;handle(a.replace(/^world:/,''));return true}};
})();
