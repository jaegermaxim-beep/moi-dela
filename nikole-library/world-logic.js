// Pure dialogue model. A clock, background noise or unrelated word can never commit a move.
window.WorldGame=(()=>{
 const actions={
 forest:'Лес|в лес|лес лягушки|в лесу|лесок|к лягушке|болото',
 shop:'Магазин|корова|в магазин|магазин му|к корове|в магазин му',
 park:'Площадка|на площадку|зайчик|заяц|зайка|к зайчику|ась|детская площадка',
 worm:'Червячок|червяк|червячка|червячок иди сюда|ку ку|куку',
 bye:'Пока|до свидания|пока пока|прощай|tschuss|tschüss|чус|тшус|бай|bye|goodbye|все|закончить|домой',
 stop:'Стоп|стой|стои|замри|остановись|пауза|stop|хватит',
 no:'Нет|неа|не хочу|не хочу играть|не надо|не буду|нет спасибо|nein|найн|no|не так|неправильно',
 yes:'Да|угу|ага|давай|хочу|хорошо|ладно|ja|yes',
 hi:'Привет|hi|хай|халло|hello|hallo|приветик',
 more:'Ещё|еще раз|еще одну|снова|еще один|повтори|еще разок|nochmal|more|еще еще|давай еще',
 help:'Помоги|помоги мне|помощь|помоги пожалуйста|подскажи|не знаю|не могу|hilfe',
 frog:'Лягушка|лягушку|лягушки|ква|ква ква|кваква|ква ква ква|frosch|quak',
 friend:'Подружка|подругу|подружку|позови|позовем|зови|позови подружку|позовем подружку|ква иди сюда|друга|друзья|вдвоем|еще лягушку|еще одна',
 one:'Один|одна|одну|раз|один раз|один прыжок|одна лягушка|1|eins|eine|ein|айн|айне|one',
 two:'Два|две|двух|2|два раза|две лягушки|двух лягушек|два прыжка|zwei|цвай|two|оба|обе',
 pair:'Eine eine|eine eine eine|1 1|ein ein|eins eins|айне айне|одна одна|один один|одну одну|одна и одна|одна и еще одна',
 jump:'Прыгай|прыгать|давай прыгать|прыг|прыг скок|прыгни|скачи|прыжок|попрыгай|jump|прыгай еще|прыжки|прыгаю|прыгни еще',
 high:'Высоко|выше|прыгай высоко|высоко прыгай|повыше|еще выше|вверх',
 low:'Низко|ниже|прыгай низко|вниз|пониже',
 fast:'Быстро|быстрее|прыгай быстро|беги|бегом|скачи быстро',
 eat:'Ам|ам ам|ням|ням ням|ешь|кушай|комар|комара|лови комара|съешь|съешь комара|кушать|лови',
 sleep:'Спать|спи|бай бай|баю бай|спатки|усни|спит',
 wake:'Вставай|встань|встать|проснись|просыпайся|доброе утро|кукареку',
 come:'Иди сюда|иди иди|иди|ко мне|сюда|иди ко мне|ближе|иди ко мне пожалуйста',
 hide:'Спрячься|прячься|прятки|спрятаться|прячемся|прячьтесь|спрячь подружку',
 mix:'Путаница|перепутала|ошибка|перепутай|загадка|загадай|угадай|шутка|перепутал|загадки|путаница|угадайка|смешно|пошути',
 dance:'Танцевать|танцевать танцевать|хочу танцевать|танцуй|танец|танцы|кружись|кружиться|кружится|кружит|танцуем|покружись',
 stamp:'Топать|топ|топ топ|топай|топни',
 sing:'Петь|петь петь|хочу петь|давай петь|песня|песенка|песенку|пой|пой еще|спой|споем|попоем|музыка|я пою',
 train:'Вместе|поем вместе|давай вместе|вместе петь|учи|научи|учимся|за тобой|твоя очередь|ты|ты пой|пой со мной|споем вместе',
 cow:'Му|му му|му му му|муу|муму|мууу|muh|moo', dog:'Аф|гав|ав|ав ав|аф аф|гав гав|собака|собачка|песик|woof',
 foot:'На ногу|нога|ногу|ножка|на ножку|на ноги|ноги|носок|носочек',
 melon:'Дыня|дыню|дынька|дыньку|дыни|дынь|melon|melone',water:'Арбуз|арбузик|арбузы|арбуза|буз|бус|арбус|абуз|watermelon|wassermelone',
 banana:'Банан|банана|бананчик|нанан|бананы|banana|banane',apple:'Яблоко|яблока|яблочко|яб|яблоки|apple|apfel',
 pear:'Груша|грушу|груши|грушка|грушку|birne|pear',
 give:'Дай|мне|дай мне|мне пожалуйста|мне тоже|дай еще|дай пожалуйста|хочу мяч|мне мяч|дай мячик|дай мяч|мячик|мяч|мой мяч|дай мне мяч|gib|gib mir|ball',
 take:'На|на мяч|на держи|держи|на тебе|тебе|лови мяч|я дам|бери|отдай|на мячик|делиться|делись|угощайся|угощаю|на держи мяч',
 join:'Можно|можно мне|можно с вами|можно с вами играть|можно мне тоже|можно играть|можно с тобой|можно мне мяч|давай играть|давай вместе играть|давай играть вместе|играть|поиграем|играем|я тоже|я тоже хочу|я хочу играть|ich auch',
 mine:'Моя очередь|теперь я|я|моя|мой ход|мне играть|сейчас я|я хочу|мой|мое',
 look:'Ищи|найди|где|где она|где мяч|там|вот|вот он|нашла|нашел|выходи|вылезай',
 right:'Справа|там справа|направо',left:'Слева|там слева|налево'
 };
 const fruit=['water','melon','banana','apple','pear'];
 const norm=x=>String(x).toLowerCase().replace(/ё/g,'е').replace(/[^a-zа-яäöüß0-9]+/g,' ').trim();
 const labels=Object.fromEntries(Object.entries(actions).map(([k,v])=>[k,v.split('|')[0]]));
 const dict=new Map();
 for(const [k,v] of Object.entries(actions))for(const a of v.split('|'))dict.set(norm(a),k);
 const models={forest:'Ква-ква!',shop:'Му! Корова!',park:'Ась!',worm:'Позовём червячка?',bye:'Пока',stop:'Стой',hi:'Привет',no:'Нет',yes:'Да',more:'Ещё',help:'Помоги',frog:'Ква-ква!',friend:'Иди сюда',one:'Одна',two:'Две',jump:'Прыгай',high:'Высоко',low:'Низко',fast:'Беги',eat:'Ешь',sleep:'Спи',wake:'Вставай',come:'Иди сюда',hide:'Спрячься',mix:'Ой!',dance:'Танцевать',stamp:'Топать',sing:'Петь',train:'Давай вместе!',cow:'Му',dog:'Аф',foot:'На ногу',melon:'Дыня',water:'Арбуз',banana:'Банан',apple:'Яблоко',pear:'Грушу',give:'Дай',take:'На',join:'Можно?',mine:'Моя очередь!',look:'Ищи',left:'Там',right:'Там'};
 const tunes=['Ми-ми-ми','Ми-ма','Ми-ма-ми','Та-па','Та-па-та','Та-па-ля'];
 function parse(raw,aliases=[],s={}){
  const w=norm(raw);if(!w)return '';
  const direct=dict.get(w);
  if(['stop','bye','no'].includes(direct))return direct;
  const alias=aliases.find(a=>norm(a.form)===w);
  if(alias&&norm(alias.target)!==w){const a=parse(alias.target,[],s);if(a&&!['bye','stop','no'].includes(a))return a}
  if(s.world==='park'&&w==='лови')return 'take';
  if(s.world==='park'&&s.mode==='together'&&['я тоже','я тоже хочу','мне тоже','ich auch'].includes(w))return 'mine';
  if(s.world==='forest'&&['прыг прыг','прыгай два раза','два раза прыгай','дважды','два прыжка'].includes(w))return 'double';
  if(s.world==='forest'&&['прыгай один раз','один прыжок','один раз'].includes(w))return 'jump';
  if(direct)return direct;
  const bare=w.replace(/^(?:я хочу |хочу |мне |дай мне |дай |давай |пожалуйста )/,'').replace(/ пожалуйста$/,'');
  const m=bare.match(/^(один|одно|одну|одна|1|два|две|2) (.+)$/);
  if(m&&fruit.includes(dict.get(m[2])))return dict.get(m[2])+':'+(dict.get(m[1])==='two'?2:1);
  if(dict.has(bare)&&!['yes','no','hi','bye','stop'].includes(dict.get(bare)))return dict.get(bare);
  const sound=w.replace(/ /g,'').replaceAll('ля','ла').replace(/(mi|ma|lya|la|ta|pa|bo|ba)/g,x=>({mi:'ми',ma:'ма',lya:'ла',la:'ла',ta:'та',pa:'па',bo:'бо',ba:'ба'}[x]));
  if(/^(ми|ма|ла|та|па|бо|ба){1,3}$/.test(sound))return 'echo:'+sound.replaceAll('ла','ля').match(/../g).join('-');
  return '';
 }
 function init(world){return {world,mode:'free',count:1,round:0,level:0,order:[],last:'',quiz:0,ball:'rabbit',side:'right',visits:0}}
 function begin(world){
  const s=init(world);
  if(world==='park')s.mode='meet';
  return result(s,world==='forest'?['Ква-ква!','Танцевать или прыгать?']:world==='shop'?['Привет! Я Му.','Арбуз или дыня?']:['Николь, привет!','Поиграем в мяч?'],'hello');
 }
 function result(s,lines,fx='',extra={}){return {s,lines,fx,...extra}}
 function choices(s){
  if(s.mode==='pause')return ['yes','bye'];
  if(s.mode==='doubleCheck')return ['yes','no'];
  if(s.mode==='travel')return ['forest','shop','park'];
  if(s.world==='forest'){
   switch(s.mode){
    case 'sleep':return ['wake','come'];
    case 'quiz':return ['no',s.answer];
    case 'fix':return s.answer==='two'?['one','two']:s.answer==='foot'?['foot','help']:['water','banana'];
    case 'invite':return ['come','two'];
    case 'solo':return ['friend','jump','sing','hide'];
    case 'count':return ['one','two'];
    case 'hidden':return ['come','look'];
    case 'echo':return ['train','sing','dog','cow'];
    case 'train':return ['train','help'];
    case 'near':return ['hide','eat','sleep'];
   }
   return [['jump','sing','friend','mix'],['more','high','fast','mix'],['eat','sleep','come','dance'],['sing','friend','mix','jump']][s.visits%4];
  }
  if(s.world==='shop'){
   if(s.mode==='amount')return ['one','two'];
   if(s.mode==='offer')return ['yes','no'];
   if(s.mode==='share')return ['take','no','more'];
   if(s.mode==='heavy')return ['help','no'];
   if(s.mode==='keep')return ['more','take','water','melon'];
   return ['water','melon','apple','pear','banana'];
  }
  return ({meet:['hi','join','give'],ready:['give','mine','train'],catch:['take','mine','no'],missing:['help','look'],search:['left','right'],together:['mine','take','give'],return:['give','train','more']})[s.mode]||['give','join'];
 }
 function model(s,k){
  if(k==='one'||k==='two'){
   const feminine=s.world==='forest'||s.item==='pear'||s.item==='melon';
   return [k==='one'?(feminine?'Одна':'Один'):(feminine?'Две':'Два')];
  }
  if(k==='double')return ['Два раза!'];
  if(k==='pair')return [s.world==='forest'||['melon','pear'].includes(s.item)?'Хочешь две?':'Хочешь два?'];
  if(k.startsWith('echo:'))return [k.slice(5)];
  if(k.includes(':')){
   const [item,n]=k.split(':');
   return [models[item],...model({...s,item},n==='1'?'one':'two')];
  }
  return [models[k]||'Покажешь?'];
 }
 function hint(s){
  if(s.mode==='pause'||s.mode==='doubleCheck')return 'Да';
  if(s.mode==='travel')return 'Позовём зайчика?';
  if(s.mode==='train')return tunes[s.level];
  if(s.mode==='echo')return 'Ми-ми';
  if(s.mode==='amount')return model(s,'two')[0];
  if(s.mode==='count')return 'Две';
  if(s.mode==='invite')return 'Иди сюда!';
  if(s.mode==='quiz')return 'Нет';
  if(s.mode==='fix')return models[s.answer];
  return models[choices(s)[0]];
 }
 function move(state,a){
  if(!a)return null;
  const s={...state,order:[...state.order]};
  const say=(lines,fx='',extra)=>result(s,lines,fx,extra);
  function go(mode,lines,fx='',extra){s.mode=mode;return say(lines,fx,extra)}
  if(a==='bye')return go('end',['Пока, Николь!'],'bye');
  if(a==='stop'){if(s.mode!=='pause')s.beforePause=s.mode;return go('pause',['Хорошо. Остановимся.'],'pause')}
  if(s.mode==='pause'){
   if(a==='no')return move(s,'bye');
   s.mode=s.beforePause;
   if(a==='yes'||a==='more')return say(['Я слушаю тебя!']);
   return move(s,a);
  }
  if(['forest','park','shop'].includes(a))return begin(a);
  if(a==='worm'){s.returnTo=s.mode==='travel'?s.returnTo:s.mode;return go('travel',['Ку-ку! Я тут!','Позовём зайчика?'],'worm')}
  if(s.mode==='travel'){
   if(a==='yes')return begin('park');
   s.mode=s.returnTo;
   if(a==='no')return say(['Хорошо, не будем.']);
   return move(s,a);
  }
  if(s.mode==='doubleCheck'){
   s.mode=s.checkFrom;
   if(a==='no')return say(['Хорошо, не будем.']);
   if(a==='yes')a='two';
  }
  if(a==='pair'&&(s.world==='forest'||s.world==='shop'&&s.item)){
   s.checkFrom=s.mode;
   return go('doubleCheck',[s.world==='forest'||['melon','pear'].includes(s.item)?'Хочешь две?':'Хочешь два?']);
  }
  if(a==='hi')return s.world==='park'&&s.ball==='rabbit'?go('ready',['И тебе привет!','У меня мяч.'],'hello'):say(['И тебе привет!'],'hello');
  if(s.world==='forest')return forest(s,a,go,say);
  if(s.world==='shop')return shop(s,a,go,say);
  return park(s,a,go,say);
 }
 function forest(s,a,go,say){
  if((s.mode==='quiz'||s.mode==='fix')&&(a==='no'||a===s.answer||a==='yes'||a==='help'||a==='one'||a==='banana')){
   if(a===s.answer||a==='help'){
    const line={water:'Арбуз',foot:'Ой! Носок на ногу!',two:'Теперь две!'}[s.answer];
    return go('correct',s.answer==='foot'?[line]:['Ой!',line],'correct');
   }
   if(s.mode==='fix'&&a==='no')return go('free',['Хорошо, не будем.']);
   return go('fix',['Покажешь?'],'wonder');
  }
  if(a==='no'){s.last='';return go('free',['Хорошо, не будем.'])}
  if(a==='mix'){
   s.answer=['water','foot','two'][s.quiz++%3];if(s.answer==='two')s.count=2;
   return go('quiz',[{water:'Банан',foot:'Носок на ушко!',two:'Одна'}[s.answer]],'silly');
  }
  if(a==='help')return say([hint(s)],'hint');
  if(a==='more'){
   if(s.mode==='correct')return move(s,'mix');
   if(s.mode==='invite'||s.mode==='hidden'||s.mode==='count')a='two';
   else if(s.mode==='train')return say([tunes[s.level]],'sing');
   else if(s.mode==='echo'&&s.echo)return say([s.echo],'sing');
   else a=s.last||'jump';
  }
  if(a==='yes'){
   if(['invite','hidden'].includes(s.mode))a='two';
   else if(s.mode==='echo')a='train';
   else return null;
  }
  if(a==='frog'&&['invite','hidden'].includes(s.mode))a='two';
  if(a==='friend'||a==='frog'){
   if(s.count===2)return go('count',['Одна или две?'],'friends');
   s.last='friend';
   return go('invite',['А мне можно с вами?'],'peek');
  }
  if(a==='come'&&['hidden','invite'].includes(s.mode))a='two';
  if(a==='one'||a==='two'||a==='look'&&s.mode==='hidden'){
   const was=s.count;
   s.count=a==='one'?1:2;s.last='friend';
   return go(s.count===1?'solo':'count',s.count===1?['Одна']:was===2?['Две','Ква-ква!']:['Ещё одна! Теперь их две!'],'friends',{join:was===1&&s.count===2});
  }
  if(a==='hide'||a==='look'){s.last='hide';s.count=1;return go('hidden',['Ку-ку'],'peek')}
  if(['sleep','wake','come'].includes(a))s.last=a;
  if(a==='sleep')return go('sleep',['Тише…','Баю-бай.'],'sleep');
  if(a==='wake')return go('free',['Уже встаю!'],'wake');
  if(a==='come')return go('near',['Иду к тебе!'],'come');
  if(a==='sing'){s.last='sing';s.echo='';return go('echo',['А теперь я повторю за тобой!'],'sing')}
  if(a==='dog'||a==='cow'){
   s.last=a;s.echo='';return go('echo',a==='dog'?['Аф! Собака.','Аф']:['Му! Корова.','Му-му'],'guest',{guest:a});
  }
  if(a==='train'){
   return go('train',['Давай вместе!',tunes[s.level]],'sing');
  }
  if(a.startsWith('echo:')){
   const heard=a.slice(5),target=tunes[s.level];
   s.echo=heard;
   if(s.mode==='train'){
    if(norm(target)===norm(heard)){
     s.level=(s.level+1)%tunes.length;
     return say([heard,'Здорово! Мы спели вместе!',tunes[s.level]],'sing',{matched:true});
    }
    if(norm(target).startsWith(norm(heard)+' '))return say(['А я допою!',target],'sing');
    return say([heard,target],'sing');
   }
   return go('echo',[heard,heard==='ми-ми-ми'?'Здорово, Николь! Три «ми» подряд!':'Теперь ты! Я слушаю.'],'sing');
  }
  if(['jump','high','low','fast','eat','dance','stamp','double'].includes(a)){
   s.visits++;s.last=a;
   return go('free',[],a,{times:a==='double'?2:1});
  }
  return null;
 }
 function shop(s,a,go,say){
  let [name,n]=a.split(':');
  if(fruit.includes(name)){
   s.item=name;s.order=[];
   if(n)return shop(s,n==='2'?'two':'one',go,say);
   if(!['water','melon'].includes(name))return shop(s,'one',go,say);
   const ask={water:'Сколько арбузов? Один или два?',melon:'Сколько дынь? Одна или две?'};
   return go('amount',[models[name],ask[name]||'Один или два? Я слушаю.'],'choose');
  }
  if(a==='give'&&s.mode==='amount')return say([s.item==='melon'?'Сколько дынь? Одна или две?':'Сколько арбузов? Один или два?']);
  if((a==='yes'||a==='more')&&s.mode==='offer')a='two';
  if(s.mode==='offer'&&a==='no')return go('keep',[s.item==='apple'?'Хорошо, не будем.':s.item==='melon'||s.item==='pear'?'Оставим одну.':'Хорошо, оставим один.'],'basket');
  if(a==='no'&&s.order.length)return go('keep',['Хорошо, не будем.'],'basket');
  if((a==='yes'||a==='help')&&s.mode==='heavy')return go('share',['Спасибо!','А мне? Дашь кусочек?'],'lift');
  if((a==='yes'&&s.mode==='share'||a==='take'&&['share','thanks'].includes(s.mode))){
   if(!s.order.length)return null;
   s.order.pop();return go('thanks',['Спасибо, Николь!','Ням-ням'],'eatFruit');
  }
  if(a==='no'){s.item='';s.order=[];return go('free',['Хорошо, не будем.'],'reset')}
  if(a==='one'||a==='two'){
   if(!s.item)return null;
   const count=a==='one'?1:2;
   s.order=Array(count).fill(s.item);
   const line={water:['Один арбуз!','Ух, два тяжёлых арбуза!'],melon:['Одна дыня!','Две дыни в корзинке!']}[s.item]?.[count-1];
   const out=line?[line]:count===2?[s.item==='pear'?'Теперь две!':'Теперь два!']:[({apple:'На, яблоко!',pear:'На, груша!',banana:'Банан'})[s.item]];
   if(count===1)return go('offer',[...out,s.item==='melon'||s.item==='pear'?'Есть ещё одна. Добавим?':'Хочешь ещё?'],'basket');
   if(s.item==='water')return go('heavy',[...out,'Помоги!'],'heavy');
   return go('share',[...out,'А мне? Дашь кусочек?'],'basket');
  }
  if((a==='eat'||a==='take')&&s.order.length){s.mode='share';return shop(s,'take',go,say)}
  if(a==='more'&&s.item)return shop(s,s.item,go,say);
  if(a==='give'&&s.order.length)return go('share',['На, держи!','А мне? Дашь кусочек?'],'basket');
  if(a==='give'||a==='help'||a==='cow')return go('free',['Арбуз или дыня?'],'choose');
  return null;
 }
 function park(s,a,go,say){
  if(a==='no')return move(s,'stop');
  if(a==='help'||a==='look'){
   if(s.mode==='search')return move(s,s.side);
   if(s.mode==='missing'){s.side=s.side==='right'?'left':'right';return go('search',['Ищу, ищу!','Покажешь?'],'search')}
   return say(s.ball==='child'?['Мяч у тебя!','Теперь мне!']:['У меня мяч.','Мяч тебе?'],'hint');
  }
  if(['left','right'].includes(a)&&s.mode==='search'){
   if(a!==s.side)return say(['Ой!','Ищи'],'search');
   s.ball='rabbit';return go('return',['Нашёлся!','Сыграем ещё?'],'found');
  }
  if(a==='take'||a==='train'&&s.ball==='child'){
   if(s.ball==='gone')return move(s,'help');
   if(s.ball!=='child')return say(['У меня мяч.','Мяч тебе?'],'hello');
   s.ball='rabbit';s.round++;
   if(s.round%2===0){s.ball='gone';return go('missing',['Мяч укатился!','Помоги!'],'lost')}
   return go('return',['Ух ты! Поймал!','Теперь твоя очередь!'],'throw');
  }
  if(s.ball==='gone'&&['give','take','mine','more','yes','join','train'].includes(a))return move(s,'help');
  if(['join','train','frog'].includes(a)){s.buddy=true;return go('together',['Можно! Играем вместе!','Кто хочет мяч?'],'join')}
  if(['mine','give','yes','more'].includes(a)){
   if(s.ball==='child')return say(['Мяч у тебя!','Теперь мне!'],'hint');
   s.ball='child';
   return go('catch',s.buddy?['И ты с нами!','Тебе! Лови!']:s.round?['Лови ещё!']:['Можно! Лови!'],'catch');
  }
  return null;
 }
 return {norm,labels,models,fruit,tunes,parse,init,begin,move,hint,choices,model};
})();
