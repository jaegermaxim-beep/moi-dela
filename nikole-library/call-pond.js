// Fixed Russian dialogue. A named response always belongs to the current question.
window.NicolePond=(()=>{
 const party=window.NicoleParty;
 const rabbit={
  intro:'Николь, покатаем лягушек или споём?',boat:'Лодочка',song:'Песенка',
  board:'Сколько лягушек берём? Одну или двух?',one:'Одну',two:'Двух',
  first:'Одна лягушка в лодке!',both:'Две лягушки в лодке!',plus:'Ещё одна! Теперь их две!',
  place:'Куда плывём? К цветам или к острову?',flowers:'К цветам',island:'К острову',
  arrived0:'Приплыли к цветам!',arrived1:'Вот и остров!',
  finish:'Как позовём друзей? Квакнем или споём?',croak:'Ква-ква',sing:'Споём',
  clarify:'Да, лягушки! Одну или двух?',check:'Ещё одну? Тогда двух?',bye:'Спасибо, капитан Николь!'
 };
 const worm={
  intro:'Николь, поиграем с лягушкой или споём?',direct:'Лягушка',song:'Песенка',
  first:'Один прыжок!',both:'Два прыжка!',bubble1:'Один пузырь!',bubble2:'Два пузыря!',
  note1:'Одна нотка!',note2:'Две нотки!',plan:'Что теперь? Пузыри или песенка?',bubbles:'Пузыри',sing:'Песенка',
  end:'Ещё попрыгаем или попрощаемся?',more:'Прыгай',bye:'Пока',finish:'Пока, Николь! Мне понравилось играть с тобой!'
 };
 const frog={
  invite:'А мне можно с вами?',yes:'Да',no:'Нет',stay:'Хорошо! Помашу с берега!',board:'Ура, я с вами!',
  jump:'Сколько раз мне прыгнуть? Один или два?',once:'Один раз',twice:'Два раза',
  bubble:'Сколько пузырей надуть? Один или два?',music:'Сколько ноток спеть? Одну или две?',one:'Одну',two:'Две',
  check:'Ещё один раз? Всего два?',yesCount:'Два',noCount:'Один',count:'Ква! А сколько раз?',hi:'Привет, Николь!',
  kva:'Ква!',pop:'Буль!',help:'Покажи на картинке.',ready:'Я слушаю тебя!',kw:'Ква-ква!'
 };
 const bank=[Object.values(rabbit),Object.values(worm),[],Object.values(frog)];
 const count=['board','jump','bubble','music'];
 const songWords='песня|песню|споем|петь|пой|песенка|песенку|спой|ля ля|ля ля ля|музыка|sing|lied';
 const animal='лягушка|лягушку|лягушки|лягушек|ква|ква ква|кваква|quak|quak quak|frosch|frog';
 const yes='да|ага|хочу|давай|угу|ja|yes|можно|иди|иди сюда|еще одну|еще|бери|садись|конечно';
 const no='нет|не надо|неа|nein|найн|no|не хочу|нет спасибо|останься';
 const option=(word,item,accept)=>({word,item,accept:accept.split('|')});
 const songOption=who=>option(who.song,'music',songWords);
 const amount=['один|одна|одно|одну|одного|одной|одна лягушка|одну лягушку|один прыжок|один пузырь|одну нотку|один раз|раз|ein|eine|einen|eins|айн|айне|айнс|one|1',
 'два|две|двух|двое|обе|обоих|обеих|пару|два раза|две лягушки|двух лягушек|два прыжка|два пузыря|две нотки|zwei|zwo|цвай|цваи|two|2'];
 const initial=id=>({step:'menu',party:id===2,round:0,aboard:0,port:-1,checking:false,last:'',total:0});
 function prompt(id,d){
  if(d.party)return party.prompt(id,d,amount);
  const step=d.step;
  const t=(line,a,b)=>({pond:true,step,line,options:[a,b],item:''});
  if(count.includes(step)){
   const unit={board:'frog',jump:'pad',bubble:'bubble',music:'note'}[step];
   const words=step==='board'?rabbit:step==='music'?frog:step==='bubble'?{one:frog.noCount,two:frog.yesCount}:{one:frog.once,two:frog.twice};
   const line=d.checking?(id===0?rabbit.check:frog.check):(step==='board'?rabbit.board:frog[step]);
   return {...t(line,option(words.one,unit+1,amount[0]),option(words.two,unit+2,amount[1])),number:true};
  }
  switch(step){
   case 'menu':return id===0?t(rabbit.intro,option(rabbit.boat,'boat',animal+'|лодка|лодку|лодочка|лодочку|кататься|плыть|покатаем|плывем'),songOption(rabbit)):
    t(worm.intro,option(worm.direct,'guest',animal+'|играть|прыгай|прыгать|поиграем'),songOption(worm));
   case 'invite':return t(frog.invite,option(frog.yes,'👍',yes+'|две|два|zwei|2'),option(frog.no,'✋',no));
   case 'place':return t(rabbit.place,option(rabbit.flowers,'🌸','к цветам|цветы|цветок|цветочки|к цветочкам|к цветку|на цветок|blumen'),option(rabbit.island,'🏝️','к острову|остров|островок|на остров|на островок|insel'));
   case 'finish':return t(rabbit.finish,option(rabbit.croak,'guest',animal+'|квакнем|квакать'),songOption(rabbit));
   case 'plan':return t(worm.plan,option(worm.bubbles,'bubble2','пузыри|пузырь|пузырики|буль|буль буль|дуй|дуй пузыри|дуть|пузырики|blasen'),songOption(worm));
   case 'end':return t(worm.end,option(worm.more,'guest','еще|еще раз|прыгай|прыгать|прыг|да|ага|давай|попрыгаем|ja|yes|nochmal'),option(worm.bye,'👋','пока|нет|nein|no|все|хватит'));
  }
 }
 const is=(w,list)=>list.split('|').includes(w);
 function match(raw,t,d){
  const w=raw.toLowerCase().replace(/ё/g,'е').replace(/[^а-яa-z0-9äöüß]+/gi,' ').trim();
  if(!w)return '';
  if(is(w,'стоп|stop|пауза|остановись'))return 'no';
  if(is(w,'пока|пока пока|все|до свидания|tschüss|tschuss|tschüß|чус|тшус|bye|goodbye'))return 'bye';
  const i=t.options.findIndex(o=>o.accept.includes(w));
  if(i>=0&&!(t.step==='basket'&&/лягуш|прыж|нотку|пузырь/.test(w)))return 'pick'+i;
  if(d.checking&&is(w,'да|ага|угу|ja|yes'))return 'pick1';
  if(d.checking&&is(w,no))return 'clearCount';
  if(is(w,no+'|не буду|хватит'))return 'no';
  const custom=party.match(w,t,d);
  if(custom)return custom;
  if(t.number){
   const n=w.replace(/^(дай|хочу|давай|возьми|берем|прыгай|еще|мне) /,'');
   const j=amount.findIndex(list=>is(n,list));
   if(j>=0&&!(t.step==='basket'&&/лягуш|прыж|нотку|пузырь/.test(n)))return 'pick'+j;
   if(/^(eine|eins|ein|айне|одна|один|одну|1)( \1){1,2}$/.test(w)||/^(eine){2,3}$/.test(w))return 'clarifyCount';
  }
  if(is(w,animal))return 'croak';
  if(is(w,'привет|приветик|hi|hello|hallo|халло|хай'))return 'greet';
  if(is(w,'еще|еще раз|повтори|снова|again|nochmal'))return 'repeatPond';
  return '';
 }
 function move(id,state,a){
  const d={...state,checking:false},cues=[];
  const cue=(line,fx='',beat=0)=>cues.push({line,fx,beat,view:{...d}});
  const pick=a==='pick1'?1:0,n=pick+1;
  if(a==='clarifyCount'){d.checking=true;return {d,cues}}
  if(a==='clearCount'||a==='repeatPond')return {d,cues};
  if(a==='greet'||a==='croak'){
   cue(a==='greet'?frog.hi:d.step==='board'?rabbit.clarify:party.isCount(d.step)?party.tell:count.includes(d.step)?frog.count:frog.kw);
   return {d,cues,quiet:a==='croak'&&(count.includes(d.step)||party.isCount(d.step))};
  }
  if(d.party||a.startsWith('lead12'))return party.move(id,d,a);
  if(!/^pick[01]$/.test(a))return null;
  switch(d.step){
   case 'menu':d.step=pick?'sing':id===0?'board':'jump';break;
   case 'board':
    d.aboard=n;cue(pick?rabbit.both:rabbit.first,'embark');
    d.step=pick?'place':'invite';break;
   case 'invite':
    if(!pick){d.aboard=2;cue(frog.board,'join');cue(rabbit.plus)}
    else cue(frog.stay,'wave');
    d.step='place';break;
   case 'place':
    d.port=pick;cue(rabbit['arrived'+pick],'sail');d.step='finish';break;
   case 'finish':
    for(let i=1;i<=d.aboard;i++)cue(pick?(i===1?'Ля':'Ля!'):frog.kva,pick?'note':'croak',i);
    d.party=true;d.players=d.aboard;d.step=d.port?'island':'garden';break;
   case 'jump':case 'bubble':case 'music':{
    const kind=d.step;
    d.total=0;d.last=kind;
    cue(kind==='jump'?(pick?worm.both:worm.first):worm[(kind==='bubble'?'bubble':'note')+n]);
    for(let i=1;i<=n;i++){d.total=i;cue(kind==='jump'?frog.kva:kind==='music'?(i===1?'Ля':'Ля!'):frog.pop,kind,i)}
    if(kind==='jump')d.step='plan';
    else{d.party=true;d.players=1;d.step=kind==='bubble'?'foam':'sound'}
    break;
   }
   case 'plan':d.step=pick?'music':'bubble';d.total=0;break;
   case 'end':
    if(pick){cue(worm.finish);d.step='done'}
    else{d.step='jump';d.total=0}
    break;
  }
  return {d,cues};
 }
 const speaker=(id,line)=>bank[id].includes(line)?70+id:party.speaker(id,line)||73;
 // All illustrations are inline and use the same characters in the scene and choices.
 const svg=(view,body)=>'<svg aria-hidden="true" class="pondArt" viewBox="'+view+'" xmlns="http://www.w3.org/2000/svg">'+body+'</svg>';
 const group=(x,y,k,body,cls='')=>'<g transform="translate('+x+' '+y+') scale('+k+')"><g class="'+cls+'">'+body+'</g></g>';
 function friend(pink=false,act=''){
  const skin=pink?'#93cd53':'#52cc89',dark=pink?'#609f40':'#2da476';
  return '<g class="little11 '+act+'"><ellipse cx="50" cy="92" rx="43" ry="6" fill="#125c7933"/>'+
  '<g class="body11"><g fill="'+dark+'"><ellipse cx="22" cy="78" rx="17" ry="14"/><ellipse cx="78" cy="78" rx="17" ry="14"/></g>'+
  '<ellipse cx="50" cy="69" rx="31" ry="24" fill="'+skin+'"/><ellipse cx="50" cy="75" rx="21" ry="16" fill="#fff5c3"/>'+
  '<g fill="'+skin+'"><path class="hand11" d="M66 70Q88 83 92 62Q85 51 77 63L71 60Z"/><rect x="17" y="85" width="23" height="9" rx="5"/><rect x="60" y="85" width="23" height="9" rx="5"/>'+
  '<circle cx="27" cy="25" r="20"/><circle cx="73" cy="25" r="20"/><ellipse cx="50" cy="45" rx="46" ry="27"/></g>'+
  [27,73].map(x=>'<g class="eye11"><circle cx="'+x+'" cy="26" r="14" fill="#fffef2"/><circle cx="'+x+'" cy="28" r="9" fill="#39304c"/><circle cx="'+(x+3)+'" cy="24" r="3.5" fill="white"/></g>').join('')+
  '<g fill="#ff9a97"><ellipse cx="19" cy="50" rx="9" ry="5"/><ellipse cx="81" cy="50" rx="9" ry="5"/></g>'+
  '<path d="M36 50q14 15 28 0" fill="none" stroke="#37304b" stroke-width="4" stroke-linecap="round"/><ellipse class="mouth11" cx="50" cy="54" rx="13" ry="8" fill="#743450"/>'+
  (pink?'<path d="M48 13Q26 -4 32 19Q43 24 48 16Q65 26 66 8Q62 0 48 13" fill="#ff7686"/><circle cx="49" cy="14" r="5" fill="#ffe687"/>':'')+'</g></g>';
 }
 const pad='<path d="M46 51 91 40C116 64 58 79 15 64C-19 53 24 25 80 37Z" fill="#329868"/><path d="M46 47 91 36C116 60 58 75 15 60C-19 49 24 21 80 33Z" fill="#9ad950"/><path d="m46 47-19-7m19 7-14 10m14-10 23 10" stroke="#62b055" stroke-width="3" fill="none"/>';
 const bubble='<circle cx="50" cy="50" r="39" fill="#83d8f6" fill-opacity=".72" stroke="#fdfcf8" stroke-width="5"/><path d="M23 45Q28 26 44 24" fill="none" stroke="white" stroke-width="9" stroke-linecap="round"/><path d="M59 78Q72 74 77 62" fill="none" stroke="#fdd3fb" stroke-width="6" stroke-linecap="round"/>';
 const note='<path d="M54 68V19Q61 30 81 36" stroke="#8151bb" stroke-width="11" stroke-linecap="round" fill="none"/><ellipse cx="39" cy="72" rx="21" ry="16" transform="rotate(-20 39 72)" fill="#8151bb"/>';
 const hull='<path d="M2 5Q100 19 218 5Q200 67 157 67H65Q20 65 2 5" fill="#b95b3b"/><path d="M2 5Q100 19 218 5Q200 51 157 53H65Q20 51 2 5" fill="#fc9846"/><path d="M4 6Q105 18 215 6" fill="none" stroke="#ffdfa1" stroke-width="11" stroke-linecap="round"/><circle cx="105" cy="35" r="15" fill="#fff4dd" stroke="#ee5e51" stroke-width="6"/><circle cx="105" cy="35" r="7" fill="#ae553a"/>';
 function icon(key){
  if(key==='guest')return svg('0 0 106 103',friend());
  if(key==='boat')return svg('-4 0 230 160',group(60,4,1,friend())+group(0,87,1,hull));
  if(key==='music')return svg('0 0 150 100',group(1,21,.75,note)+group(55,0,.9,note));
  if(/^(watermelon|melon)[12]?$/.test(key)){
   const count=Number(key.slice(-1))||1,fruit=party.fruitArt(key.replace(/[12]$/,''));
   return svg('0 0 214 110',count===1?group(57,5,1,fruit):group(4,5,1,fruit)+group(110,5,1,fruit));
  }
  if(party.extras(key))return party.extras(key);
  const parts=/^(frog|pad|note|bubble|star|drum|bell)([12])$/.exec(key);
  if(!parts)return key;
  const n=+parts[2];
  return svg('0 0 214 110',Array.from({length:n},(_,i)=>group(n===1?57:4+i*106,5,1,({frog:friend(i===1),pad,note,bubble})[parts[1]]||'<text x="50" y="79" text-anchor="middle" font-size="75">'+party.extras(parts[1])+'</text>')).join(''));
 }
 function scene(id,d,fx='',beat=0){
  if(d.step==='menu')return '';
  if(d.party)return svg('0 0 490 286',party.scene(id,d,fx,beat,{friend,group,pad,note,bubble}));
  const sea='<ellipse cx="243" cy="223" rx="236" ry="52" fill="#70d7d9"/><path d="M38 228q24 7 47 0m52 20q46 9 84 1m192-23q22 6 36 0" stroke="#dcfffc" fill="none" stroke-width="6" stroke-linecap="round"/>';
  let b=sea;
  if(id===0){
   const sailed=d.port>=0,boatX=sailed?210:42;
   if(sailed)b+=d.port===0?group(315,57,.95,Array.from({length:3},(_,i)=>'<g transform="translate('+(i*48)+' '+[50,14,39][i]+')"><path d="M0 0V80" stroke="#568959" stroke-width="9"/><path d="M0 0Q-42 -35 -36 2Q-22 35 0 24Q22 35 36 2Q42 -35 0 0" fill="#fc89aa"/><circle cy="3" r="13" fill="#ffdb6e"/></g>').join('')):
    '<ellipse cx="386" cy="169" rx="92" ry="31" fill="#ffdb8d"/><path d="M386 156Q389 93 423 63" stroke="#ae7247" stroke-width="16" fill="none"/><path d="M422 69Q392 5 341 69L390 58Q346 73 363 107L421 70Q466 71 468 108Q493 67 439 55Q467 13 422 41Z" fill="#39a26f"/>';
   for(let j=d.aboard;j<2;j++){
    const x=sailed?20:269+(j-(d.aboard===1?1:0))*96;
    b+=group(x,167,.99,pad)+group(x,119,1,friend(j,fx==='wave'?'waving11':d.step==='invite'?'asking11':''));
   }
   let riders='';
   for(let j=0;j<d.aboard;j++)riders+=group(d.aboard===1?58:10+j*96,0,1,friend(j,beat===j+1?'calling11':fx==='join'&&j===1?'solo11':''),(fx==='embark'||fx==='join'&&j===1)?'onboard11':'');
   b+=group(boatX,85,1,riders+group(0,78,1,hull),fx==='sail'?'sail11':'float11');
   if(fx==='note')b+=group(boatX+beat*67,8,.74,note,'pop11');
  }else{
   b+=group(140,126,2,pad)+group(163,66,1.55,friend(false,fx==='jump'?'jump11':beat?'calling11':'solo11'));
   for(let j=0;j<d.total;j++){
    const shape=d.last==='music'?note:d.last==='bubble'?bubble:pad;
    b+=group(j?342:48,d.last==='jump'?145:15,1,shape,beat===j+1?'pop11':'');
   }
  }
  return svg('0 0 490 286',b);
 }
 return {friend,initial,prompt,match,move,icon,scene,bank,speaker,help:frog.help};
})();
