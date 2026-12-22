/* Manually paired LAN data channel. No signalling server, no audio/video tracks.
   The host accepts only the exact actions advertised for its current turn. */
window.NicoleRemote=(()=>{
 let pc,ch,host=false,receive,menu=[],generation=0,timer;
 const $=s=>document.querySelector(s);
 const status=s=>{if($('#pairState'))$('#pairState').textContent=s};
 const ready=()=>ch?.readyState==='open';
 function close(){
  clearTimeout(timer);generation++;menu=[];
  if(ch){ch.onclose=ch.onmessage=ch.onopen=null;ch.close();ch=null}
  if(pc){pc.onconnectionstatechange=null;pc.close();pc=null}
  host=false;status('Связь выключена.');
  if($('#remotePad'))$('#remotePad').replaceChildren();
 }
 function offer(title,items=[]){
  menu=items;generation++;
  if(host&&ready())ch.send(JSON.stringify({title,items,n:generation}));
 }
 function bind(channel){
  ch=channel;
  ch.onclose=()=>{if(ch===channel)close()};
  ch.onopen=()=>{
   clearTimeout(timer);status(host?'Связь есть. Вернитесь к друзьям и выберите звонок.':'Пульт подключён. Начните звонок на планшете.');
   if($('#codes'))$('#codes').hidden=true;
   if(host)offer('Ожидаем звонок');
  };
  ch.onmessage=({data})=>{
   if(ch!==channel||typeof data!=='string'||data.length>4096)return;
   let msg;try{msg=JSON.parse(data)}catch{return}
   if(!msg||!Number.isInteger(msg.n))return;
   if(host){
    if(msg.n===generation&&menu.some(([a])=>a===msg.action))receive(msg.action);
    return;
   }
   const pad=$('#remotePad');if(!pad||!Array.isArray(msg.items))return;
   pad.replaceChildren();
   const heading=document.createElement('h2');heading.textContent=String(msg.title);pad.append(heading);
   for(const row of msg.items.slice(0,36)){
    if(!Array.isArray(row))continue;
    const b=document.createElement('button');b.textContent=String(row[1]);
    b.onclick=()=>{if(ready())ch.send(JSON.stringify({action:row[0],n:msg.n}))};
    pad.append(b);
   }
  };
 }
 function html(){
  return '<h2>Пульт на втором устройстве</h2><section id="pair"><p>Откройте эту же страницу на обоих устройствах в одной сети Wi-Fi. На iPad создайте код. Вставьте его на телефоне и нажмите «Создать ответ». Скопируйте ответ обратно на iPad и нажмите «Соединить». Удобно через общий буфер обмена Apple.</p><p>Коды содержат сведения о соединении. Обменивайтесь ими только между своими устройствами. Пульт получает текст игры и кнопки. Звук, видео и словарь не передаются. Гостевые сети могут блокировать связь.</p><b id="pairState">'+(ready()?'Пульт подключён':'Связь выключена')+'</b><div id="codes" '+(ready()?'hidden':'')+'><button data-do="pairHost">iPad · создать код</button><textarea id="pairOut" aria-label="Код этого устройства" readonly placeholder="Здесь появится ваш код"></textarea><button data-do="pairCopy">Скопировать код</button><textarea id="pairIn" aria-label="Код другого устройства" placeholder="Вставьте код другого устройства"></textarea><button data-do="pairPhone">Телефон · создать ответ</button> <button data-do="pairFinish">iPad · соединить</button></div><div id="remotePad"></div><button data-do="pairOff">Отключить пульт</button></section>';
 }
 async function action(a,fn){
  if(a==='pairOff'){close();$('#codes').hidden=false;$('#pairOut').value=$('#pairIn').value='';return}
  if(a==='pairCopy'){
   const el=$('#pairOut');if(!el.value)return;
   try{await navigator.clipboard.writeText(el.value);status('Код скопирован.')}catch{el.select();status('Скопируйте выделенный код вручную.')}return;
  }
  if(!window.RTCPeerConnection){status('Пульт недоступен. Используйте кнопки на планшете.');return}
  const input=$('#pairIn').value.trim();
  function description(type){
   if(input.length>16000)throw Error();
   const sdp=atob(input);
   if(!/^v=0/.test(sdp)||!/^m=application /m.test(sdp)||/^m=(?!application )/m.test(sdp))throw Error();
   return {type,sdp};
  }
  try{
   if(a==='pairFinish'){
    if(!pc||!host){status('Сначала создайте код на iPad.');return}
    status('Соединяем…');await pc.setRemoteDescription(description('answer'));return;
   }
   close();host=a==='pairHost';receive=fn;
   const p=pc=new RTCPeerConnection({iceServers:[]});
   status('Готовим код…');$('#pairOut').value='';$('#pairIn').value='';
   timer=setTimeout(()=>{if(pc===p&&!ready()){close();status('Связь не установлена. Проверьте сеть и начните заново.')}},150000);
   if(host)bind(p.createDataChannel('parent'));
   else{
    p.ondatachannel=e=>{if(p===pc&&!ch&&e.channel.label==='parent')bind(e.channel)};
    await p.setRemoteDescription(description('offer'));
   }
   await p.setLocalDescription(host?await p.createOffer():await p.createAnswer());
   if(p.iceGatheringState!=='complete')await new Promise(r=>{
    p.onicegatheringstatechange=()=>{if(p.iceGatheringState==='complete')r()};setTimeout(r,4200);
   });
   if(pc!==p||!$('#pairOut'))return;
   $('#pairOut').value=btoa(p.localDescription.sdp);
   status(host?'Перенесите код на телефон.':'Перенесите ответ на iPad.');
  }catch{close();status('Не удалось соединить. Проверьте коды и повторите с iPad.')}
 }
 return {html,action,offer,close,ready,isHost:()=>host};
})();
