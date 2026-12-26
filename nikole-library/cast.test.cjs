const assert=require('node:assert/strict');
global.window=global;
require('./call-cast.js');
const {source,voices}=NicoleCast;
const packs={96:require('./voice16.json'),95:require('./voice15.json'),94:require('./forest13.json'),22:require('./music80.json'),23:require('./music90.json')};
for(const i of [0,2,3,5,6,7,9,10]){
 packs[i]=require('./speech71/'+i+'.json');
 packs[11+i]=require('./speech80/'+i+'.json');
 packs[33+i]=require('./speech90/'+i+'.json');
}
for(const i of [0,2]){
 packs[50+i]=require('./duet10/'+i+'.json');
 packs[60+i]=require('./duet10/song'+i+'.json');
}
for(const i of [0,3])packs[70+i]=require('./pond11/'+i+'.json');
for(const i of [0,2,3])packs[80+i]=require((i<2?'./party12/':'./party13/')+i+'.json');
const excluded=new Set(['Ку-ку-ку','Я тут!','Ку-ку! Я тут!','Топ-топ-топ','Иди ко мне!','Иду к тебе!','Па-па-па','Папа, дай!','На, держи!','Папа','Папа, иди!','То-то-топ','Топ','Топай ещё!','Топ-топ-топ!','Тут']);
for(const [line,ids] of Object.entries(voices))for(const id of ids){
 assert.ok(packs[id]?.[line]?.length>500,'missing or retired '+id+' '+line);
 if(id===22||id===23)assert(!excluded.has(line),line);
}
assert.equal(source(1,'unknown'),null);
module.exports=Array.from({length:97},(_,role)=>Object.fromEntries(Object.keys(voices).map(line=>{
 const id=source(role,line);
 assert(voices[line].includes(id),role+' '+line);
 return [line,packs[id][line]];
})));
