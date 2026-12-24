/* Nicole stories offline shell v14.0 — stories and interactive calls */
const CACHE="nikole-books-v41";
const ASSETS=["./","./calls.html","./calls.css?v=1400","./call-voice.js?v=1400","./call-words.js?v=1400","./call-plan.js?v=1400","./call-music.js?v=1400","./call-remote.js?v=1400","./call-play.js?v=1400","./call-duet.js?v=1400","./call-party.js?v=1400","./call-pond.js?v=1400","./call-forest.js?v=1400","./world-logic.js?v=1400","./world-art.js?v=1400","./world-clips.js?v=1400","./world-ui.js?v=1400","./worlds.css?v=1400","./calls.js?v=1400","./call-art.js","./call-stories.js?v=1400","./index.html","./scene-art.js","./animal-games.js","./calm-scenes.js","./dress-scenes.js","./story-upgrade.js","./tablet.css","./manifest.webmanifest","./icon.svg"];
const speech=['71','80','90'].flatMap(v=>Array.from({length:11},(_,i)=>'./speech'+v+'/'+i+'.json'));
for(let i=0;i<3;i++)speech.push('./duet10/'+i+'.json','./duet10/song'+i+'.json');
for(let i=0;i<4;i++)speech.push((i<2?'./party12/':'./party13/')+i+'.json');
for(const i of [0,1,3])speech.push('./pond11/'+i+'.json');
speech.push("./forest13.json","./music80.json","./music90.json");
self.addEventListener("install",event=>{
  event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(ASSETS.map(asset=>new Request(asset,{cache:"reload"})))).then(async()=>{
    const cache=await caches.open(CACHE);
    await Promise.allSettled(speech.map(url=>cache.add(new Request(url,{cache:"reload"}))));
    return self.skipWaiting();
  }));
});
self.addEventListener("activate",event=>{
  event.waitUntil(Promise.all([
    self.clients.claim(),
    caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith("nikole-books-")&&key!==CACHE).map(key=>caches.delete(key))))
  ]));
});
self.addEventListener("fetch",event=>{
  const req=event.request;
  if(req.method!=="GET"||!req.url.startsWith(self.registration.scope))return;
  event.respondWith((async()=>{
    const url=new URL(req.url);
    if(speech.some(s=>new URL(s,self.registration.scope).pathname===url.pathname)){
      const cache=await caches.open(CACHE);
      const hit=await cache.match(req,{ignoreSearch:true});
      if(hit)return hit;
      const fresh=await fetch(req);
      if(fresh.ok&&fresh.status===200)await cache.put(req,fresh.clone()).catch(()=>{});
      return fresh;
    }
    try {
      const response=await fetch(req,{cache:ASSETS.some(a=>new URL(a,self.registration.scope).pathname===new URL(req.url).pathname)?"no-cache":"default"});
      if(response.ok&&response.status===200&&ASSETS.some(a=>new URL(a,self.registration.scope).pathname===new URL(req.url).pathname)){const cache=await caches.open(CACHE);cache.put(req,response.clone()).catch(()=>{});}
      return response;
    }catch(error){
      const cache=await caches.open(CACHE);
      const cached=await cache.match(req,{ignoreSearch:true});
      if(cached)return cached;
      if(req.mode==="navigate"){const fallback=await cache.match("./index.html");if(fallback)return fallback;}
      return Response.error();
    }
  })());
});