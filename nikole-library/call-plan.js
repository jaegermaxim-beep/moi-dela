/* Conversation choices and adult-observed phrase ladders. No transcript history. */
window.NicolePlan=(()=>{
 const paths={
  'Дай':{id:8,item:'⚽',steps:['Дай','Дай мяч','Папа, дай мяч','Я хочу мяч','Давай играть вместе'],tip:'Подержите мяч на виду. Дождитесь просьбы словом или жестом и сразу передайте мяч.'},
  'На':{id:0,item:'⚽',steps:['На','На, мяч','На, держи мяч','Ась, лови мяч','Теперь твоя очередь'],tip:'Дайте Николь мяч. Подставьте ладони и подождите. Когда она отдаст мяч, повторите её слово и добавьте одно.'},
  'Ещё':{id:1,item:'🍎',steps:['Ещё','Ещё раз','Давай ещё раз','Спрячься ещё раз','Давай ещё поиграем'],tip:'Спрячьте пальчик в кулаке и покажите снова. Сделайте паузу и дождитесь, попросит ли Николь повторить.'},
  'Всё':{id:4,item:'🐾',steps:['Всё','Всё, пока','Всё, я ухожу','Я больше не хочу','Давай закончим игру'],tip:'Поиграйте в догонялки с игрушкой. Как только Николь скажет, что хватит, или покажет ладонь, закончите игру.'},
  'Я':{id:5,item:'⚽',steps:['Я','Я тоже','Я тоже хочу','Можно мне тоже?','Можно с вами играть?'],tip:'Сыграйте вдвоём с игрушкой, а потом пригласите Николь. Покажите на себя и скажите «Я тоже». Дождитесь её хода.'}
 };
 const topics={
  moo:[2,'🐮','Му! Позовём корову?','Корова Му'],
  meow:[3,'🐱','Мяу! Позовём Клео?','Клео'],
  bark:[4,'🐶','Аф! Позовём собачку?','Собачка Аф'],
  rabbit:[0,'🐰','Позовём зайчика?','Зайчик Ась'],
  worm:[1,'🍎','Позовём червячка?','Червячок'],
  chick:[5,'🐥','Позовём цыплёнка?','Цыплёнок Пи'],
  owl:[6,'🦉','Позовём сову?','Совушка'],
  bird:[7,'🐦','Позовём птичку?','Птичка'],
  dad:[8,'👨','Позовём папу?','Папа'],
  mom:[9,'👩','Позовём маму?','Мама'],
  rain:[null,'💧','Кап-кап! Поиграем с дождиком?','Дождик'],
  song:[null,'🎵','Ля-ля! Споём вместе?','Песенка'],
  eat:[2,'🍐','Ням-ням! Пойдём на пикник к корове?','Пикник'],
  ball:[null,'⚽','Поиграем в мяч?','Мяч']
 };
 const own=['Я тут!','Ку-ку! Я тут!','Му! Я корова!','Мяу! Я кошка!','Аф! Я тут!','Пи-пи! Я тут!','Угу! Я тут!','Я тут!','Папа здесь!','Я здесь!'];
 const option=(word,item,reply,to,act='')=>({word,item,reply,to,act});
 const row=(line,item,...options)=>({line,item,word:options[0].word,options});
 const yesNo=(line,item,to)=>row(line,item,option('Да','👍','Давай!',to,'nod'),option('Нет','✋','Хорошо. Остановимся.','pause'));
 const invitation=key=>yesNo(topics[key][2],topics[key][1],'join');
 const finish=option('Всё','👐','Всё. До встречи!','end');
 const again=(line,item,reply,to,act)=>row(line,item,option('Ещё',item,reply,to,act),finish);
 const games={
  ball:[
   row('У меня мяч.','⚽',option('Дай','🤲','На, лови!',1,'give'),option('Я','🙋','Лови!',1,'give')),
   row('Теперь мне!','⚽',option('На','🫴','Спасибо!',2,'take')),
   again('Ещё разок?','⚽','Лови ещё!',1,'give')
  ],
  rain:[
   row('Дождик идёт. Где спрячемся?','💧',option('Под зонтом','☂️','Под зонтом сухо!',1,'umbrella'),option('В домике','🏠','В домике сухо!',1,'house')),
   again('Дождик ещё?','💧','Кап-кап-кап!',0,'drops')
  ],
  song:[
   row('Кто будет петь?','🎵',option('Я','🙋','Я слушаю!',1,'listen'),option('Ты','👉','Ля-ля-ля!',2,'music')),
   row('Твоя песенка…','🎤',option('Ля-ля','🎵','Ля-ля! Теперь вместе!',2,'music'),option('Пой','🎶','Ля-ля-ля!',2,'music')),
   again('Споём ещё?','🎵','Ля-ля-ля!',0,'music')
  ]
 };
 function lesson(key,n){
  const game=games.ball;
  switch(key){
   case 'Дай':return n<4?[row('У меня мяч.','⚽',option('Дай','🤲','На, лови!',1,'give')),game[1],game[2]]:
    [row('У меня мяч. Что будем делать?','⚽',option('Дай','⚽','Давай! Лови!',1,'give')),game[1],game[2]];
   case 'На':return [row('У тебя мяч. Дашь мне?','⚽',option('На','🫴','Спасибо!',1,'take')),again('Ещё разок?','⚽','Лови ещё!',0,'give')];
   case 'Я':return [row('Мы играем. Кто с нами?','⚽',option('Я','🙋','И ты с нами! Лови!',1,'give')),game[1],game[2]];
   case 'Всё':return [row('Топ-топ! Ещё или всё?','🐾',option('Ещё','🐾','Топ-топ-топ!',0,'run'),finish)];
   case 'Ещё':return [again('Ку-ку! Спрятаться ещё?','🍎','Прячусь!',1,'hide'),row('Кто меня найдёт?','🍎',option('Я','🙋','Ку-ку! Я тут!',0,'peek'))];
  }
 }
 const keys=Object.keys(paths);
 const stage=(settings,key)=>{
  const i=paths[key].steps.findIndex(w=>!(settings.words[w]?.level>=3));
  return i<0?5:i;
 };
 function plan(settings){
  const chosen=settings.focus;
  // Keep working on the selected request until the adult changes it.
  const key=keys.includes(chosen)?chosen:keys.find(k=>stage(settings,k)<5)||keys[0];
  const n=stage(settings,key);
  return {key,...paths[key],n:Math.min(4,n),complete:n===5,phrase:paths[key].steps[Math.min(4,n)]};
 }
 function cue(settings,w,{target,object,person,game,step}){
  if(target&&target.key===w&&game==='lesson'&&step===0)return target.phrase;
  if(settings.mode==='simple')return w;
  if(settings.mode==='phrase')return NicoleDialogue.models[w]||w;
  if(!keys.includes(w))return settings.words[w]?.level>=3?NicoleDialogue.models[w]||w:w;
  const n=Math.min(4,stage(settings,w));
  if(!n)return w;
  if(w==='Дай'){
   if(object==='🍎')return n>=2&&person===8?'Папа, дай яблоко':'Дай яблоко';
   if(object==='⚽')return n>=3?'Я хочу мяч':n>=2&&person===8?'Папа, дай мяч':'Дай мяч';
   return 'Дай мне';
  }
  if(w==='На'&&object!=='⚽')return object==='🍃'?'На, листик':'На, держи';
  if(w==='На')return paths[w].steps[Math.min(2,n)];
  if(w==='Я')return object==='⚽'?paths[w].steps[Math.min(2,n)]:'Я тут';
  if(w==='Ещё')return paths[w].steps[Math.min(2,n)];
  return paths[w].steps[Math.min(1,n)];
 }
 const phrases={
  rabbit:'заяц|зайка|зайку|зайчик|зайчика|зайца|ась|зайчик ась|асю|hase|häschen|bunny|rabbit',
  worm:'червяк|червячок|червячка|червя|wurm|worm',chick:'пи|пи пи|цыпленок|цыпленка|küken|chick',
  owl:'сова|сову|совушка|eule|owl',bird:'птица|птичка|птичку|тяп тяп|vogel|bird',
  mom:'мама|маму|mama|mom',dad:'папа|папу|пап|papa|dad',
  moo:'корову|коровка|му му му|корову му|kuh|mu|muu|muh muh',meow:'кошку|клео|киса|кису|котик|котенка|кис кис|kitty',bark:'собачку|собачка|собаку|аф аф аф|гав гав|woof',
  rain:'дождик|дождь|кап кап кап|капкап|regen|rain',song:'песню|песенка|песенку|петь|ля ля ля|пой|sing|singen|lied',eat:'пикник|кушать|есть|essen|hungry',ball:'мяч|мячик|ball|в мяч|с мячом|давай в мяч|играть в мяч'
 };
 const exact=(s,pattern)=>pattern.split('|').includes(s);
 function topic(x){
  const name=x.replace(/^(позови|позовем|покажи|хочу|где|давай позовем|хочу позвать|ich will|i want) /,'');
  for(const [k,s] of Object.entries(phrases))if(exact(name,s))return k;
  if(exact(name,'му|корова|kuh|cow|moo|muh'))return 'moo';
  if(exact(name,'мяу|кошка|katze|cat'))return 'meow';
  if(exact(name,'аф|гав|собака|hund|dog'))return 'bark';
  return '';
 }
 const alternatives={
  'Под зонтом':'под зонтом|под зонт|зонт|зонтик|schirm|umbrella',
  'В домике':'в домике|в домик|домик|дом|haus|house','Ты':'ты|du|you',
  'Дай':'я хочу мяч|хочу мяч|хочу мячик|папа дай мяч|папа дай мячик|дай мне мяч|give me the ball|gib mir den ball|gib mir ball|дай ball|дай яблочко|хочу яблоко',
  'На':'на мячик|на держи мяч|ась лови мяч|теперь твоя очередь|на листик|вот листик|держи листик|держи мяч|here you go',
  'Я':'я тоже хочу|можно мне тоже|можно с вами играть|можно я|ich möchte auch|i want to play|я тут',
  'Ещё':'давай еще раз|спрячься еще раз|давай еще поиграем|noch mal bitte|one more time|да еще|ja nochmal',
  'Да':'конечно|хочу играть|да давай|да хочу играть|ja bitte|ja gerne|yes please',
  'Мяч':'хочу мяч|я хочу мяч|папа дай мяч|ich will den ball',
  'Яблоко':'хочу яблоко|я хочу яблоко|папа дай яблоко|ням ням|ням',
  'Грушу':'хочу грушу|я хочу грушу','Играть':'продолжаем|давай дальше|weiter spielen'
 };
 function match(raw,{options,paused,object,aliases,cues,person}){
  const x=NicoleWords.norm(raw);
  if(!x||/\d/.test(raw))return '';
  const find=w=>options.findIndex(o=>o.word===w);
  if(exact(x,'все пока|все я ухожу|я больше не хочу|давай закончим игру|все хватит|alles fertig'))return 'done';
  if(exact(x,'не хочу больше|не хочу это|не буду играть|не хочу так|не сейчас|нет не хочу|nein ich will nicht|ich will nicht|ich möchte nicht|no thank you|no more|не надо больше'))return 'no';
  if(exact(x,'назад|вернись|обратно|zurück|back'))return 'back';
  const base=NicoleWords.parse(raw,options,aliases);
  if(['no','bye','done'].includes(base))return base;
  if(/(^| )(не|нет|неа|no|nein|nicht|kein|keine|никогда)( |$)/.test(x))return '';
  if(paused)return base==='resume'||base.startsWith('pick')?base:exact(x,alternatives['Играть'])?'resume':'';
  if(/^папа дай /.test(x)&&person!==8)return '';
  if(find('Дай')>=0){
   if(/мяч|ball/.test(x)&&object!=='⚽')return '';
   if(/яблок|ням/.test(x)&&object!=='🍎')return '';
  }
  if(find('На')>=0&&(/мяч/.test(x)&&object!=='⚽'||/листик/.test(x)&&object!=='🍃'))return '';
  const exactCue=cues.findIndex(w=>NicoleWords.norm(w)===x);
  if(exactCue>=0)return 'pick'+exactCue;
  if(base.startsWith('pick'))return base;
  const k=options.findIndex(o=>alternatives[o.word]&&exact(x,alternatives[o.word]));
  if(k>=0)return 'pick'+k;
  if(base&&base!=='resume')return base;
  if(exact(x,'дай мяч|дай мячик|дай мне мяч|хочу мяч|я хочу мяч|давай играть вместе|давай играть в мяч|play ball|ball spielen'))return 'ball';
  if(exact(x,'дай яблоко|я хочу яблоко|дай грушу|want an apple|ich will einen apfel'))return 'eat';
  return topic(x);
 }
 return {paths,keys,stage,plan,cue,match,topics,invitation,own,games,lesson};
})();
