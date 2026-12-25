/* Nicole stories offline shell v15.0 — stories and interactive calls */
const CACHE="nikole-books-v42";
const ASSETS=["./","./calls.html","./calls.css?v=1500","./call-cast.js?v=1500","./call-voice.js?v=1500","./call-words.js?v=1500","./call-plan.js?v=1500","./call-music.js?v=1500","./call-remote.js?v=1500","./call-play.js?v=1500","./call-duet.js?v=1500","./call-party.js?v=1500","./call-pond.js?v=1500","./call-forest.js?v=1500","./world-logic.js?v=1500","./world-art.js?v=1500","./world-clips.js?v=1500","./world-ui.js?v=1500","./worlds.css?v=1500","./calls.js?v=1500","./call-art.js","./call-stories.js?v=1500","./index.html","./scene-art.js","./animal-games.js","./calm-scenes.js","./dress-scenes.js","./story-upgrade.js","./tablet.css","./manifest.webmanifest","./icon.svg"];
const speech=["./speech71/0.json","./speech71/2.json","./speech71/3.json","./speech71/5.json","./speech71/6.json","./speech71/7.json","./speech71/9.json","./speech71/10.json","./speech80/0.json","./speech80/2.json","./speech80/3.json","./speech80/5.json","./speech80/6.json","./speech80/7.json","./speech80/9.json","./speech80/10.json","./speech90/0.json","./speech90/2.json","./speech90/3.json","./speech90/5.json","./speech90/6.json","./speech90/7.json","./speech90/9.json","./speech90/10.json","./duet10/0.json","./duet10/2.json","./duet10/song0.json","./duet10/song2.json","./pond11/0.json","./pond11/3.json","./party12/0.json","./party13/2.json","./party13/3.json","./music80.json","./music90.json","./forest13.json","./voice15.json"];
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