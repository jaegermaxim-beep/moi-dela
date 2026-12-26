/* Nicole stories offline shell v16.0 — stories and interactive calls */
const CACHE="nikole-books-v43";
const ASSETS=["./","./calls.html","./calls.css?v=1600","./call-cast.js?v=1600","./call-voice.js?v=1600","./call-words.js?v=1600","./call-plan.js?v=1600","./call-music.js?v=1600","./call-remote.js?v=1600","./call-play.js?v=1600","./call-duet.js?v=1600","./call-party.js?v=1600","./call-pond.js?v=1600","./call-forest.js?v=1600","./world-logic.js?v=1600","./world-art.js?v=1600","./world-clips.js?v=1600","./world-ui.js?v=1600","./worlds.css?v=1600","./calls.js?v=1600","./call-art.js","./call-stories.js?v=1600","./index.html","./scene-art.js","./animal-games.js","./calm-scenes.js","./dress-scenes.js","./story-upgrade.js","./tablet.css","./manifest.webmanifest","./icon.svg"];
const speech=["./speech71/0.json","./speech71/2.json","./speech71/3.json","./speech71/5.json","./speech71/6.json","./speech71/7.json","./speech71/9.json","./speech71/10.json","./speech80/0.json","./speech80/2.json","./speech80/3.json","./speech80/5.json","./speech80/6.json","./speech80/7.json","./speech80/9.json","./speech80/10.json","./speech90/0.json","./speech90/2.json","./speech90/3.json","./speech90/5.json","./speech90/6.json","./speech90/7.json","./speech90/9.json","./speech90/10.json","./duet10/0.json","./duet10/2.json","./duet10/song0.json","./duet10/song2.json","./pond11/0.json","./pond11/3.json","./party12/0.json","./party13/2.json","./party13/3.json","./music80.json","./music90.json","./forest13.json","./voice15.json","./voice16.json"];
const ALL=[...ASSETS,...speech];
const fullPath=name=>new URL(name,self.registration.scope).href;
const pathname=name=>new URL(name,self.registration.scope).pathname;
const audioPaths=new Set(speech.map(pathname));
const shellPaths=new Set(ASSETS.map(pathname));
const request=name=>new Request(fullPath(name),{cache:"reload"});
async function download(cache,names){
  // One Cache.addAll transaction. No partial replacement on network or quota failures.
  if(names.length)await cache.addAll(names.map(request));
}
async function status(cache,retry){
  const keys=new Set((await cache.keys()).map(req=>req.url));
  const missing=ALL.filter(name=>!keys.has(fullPath(name)));
  if(retry&&missing.length){
    await download(cache,missing);
    return status(cache,false);
  }
  return {ready:!missing.length,saved:speech.filter(name=>keys.has(fullPath(name))).length,total:speech.length};
}
self.addEventListener("install",event=>{
  event.waitUntil((async()=>{
    const cache=await caches.open(CACHE);
    await download(cache,ALL);
    // A 200 response may still be a truncated file or an HTML error page.
    for(const file of speech){
      const response=await cache.match(request(file));
      const data=await response.clone().json();
      if(!data||!Object.keys(data).length)throw Error("Empty pack "+file);
    }
    await self.skipWaiting();
  })());
});
self.addEventListener("activate",event=>{
  event.waitUntil((async()=>{
    await self.clients.claim();
    const keys=await caches.keys();
    await Promise.all(keys.filter(key=>key.startsWith("nikole-books-")&&key!==CACHE).map(key=>caches.delete(key)));
  })());
});
self.addEventListener("message",event=>{
  const port=event.ports?.[0],type=event.data?.type;
  if(!port||!["OFFLINE16_CHECK","OFFLINE16_RETRY"].includes(type))return;
  event.waitUntil(caches.open(CACHE).then(cache=>status(cache,type==="OFFLINE16_RETRY"))
    .then(value=>port.postMessage(value),()=>port.postMessage({ready:false})));
});
self.addEventListener("fetch",event=>{
  const req=event.request;
  if(req.method!=="GET"||!req.url.startsWith(self.registration.scope))return;
  event.respondWith((async()=>{
    const url=new URL(req.url);
    const cache=await caches.open(CACHE);
    // Versioned files and audio belong to this release until its successor installs.
    if(audioPaths.has(url.pathname)||shellPaths.has(url.pathname)&&
       req.mode!=="navigate"&&(!url.search||url.searchParams.get("v")==="1600")){
      const hit=await cache.match(req,{ignoreSearch:true});
      if(hit)return hit;
    }
    try{
      const res=await fetch(req,{cache:shellPaths.has(url.pathname)?"no-cache":"default"});
      if(res.ok||req.mode!=="navigate")return res;
    }catch{}
    const cached=await cache.match(req,{ignoreSearch:true});
    if(cached)return cached;
    if(req.mode==="navigate")return await cache.match("./index.html")||Response.error();
    return Response.error();
  })());
});
