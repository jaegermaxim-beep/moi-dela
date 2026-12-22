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
const voices=Array.from({length:11},(_,i)=>({...require('./speech71/'+i+'.json'),...require('./speech80/'+i+'.json')}));
voices[22]=require('./music80.json');
let playTask;
global.NicoleVoice={warm(){},stop(){clearTimeout(playTask)},play(ctx,id,line,pace,start,end){assert(voices[id][line],'missing audio '+id+' '+line);spoken.push([id,line]);start();playTask=setTimeout(end,90)}};
for(let x of ['art','stories','words','plan','music','remote'])require('./call-'+x+'.js');
vm.runInThisContext(fs.readFileSync('calls.js','utf8').replace(/\}\)\(\);\s*$/,'window.testApi=()=>({phase,idx,turn,paused,shown,lastItem,teaching,actor,enabled,interpret,confirmation,answerAction,settings,who,invite,game,trail,target,longWord,noteWord,pictureTime,paceSamples,topicsOpen});})();'));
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
 await begin(who.id);await tap('demo');await waiting();assert.equal(get().idx,0);
 for(let idx=0;idx<who.turns.length;idx++){
  const t=who.turns[idx];assert.equal(get().idx,idx);
  for(let k=0;k<t.options.length;k++){
   let opt=t.options[k];count++;
   await tap('show');await tap('hear'+k);await waiting();assert.equal(get().idx,idx);
   if(opt.to==='end')continue;
   await pick(k);if(opt.to==='pause')assert(get().paused);else assert.equal(get().idx,opt.to);
   await tap('undo');await waiting();assert.equal(get().idx,idx);assert(!get().paused);
  }
  if(idx===who.turns.length-1){
   for(let j=0;j<3;j++){await pick();assert.equal(get().idx,t.options[0].to);while(get().idx<idx)await pick()}
   await tap('pick1');await until(()=>get().phase==='end');await tap('home');
  }else await pick()
 }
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

})().catch(e=>{console.error(e,spoken.slice(-6));process.exitCode=1})
