const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict');
process.chdir(__dirname);
let scope='https://jaegermaxim-beep.github.io/moi-dela/nikole-library/',hooks={},map=new Map(),online=true;
class Req{constructor(url){this.method='GET';this.url=new URL(url,scope).href}}
const fetch=async req=>{
 if(!online)throw Error();
 const file=new URL(req.url).pathname.slice('/moi-dela/nikole-library/'.length)||'index.html';
 return new Response(fs.readFileSync(file))
}
const cache={
 add:async f=>{const req=typeof f==='string'?new Req(f):f;map.set(req.url,await fetch(req))},
 addAll:async a=>Promise.all(a.map(cache.add)),
 match:async r=>map.get(r.url?.split('?')[0]||r)||map.get(r.url)||[...map].find(([k])=>k.split('?')[0]===r.url?.split('?')[0])?.[1]
};
vm.runInNewContext(fs.readFileSync('sw.js','utf8'),{self:{location:new URL(scope),registration:{scope},skipWaiting(){},addEventListener:(k,f)=>hooks[k]=f},caches:{open:async()=>cache},Request:Req,URL,fetch});
(async()=>{
 let job;hooks.install({waitUntil:p=>job=p});await job;online=false;
 for(let path of ['calls.html?v=1400','world-logic.js?v=1400','world-art.js?v=1400','world-clips.js?v=1400','world-ui.js?v=1400','worlds.css?v=1400','call-voice.js?v=1400','calls.js?v=1400','call-plan.js?v=1400','call-music.js?v=1400','call-duet.js?v=1400',...[0,1,2].flatMap(i=>['duet10/'+i+'.json','duet10/song'+i+'.json']),'call-pond.js?v=1400',...[0,1,3].map(i=>'pond11/'+i+'.json'),'call-party.js?v=1400',...[0,1,2,3].map(i=>(i<2?'party12/':'party13/')+i+'.json'),'call-forest.js?v=1400','forest13.json','music80.json','music90.json','call-play.js?v=1400',...['71','80','90'].flatMap(v=>Array.from({length:11},(_,i)=>'speech'+v+'/'+i+'.json'))]){
   const req=new Req(path);hooks.fetch({request:req,respondWith:p=>job=p});const r=await job;
   assert(r.ok,path);const b=await r.text();assert(b===fs.readFileSync(path.split('?')[0],'utf8'),path)
 }
 console.log('Offline simulated: '+map.size+' entries, call page, voice engine, script and 49 packs match originals')
})();
