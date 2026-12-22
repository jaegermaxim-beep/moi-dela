/* Nicole stories offline shell v7.0.2 — stories and interactive calls */
const CACHE="nikole-books-v33";
const ASSETS=["./","./calls.html","./calls.css?v=702","./call-voice.js","./calls.js?v=702","./call-art.js","./call-stories.js","./index.html","./scene-art.js","./animal-games.js","./calm-scenes.js","./dress-scenes.js","./story-upgrade.js","./tablet.css","./manifest.webmanifest","./icon.svg"];
const speech=Array.from({length:11},(_,i)=>'./voices/'+i+'.json');
self.addEventListener("install",event=>{
  event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(ASSETS.map(asset=>new Request(asset,{cache:"reload"})))).then(async()=>{
    const cache=await caches.open(CACHE);
    await Promise.allSettled(speech.map(url=>cache.add(url)));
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