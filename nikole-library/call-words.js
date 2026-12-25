/* This classifier only sees final text. Never infer intent from volume or a substring. */
window.NicoleWords=(()=>{
 const forms={
  bye:'пока|пока пока|до встречи|до свидания|tschüss|tschüß|tschuss|tschüs|tchüss|tschuess|tschüssi|чус|чюс|тшюс|тшус|чусс|goodbye|good bye|bye|bye bye|гудбай|гуд бай|бай бай|auf wiedersehen|ciao|tschau|чао|чау|чао чао|чау чау',
  no:'нет|njet|nyet|нет нет|не|не хочу|не надо|не буду|нет спасибо|не хочу играть|хватит|стоп|nein|nein danke|nein nein|ne|nö|nicht|nicht mehr|no|no thanks|no no|найн|наин|найн найн|стоп стоп|stop|stopp',
  done:'все|все все|конец|готово|fertig|schluss|alle|all done|done',
  hello:'привет|приветик|здравствуй|добрый день|алло|хай|хелло|хеллоу|хэллоу|халло|хало|hallo|hello|hi|hey|guten tag|servus|privet',
  resume:'играть|продолжить|давай играть|spielen|weiter|play',
  oh:'ой|ой ой|ой ой ой|ойой|ой ой ой ой|oh|oh oh|oh je|au',moo:'му|му му|муму|muh|moo|корова|kuh|cow', bark:'аф|аф аф|гав|гав гав|собака|wau|wau wau|hund|dog',meow:'мяу|мяу мяу|miau|meow|katze|cat|кошка',rain:'кап кап|кап|дождь|дождик|regen|rain',song:'ля ля|ляля|ла ла|lala|la la',eat:'ням|ням ням|нямням',
  'Я':'я|я тоже|я хочу|мне|ich|ich auch|me|me too|i do|николь|nicole',
  'Дай':'дай|дай мне|мне|дай пожалуйста|дай мяч|дай мячик|дай яблоко|папа дай|папа дай яблоко|папа дай ням ням|дай ням ням|gib|gib mir|bitte|give|give me|dai|дай дай',
  'На':'на|на держи|держи|вот|бери|на тебе|лови|на мяч|на листик|hier|bitte schön|nimm|here|take it|na',
  'Ещё':'еще|еще раз|еще разок|давай еще|хочу еще|снова|опять|mehr|noch|nochmal|noch mal|noch einmal|again|more|yes|ja|да|давай|хочу',
  'Да':'да|da|ага|хочу|да хочу|давай|идем|пойдем|ja|yes|okay|ok|да да',
  'Можно?':'можно|можно с вами|можно с тобой|darf ich|can i|may i',
  'Тут':'тут|я тут|здесь|я здесь|hier|here|da','Там':'там|вон там|вот|вот она|там луна|там звезда|вот луна|вот звезда|нашла|наверху|da|dort|there',
  'Стой':'стой|замри|halt|warte|стоп|stop|stopp','Иди':'иди|иди сюда|ко мне|komm|komm her|come|come here',
  'Смотри':'смотри|смотри я|гляди|guck|schau|look','Мяч':'мяч|мячик|дай мяч|дай мячик|ball|бал|бол',
  'Яблоко':'яблоко|яблочко|дай яблоко|apfel|apple','Грушу':'груша|грушу|дай грушу|birne|pear',
  'В яблоко':'яблоко|в яблоко|apfel|apple','Листик':'лист|листик|под листик|под лист|blatt|leaf',
  'К дереву':'к дереву|дерево|baum|tree','К цветку':'к цветку|цветок|цветочек|blume|flower',
  'Спрячься':'спрячься|прячься|спрячься еще раз|прячьтесь|спрячься сова',
  'Спи':'спи|спать|баю бай|бай бай|засыпай|спи сова','Вставай':'вставай|проснись|доброе утро|вставай сова|просыпайся',
  'Лети':'лети|лететь|лети еще|полетели|лети птичка|лети тяп тяп|летай|flieg',
  'Выше':'выше|высоко|вверх|лети выше|еще выше|лети высоко|повыше|hoch',
  'Сядь':'сядь|садись|в гнездо|сядь в гнездо|домой в гнездо|отдохни|садись в гнездо',
  'Ищи':'ищи|найди|поищи|ищи мяч|ищи сама|поищи сама|найди мяч',
  'Ты':'ты|ты пой|птичка пой|пой ты|тебе|ты тяп тяп|ты пи|du',
  'Ля-ля':'ля|ля ля|ля ля ля|ла ла|ла ла ла|ляля|ляляля|я я я',
  'Прыгай':'прыгай|прыг|прыг скок|прыжок|прыгай еще|прыгни',
  'Звезду':'звезда|звезду|звездочка|звездочку|спрячь звезду|stern|star','Луну':'луна|луну|спрячь луну|mond|moon',
  'К радуге':'к радуге|радуга|лети к радуге|на радугу|regenbogen|rainbow','К солнышку':'к солнышку|к солнцу|лети к солнышку|солнце|солнышко|sonne|sun',
  'Папа':'папа|папочка|papa|papi|dad|daddy','Мама':'мама|мамочка|mama|mami|mom|mommy',
  'Помоги':'помоги|помоги мне|подскажи|помоги найти|помоги найти звезду|помоги найти луну|hilfe|help','Обними':'обними|обнять|обними меня|umarmen|hug','Пой':'пой|спой|петь|песню|singen|sing'
 };
 const social={oh:'Ой',hello:'Привет',moo:'Му',bark:'Аф',meow:'Мяу',song:'Ля-ля',eat:'Ням-ням',rain:'Кап-кап',no:'Нет',bye:'Пока',done:'Всё',resume:'Играть'};
 const norm=x=>String(x||'').normalize('NFC').toLowerCase().replace(/ё/g,'е').replace(/[^a-zа-яäöüß\s-]/g,' ').replace(/[\s-]+/g,' ').trim();
 function parse(raw,options,custom=[]){
  const x=norm(raw);if(!x||/[0-9]/.test(raw))return '';
  const has=(k,s=x)=>forms[k]?.split('|').includes(s);
  const find=w=>options.findIndex(o=>o.word===w);
  const clean=x.replace(/ (николь|ась|зайчик|папа|мама|червячок|hase|papa|mama)$/,'');
  if(has('bye',clean)||has('bye')||/^(nein|нет|no) (tschüss|bye|пока|goodbye)$/.test(x))return 'bye';
  if(find('Стой')>=0&&has('Стой'))return 'pick'+find('Стой');
  if(has('no')||has('no',clean)||has('Стой'))return 'no';
  if(has('done'))return 'done';
  if(/(^| )(не|нет|no|nein|nicht|kein|никак)( |$)/.test(x))return '';
  for(const id of Object.keys(social)){
   if(has(id)||(id==='hello'&&has(id,clean))){
    const i=find(social[id]);return i<0?id:'pick'+i;
   }
  }
  const hits=options.map((o,i)=>has(o.word)?'pick'+i:'').filter(Boolean);
  if(hits.length===1)return hits[0];
  if(hits.length)return '';
  if(Object.keys(forms).some(k=>has(k)))return '';
  const assoc=custom.filter(a=>norm(a.form)===x);
  if(assoc.length!==1)return '';
  const w=assoc[0].target, i=find(w);
  return i>=0?'pick'+i:Object.keys(social).find(k=>social[k]===w)||'';
 }
 return {norm,parse,targets:[...new Set([...Object.values(social),...Object.keys(forms).filter(k=>!social[k])])]};
})();
