/* Original short call-and-response melodies. No audio is recorded or graded. */
window.NicoleMusic=(()=>{
 const pieces=[
 ['Дай-дай-дай','Дай мяч!','На, лови!','⚽','give','дай|дай дай|дай дай дай|dai|dai dai|dai dai dai','дай|мяч|дай мячик|мячик|мне|ball|gib mir|give me'],
 ['Ку-ку','Я тут!','Ку-ку! Я тут!','🍎','peek','ку|ку ку|ку ку ку|куку|ku|ku ku|ku ku ku|kuckuck','я|тут|я здесь|тут я|hier|ich bin hier|here'],
 ['Му-му-му','Дай грушу!','На, груша!','🍐','give','му|му му|му му му|муму|mu|muh|moo|mu mu|muh muh|mu mu mu','дай|груша|грушу|дай груша|birne|pear'],
 ['Мяу-мяу-мяу','На, мяч!','Поймала!','⚽','take','мя|мяу|мяу мяу|мяу мяу мяу|miau|meow|miau miau','на|мяч|лови|на мячик|hier|ball'],
 ['Та-та-та','Иди сюда!','Иду к тебе!','🐾','run','та|та та|та та та|топ|топ топ|топ топ топ|top|top top|top top top','иди|ко мне|иди сюда|komm|komm her|come'],
 ['Пи-пи-пи','Я тоже!','И ты с нами!','🐥','wave','пи|пи пи|пи пи пи|пипи|pi|piep|piep piep|pi pi pi','я|тоже|я тоже хочу|ich|ich auch|me too'],
 ['Та-па-ля','Я пою!','Поём вместе!','🎵','music','та|па|ля|та па|па ля|та па ля|та па ла|та па|тапаля|ta|pa|la|ta pa la','я|пою|я пою|ля ля|ля ля ля|ich singe|i sing'],
 ['Ля-ля-ля','Пой ещё!','Ля-ля-ля!','🎵','music','ля|ля ля|ля ля ля|ляля|ляляля|ла|ла ла|ла ла ла|la|la la|la la la|lala','пой|еще|еще пой|nochmal|sing|more'],
 ['Па-па-па','Папа, дай мяч','На, держи!','⚽','give','па|па па|па па па|папа|папапа|pa|pa pa|pa pa pa|papa','папа|па|дай|па дай|дай мяч|папа дай мяч|papa|papa gib'],
 ['Бо-бо-бо','Мишке бо-бо.','Обнимем мишку!','🧸','hug','бо|бо бо|бо бо бо|бобо|бобобо|bo|bo bo|bo bo bo|bobo','бо|бо бо|бобо|мишка|мишке|мишка бо бо|больно|aua|bär']
 ];
 const label=(i,j)=>pieces[i][j].replace(/[!.]$/,'');
 function turns(i){
  const [song,line,reply,item,act]=pieces[i];
  const stage=(n)=>({line:n?line:song,item,tune:n,word:label(i,n),options:[{word:label(i,n),item:n?item:'🎶',reply:n?reply:'',act:n?act:'echo',to:n+1}]});
  return [stage(0),stage(1),{line:'Споём ещё?',word:'Ещё',item:'🎶',options:[{word:'Ещё',item:'🎶',to:0,act:'echo',reply:''},{word:'Всё',item:'👐',to:'end'}]}];
 }
 function accepts(raw,id,j){
  const x=NicoleWords.norm(raw);
  return !!x&&(NicoleWords.norm(pieces[id][j])===x||pieces[id][5+j].split('|').includes(x));
 }
 return {turns,accepts,pieces};
})();
