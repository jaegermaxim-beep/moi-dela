/* Local MP3 dialogue. Use the same output path as the ringtone.
   Download only static game phrases. No microphone input reaches this player. */
window.NicoleVoice=(()=>{
 const packs=new Map(), decoded=new Map();
 let lipFrame=0,mouth=null;
 let run=0, source=null, player=null, timeout=0;
 function pack(id){
  if(!packs.has(id)){
   const p=fetch(id===96?'./voice16.json':id===95?'./voice15.json':id===94?'./forest13.json':id>=80?(id>=82?'./party13/':'./party12/')+(id-80)+'.json':id>=70?'./pond11/'+(id-70)+'.json':id>=50?'./duet10/'+(id>=60?'song':'')+(id%10)+'.json':id===23?'./music90.json':id===22?'./music80.json':'./speech'+(id>22?'90':id>10?'80':'71')+'/'+(id%11)+'.json').then(r=>{
    if(!r.ok)throw Error('voice pack unavailable');
    return r.json();
   }).catch(e=>{if(packs.get(id)===p)packs.delete(id);throw e});
   packs.set(id,p);
  }
  return packs.get(id);
 }
 function warm(id){if(window.NicoleCast.retired.has(id))return;pack(id).catch(()=>{});if(id<11){pack(id+11).catch(()=>{});pack(id+33).catch(()=>{})}}
 function stop(){
  run++;clearTimeout(timeout);
  cancelAnimationFrame(lipFrame);if(mouth){mouth.classList.remove('sync','roundLip','sealedLip');mouth=null}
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
   let encoded,key;
   const candidate=window.NicoleCast.source(id,line);
   if(candidate==null)return fail();
   {
    if(token!==run)return;
    const bank=await pack(candidate).catch(()=>null);
    if(bank&&Object.hasOwn(bank,line)){encoded=bank[line];key=candidate}
   }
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
     // Sample only the playback buffer. No microphone data enters the animation.
     const face=document.querySelector('.caller.talk,.caller.joy');
     if(face&&node.buffer.getChannelData){
      const pcm=node.buffer.getChannelData(0),rate=node.buffer.sampleRate,t0=ctx.currentTime;
      mouth=face;face.classList.add('sync');
      // Approximate visible lip cues, timed to playback rather than microphone input.
      const letters=line.toLowerCase().replace(/[^а-яё]/g,'');
      function lips(){
       if(token!==run)return;
       const off=Math.floor((ctx.currentTime-t0)*rate*pace);
       const letter=letters[Math.floor(Math.max(0,off/rate-.06)*letters.length/Math.max(.05,node.buffer.duration-.16))]||'';
       face.classList.toggle('roundLip',id>=8&&id<=10&&/[уоёю]/.test(letter));
       face.classList.toggle('sealedLip',id>=8&&id<=10&&/[мпб]/.test(letter));
       let energy=0;
       for(let j=off;j<off+560&&j<pcm.length;j+=4)energy+=pcm[j]*pcm[j];
       const v=Math.min(1,1.04*Math.sqrt(energy));
       face.style.setProperty('--jaw',String(.1+v*.95));
       face.style.setProperty('--spoken',String(Math.min(1,v*5)));
       lipFrame=requestAnimationFrame(lips);
      }
      lips();
     }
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
