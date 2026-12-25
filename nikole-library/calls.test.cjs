const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
// Run with Node in the app directory. Fake transcripts exercise routing only.
process.chdir(__dirname);
global.window=global;
let nodes={},listeners={},tasks=new Map(),num=0,spoken=[],mic,saved,defaults={lang:'de-DE'};
const fresh=()=>({querySelector:s=>document.querySelector(s),innerHTML:'',replaceChildren(){},classList:{remove(){},toggle(){},add(){}},children:[],style:{setProperty(){}},setAttribute(){},addEventListener(k,f){listeners[k]=f},play:()=>Promise.resolve(),load(){},pause(){},removeAttribute(){}});
global.document={querySelector:s=>nodes[s]??=fresh(),getElementById:s=>nodes[s]??=fresh(),addEventListener(){}};
global.scrollTo=global.addEventListener=()=>{};
global.setTimeout=(fn,ms)=>{tasks.set(++num,{fn,ms});return num};global.clearTimeout=k=>tasks.delete(k);
global.localStorage={getItem:()=>JSON.stringify(defaults),setItem:(k,v)=>saved=v};
global.requestAnimationFrame=()=>1;global.cancelAnimationFrame=()=>{};
global.confirm=()=>true;
global.SpeechRecognition=class{start(){mic=this;this.onstart()}abort(){mic=null}};
require('./call-forest.js');
const voices=require('./cast.test.cjs');
NicoleForest.start=()=>{}; // actual SVG rendering covered by browser simulation
let playTask;
global.NicoleVoice={warm(){},stop(){clearTimeout(playTask)},play(ctx,id,line,pace,start,end){assert(voices[id][line]||voices[10][line],'missing audio '+id+' '+line);spoken.push([id,line]);start();playTask=setTimeout(end,90)}};
for(let x of ['art','stories','words','plan','music','remote','play','duet','party','pond'])require('./call-'+x+'.js');
vm.runInThisContext(fs.readFileSync('calls.js','utf8').replace(/\}\)\(\);\s*$/,'window.testApi=()=>({phase,idx,turn,paused,shown,lastItem,teaching,actor,enabled,interpret,confirmation,answerAction,settings,who,invite,game,trail,target,longWord,noteWord,pictureTime,paceSamples,topicsOpen,repairCount,lastCmd,activity,adultOpen,picksToday});})();'));
const tap=a=>listeners.click({target:{closest:()=>({dataset:{do:a}})}});
const get=()=>testApi();
async function tick(){
 await new Promise(r=>setImmediate(r));
 let jobs=[...tasks].sort((a,b)=>a[1].ms-b[1].ms);
 if(!jobs.length)throw Error('No tasks '+get().phase+' '+spoken.at(-1));
 tasks.delete(jobs[0][0]);jobs[0][1].fn()
}
async function until(p){for(let j=0;j<22;j++){if(p())return;await tick()}throw Error(get().phase)}
async function waiting(){await until(()=>get().phase==='wait')}
async function begin(i){await tap('dial'+i);await tap('start');await waiting()}
async function say(transcript,confidence=.97){
 await until(()=>!!mic);let current=mic;
 current.onresult({resultIndex:0,results:[{isFinal:true,0:{transcript,confidence}}]})
}
async function pick(n=0){await tap('pick'+n);await waiting()}
(async()=>{
let count=0;
const classify=raw=>NicoleWords.parse(raw,NicoleCalls[8].turns[0].options);
for(const w of ['да','ja','yes','da'])assert.equal(classify(w),'pick0');
for(const w of ['nein','нет','нет спасибо','No'])assert.equal(classify(w),'no');
for(const w of ['Hallo','Hi','привет'])assert.equal(classify(w),'hello');
for(const w of ['тишина','не да','да нет','город','да я хочу другое',' '])assert.equal(classify(w),'');
for(const w of ['чао','goodbye','пока','Tschüss'])assert.equal(classify(w),'bye');
assert.equal(NicoleWords.parse('дай',NicoleCalls[1].turns[1].options),'');
assert.equal(NicoleWords.parse('на',NicoleCalls[1].turns[1].options),'pick0');
assert.equal(NicoleWords.parse('моё слово',NicoleCalls[8].turns[0].options,[{form:'моё слово',target:'Да'}]),'pick0');

for(const who of NicoleCalls){
 const routes=new Map([[0,[]]]);
 for(const [idx,route] of routes){
  const t=who.turns[idx];assert(t,who.name+' '+idx);
  for(const [k,opt] of t.options.entries()){
   if(Number.isInteger(opt.to)&&!routes.has(opt.to))routes.set(opt.to,[...route,k]);
  }
 }
 assert.equal(routes.size,who.turns.length,'unreachable '+who.name);
 await begin(who.id);await tap('demo');await waiting();assert.equal(get().idx,0);await tap('end');
 for(const [idx,route] of routes){
  const t=who.turns[idx];
  for(let k=0;k<t.options.length;k++){
   await begin(who.id);for(const n of route)await pick(n);
   assert.equal(get().idx,idx);
   let opt=t.options[k];count++;
   await tap('show');await tap('hear'+k);await waiting();assert.equal(get().idx,idx);
   if(opt.to==='end'){await tap('pick'+k);await until(()=>get().phase==='end');await tap('home');continue}
   await pick(k);if(opt.to==='pause')assert(get().paused);else assert.equal(get().idx,opt.to);
   await tap('undo');await waiting();assert.equal(get().idx,idx);assert(!get().paused);await tap('end');
  }
 }
 const loop=[...routes].find(([i])=>who.turns[i].options.some(o=>Number.isInteger(o.to)&&o.to<=i));
 assert(loop);
 for(let j=0;j<3;j++){
  const [idx,route]=loop;await begin(who.id);for(const n of route)await pick(n);
  const k=who.turns[idx].options.findIndex(o=>Number.isInteger(o.to)&&o.to<=idx);
  await pick(k);assert.equal(get().idx,who.turns[idx].options[k].to);await tap('end')
 }
}
for(const [id,path] of [
 [6,[['угу',1],['звёздочку',2],['совушка, помоги',4],['ищи',5],['спрячься',7],['иди',1],['луну',2],['там',3],['пой',6],['спи',8],['сова вставай',1]]],
 [7,[['тяп тяп лети',1],['к солнышку',4],['птичка сядь',5],['я',6],['ля ля',7],['лети',1],['к радуге',2],['выше',4],['сядь',5],['ты',7],['ещё',5]]],
 [3,[['мяу',1],['дай',2],['ищи',4],['там',5],['да',2]]],
 [4,[['да',1],['к дереву',2],['стой',3],['прыг',5],['стой',3]]],
 [5,[['привет',1],['да',2],['можно',3],['ты',6],['дай',4]]]
]){
 await begin(id);await tap('mic');
 for(const [word,n] of path){
  assert.equal(get().interpret('трактор'),'');
  assert.equal(get().interpret('не надо лететь'),'');
  await say(word);await waiting();assert.equal(get().idx,n,id+' '+word+' '+get().turn.line)
 }
 await tap('end');
}
console.log(count,'choices tested plus every demo, undo and 30 repeats');
await begin(8);await tap('mic');await say('Hallo');await waiting();assert.equal(get().idx,0);
await say('nein');await waiting();assert(get().paused);await pick(0);await say('ja');await waiting();assert.equal(get().idx,1);
await say('Wasser');await waiting();assert.equal(get().idx,1);await tap('mic');await say('Apfel');await waiting();assert.equal(get().lastItem,'🍎');await say('дай мяч');await waiting();assert.equal(get().idx,2);await tap('mic');await say('дай яблоко');await waiting();assert.equal(get().idx,3);await say('Tschüss');await until(()=>get().phase==='end');
for(let w of ['goodbye','good bye','пока','чао','Tschüss!','tschüss папа']){
 await begin(1);await tap('mic');await say(w);await until(()=>get().phase==='end')
}
await begin(1);await tap('mic');await say('тут');await waiting();await say('ой-ой');await waiting();assert.equal(get().idx,1);assert.equal(spoken.at(-1)[1],NicoleDialogue.leaf);
await say('на',.2);assert(get().confirmation);assert.equal(get().idx,1);await pick();assert.equal(get().idx,2);
await until(()=>!!mic);const stale=mic.onresult;await tap('end');stale({results:[{isFinal:true,0:{transcript:'Goodbye'}}]});assert.equal(get().phase,'home');
await begin(0);await tap('teach');await waiting();assert(get().teaching);await pick();await pick();await pick();assert.equal(get().idx,0);await tap('end');
await begin(8);await tick();await tick();await waiting();assert.equal(get().idx,0);await tap('mic');await until(()=>!!mic);mic.onerror({error:'no-speech'});assert.equal(get().idx,0);assert(!mic);await tap('end');
await tap('parent');await tap('home');assert.equal(get().phase,'home');
console.log('Voice, low confidence, silence, context, greeting, stop, goodbye, parents, teaching passed. Spoken clips',spoken.length)
const P=NicolePlan;
const s=get().settings;
let scenarios=0;
for(const who of NicoleCalls){
 for(const [k,[id]] of Object.entries(P.topics)){
  await begin(who.id);const before=get().turn.line;
  await tap('act-'+k);await waiting();
  if(id===who.id&&k!=='eat'){assert.equal(get().invite,'');assert.equal(get().turn.line,before);await tap('end');continue}
  assert.equal(get().invite,k);
  await pick(1);assert.equal(get().turn.line,before);assert.equal(get().who.id,who.id);
  await tap('act-'+k);await waiting();await pick();
  assert.equal(get().who.id,id??who.id);
  if(id===null){
   const game=k==='song'?NicoleMusic.turns(who.id):P.games[k];
   for(let n=0;n<game.length;n++){
    assert.equal(get().idx,n);
    for(let j=0;j<game[n].options.length;j++){
     await tap('hear'+j);await waiting();
     if(game[n].options[j].to==='end')continue;
     await pick(j);await tap('undo');await waiting();assert.equal(get().idx,n);
    }
    if(n<game.length-1)await pick(0);
   }
  }
  await tap('return');await waiting();assert.equal(get().who.id,who.id);assert.equal(get().turn.line,before);
  scenarios++;await tap('end')
 }
}
console.log(scenarios,'topic changes checked, including declines and returns');
for(const [i,key] of P.keys.entries()){
 s.focus=key;
 const p=P.paths[key];
 for(const [j,phrase] of p.steps.entries()){
  assert.equal(P.stage(s,key),j);
  await tap('lesson');await tap('start');await waiting();
  assert.equal(get().target.phrase,phrase);assert.equal(get().who.id,p.id);
  assert.equal(get().longWord(key),phrase);
  await tap('model');await waiting();
  assert(spoken.slice(-2).some(x=>x[1]===phrase),'Missing hint '+phrase);
  const picked=get().interpret(phrase);assert.equal(picked,key==='Всё'?'pick1':'pick0',phrase);
  await tap('mic');await say(phrase);await until(()=>['wait','end'].includes(get().phase));
  assert.equal(P.stage(s,key),j);
  await tap('home');await tap('parent');
  get().noteWord(phrase,2);assert.equal(P.stage(s,key),j);
  await listeners.change({target:{id:'',value:'3',dataset:{goal:String(j)}}});assert.equal(P.stage(s,key),j+1);
  await tap('home')
 }
 assert(P.plan(s).complete)
}
console.log('25 adaptive targets with spoken hints and manual progress passed');
s.focus='';s.words={};
await begin(1);await tap('mic');await say('тут');await say('му');
await waiting();assert.equal(get().invite,'moo');await say('да');await waiting();assert.equal(get().who.id,2);
await say('привет');await say('грушу');await waiting();assert.equal(get().lastItem,'🍐');
await say('позови зайчика');await say('ja');await waiting();assert.equal(get().who.id,0);
await say('zurück');await waiting();assert.equal(get().who.id,2);assert.equal(get().lastItem,'🍐');assert.equal(get().idx,2);
await say('назад');await waiting();assert.equal(get().who.id,1);assert.equal(get().idx,1);
await say('мяу');await say('nein');await waiting();assert.equal(get().who.id,1);assert.equal(get().idx,1);assert(!get().invite);
await say('кап кап');await say('да');await say('зонт');await waiting();assert.equal(get().game,'rain');assert.equal(get().idx,1);
await say('ля ля');await say('ja');await waiting();assert.equal(get().game,'song');
await say('нет');await waiting();assert(get().paused);assert.equal(get().interpret('му'),'');await say('tschüss');await until(()=>get().phase==='end');
await begin(0);await tap('mic');await say('му',.18);assert.equal(get().confirmation,'moo');assert(!get().invite);
await tap('confirmWord');await waiting();assert.equal(get().invite,'moo');
await say('нет');await waiting();assert.equal(get().who.id,0);assert(!get().invite);
await say('не хочу корову');await waiting();assert(!get().invite);assert.equal(get().idx,0);
await tap('topics');assert(get().topicsOpen);assert(!mic);
await tap('act-ball');await waiting();assert.equal(get().invite,'ball');await pick(0);assert.equal(get().game,'ball');
await say('дай мяч');await waiting();assert.equal(get().idx,1);await say('на мяч');await waiting();assert.equal(get().idx,2);
await tap('return');await waiting();assert.equal(get().idx,0);assert(!get().game);
get().paceSamples.splice(0,7,900,1350,11000);assert.equal(get().pictureTime(),2400);
get().paceSamples.splice(0,7,7200,8000,3800);assert.equal(get().pictureTime(),6200);
await tap('end');
console.log('Mixed-language topic changes, nested returns, low confidence and pause timing passed');
for(const [id,part] of NicoleMusic.pieces.entries()){
 await tap('tune'+id);await tap('start');await waiting();
 assert.equal(get().game,'song');assert.equal(get().turn.line,part[0]);
 await tap('mic');await say(part[5].split('|')[0]);await waiting();assert.equal(get().idx,1);
 assert.equal(get().turn.line,part[1]);await say(part[1]);await waiting();assert.equal(get().idx,2);
 assert.equal(spoken.at(-2)[1],part[2]);await say('ещё');await waiting();assert.equal(get().turn.line,part[0]);
 await say('nein');await waiting();assert(get().paused);await say('goodbye');await until(()=>get().phase==='end');await tap('home');
}
await begin(0);await tap('sing');await waiting();assert.equal(get().game,'song');
await tick();await tick();await waiting();assert.equal(get().idx,0);
await tap('return');await waiting();assert(!get().game);await tap('end');
console.log('All ten duets: partial syllable, phrase, repeat, decline, exit, silence and return passed');

const V=NicolePlay;
const play=async key=>{await tap('play-'+key);await tap('start');await waiting()};
for(const [id,p] of NicoleMusic.pieces.entries()){
 await tap('tune'+id);await tap('start');await waiting();await tap('mic');
 await say(p[1],.4);assert.equal(get().confirmation,'verse');await tap('confirmWord');await waiting();
 assert.equal(get().idx,2);assert.equal(spoken.at(-2)[1],p[2]);await tap('end');
}
for(let [id,route,...cases] of [
 [8,[],['да папа','pick0'],['неа','pick1'],['нет спасибо','pick1'],['не хочу мяч','pick1'],['не да','']],
 [1,[],['ку-ку','pick0'],['вот я','pick0']],
 [1,[0],['листик','pick0'],['на лист','pick0']],
 [2,[0],['ням ням','clarify'],['груша','pick1']],
 [2,[0,1],['да','pick0'],['на грушу','pick0'],['не дам','no']],
 [5,[0,0],['я тоже','pick0'],['можно мне','pick0'],['ich auch','pick0']],
 [9,[0,0],['ля-ля','pick1'],['спеть','pick1'],['обнять мишку','pick0']],
 [0,[0],['мяч','ballHere'],['ась дай','pick0'],['можно мне','pick1'],['дай яблоко','']],
 [0,[0,0,0],['ага','pick0'],['больше не хочу','no']],
 [7,[0,0],['я лечу','pick0'],['я тоже','pick0']]
]){
 await begin(id);for(const n of route)await pick(n);
 for(const [x,a] of cases)assert.equal(get().interpret(x),a,id+' '+x);
 await tap('end')
}
await begin(0);await pick();await tap('mic');await say('мяч');await waiting();
assert(!get().invite);assert.equal(spoken.at(-1)[1],'Мяч тебе?');await say('да');await waiting();assert.equal(get().idx,2);await tap('end');
await begin(2);await tap('mic');await say('му');await say('ням ням');await waiting();assert.equal(get().idx,1);assert(!get().lastItem);
await say('грушу');await waiting();assert.equal(get().lastItem,'🍐');await tap('end');
await begin(1);await tap('mic');await say('что-то чужое');await waiting();await until(()=>!!mic);
await say('опять другое');await waiting();while(tasks.size)await tick();assert(!mic);assert.equal(get().idx,0);await tap('end');
let checks=0;
for(const d of Object.values(V.deck)){
 await play(d.key);
 for(let i=0;i<d.turns.length;i++){
  const t=d.turns[i];assert.equal(get().turn.line,t.line,d.key);assert(t.options.length<=2);
  await tap('model');await waiting();
  for(let [j,o] of t.options.entries()){
   const a=get().interpret(o.word);
   assert(a.startsWith('pick')||a.startsWith('cmd')||a==='done',d.key+' '+o.word+' '+a);
   if(o.to==='end')continue;
   await pick(j);assert.equal(get().idx,o.to,d.key);checks++;
   await tap('undo');await waiting();assert.equal(get().idx,i);
  }
  if(i+1<d.turns.length){
   const j=t.options.findIndex(o=>o.to===i+1);
   if(j===-1)break;
   await pick(j);
  }
 }
 await tap('end')
}
for(const [k,d] of Object.entries(V.deck)){
 if(d.group!=='lead'||!d.turns[0].commands)continue;
 await play(k);await tap('mic');
 for(const c of d.turns[0].commands){
  await say(c.word);await waiting();assert.equal(get().lastCmd,c.word);
  await say('ещё');await waiting();assert.equal(get().lastCmd,c.word)
 }
 await say('пока');await until(()=>get().phase==='end');await tap('home')
}
await play('mine');await tap('mic');await say('нет');await waiting();assert.equal(get().idx,1);assert(!get().paused);await tap('end');
await play('echo1');await tap('mic');
for(const phrase of ['Кап-кап!','Кап-кап! Дождик.','Капает дождик!']){
 await say('кап кап');await waiting();assert(spoken.slice(-2).some(x=>x[1]===phrase))
}
await tap('end');
await tap('parent');await listeners.change({target:{dataset:{daily:'0'},value:'5',id:''}});assert.deepEqual(get().picksToday(),[5,0,4]);await tap('home');
for(const [id,tune,w,line,reply] of V.songs){
 await play('melody'+id);await tap('mic');await say(line);
 await waiting();assert.equal(get().idx,3);assert.equal(spoken.at(-2)[1],reply);
 await say('ещё');await waiting();assert.equal(get().idx,0);await say(tune);await waiting();assert.equal(get().idx,1);
 await say(w);await waiting();assert.equal(get().idx,2);
 await say(line);await waiting();assert.equal(get().idx,3);
 await say('всё');await until(()=>get().phase==='end');await tap('home');
}
await play('echo1');await tap('mic');await say('му');await waiting();
assert.equal(get().game,'echo2');assert.equal(spoken.at(-1)[1],'Му!');
await say('му');await waiting();assert.equal(spoken.at(-1)[1],'Му! Корова!');
await tap('end');await tap('home');
for(const [id,line] of [[0,'Ась, кап-кап, там!'],[1,'Яблоко, где, ку-ку'],[2,'Кря-кря, му, мама']]){
 await play('tell'+id);await tap('mic');
 assert.equal(get().interpret('не '+line),'');
 await say(line);await waiting();assert.equal(get().idx,3);await tap('end');await tap('home')
}
assert.equal(Object.keys(V.deck).length,57);assert.equal(V.goals.length,19);
for(const d of Object.values(V.deck)){
 for(const id of d.group==='practice'?[0,1,2]:[d.id]){
  for(const t of d.turns){
   const speaker=t.verse!==undefined?23:id;
   assert(voices[speaker][t.line],id+' '+t.line);
   for(const o of t.options){
    if(o.reply)assert(voices[speaker][o.reply],id+' '+o.reply);
    if(t.verse===undefined)assert(voices[10][o.word],o.word);
   }
   if(t.goal)assert(voices[10][t.goal.phrase],t.goal.phrase);
  }
 }
}
console.log('Version 9.0. All 10 song shortcuts, context, retry, boundaries, echo, rotating goals and '+Object.keys(V.deck).length+' games, '+checks+' choices passed');

const du=global.NicoleDuet;
for(let i=0;i<3;i++){
 for(const line of du.bank[i])assert(voices[50+i][line],line);
 for(const line of du.songs)assert(voices[60+i][line],line);
 for(let visit=0;visit<=1;visit++)for(let path=0;path<=1;path++)for(let end=0;end<=1;end++)for(let level=0;level<=4;level++){
  const d={visit,path:0,end:0,level,soft:false,hits:0};let idx=0;
  while(idx<7){
   const t=du.turn(i,idx,d),k=idx===1?path:idx===4?end:0;
   const a=du.match(t.options[k].word,t);
   assert.equal(a,t.song?'hit10':'pick'+k,t.line);
   const answer=du.advance(i,idx,d,t,a);
   for(const line of [t.line,t.lead,...answer.lines].filter(Boolean))assert(voices[50+i][line]||voices[60+i][line],line);
   if(idx===5)assert.equal(answer.next,level?6:7);
   assert(answer.next>idx);idx=answer.next;
  }
  assert.equal(d.path,path);assert.equal(d.end,end);
 }
}
await tap('home');await tap('duet0');await tap('start');await waiting();await pick(1);
if(!get().enabled)await tap('mic');
get().settings.verify=false;
assert.equal(get().turn.line,'Ми-ми-ми');
for(const w of ['ми ми ми','МимиМИ!','Mi-mi-mi','ми, ми… ми'])assert.equal(get().interpret(w),'hit10');
for(const w of ['не ми ми ми','миша','мимо','мими 2','да','Tschüss Hallo',''])assert.equal(get().interpret(w),'');
await say('Hallo');await waiting();assert.equal(get().idx,0);
await say('мыло');await waiting();assert.equal(get().idx,0);
await say('ми ми ми',.48);assert.equal(get().confirmation,'hit10');assert.equal(get().idx,0);
await tap('retry');await say('мимими');await waiting();
assert(spoken.at(-2)[1].includes('Три «ми»'));assert.equal(get().idx,1);
await say('ля ля ля');await waiting();assert.equal(get().idx,1);assert.equal(spoken.at(-2)[1],'Ля-ля-ля');
await say('ещё');await waiting();assert.equal(get().idx,1);assert.equal(spoken.at(-2)[1],'Ми-ми-ми');
await say('в шапку');await waiting();assert.equal(get().turn.line,'Бо-бо-бо');
await say('бо бо бо');await waiting();
await say('иди');await waiting();
await say('спать');await waiting();assert.equal(get().turn.line,'Ля-ля-ля');assert.equal(spoken.at(-1)[1],'~Ля-ля-ля');
await say('ля ля ля');await waiting();assert.equal(get().turn.line,'Ми-ми-ма');
await say('ми ми ма');await until(()=>get().phase==='end');assert.equal(spoken.at(-1)[1],'Тише, мышка уснула.');
await tap('start');await waiting();await pick(1);if(!get().enabled)await tap('mic');
await say('ми ми');await waiting();assert.equal(spoken.at(-2)[1],'Ми');
await say('домик');await waiting();assert.equal(get().turn.line,'Та-та');
await say('ля ля ля');await waiting();assert.equal(spoken.at(-2)[1],'~Ля-ля-ля');
await say('nein',.5);await waiting();assert(get().paused);
await tap('pick0');await waiting();assert.equal(get().idx,3);
await say('тук');await waiting();await pick();await tap('pick0');await until(()=>get().phase==='end');
await tap('home');await tap('duet1');await tap('start');await waiting();if(!get().enabled)await tap('mic');
await say('Tschüss');await until(()=>get().phase==='end');
await tap('home');await tap('duet2');await tap('start');await waiting();await pick(1);
const last=spoken.length;
await pick();assert.equal(spoken[last][1],'Давай вместе!');
await tap('undo');await waiting();assert.equal(get().idx,0);await tap('home');
console.log('Version 10.0. All 120 routes, direct and partial replies, alternate tunes, refusal, replay, gesture and confidence checks passed');

const pond=global.NicolePond;
for(let i of [0,1,3])for(const line of pond.bank[i])assert(voices[70+i][line],line);
for(const [id,steps] of [[0,['menu','board','invite','place','finish']],[1,['menu','jump','bubble','plan','music','end']]]){
 for(const step of steps){
  const state={...pond.initial(),step,aboard:1};
  const t=pond.prompt(id,state);
  for(const [i,o] of t.options.entries()){
   assert(voices[pond.speaker(id,o.word)][o.word],o.word);
   const answer=pond.match(o.word,t,state);
   assert(answer==='pick'+i||o.word==='Пока'&&answer==='bye',o.word);
   const m=pond.move(id,state,'pick'+i);
   for(const c of m.cues)assert(voices[pond.speaker(id,c.line)][c.line],c.line);
   if(['jump','music','bubble'].includes(step)){
    assert.equal(m.cues.filter(c=>c.fx===step).length,i+1);
    assert.equal(m.d.total,i+1);
   }
  }
  assert.equal(pond.match('тишина',t,state),'');
  assert.equal(pond.match('стоп',t,state),'no');
  assert.equal(pond.match('goodbye',t,state),'bye');
  if(['board','jump','bubble','music'].includes(step)){
   for(const word of ['eine','одна','один','1','одну','eins'])assert.equal(pond.match(word,t,state),'pick0');
   for(const word of ['двух','две','два','2','цвай','zwei'])assert.equal(pond.match(word,t,state),'pick1');
   for(const word of ['eine eine','eine, eine, eine','eine-eine','одна одна'])assert.equal(pond.match(word,t,state),'clarifyCount');
   for(const word of ['да','три','не два','один два','2 3','ля ля ля',''])assert.equal(pond.match(word,t,state),'');
   assert.equal(pond.match('ква ква',t,state),'croak');
  }
 }
}
async function pondCall(i){
 await tap('home');await tap('duet'+i);await tap('start');await waiting();
 if(!get().enabled)await tap('mic');
 assert.equal(get().turn.step,'menu');
}
async function respond(text,next){
 await say(text);await waiting();assert.equal(get().turn.step,next,text);
}
await pondCall(0);
await respond('ква-ква','board');
await respond('мяу','board');await respond('ква ква','board');
await respond('eine eine','board');assert(get().turn.line.includes('Тогда двух'));
await respond('нет','board');assert(!get().paused);
await respond('eine','invite');
await respond('нет','place');assert(spoken.at(-2)[1].includes('берега'));assert(!get().paused);
await tap('undo');await waiting();assert.equal(get().turn.step,'invite');
await respond('да','place');assert(spoken.at(-2)[1].includes('Теперь их две'));
await respond('к цветам','finish');
let from=spoken.length;
await respond('ква-ква','garden');assert.equal(spoken.slice(from).filter(l=>l[1]==='Ква!').length,2);
await pondCall(0);await pick();await respond('zwei','place');await pick(1);
await respond('петь','island');
async function pickEnd(i){await tap('pick'+i);await until(()=>get().phase==='end')}
await pondCall(1);await respond('лягушка','jump');
await respond('eine eine eine','jump');assert(get().turn.line.includes('Всего два'));
from=spoken.length;await respond('да','plan');assert.deepEqual(spoken.slice(from).filter(l=>l[0]===94),[[94,'jump0'],[94,'jump1']]);
await respond('пузыри','bubble');await say('два',.4);assert.equal(get().confirmation,'pick1');assert.equal(get().turn.step,'bubble');
from=spoken.length;await pick(0);assert.equal(get().turn.step,'bubble');assert.equal(spoken.at(-1)[1],'Один');
await respond('один','foam');assert.equal(spoken.slice(from).filter(l=>l[1]==='Буль!').length,1);
await respond('лопни','show');await pondCall(1);await respond('ква','jump');await respond('стоп','jump');assert(get().paused);
await pick(0);await respond('один','plan');await respond('песенка','music');
from=spoken.length;await respond('две','sound');assert.deepEqual(spoken.slice(from).filter(l=>l[0]===94),[[94,'note0'],[94,'note1']]);
await respond('танцевать','style');await pondCall(1);await say('споём');await waiting();assert(get().turn.song);await tap('home');
console.log('Version 11. Pond prompts, actions, choice by gesture, repeats, DE, refusals, ambiguous counts and both song entries passed');

const party=global.NicoleParty;
for(let i=0;i<4;i++)for(const line of party.bank[i])assert(voices[80+i][line],line);
await pondCall(2);
assert(!get().shown);await until(()=>!!mic);
const question=get().turn.line;
mic.onerror({error:'no-speech'});assert(!get().shown);assert.equal(get().turn.line,question);
await until(()=>get().shown);assert.equal(get().turn.line,question);assert.equal(get().phase,'wait');
await respond('праздник','treats');await respond('арбуз','basket');
assert(!get().shown);await respond('ми ми ми','basket');assert(!get().shown);
await respond('один','extra');await respond('да','share');await respond('зайчику','beat');
await respond('барабан','beats');from=spoken.length;await respond('два','players');
assert.equal(spoken.slice(from).filter(l=>l[1]==='Бум!').length,2);
await respond('две','show');
await respond('танцуй','style');await respond('кружись','times');
await respond('два','afterDance');await respond('спой','tune');await respond('ми','times');
await respond('два','echo');await respond('ми ми','show');assert(spoken.at(-2)[1].includes('Здорово'));
await respond('прыгай','speed');await respond('высоко','times');await respond('один','curtain');
await pickEnd(1);
await pondCall(2);await respond('му','treats');await respond('арбуз','basket');
await respond('два арбуза','share');await respond('лягушке','beat');await respond('динь','beats');
await respond('один','players');await respond('одна','show');await respond('прыгай','speed');
await respond('низко','times');await respond('один','afterHop');await respond('спой','tune');
await respond('ля','times');await respond('два','echo');await respond('ля','show');
assert.equal(spoken.at(-2)[1],'Ля!');
await respond('танцуй','style');await respond('топ','times');await respond('два','curtain');
await respond('ещё','show');await respond('спой','tune');await tap('home');
console.log('Version 12. Voice-first wait, cow branches, frog ensemble, echo and child direction passed');

await pondCall(2);await respond('праздник','treats');
assert.equal(get().turn.line,'Арбуз или дыня?');
await until(()=>get().shown);await pick(0);
assert.equal(spoken.at(-1)[1],'Арбуз');assert.equal(get().turn.step,'treats');
assert(!get().shown);await respond('дыню','basket');
assert.equal(get().turn.line,'Сколько дынь? Одна или две?');
assert.equal(get().interpret('два арбуза'),'');assert.equal(get().interpret('две лягушки'),'');
await until(()=>get().shown);await pick(1);
assert.equal(get().turn.step,'basket');assert.equal(spoken.at(-1)[1],'Две');
await until(()=>get().shown);await pick(1);
assert.equal(get().turn.step,'basket');assert.equal(spoken.at(-1)[1],'Две');
await respond('две дыни','share');
assert.equal(get().turn.line,'Кому дадим одну? Зайчику или лягушке?');
await tap('home');await pondCall(2);await respond('праздник','treats');await respond('дыня','basket');
await respond('одну дыню','extra');assert.equal(get().turn.line,'Есть ещё одна. Добавим?');
await respond('нет','share');assert.equal(spoken.at(-2)[1],'Оставим одну.');
await tap('home');await pondCall(2);await respond('праздник','treats');await respond('арбуз','basket');
await until(()=>get().shown);await pick(1);assert.equal(spoken.at(-1)[1],'Два');assert.equal(get().turn.step,'basket');
await say('два',.4);assert.equal(get().confirmation,'pick1');await pick(1);assert.equal(get().turn.step,'share');
await respond('лягушке','beat');await respond('барабан','beats');
await tap('act-pick1');await waiting();assert.equal(get().turn.step,'players');
await respond('одна','show');await respond('танцевать','style');
for(const w of ['кружится','кружит','кружиться','кружись'])assert.equal(get().interpret(w),'pick0');
await respond('топать','times');await respond('два','afterDance');
await respond('ля ля','afterDance');assert.equal(spoken.at(-1)[1],'Петь');await respond('петь','tune');
await tap('home');await tap('duet2');await tap('start');await waiting();
if(get().enabled)await tap('mic');
await pick(0);await until(()=>get().shown);await pick(1);
assert.equal(get().turn.step,'treats');await until(()=>get().shown);await pick(1);assert.equal(get().turn.step,'basket');
get().settings.practiceWords=false;await pick(1);assert.equal(get().turn.step,'share');await tap('home');
console.log('Version 13. Fruit, voice practice, repeat taps, gesture support and new movement words passed');

})().catch(e=>{console.error(e,spoken.slice(-6));process.exitCode=1})
{
 const forestBank=require('./forest13.json'),used=new Set();
 for(const [fx,variant,line,key] of [['jump',0,'Ква!','jump'],['hop',1,'Прыг!','jump'],['song',0,'Ми','mi'],['song',1,'Ля','la'],['music',0,'Ля','note'],['note',0,'Ля','note'],['dance',0,'Ух!','spin'],['dance',1,'Топ!','stamp']]){
  for(let beat=1;beat<=2;beat++){
   const spec=NicoleForest.select({fx,view:{step:'times',variant,players:2},beat,line});
   assert.equal(spec.key,key+(beat-1));assert.equal(spec.reverse,beat===2);
   assert.equal(spec.low,fx==='hop');assert.equal(spec.count,2);
   assert.ok(forestBank[spec.key].length>20000);used.add(spec.key);
  }
 }
 assert.equal(used.size,12);
 assert.equal(NicoleForest.select({fx:'song',line:'Ля',view:{step:'echo'},beat:1}),null);
 assert.equal(NicoleForest.select({line:'Одна или две?',view:{step:'players'}}),null);
 console.log('Forest: 12 musical clips, directions, count, height and short echo');
}
