// A call is a small story. Only the child's choices determine the two branches.
window.NicoleDuet=(()=>{
 const o=(word,item,accept,reply)=>({word,item,accept:accept.split('|'),reply});
 const stories=[
  {title:'Мышкин секрет',item:'🐭',
   open:[['Слышишь? За ушком кто-то пищит!','Ми'],['Мышка прячется. Позовём её тихонько?','Ми']],
   found:'Вот и мышка! Куда она залезла?',
   routes:[
    {...o('В шапку','🧢','шапка|шапку|шап|в шапке|сюда|кепка|кепку','Ой, шапка скачет!'),cue:'Мышка стучит в козырёк.',note:'Бо',
     ask:'Как попросим мышку выйти?',act:o('Иди','🫴','иди сюда|иди ко мне|выходи|сюда|ко мне|ди|иди иди','Идёт к тебе!')},
    {...o('В домик','🏠','дом|домик|домой|в дом|в домике|в доме','Из окошка торчит хвостик!'),cue:'Постучим в дверь?',note:'Та',
     ask:'Что скажем у двери?',act:o('Тук-тук','🚪','тук|тук тук|тук тук тук|открой|открой дверь','Дверь открылась!')}
   ],tip:'Спрячьте игрушку под шапкой. Подождите, пока Николь позовёт её голосом или жестом. Ответьте за игрушку «Иду!».'},
  {title:'Дождик в саду',item:'🌧️',
   open:[['Ой! Мне на нос упала капля. А за ней ещё две!','Бо'],['У меня в саду дождик поёт!','Ля']],
   found:'Где мне спрятаться от дождя?',
   routes:[
    {...o('Под лист','🍃','лист|листик|под листик|листочек|под листочек|под листом','Под листиком сухо!'),cue:'А сверху капли барабанят.',note:'Па',
     ask:'Позовёшь меня наружу?',act:o('Иди сюда','🫴','иди|ди|сюда|иди ко мне|вылезай|ко мне','Ползу к тебе!')},
    {...o('Под зонт','☂️','зонт|зонтик|под зонтик|под зонтом','Ого, какой большой зонт!'),cue:'Под ним поёт птенец.',note:'Ми',
     ask:'Тебе дать зонтик?',act:o('Дай','🤲','да|ага|хочу|дай мне|дай зонт|дай зонтик|мне|ja|yes','На, держи!')}
   ],tip:'Постучите пальцами по столу, как капли дождя. Сделайте паузу и повторите ритм Николь.'},
  {title:'Пикник у реки',item:'🧺',
   open:[['Николь, я на том берегу! Слышишь моё эхо?','Му'],['Я плыву на лодочке. Вот как плещутся вёсла!','Па']],
   found:'Что возьмём на пикник?',
   routes:[
    {...o('Яблоко','🍎','яблочко|яб|яблока|дай яблоко|хочу яблоко|apfel|apple','Яблоко укатилось!'),cue:'Вот так оно скачет по кочкам.',note:'Бо',
     ask:'Как его остановить?',act:o('Стой','🖐️','стой стой|лови|поймай|стои','Поймали! Разделим пополам.')},
    {...o('Банан','🍌','бананчик|банана|ба|дай банан|хочу банан|banane|banana','Похож на жёлтую лодку!'),cue:'А вот песенка банана.',note:'Ба',
     ask:'Кому дать кусочек?',act:o('Мне','🤲','я|дай|дай мне|мне банан|мне тоже|я хочу|mir|me','Тебе самый сладкий!')}
   ],tip:'За перекусом предложите два фрукта. Назовите выбор Николь и добавьте одно слово, например «Дай банан».'}
 ];
 const ends=[
  {ask:'Мышка хочет потанцевать или поспать?',choices:[o('Танцевать','💃','танец|танцы|плясать|танцуй|топ|топ топ|прыгать','Смотри, как мышка крутится!'),o('Спать','🌙','спи|бай|бай бай|баю бай|сон|спатки|спать хочу','Тише, мышка уснула.')],lead:['Споём для танца!','Споём ей колыбельную.']},
  {ask:'Выглянуло солнышко. Попрыгаем или поплывём?',choices:[o('Прыгать','🐸','прыг|прыг прыг|прыгай|скакать|попрыгаем','Прыгнули прямо в лужу!'),o('Плыть','⛵','плыви|лодка|лодочка|плывем|поплывем|плавать','Доплыли до радуги!')],lead:['Лягушка задаёт ритм!','А ветер нам подпоёт.']},
  {ask:'Поиграем в мяч или пустим пузыри?',choices:[o('Мяч','⚽','мячик|в мяч|дай мяч|мя|ball','Лови мяч!'),o('Пузыри','🫧','пузырь|пузырики|дуй|дуть|пу','Ух ты, пузырь до неба долетел!')],lead:['Мячик пляшет под песенку.','Споём тихонько, чтобы не лопнули.']}
 ];
 const praise=[
  ['Здорово, Николь! Три «ми» подряд!','Как у нас дружно получилось!','Ух ты! Как красиво!'],
  ['Вот это да! Как звонко!','Здорово! Хочется подпевать!','Как мне нравится твоя песенка!'],
  ['Ура, мы спели в один голос!','Здорово ты подхватила!','Вот это дуэт!']
 ];
 const short='Ты начала, а я закончу!',echo='А у тебя по-другому! Теперь я за тобой.',join='Давай вместе!',bridge='А теперь эхо меняется!',again='Ещё разок!',hi='Привет, Николь! Я с тобой.',hint='Можно показать пальчиком.';
 const syllables=['Ми','Ма','Му','Бо','Ба','Ля','Па','Та'];
 const steps=['Ми-ми-ма','Ми-ма','Та-па','Та-па-ля'];
 const bank=Array.from({length:11},()=>[]);
 stories.forEach((s,i)=>{
  const e=ends[i];
  bank[i]=[...syllables,short,echo,join,bridge,again,hi,hint,...praise[i],...s.open.map(x=>x[0]),s.found,e.ask,...e.lead,
   ...s.routes.flatMap(r=>[r.word,r.reply,r.cue,r.ask,r.act.word,r.act.reply]),...e.choices.flatMap(c=>[c.word,c.reply])];
 });
 const repeat=(note,n=3)=>[note,...Array(n-1).fill(note.toLowerCase())].join('-');
 const songs=[...syllables.flatMap(n=>[repeat(n),repeat(n,2)]),...steps,'Та-та-па','Па-ля'];
 const norm=s=>s.toLowerCase().replace(/ё/g,'е').replace(/[^а-яa-zäöüß]+/gi,' ').trim();
 // Match the entire transcript, preserving the number and order of notes.
 function melody(raw){
  if(/[0-9]/.test(raw))return '';
  const src=norm(raw).replace(/ /g,'').replace(/mi/g,'ми').replace(/ma/g,'ма').replace(/mu/g,'му').replace(/bo/g,'бо').replace(/ba/g,'ба').replace(/lya|lja|la|ла/g,'ля').replace(/pa/g,'па').replace(/ta/g,'та');
  return [...syllables,...songs].find(x=>x.toLowerCase().replaceAll('-','')===src)||'';
 }
 function match(raw,t){
  const w=norm(raw);
  if(!w||/\d/.test(raw))return '';
  if(/^(нет|не хочу|не буду|хватит|стоп|nein|no|stop|найн|нет спасибо)$/.test(w))return 'no';
  if(/^(пока|пока пока|все|до свидания|tschüss|tschuss|tschüß|чус|тшус|bye|goodbye|бай бай пока)$/.test(w))return 'bye';
  if(/^(привет|приветик|hi|hallo|hello|хай|халло)$/.test(w))return 'greet';
  if(/^(еще|еще раз|снова|повтори|nochmal|again)$/.test(w))return 'again10';
  if(!t.song){
   const i=t.options.findIndex(x=>norm(x.word)===w||x.accept.includes(w));
   if(i>=0)return 'pick'+i;
   const tune=melody(raw);
   return tune&&tune.includes('-')?'aside10'+tune:'';
  }
  const m=melody(raw);
  if(!m)return '';
  if(t.line===m)return 'hit10';
  if(t.line.startsWith(m+'-'))return 'part10'+m.split('-').length;
  return 'echo10'+m;
 }
 const song=(lead,line,item)=>({lead,line,item,song:true,options:[{word:line,item:'🎶'}]});
 function turn(i,idx,d){
  const s=stories[i],e=ends[i],r=s.routes[d.path],a=e.choices[d.end];
  const [lead,note]=s.open[d.visit%2];
  const n=d.soft?2:3;
  switch(idx){
   case 0:return song(lead,repeat(note),s.item);
   case 1:return {line:s.found,item:s.item,options:s.routes};
   case 2:return song(r.cue,repeat(r.note,n),r.item);
   case 3:return {line:r.ask,item:r.item,options:[r.act]};
   case 4:return {line:e.ask,item:i===0?'🐭':i===1?'☀️':'🧺',options:e.choices};
   case 5:return song(e.lead[d.end],repeat(i===0?'Ля':i===1?(d.end?'Му':'Та'):(d.end?'Ми':'Па'),n),a.item);
   case 6:return song(bridge,d.extra,'🌟');
  }
 }
 function advance(i,idx,d,t,action){
  let next=idx+1,lines=[],item=t.item,hit=action==='hit10';
  if(t.song){
   d.last=action.startsWith('echo10')?action.slice(6):t.line;
   if(hit){
    const p=praise[i];
    lines.push(p[i===0?(idx===0?0:1+(d.hits+d.visit)%2):(d.hits+d.visit)%3]);
    d.hits++;
   }else if(action.startsWith('part10')){
    const tail=t.line.split('-').slice(+action.at(-1)).join('-');
    lines.push(short,tail[0].toUpperCase()+tail.slice(1));d.soft=true;
   }else if(action.startsWith('echo10')){
    lines.push(echo,action.slice(6));d.soft=true;
   }else{lines.push(join,t.line);d.soft=true}
   if(idx===5){
    if(d.level&&d.hits===3)d.extra=steps[d.level-1];
    if(!d.extra)next=7;
   }
   if(next===7)lines.push(ends[i].choices[d.end].reply);
  }else{
   const pick=+action[4],choice=t.options[pick];
   item=choice.item;
   if(idx===1)d.path=pick;
   if(idx===4)d.end=pick;
   else lines.push(choice.reply);
  }
  return {next,lines,item,hit};
 }
 return {stories,bank,songs,steps,match,turn,advance,hi,hint,again};
})();
