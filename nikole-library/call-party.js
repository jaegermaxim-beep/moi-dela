window.NicoleParty=(()=>{
 const cow={
  intro:'Му-у! Николь, устроим праздник или споём?',party:'Праздник',song:'Песенка',
  treats:'Арбуз или дыня?',watermelon:'Арбуз',melon:'Дыня',
  watermelonCount:'Сколько арбузов? Один или два?',melonCount:'Сколько дынь? Одна или две?',
  watermelon1:'Один арбуз!',watermelon2:'Ух, два тяжёлых арбуза!',melon1:'Одна дыня!',melon2:'Две дыни в корзинке!',
  extraMelon:'Есть ещё одна. Добавим?',addedMelon:'Теперь две!',leaveMelon:'Оставим одну.',shareMelon:'Кому дадим одну? Зайчику или лягушке?',
  checkMelon:'Хочешь две?',oneMelon:'Одна',twoMelons:'Две',
  extra:'У меня есть ещё один. Добавим?',added:'Теперь два!',leave:'Хорошо, оставим один.',
  share:'Кому дадим один? Зайчику или лягушке?',bunny:'Зайчику',guest:'Лягушке',
  fedBunny:'Зайка хрустит! Спасибо!',fedFrog:'Лягушка угощается!',
  beat:'На чём сыграем? Барабан или колокольчик?',drum:'Барабан',bell:'Колокольчик',
  drumCount:'Сколько раз стукнуть? Один или два?',bellCount:'Сколько раз позвонить? Один или два?',
  one:'Один',two:'Два',ding:'Динь!',bam:'Бум!',check:'Хочешь два?'
 };
 const rabbit={garden:'Цветы качаются! Танцуем или поём?',island:'На острове кочки! Попрыгаем или потанцуем?'};
 const worm={foam:'Ой, пузыри летят! Лопнем их или потанцуем?',sound:'Вот это голос! Теперь попрыгаем или потанцуем?',pop:'Лопнем',burst:'Хлоп!'};
 const f={
  band:'Я выступлю одна или вдвоём с подружкой?',alone:'Одна',pair:'Вдвоём',hello:'Ква! Мы готовы!',
  show:'Танцевать или прыгать?',second:'Петь или прыгать?',third:'Петь или танцевать?',
  dance:'Танцевать',hop:'Прыгать',sing:'Петь',
  style:'Кружиться или топать?',spin:'Кружиться',stamp:'Топать',
  spinCount:'Сколько оборотов? Один или два?',stampCount:'Сколько раз топнуть? Один или два?',
  speed:'Высоко или низко?',high:'Высоко',low:'Низко',hopCount:'Сколько прыжков? Один или два?',
  tune:'Какую песенку? Ми или ля?',mi:'Ми',la:'Ля',songCount:'Сколько раз спеть? Один или два?',
  yourTurn:'Теперь ты! Я слушаю.',nice:'Здорово! Мы спели вместе!',partial:'А я допою!',together:'Споём вместе!',
  one:'Один',two:'Два',check:'Ты хочешь два раза?',stand:'Сколько лягушек на сцене? Одна или две?',twoGirls:'Две',
  toss:'Ух!',step:'Топ!',jump:'Прыг!',next:'Ещё выступим или пора домой?',more:'Ещё',bye:'Домой',done:'Спасибо, Николь! Пока!',
  tell:'Один или два? Я слушаю.',ok1:'Один раз!',ok2:'Два раза!',swap:'А теперь я повторю за тобой!'
 };
 const bank=[rabbit,worm,cow,f].map(o=>Object.values(o));
 const measures={basket:'fruit',players:'frog',beats:'instrument',times:'action'};
 const isCount=step=>Object.hasOwn(measures,step);
 const choices=(word,item,words)=>({word,item,accept:[word.toLowerCase().replace(/ё/g,'е'),...words.split('|')]});
 const dance=choices(f.dance,'dance12','танцуй|танцуем|хочу танцевать|танцевать танцевать|танец|танцы|танцевать|потанцуем|пляши|плясать|танцуй еще|давай танцевать|dance');
 const hop=choices(f.hop,'hop12','прыгай|прыг|прыг прыг|прыжок|прыжки|прыгать|попрыгаем|давай прыгать|jump');
 const song=choices(f.sing,'music','спой|петь петь|хочу петь|песенка|песенку|песню|споем|петь|песня|пой|давай петь|sing');
 const yep=choices('Да','👍','давай|добавь|ага|хочу|еще|угу|ja|yes|еще один|еще одну');
 const nope=choices('Нет','✋','не надо|неа|не хочу|nein|no|оставь');
 const prompts={
  menu:[cow.intro,choices(cow.party,'🎉','на праздник|праздник му|праздновать|му|му му|ква ква|лягушка|игра|играть'),{...song,word:cow.song}],
  treats:[cow.treats,choices(cow.watermelon,'watermelon','арбузом|арбузы|дай арбуз|арбузик|хочу арбуз|watermelon|wassermelone'),choices(cow.melon,'melon','дыню|дыней|дынька|дыньку|дай дыню|хочу дыню|melon|melone')],
  extra:[cow.extra,yep,nope],
  share:[cow.share,choices(cow.bunny,'🐰','зайчик|зайцу|ась|зайка|заяц|зайке|зай|зайчика'),choices(cow.guest,'guest','ква|ква ква|лягушка|лягушку|кваква')],
  beat:[cow.beat,choices(cow.drum,'🥁','барабане|на барабане|бум|бум бум|бам|барабанчик'),choices(cow.bell,'🔔','колокольчике|на колокольчике|динь|динь динь|звонок|колокол')],
  garden:[rabbit.garden,dance,song],island:[rabbit.island,hop,dance],
  foam:[worm.foam,choices(worm.pop,'bubble2','лопни|хлоп|хлоп хлоп|лопать|пузыри|буль'),dance],
  sound:[worm.sound,hop,dance],show:[f.show,dance,hop],afterDance:[f.second,song,hop],afterHop:[f.third,song,dance],
  style:[f.style,choices(f.spin,'🌀','кружись|кружится|кружит|крути|круг|покружись|кружиться|покружиться|крутись|кружим'),choices(f.stamp,'👣','топай|топ|топ топ|потопать|топать|топни')],
  speed:[f.speed,choices(f.high,'🦅','вверх|выше|очень высоко|высоко прыгай|прыгай высоко'),choices(f.low,'🐌','вниз|ниже|чуть чуть|маленький|низко прыгай|прыгай низко')],
  tune:[f.tune,choices(f.mi,'🐭','ми ми|ми ми ми|мими|мимими|mi|mi mi|mi mi mi'),choices(f.la,'🎶','ля ля|ля ля ля|ляля|ляляля|ла|ла ла|la|la la')],
  curtain:[f.next,choices(f.more,'🔁','да|хочу|давай|снова|еще раз|еще разок|ja|yes|nochmal'),choices(f.bye,'👋','нет|не хочу|пока|конец|спать|nein|no')]
 };
 const actionNames=['dance','hop','song'];
 const actions={garden:['dance','song'],island:['hop','dance'],foam:['pop','dance'],sound:['hop','dance'],show:['dance','hop'],afterDance:['song','hop'],afterHop:['song','dance']};
 const detail={dance:'style',hop:'speed',song:'tune'};
 const numLine=d=>({basket:d.fruit?cow.melonCount:cow.watermelonCount,players:f.band,beats:d.instrument?cow.bellCount:cow.drumCount,
  times:d.kind==='dance'?(d.variant?f.stampCount:f.spinCount):d.kind==='hop'?f.hopCount:f.songCount})[d.step];
 function prompt(id,d,amount){
  const step=d.step;
  if(isCount(step)){
   const unit=step==='players'?'frog':step==='basket'?(d.fruit?'melon':'watermelon'):step==='beats'?(d.instrument?'bell':'drum'):d.kind==='song'?'note':d.kind==='hop'?'pad':'star';
   const words=step==='players'||step==='basket'&&d.fruit?[f.alone,f.twoGirls]:[f.one,f.two];
   const options=words.map((word,j)=>({word,item:unit+(j+1),accept:amount[j].split('|')}));
   if(step==='players')options[1].accept.push('вдвоем','вместе','с подружкой');
   return {step,line:d.checking?(step==='basket'&&d.fruit||step==='players'?cow.checkMelon:cow.check):numLine(d),options,number:true,pond:true};
  }
  if(step==='echo'){
   return {step,line:f.yourTurn,pond:true,echo:true,options:[choices(f.together,'music','вместе|пой со мной|давай вместе|споем вместе')]}
  }
  let [line,...options]=prompts[step];
  if(d.fruit&&step==='extra')line=cow.extraMelon;
  if(d.fruit&&step==='share')line=cow.shareMelon;
  return {step,line,options,pond:true};
 }
 function match(w,t,d){
  if(t.step==='echo'){
   const note=d.variant?'ля':'ми',letters=w.replaceAll(' ','').replace(/mi/g,'ми').replace(/lya|la|ла/g,'ля');
   for(const sound of ['ми','ля'])for(let n=1;n<=3;n++)if(letters===sound.repeat(n)){
    if(sound===note&&(n===d.reps||n===3))return 'sang12';
    if(sound===note&&n<d.reps)return 'half12';
    return 'echo12'+(sound==='ми'?0:1)+n;
   }
  }
  if(actions[t.step]||t.step==='curtain'||t.step==='plan'){
   const i=[dance,hop,song].findIndex(x=>x.accept.includes(w));
   if(i>=0)return 'lead12'+i;
  }
  if(t.step==='basket' || t.step==='times'||t.step==='beats'){
   if(t.step==='basket'){
    const phrase=w.replace(/^(дай|хочу|возьми|давай|мне) /,'');
    if((d.fruit?/^(одна|одну|1) (дыню|дыня)$/:/^(один|1) арбуз$/).test(phrase))return 'pick0';
    if((d.fruit?/^(две|2) дыни$/:/^(два|2) арбуза$/).test(phrase))return 'pick1';
    return '';
   }
   const m=w.match(/^(один|1|два|2) (раз|раза|прыжок|прыжка|оборот|оборота|удара|удар|звонка|звонок)$/);
   if(m){
    const nouns=t.step==='beats'?(d.instrument?'звонок звонка':'удар удара'):d.kind==='hop'?'прыжок прыжка':d.kind==='dance'?'оборот оборота':'';
    if(nouns.split(' ').includes(m[2])||/^раз/.test(m[2]))return /^(1|один)$/.test(m[1])?'pick0':'pick1';
   }
  }
  return '';
 }
 function move(id,state,a){
  const d={...state,checking:false,party:true},cues=[];
  const cue=(line,fx='',beat=0)=>cues.push({line,fx,beat,view:{...d}});
  const pick=a==='pick1'?1:0,n=pick+1;
  function launch(kind){
   d.round=d.step==='curtain'?0:(d.round||0);
   d.kind=kind;d.step=detail[kind];d.total=0;d.players=d.players||1;
  }
  function sing(v,times,start=0){
   for(let j=start;j<times;j++)cue((v?'Ля':'Ми')+(j%2?'!':''),'song',j+1);
  }
  function next(){
   d.round=(d.round||0)+1;
   d.step=d.round>=3?'curtain':d.kind==='dance'?'afterDance':d.kind==='hop'?'afterHop':'show';
  }
  if(/^lead12[012]$/.test(a))launch(actionNames[+a.at(-1)]);
  else if(d.step==='echo'){
   if(a==='sang12')cue(f.nice,'hearts');
   else if(a==='half12'){cue(f.partial);sing(d.variant,d.reps,1)}
   else if(/^echo12[01][123]$/.test(a)){cue(f.swap);sing(+a[6],+a[7])}
   else if(a==='pick0'){cue(f.together);sing(d.variant,d.reps)}
   else return null;
   next();
  }else if(!/^pick[01]$/.test(a))return null;
  else if(actions[d.step]){
   const kind=actions[d.step][pick];
   if(kind==='pop'){
    while(d.total>0){d.total--;cue(worm.burst,'burst',d.total+1)}
    d.step='show';
   }else launch(kind);
  }else switch(d.step){
   case 'menu':d.step=pick?'sing':'treats';break;
   case 'treats':d.fruit=pick;d.step='basket';break;
   case 'basket':d.food=n;cue(cow[(d.fruit?'melon':'watermelon')+n],'fruit');d.step=pick?'share':'extra';break;
   case 'extra':if(!pick)d.food=2;cue(d.fruit?(pick?cow.leaveMelon:cow.addedMelon):(pick?cow.leave:cow.added),'fruit');d.step='share';break;
   case 'share':d.guest=pick;d.food--;cue(pick?cow.fedFrog:cow.fedBunny,'give');d.step='beat';break;
   case 'beat':d.instrument=pick;d.step='beats';break;
   case 'beats':
    for(let i=1;i<=n;i++)cue(d.instrument?cow.ding:cow.bam,'beat',i);
    d.step='players';break;
   case 'players':d.players=n;if(pick)cue(f.hello,'welcome');d.step='show';break;
   case 'style':case 'speed':case 'tune':d.variant=pick;d.step='times';break;
   case 'times':
    d.reps=n;cue(n===1?f.ok1:f.ok2);
    if(d.kind==='song'){sing(d.variant,n);d.step='echo';break}
    for(let j=1;j<=n;j++)cue(d.kind==='hop'?f.jump:d.variant?f.step:f.toss,d.kind,j);
    next();break;
   case 'curtain':
    if(pick){cue(f.done);d.step='done'}else{d.round=0;d.step='show'}
    break;
   default:return null;
  }
  return {d,cues};
 }
 function speaker(id,line){
  if(bank[id]?.includes(line))return 80+id;
  if(bank[3].includes(line)||['Ми!','Ля!'].includes(line))return 83;
  if(bank[2].includes(line))return 82;
  return 0;
 }
 const glyph=(x,y,s,value,cls='')=>'<text x="'+x+'" y="'+y+'" class="'+cls+'" text-anchor="middle" font-size="'+s+'">'+value+'</text>';
 // The same whole fruit appears in the choice, basket and hand-off.
 function fruitArt(kind){
  if(kind==='watermelon')return '<circle cx="49" cy="51" r="42" fill="#187753"/><path d="M37 12Q8 49 37 89M52 11Q43 48 52 92M65 14Q91 47 66 86" stroke="#88ca4b" stroke-width="8" fill="none"/><g transform="rotate(-18 58 59)"><path d="M17 51H98C96 109 20 109 17 51" fill="#1b8050"/><path d="M20 51H95C91 99 24 99 20 51" fill="#fff5c7"/><path d="M23 51H92C86 92 29 92 23 51" fill="#ff5464"/><path d="M39 59l2 4m15-3v6m17-7-2 4" stroke="#502f3b" stroke-width="3.6" stroke-linecap="round"/></g>';
  return '<ellipse cx="50" cy="56" rx="46" ry="35" fill="#e69a19"/><ellipse cx="50" cy="53" rx="45" ry="33" fill="#ffcf42"/><path d="M47 22C13 30 11 76 48 86M51 22C87 31 89 73 53 86M48 22Q29 51 49 86M54 22Q72 55 54 86" fill="none" stroke="#ffe98b" stroke-width="3"/><path d="M48 22Q49 15 43 10" stroke="#53814b" stroke-width="5" stroke-linecap="round" fill="none"/><path d="M49 19Q55 3 77 9Q67 25 49 19" fill="#689c42"/><ellipse cx="25" cy="40" rx="9" ry="4" fill="#fff7c0" transform="rotate(-33 25 40)"/>';
 }
 function extras(key){
  return ({dance12:'💃',hop12:'🐸',star:'⭐',bell:'🔔',drum:'🥁'})[key];
 }
 function scene(id,d,fx,beat,{friend,group,pad,note,bubble}){
  let b='<path d="M25 51Q245 107 465 51" fill="none" stroke="#fff3cd" stroke-width="4"/>';
  for(let i=0;i<9;i++)b+=group(40+48*i,56+22*Math.sin(Math.PI*i/8),1,'<path d="M-15 0H15L0 24Z" fill="'+['#ff7487','#ffcf59','#8870cd'][i%3]+'"/>');
  b+='<ellipse cx="245" cy="230" rx="230" ry="44" fill="#287481" opacity=".23"/><rect x="26" y="188" width="438" height="62" rx="31" fill="#af6074"/><ellipse cx="245" cy="189" rx="219" ry="46" fill="#ffcc82" stroke="#fff1cd" stroke-width="6"/>';
  for(let j=0;j<10;j++)b+='<circle cx="'+(65+j*40)+'" cy="238" r="6" fill="#fff5a8"/>';
  if(['treats','basket','extra','share','beat','beats'].includes(d.step)){
   const food=fruitArt(d.fruit?'melon':'watermelon');
   if(d.step==='beats'){
    b+=glyph(245,207,129,d.instrument?'🔔':'🥁',fx==='beat'?'sound12':'');
    if(beat)b+=glyph(108,158,56,beat===1?'⭐':'⭐⭐');
   }else{
    b+=glyph(184,216,119,'🧺');
    for(let i=0;i<d.food;i++)b+=group(d.food===1?145:104+i*80,65,.8,food,fx==='fruit'?'pop11':'');
    if(d.guest!==undefined){
     b+=d.guest?group(308,92,1.27,friend()):glyph(371,204,113,'🐰');
     b+=group(285,152,.68,food,fx==='give'?'pass12':'');
    }
   }
   return b;
  }
  if(d.step==='foam'){
   for(let j=0;j<d.total;j++)b+=group(j?342:48,93,1,bubble);
   if(fx==='burst')b+=glyph(beat===2?390:99,165,65,'✨','pop11');
  }
  if(d.step==='garden')b+=glyph(91,187,78,'🌷');
  if(d.step==='island')b+=glyph(100,185,88,'🌴');
  const players=d.players||1;
  for(let i=0;i<players;i++){
   const k=players===1?1.38:1.24,x=players===1?175:96+i*170;
   let motion=fx==='hop'?(d.variant?'low12':'high12'):fx==='dance'?(d.variant?'stamp12':'spin12'):fx==='welcome'?'pop11':'';
   b+=group(x,players===1?79:86,k,friend(!!i,fx==='song'?'calling11':'solo11'),motion);
   if(fx==='song')b+=group(x+80,26,.76,note,'pop11');
  }
  if(fx==='hearts')b+=glyph(242,71,55,'💛','pop11');
  if(beat&&['hop','dance','song'].includes(fx))b+=glyph(245,261,40,beat===1?'⭐':beat===2?'⭐⭐':'⭐⭐⭐');
  return b;
 }
 return {bank,prompt,match,move,isCount,scene,extras,fruitArt,speaker,check:f.check,tell:f.tell};
})();
