/* Local MP3 dialogue. Use the same output path as the ringtone.
   Download only static game phrases. No microphone input reaches this player. */
window.NicoleVoice=(()=>{
 const packs=new Map(), decoded=new Map();
 let run=0, source=null, player=null, timeout=0;
 function pack(id){
  if(!packs.has(id)){
   const p=fetch('./voices/'+id+'.json').then(r=>{
    if(!r.ok)throw Error('voice pack unavailable');
    return r.json();
   }).catch(e=>{if(packs.get(id)===p)packs.delete(id);throw e});
   packs.set(id,p);
  }
  return packs.get(id);
 }
 function warm(id){pack(id).catch(()=>{})}
 function stop(){
  run++;clearTimeout(timeout);
  if(source){source.onended=null;try{source.stop()}catch{}source.disconnect();source=null}
  if(player){player.onended=player.onerror=null;player.pause();player.removeAttribute('src');player=null}
 }
 function play(ctx,id,line,pace,started,done,fallback){
  stop();
  const token=run;
  function finish(callback){
   if(token!==run)return;
   stop();callback();
  }
  const fail=()=>finish(fallback);
  timeout=setTimeout(fail,4800);
  const resume=ctx&&ctx.state!=='running'?ctx.resume().catch(()=>{}):null;
  async function start(){
   const primary=await pack(id);
   const key=primary[line]?id:10;
   const encoded=(key===id?primary:await pack(10))[line];
   if(token!==run)return;
   if(!encoded)return fail();
   const cacheKey=key+'|'+line;
   if(ctx){
    try{
     await resume;
     if(token!==run)return;
     if(ctx.state!=='running')throw Error();
     if(!decoded.has(cacheKey)){
      const bytes=Uint8Array.from(atob(encoded),v=>v.charCodeAt(0));
      const buffer=await new Promise((resolve,reject)=>ctx.decodeAudioData(bytes.buffer,resolve,reject));
      if(buffer.duration<.08)throw Error();
      if(decoded.size>=30)decoded.delete(decoded.keys().next().value);
      decoded.set(cacheKey,buffer);
     }
     if(token!==run)return;
     const node=ctx.createBufferSource();
     source=node;node.buffer=decoded.get(cacheKey);node.playbackRate.value=pace;
     node.connect(ctx.destination);
     node.onended=()=>finish(done);
     node.start(0);
     clearTimeout(timeout);timeout=setTimeout(fail,node.buffer.duration*1000/pace+2500);
     started();return;
    }catch{
     if(source&&token===run){source.onended=null;source.disconnect();source=null}
    }
   }
   if(token!==run)return;
   const el=new Audio('data:audio/mpeg;base64,'+encoded);player=el;
   el.playbackRate=pace;
   el.onended=()=>finish(done);el.onerror=fail;
   await el.play();
   if(token!==run)return;
   clearTimeout(timeout);timeout=setTimeout(fail,15000);started();
  }
  start().catch(fail);
 }
 return {warm,play,stop};
})();
