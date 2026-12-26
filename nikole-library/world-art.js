// Layered storybook scenery. All actionable objects also have a voice command.
window.WorldArt=(()=>{
 const G=window.WorldGame,A=window.NicoleArt,P=window.NicolePond;
 const svg=(body,view='0 0 100 100',cls='')=>'<svg class="'+cls+'" viewBox="'+view+'" aria-hidden="true">'+body+'</svg>';
 const frog=(i=0)=>svg(P.friend(i),'0 0 100 100','pondArt');
 const ball=svg('<circle cx="50" cy="50" r="47" fill="#f75a52" stroke="#fff1ca" stroke-width="4"/><path d="M10 71Q20 20 75 12Q87 20 91 33Q40 35 29 90Z" fill="#fff3d1"/><path d="M29 90Q40 35 91 33Q98 45 94 57Q65 51 50 96Z" fill="#33bfc5"/><ellipse cx="26" cy="26" rx="11" ry="6" transform="rotate(-45 26 26)" fill="#fff" opacity=".67"/>');
 const fruits={
  water:svg(NicoleParty.fruitArt('watermelon')),melon:svg(NicoleParty.fruitArt('melon')),
  banana:svg('<path d="M14 50Q66 80 78 15L73 7L82 4L86 17C106 79 46 113 9 57Z" fill="#e89c28"/><path d="M13 52Q68 80 79 18C94 59 54 102 10 57" fill="#ffdc4d"/><path d="M25 60Q66 77 77 38" fill="none" stroke="#fffbac" stroke-width="4" stroke-linecap="round"/><path d="M10 48L17 52L10 60L6 55M73 8L82 3L81 10" fill="#765045"/>'),
  apple:svg('<path d="M50 36Q52 17 45 11" stroke="#714332" stroke-width="6" fill="none"/><path d="M50 25Q54 2 78 10Q72 29 50 25" fill="#6ba62b"/><path d="M50 32C7 9 -3 70 30 92Q39 99 50 92Q65 99 75 88C104 54 85 13 50 32" fill="#ed414d"/><ellipse cx="29" cy="47" rx="7" ry="11" transform="rotate(33 29 47)" fill="#ffaba0"/>'),
  pear:svg('<path d="M49 31Q50 15 60 6" stroke="#774236" stroke-width="6" fill="none"/><path d="M54 22Q33 -1 22 10Q28 26 54 22" fill="#518530"/><path d="M50 19C30 21 38 38 21 56C-14 110 116 109 79 55C62 38 70 19 50 19" fill="#acd038"/><ellipse cx="33" cy="65" rx="6" ry="12" transform="rotate(24 33 65)" fill="#e6f47c"/>')
 };
 const pad=svg('<ellipse cx="75" cy="28" rx="73" ry="19" fill="#288570"/><path d="M76 25L135 10C174 30 107 46 46 40C-42 32 11 -8 117 6Z" fill="#a7dc42"/><path d="M76 25L27 17M76 25L45 35M76 25L101 32" fill="none" stroke="#80c043" stroke-width="3"/>','0 0 150 50');
 const basket=svg('<path d="M17 45Q47 -20 83 45" stroke="#b35d34" stroke-width="7" fill="none"/><path fill="#b05833" d="M3 44H97L83 89Q50 97 17 89Z"/><path fill="#faaf47" d="M6 44H94L81 83Q50 89 19 83Z"/><path stroke="#dd7434" fill="none" stroke-width="4" d="M9 60H90M16 73H84M26 50L32 86M50 50V87M74 50L68 86"/><rect x="1" y="40" width="98" height="13" rx="6" fill="#ffd270"/>','0 0 100 96');
 const sock=svg('<path d="M50 10H86V65Q86 90 63 90H21C0 90 0 58 25 58H50Z" fill="#ff706e"/><path d="M50 28H86M50 46H86M30 58V90" stroke="#fff1c1" stroke-width="9"/><rect x="45" y="6" width="46" height="15" rx="6" fill="#a04777"/>');
 const bug=svg('<g stroke="#483758" stroke-linecap="round" stroke-width="4"><path d="M44 56L25 80H15M55 60L69 81H83M25 52L5 65" fill="none"/><ellipse cx="63" cy="53" rx="27" ry="14" fill="#8455a6"/><path d="M62 41V65M77 43V62" stroke="#ffd351"/><path fill="#fffdf3" d="M50 44C-9 2 57 -7 50 44C54 -10 121 9 50 44"/><circle cx="35" cy="50" r="18" fill="#483758"/><circle cx="30" cy="45" r="9" fill="white"/><circle cx="27" cy="45" r="3"/></g>');
 const slide=svg('<g fill="none" stroke-linecap="round"><path stroke="#4e749a" stroke-width="12" d="M50 156V57H105V156M49 82H97M49 110H97M49 138H97"/><path d="M101 60C176 63 144 152 252 152" stroke="#d75046" stroke-width="32"/><path d="M101 53C176 56 144 145 252 145" stroke="#ffb541" stroke-width="25"/></g><path d="M4 43L66 1L129 43Z" fill="#f46859"/><rect x="12" y="41" height="12" width="106" rx="6" fill="#fff6d2"/>','0 0 272 184');
 const bush=svg('<path fill="#187667" d="M1 88Q0 44 27 48Q27 8 72 27Q124 7 119 57Q161 45 158 89Z"/><path fill="#55b660" d="M2 74Q-7 30 34 41Q46 2 80 24Q114 2 122 46Q160 28 159 77Z"/><g fill="#ffde59"><circle cx="45" cy="42" r="7"/><circle cx="110" cy="51" r="6"/><circle cx="77" cy="65" r="5"/></g>','0 0 160 94');
 const names={forest:'Лес лягушки',shop:'Магазин Му',park:'Площадка зайчика'};
 const glyph={yes:'👍',no:'🙅',stop:'✋',bye:'👋',more:'🔁',sleep:'🌙',wake:'☀️',jump:'🐸',high:'🚀',low:'🐌',fast:'💨',eat:'🦟',come:'🫴',dance:'💃',stamp:'👣',sing:'🎵',train:'🎤',foot:'🦶',one:'☝️',two:'✌️',three:'3️⃣',hi:'👋',give:'🤲',join:'🙋',mine:'🙋',mix:'🤪',help:'🆘',take:'🫴',look:'🔎',hide:'🙈',left:'⬅️',right:'➡️',echo:'🎶'};
 function picture(a,s){
  if(fruits[a])return fruits[a];
  if(a==='friend')return '<i class="pair14">'+frog()+frog(1)+'</i>';
  if(a==='frog'||a==='forest')return frog();
  if(a==='worm'||a==='dog'||a==='cow'||a==='park'||a==='shop')return A.portrait(({worm:1,dog:4,cow:2,park:0,shop:2})[a]);
  if(a==='three')return '<i class="pair14 trio16">'+Array.from({length:3},(_,i)=>s.world==='shop'?fruits[s.item]||fruits.water:frog(i%2)).join('')+'</i>';
  if(a==='one'||a==='two')return '<i class="pair14">'+(s.world==='shop'?fruits[s.item]||fruits.water:frog())+(a==='two'?(s.world==='shop'?fruits[s.item]||fruits.water:frog(1)):'')+'</i>';
  if(a==='eat')return bug;
  if(s.world==='park'&&a==='give')return ball;
  return '<span>'+ (glyph[a]||'🎶')+'</span>';
 }
 function piece(cls,html,action){
  return action?'<button class="prop14 '+cls+'" data-w="obj:'+action+'" aria-label="'+G.labels[action]+'">'+html+'</button>':'<div class="prop14 '+cls+'">'+html+'</div>';
 }
 const scape=(world)=>world==='forest'?'<span class="sun14"></span><svg class="woods14" viewBox="0 0 1200 1000" preserveAspectRatio="none" aria-hidden="true">'+NicoleForest.woods()+'</svg>':A.scene(world==='shop'?2:4);
 function stage(r,mini=false){
  const s=r.s,m=s.mode,fx=r.fx||'',prop=(c,h,a)=>piece(c,h,mini?null:a);
  let html=scape(s.world);
  if(s.world==='forest'){
   const quiz=['quiz','fix','correct'].includes(m),peek=['invite','hidden'].includes(m);
   const pair=s.count>=2,trio=s.count===3,guest=r.guest;
   html+=prop('isle14 '+(pair?'wide14':''),pad);
   if(peek)html+=prop('peek14',frog(1),'come')+prop('leaves14',bush);
   html+=prop('lead14 frog14 '+(pair?'west14':'')+(trio?' trioFrog16':'')+(m==='near'&&!pair?' near14':'')+(m==='sleep'?' asleep14':''),frog(),m==='sleep'?'wake':'jump');
   if(pair)html+=prop('lead14 frog14 east14'+(trio?' trioFrog16':'')+(m==='sleep'?' asleep14':''),frog(1),m==='sleep'?'wake':'hide');
   if(trio)html+=prop('lead14 frog14 trioFrog16 middle16'+(m==='sleep'?' asleep14':''),frog(),m==='sleep'?'wake':'dance');
   if(!quiz&&!guest&&m!=='sleep')html+=prop('gnat14',bug,'eat');
   if(m==='sleep')html+=prop('zzz14','Z z z','wake');
   if(quiz){
    if(s.answer==='water')html+=prop('question14',fruits.water,'water');
    if(s.answer==='foot'){
     const atFoot=m==='correct';
     html+=prop('question14','<span style="font-size:min(15cqw,17cqh)">'+(atFoot?'🦶':'👂')+'</span>','foot')+prop('sock14 '+(atFoot?'foot14':''),sock,'foot');
    }
    html+=prop('mark14',m==='correct'?'✨':'?');
   }
   if(guest)html+=prop('guest14',A.portrait(guest==='dog'?4:2));
   if(m==='echo'||m==='train')html+=prop('notes14','♫ ♪');
   if(!mini)html+=prop('lily14',svg('<path fill="#ff94ba" d="M50 87Q10 77 2 35Q30 38 42 55Q22 30 50 3Q78 30 60 54Q80 36 98 35Q90 78 50 87"/><circle cx="50" cy="64" r="13" fill="#ffe36e"/>'),'mix');
  }else if(s.world==='shop'){
   html+='<div class="shop14"><div class="canopy14"></div></div>';
   html+=prop('lead14 cow14',A.portrait(2),'cow');
   html+='<div class="counter14"></div><div class="shelf14">'+G.fruit.map(k=>prop('fruit14 '+(k===s.item?'chosen14':''),fruits[k],k)).join('')+'</div>';
   if(s.item&&s.mode==='amount')html+=prop('sample14',fruits[s.item]);
   if(!mini)html+=prop('basket14'+(s.order.length===3?' big16':''),basket+'<div>'+s.order.map(f=>fruits[f]).join('')+'</div>','take');
   if(fx==='eatFruit')html+=prop('snack14',fruits[s.item]);
  }else{
   html+=prop('slide14',slide);
   html+=prop('lead14 bunny14',A.portrait(0),'join');
   if(s.buddy||mini)html+=prop('playmate14',frog(),'train');
   if(s.ball==='gone'){
    if(fx==='lost')html+=prop('ball14',ball);
    for(const side of ['left','right'])html+=prop('bush14 '+side+'14',(side===s.side&&m==='search'?'<i>'+ball+'</i>':'')+bush,m==='search'?side:'look');
   }else html+=prop('ball14 '+(s.ball==='child'?'my14':''),ball,s.ball==='child'?'take':'give');
  }
  if(m==='pause')html+=prop('pause14','✋');
  if(m==='travel')html+=prop('tour14',A.portrait(1));
  return '<div class="set14 '+s.world+'14 fx-'+fx+(m==='pause'?' frozen14':'')+'">'+html+'</div>';
 }
 return {stage,picture,names};
})();
