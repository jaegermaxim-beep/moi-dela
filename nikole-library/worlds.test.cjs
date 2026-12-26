const assert=require('node:assert/strict');
global.window=global;
require('./world-logic.js');require('./call-cast.js');require('./world-clips.js');
const G=WorldGame,cache={};
const paths=id=>id===96?'voice16':id===95?'voice15':id>=80?'party'+(id>=82?13:12)+'/'+(id-80):id>=70?'pond11/'+(id-70):id>=50?'duet10/'+(id>=60?'song':'')+(id%10):id===23?'music90':id===22?'music80':'speech'+(id>22?'90':id>10?'80':'71')+'/'+(id%11);
const check=(line,world)=>WorldClips.resolve(line,world).forEach(([id,l])=>{
 const bank=cache[id]||=require('./'+paths(id)+'.json');
 assert.ok(bank[l]?.length>500,'missing '+id+' '+l)
});
let count=0;
for(let world of ['forest','shop','park']){
 const q=[G.begin(world)],visited=new Set();
 for(const r of q){
  const s=r.s;
  for(const l of r.lines)check(l,s.world);
  if(s.world!==world||s.mode==='end')continue;
  const sig=[s.mode,s.answer,s.item,s.ball,s.count,s.order.length,s.quiz%3,s.round%2,s.level,s.last,s.visits%4].join('/');
  if(visited.has(sig)||visited.size>750)continue;
  visited.add(sig);check(G.hint(s),s.world);
  for(const a of G.choices(s))assert(G.move(s,a),JSON.stringify([s,a]));
  for(const a of [...Object.keys(G.labels),'echo:ми-ми-ми','double','water:2']){
   const v=G.move(s,a);if(!v)continue;count++;for(const l of G.model(s,a))check(l,s.world);
   q.push(v);
  }
 }
}
for(const l of G.tunes)check(l,'forest');
for(const l of ['Папа, дай яблоко','Прыгай','Дай мяч!','Теперь твоя очередь!'])check(l,'shop');
let s;
const trace=(w,list)=>{s=G.init(w);for(const [raw,m] of list){const a=G.parse(raw,[],s);s=G.move(s,a)?.s;assert.equal(s?.mode,m,raw+' '+a)}};
trace('forest',[['ква-ква','invite'],['eine eine','doubleCheck'],['да','count'],['путаница','quiz'],['нет','fix'],['буз','correct'],['ещё','quiz'],['на ногу','correct'],['ещё','quiz'],['две','correct'],['петь','echo'],['ля-ля','echo'],['вместе','train'],['ми ми ми','train'],['ми ма','train']]);
assert.equal(s.level,2);
trace('park',[['я тоже','together'],['дай','catch'],['на','return'],['моя очередь','catch'],['лови','missing'],['помоги','search'],['слева','return']]);
trace('shop',[['дай дыню','amount'],['одну','offer'],['ещё','share'],['на','thanks'],['дай два арбуза','heavy'],['помоги','share'],['на','thanks']]);
assert.deepEqual(s.order,['water']);
assert.equal(G.parse('абу',[{form:'абу',target:'Арбуз'}]),'water');
assert.equal(G.parse('стоп',[{form:'стоп',target:'Арбуз'}]),'stop');
for(const text of ['','фыва','чай','я не буду прыгать','не хочу мяч','да нет','один или два'])assert.equal(G.parse(text),'');
console.log(count+' transitions tested and recordings verified');

assert.deepEqual(G.model({world:'shop',item:'water'},'two'),['Два']);
assert.deepEqual(G.model({world:'shop',item:'melon'},'two'),['Две']);
for(const [a,w] of Object.entries({jump:'прыгай',high:'высоко',fast:'быстро',eat:'ам',dance:'кружись',stamp:'топай',sleep:'спать',wake:'вставай',come:'иди сюда'})){
 const r=G.move(G.init('forest'),G.parse(w));
 assert.equal(r.s.last,a);assert.equal(G.move(r.s,'more').fx,r.fx)
}
for(const [f,a] of [['арбуз','water'],['яблоко','apple'],['грушу','pear'],['банан','banana'],['дыню','melon']]){
 const r=G.move(G.init('shop'),G.parse('дай '+f));assert.equal(r.s.item,a);
 assert.equal(G.move(r.s,'two').s.order.length,2)
}
trace('park',[['можно','together'],['я тоже','catch'],['на','return']]);
{
 let pond=G.move(G.init('forest'),'two').s;
 assert.deepEqual(G.move(pond,'frog').lines,['Одна или две?']);
 assert.deepEqual(G.move(pond,'one').lines,['Одна']);
 assert(!G.move(pond,'hide').lines.join(' ').includes('наружу'));
 let basket=G.move(G.init('shop'),'water').s;
 assert.equal(G.move(basket,'give').s.mode,'amount');
 const heavy=G.move(basket,'two').s;
 const lifted=G.move(heavy,'yes');
 assert.equal(lifted.fx,'lift');assert.equal(lifted.s.order.length,2);
 assert.equal(G.move(lifted.s,'no').s.order.length,2);
 assert.equal(G.move(lifted.s,'yes').s.order.length,1);
}
