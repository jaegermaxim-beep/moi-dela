const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
// Run with Node in the app directory. Fake transcripts exercise routing only.
process.chdir(__dirname);
global.window=global;
let nodes={},listeners={},tasks=new Map(),num=0,spoken=[],mic,saved,defaults={lang:'de-DE'};
const fresh=()=>({querySelector:s=>document.querySelector(s),innerHTML:'',replaceChildren(){},classList:{remove(){},toggle(){},add(){}},style:{},setAttribute(){},addEventListener(k,f){listeners[k]=f},play:()=>Promise.resolve(),load(){},pause(){},removeAttribute(){}});
global.document={querySelector:s=>nodes[s]??=fresh(),getElementById:s=>nodes[s]??=fresh(),addEventListener(){}};
global.scrollTo=global.addEventListener=()=>{};
global.setTimeout=(fn,ms)=>{tasks.set(++num,{fn,ms});return num};global.clearTimeout=k=>tasks.delete(k);
global.localStorage={getItem:()=>JSON.stringify(defaults),setItem:(k,v)=>saved=v};
global.requestAnimationFrame=()=>1;global.cancelAnimationFrame=()=>{};
global.confirm=()=>true;
global.SpeechRecognition=class{start(){mic=this;this.onstart()}abort(){mic=null}};
const voices=Array.from({length:11},(_,i)=>require('./speech71/'+i+'.json'));
let playTask;
global.NicoleVoice={warm(){},stop(){clearTimeout(playTask)},play(ctx,id,line,pace,start,end){assert(voices[id][line],'missing audio '+id+' '+line);spoken.push([id,line]);start();playTask=setTimeout(end,90)}};
for(let x of ['art','stories','words','remote'])require('./call-'+x+'.js');
vm.runInThisContext(fs.readFileSync('calls.js','utf8').replace(/\}\)\(\);\s*$/,'window.testApi=()=>({phase,idx,turn,paused,shown,lastItem,teaching,actor,enabled,interpret,confirmation,answerAction,settings});})();'));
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
})().catch(e=>{console.error(e,spoken.slice(-6));process.exitCode=1})
