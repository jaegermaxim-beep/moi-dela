// Мир Николь 16.0 · node --test Nicole16.test.cjs
// Имитация распознавания, времени и хранилища. Проверки на iPad проводятся отдельно.
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const {execFileSync} = require('node:child_process');
const root = [process.cwd(),path.resolve('nikole-library'),__dirname].find(d=>fs.existsSync(path.join(d,'calls.test.cjs')));
if (!root) throw Error('Запустите из каталога nikole-library версии 16.0');
const read = f=>fs.readFileSync(path.join(root,f),'utf8');
function logic(){
 const w={}; w.window=w;
 for(const f of ['world-logic.js','call-cast.js','world-clips.js'])vm.runInNewContext(read(f),w,{filename:f});
 return w;
}
const G=logic().WorldGame;
function walk(world,...words){
 let r=G.begin(world);
 for(const word of words){
  const a=G.parse(word,[],r.s);
  r=G.move(r.s,a);assert.ok(r,'Нет перехода по слову «'+word+'»');
 }
 return r;
}
// Применяем только стенд из штатной проверки. Стандартные сценарии здесь не запускаются.
function call(body){
 const source=read('calls.test.cjs'), end=source.indexOf('(async()=>{');
 assert.ok(end>0,'Изменился тестовый стенд calls.test.cjs');
 const script=source.slice(0,end)+'\n(async()=>{'+body+'})().catch(e=>{console.error(e); process.exitCode=1})';
 return JSON.parse(execFileSync(process.execPath,['-e',script],{cwd:root,encoding:'utf8',timeout:15000}).trim());
}
test('Тяп-Тяп должна различать собственное пение ребёнка и просьбу «пой»',()=>{
 const r=call(`
 await begin(7);for(const i of [0,1,1,0])await pick(i);
 const mapped=w=>get().turn.options[Number(get().interpret(w).slice(4))]?.word;
 console.log(JSON.stringify(['ля-ля','пой'].map(mapped)))`);
 assert.deepEqual(r,['Ля-ля','Пой']);
});
test('Совушка различает выбранную звезду и ошибочный ответ «там луна»',()=>{
 const r=call(`
 await begin(6);await pick(0);await pick(0);
 console.log(JSON.stringify(['вот звезда','там луна','совушка помоги'].map(w=>get().interpret(w))))`);
 assert.deepEqual(r,['pick0','','pick1']);
});
test('Первый тихий onend в обычном звонке даёт ещё одну попытку без касания',()=>{
 const r=call(`
 await begin(6);await tap('mic');await until(()=>!!mic);mic.onend();
 for(let i=0;i<10&&!mic&&tasks.size;i++)await tick();
 console.log(JSON.stringify({listening:!!mic,idx:get().idx}))`);
 assert.deepEqual(r,{listening:true,idx:0});
});
test('При низкой уверенности в звонке Николь может подтвердить выбор голосом',()=>{
 const r=call(`
 await begin(7);await tap('mic');await say('да',.3);await waiting();
 for(let i=0;i<10&&!mic&&tasks.size;i++)await tick();
 console.log(JSON.stringify({listening:!!mic,idx:get().idx}))`);
 assert.deepEqual(r,{listening:true,idx:0});
});
test('Карточки пруда соответствуют вопросу «Танцевать или прыгать?»',()=>{
 const r=G.begin('forest');
 for(const x of ['dance','jump'])assert.ok(G.choices(r.s).includes(x),'Нет карточки '+x);
});
test('Помощь с арбузами и отказ поделиться сохраняют оба арбуза',()=>{
 const r=walk('shop','дай два арбуза','да','нет');
 assert.equal(r.s.order.length,2);
});
test('«Ещё» при полной корзине не должно стирать уже выбранные фрукты',()=>{
 const r=walk('shop','дай два арбуза','помоги','ещё');
 assert.ok(r.s.order.length>=2,'После «ещё» фруктов в корзине '+r.s.order.length);
});
test('Согласование «одно яблоко» в голосовой проверке количества',()=>{
 const r=walk('shop','дай одно яблоко');
 assert.equal(G.model(r.s,'one')[0],'Одно');
});
test('Подсказка после просьбы о помощи с арбузами предлагает ответ ребёнка',()=>{
 const r=walk('shop','дай два арбуза');
 assert.notEqual(G.hint(r.s),r.lines.at(-1).replace('!',''),'Герой предлагает повторить свою просьбу о помощи');
});
test('Запрещённые источники не используются даже при прямом запросе роли',()=>{
 const C=logic().NicoleCast;
 const denied=[1,4,8,12,15,19,34,37,41,51,61,71,81];
 for(const a of denied)for(const line of Object.keys(C.voices)){
  const id=C.source(a,line);
  assert.ok(id!=null&&!denied.includes(id),line);
 }
 assert.equal(C.source(1,'Нет такой записи 15.0'),null);
 assert.doesNotMatch(read('calls.js')+read('call-voice.js'),/SpeechSynthesisUtterance|speechSynthesis[.]speak/);
});
function worldHarness(){
 const w=logic(), spoken=[], jobs=new Map(), nodes={};
 let clock=0,seq=0,rec,click;
 const get=q=>nodes[q]??={classList:{toggle(){},add(){},remove(){}},setAttribute(){},replaceChildren(){this.innerHTML=''},innerHTML:''};
 w.document={querySelector:get,hidden:false};
 w.setTimeout=(fn,ms)=>{jobs.set(++seq,{fn,t:clock+ms});return seq};
 w.clearTimeout=id=>jobs.delete(id);
 const advance=ms=>{
  const end=clock+ms;
  for(;;){
   const job=[...jobs].sort((a,b)=>a[1].t-b[1].t)[0];
   if(!job||job[1].t>end)break;
   jobs.delete(job[0]); clock=job[1].t;job[1].fn();
  }
  clock=end;
 };
 w.WorldArt={names:{forest:'Лес',park:'Площадка',shop:'Магазин'},stage:()=>'',picture:()=>''};
 w.NicoleArt={portrait:()=>''};w.NicoleForest={stop(){}};
 w.NicoleVoice={stop(){},play(ctx,id,key,speed,start,end){spoken.push(key);start();end()}};
 vm.runInNewContext(read('world-ui.js'),w);
 w.NicoleWorlds.bind({addEventListener(k,fn){if(k==='click')click=a=>fn({target:{closest:()=>({dataset:{w:a}})}})}});
 w.NicoleWorlds.map({icon:()=>'',show(){},context(){},allow:()=>true,remote:{offer(){}},sessionType(){},
  settings:{volume:true,pace:1,aliases:[]},recognizer:class{start(){rec=this;this.onstart()}abort(){rec=null}}});
 click('mic');click('go:shop');advance(290); // Две мгновенные записи и две паузы по 145 мс
 return {advance,spoken,rec:()=>rec,cards:()=>get('.options14').innerHTML,click};
}
test('Три мира дают 8 секунд до подсказки и ещё 5 после неё, без автоматической покупки',()=>{
 const h=worldHarness();h.advance(7999);
 assert.equal(h.spoken.length,2);assert.equal(h.cards(),'');
 h.advance(1);assert.equal(h.spoken.length,3);
 h.advance(145+4999);assert.equal(h.cards(),'');
 h.advance(1);assert.match(h.cards(),/card:melon/);
 h.advance(20000);assert.equal(h.spoken.length,3);
});
test('Подсказка не перебивает речь на границе восьми секунд',()=>{
 const h=worldHarness();h.advance(7900);h.rec().onspeechstart();h.advance(1800);
 assert.equal(h.spoken.length,2);assert.equal(h.cards(),'');
 h.rec().onresult({resultIndex:0,results:[{isFinal:true,0:{transcript:'дыня',confidence:.94}}]});
 h.advance(500);assert.match(h.spoken.at(-1),/Сколько дынь/);
});
test('Запрет микрофона даёт карточки без автоматического перехода',()=>{
 const h=worldHarness();h.advance(300);h.rec().onerror({error:'not-allowed'});
 assert.match(h.cards(),/card:water/);h.advance(20000);assert.equal(h.spoken.length,2);assert.equal(h.rec(),null);
});
test('Потерянный голосовой пакет блокирует замену полного кэша или восстанавливается до активации',async()=>{
 const scope='https://example.org/app/',hooks={},saved=new Set();
 class Req{constructor(link){this.url=new URL(link,scope).href}}
 const cache={addAll:async xs=>Promise.all(xs.map(x=>cache.add(x))),async add(x){
  const url=new URL(x.url||x,scope).href;
  if(url.endsWith('voice15.json'))throw Error('Simulated interrupted transfer');
  saved.add(url);
 }};
 let skipped=false,task;
 vm.runInNewContext(read('sw.js'),{URL,Request:Req,self:{registration:{scope},location:new URL(scope),skipWaiting(){skipped=true},addEventListener:(k,f)=>hooks[k]=f},caches:{open:async()=>cache}});
 hooks.install({waitUntil:p=>task=p});
 const ok=await task.then(()=>true,()=>false);
 assert.equal(skipped,false);
 assert.ok(!ok||saved.has(scope+'voice15.json'),'Установка завершена без voice15.json, skipWaiting='+skipped);
});
test('Третий фрукт появляется по просьбе. Отказ, пауза и повтор не опустошают корзину',()=>{
 const path=['дай два арбуза','помоги','ещё'];
 assert.equal(walk('shop',...path).s.mode,'addThird');
 for(const [word,n] of [['да',3],['нет',2],['nein',2],['ещё',3]]){
  const r=walk('shop',...path,word);
  assert.deepEqual([...r.s.order],Array(n).fill('water'));
 }
 assert.equal(walk('shop',...path,'стоп','да','да','ещё').s.order.length,3);
 const apple=walk('shop','дай три яблока');
 assert.deepEqual([...apple.lines].slice(0,3),['Одно','Два','Три']);
 assert.equal(G.countLabel('melon',3),'Три дыни');
});
test('Различаем число лягушек и число прыжков',()=>{
 const r=walk('forest','ква','две лягушки прыгают');
 assert.equal(r.s.count,2);assert.equal(r.fx,'jump');assert.equal(r.times,1);
 assert.equal(walk('forest','две','ещё','нет').s.count,2);
 assert.equal(walk('forest','две','ещё','да').s.count,3);
 const jumps=walk('forest','три лягушки','прыгай три раза');
 assert.equal(jumps.times,3);assert.equal(jumps.s.count,3);
 assert.equal(walk('forest','прыгай три раза').s.count,1);
 assert.equal(walk('forest','eine eine').s.mode,'doubleCheck');
 assert.equal(walk('forest','eine eine','nein').s.count,1);
 assert.equal(walk('forest','eine eine','да').s.count,2);
});
test('Пение по очереди. Допевание, упрощение, завершение только по желанию',()=>{
 const path=['петь','вместе'];
 const r=walk('forest',...path,'ми ми');
 assert.ok(r.partial);assert.equal(r.lines.at(-1),'ми');assert.equal(r.s.level,0);
 const step=[...path,'ми ми ми','ми ма'];
 assert.equal(walk('forest',...step,'бо бо бо','ля ля').s.level,1);
 assert.equal(walk('forest',...step,'ми ма').lines.at(-1),'ми');
 const all=[...step,'ми ма ми','та па','та па ля'];
 assert.equal(walk('forest',...all).s.mode,'encore');
 assert.equal(walk('forest',...all,'нет').s.mode,'free');
 assert.equal(walk('forest',...all,'да').s.level,0);
 for(const [i,target] of G.tunes.entries()){
  const part=walk('forest',...path,...G.tunes.slice(0,i),target.split('-')[0]);
  assert.equal(part.partial,true);
  for(const l of part.lines)for(const [id,key] of logic().WorldClips.resolve(l,'forest'))assert.ok(logic().NicoleCast.source(id,key)!=null,key);
 }
});
test('На площадке можно присоединиться, попросить ход и передать мяч',()=>{
 for(const start of ['можно с вами','давай вместе']){
  const path=[start,'я тоже','на'];
  assert.equal(walk('park',start).s.mode,'together');
  assert.equal(walk('park',...path).s.ball,'rabbit');
  for(const request of ['дай мне','моя очередь','теперь моя очередь'])assert.equal(walk('park',...path,request).s.ball,'child');
  assert.equal(walk('park',...path,'дай мне','лови').s.mode,'missing');
 }
});
test('Тридцать секунд тишины, повторный запуск, поздний результат и остановка микрофона',()=>{
 const h=worldHarness();h.advance(500);
 const late=h.rec().onresult;h.rec().onend();h.advance(30000);
 assert.ok(h.rec());assert.equal(h.spoken.length,3);assert.match(h.cards(),/card:water/);
 h.click('mic');late({resultIndex:0,results:[{isFinal:true,0:{transcript:'дыня',confidence:.96}}]});
 h.advance(30000);assert.equal(h.rec(),null);assert.equal(h.spoken.length,3);
});
test('После конца речи подсказка ждёт итоговый результат. Исправление меняет выбор',()=>{
 const h=worldHarness();h.advance(7900);h.rec().onspeechstart();h.rec().onspeechend();h.advance(1800);
 const say=(transcript,confidence)=>h.rec().onresult({results:[{isFinal:true,0:{transcript,confidence}}]});
 assert.equal(h.spoken.length,2);say('арбуз',.23);h.advance(600);
 assert.match(h.cards(),/agree16/);say('дыня',.97);h.advance(600);
 assert.match(h.spoken.at(-1),/Сколько дынь/);
});
test('Голосом можно отклонить предположение в звонке и затем подтвердить новое',()=>{
 const r=call(`
  await begin(7);await tap('mic');await say('да',.35);await say('nein');await waiting();
  const before=get().idx;
  await say('да',.3);await say('да');await waiting();
  console.log(JSON.stringify([before,get().idx]))`);
 assert.deepEqual(r,[0,1]);
});
test('Цифры и слова дают одинаковые команды, в том числе в сочетании с действием',()=>{
 for(const [d,line] of [['1 лягушка','одна лягушка'],['2 лягушки прыгают','две лягушки прыгают'],['3 лягушки поют','три лягушки поют']]){
  assert.deepEqual(walk('forest',d),walk('forest',line));
 }
 assert.deepEqual(walk('shop','дай 3 яблока'),walk('shop','дай три яблока'));
});
test('После отказа кнопки подтверждения исчезают. Касанием микрофон можно выключить во время повтора',()=>{
 const r=call(`
  await begin(7);await tap('mic');await say('да',.2);await say('нет');await waiting();
  const stale=nodes['.pick'].innerHTML.includes('confirmWord');
  await until(()=>!!mic);mic.onend();await tap('mic');
  console.log(JSON.stringify([stale,get().enabled,get().idx,nodes['.pick'].innerHTML.includes('pick0')]))`);
 assert.deepEqual(r,[false,false,0,true]);
});
test('После потери набора статус готовности снимается. Повторная загрузка затрагивает только один файл',async()=>{
 const scope='https://example.org/app/',hooks={},files=new Set(),downloads=[];
 class Request{constructor(link){this.url=new URL(link,scope).href}}
 const cache={async addAll(xs){for(const x of xs){files.add(x.url);downloads.push(x.url)}},async keys(){return [...files].map(x=>new Request(x))},async match(){return new Response('{"record":"data"}')}};
 vm.runInNewContext(read('sw.js'),{URL,Request,self:{registration:{scope},skipWaiting(){},addEventListener:(k,f)=>hooks[k]=f},caches:{open:async()=>cache}});
 let task;
 hooks.install({waitUntil:p=>task=p});await task;downloads.length=0;
 const check=async type=>{
  let result;hooks.message({data:{type},ports:[{postMessage:x=>result=x}],waitUntil:p=>task=p});await task;return result;
 };
 assert.ok((await check('OFFLINE16_CHECK')).ready);
 assert.ok(files.delete(scope+'voice16.json'));
 const partial=await check('OFFLINE16_CHECK');assert(!partial.ready);assert.equal(partial.saved,partial.total-1);
 const after=await check('OFFLINE16_RETRY');assert.ok(after.ready);assert.equal(after.saved,after.total);
 assert.deepEqual(downloads,[scope+'voice16.json']);
});
test('Испорченный JSON при успешном HTTP не разрешает активацию нового кэша',async()=>{
 const hooks={},scope='https://example.org/app/';let activated=false,task;
 const cache={async addAll(){},async match(req){return new Response(req.url.endsWith('voice16.json')?'{':'{"record":"data"}')}};
 vm.runInNewContext(read('sw.js'),{URL,Request,self:{registration:{scope},skipWaiting(){activated=true},addEventListener:(k,f)=>hooks[k]=f},caches:{open:async()=>cache}});
 hooks.install({waitUntil:p=>task=p});await assert.rejects(task,SyntaxError);assert(!activated);
});
