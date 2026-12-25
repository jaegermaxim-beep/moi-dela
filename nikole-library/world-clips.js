// All audio is taken from the existing local recordings. No live recording or voice scoring.
window.WorldClips=(()=>{
 const songs=["Ми-ми-ми", "Ми-ми", "Ма-ма-ма", "Ма-ма", "Му-му-му", "Му-му", "Бо-бо-бо", "Бо-бо", "Ба-ба-ба", "Ба-ба", "Ля-ля-ля", "Ля-ля", "Па-па-па", "Па-па", "Та-та-та", "Та-та", "Ми-ми-ма", "Ми-ма", "Та-па", "Та-па-ля", "Та-та-па", "Па-ля", "~Ми-ми-ми", "~Ма-ма-ма", "~Му-му-му", "~Бо-бо-бо", "~Ба-ба-ба", "~Ля-ля-ля", "~Па-па-па", "~Та-та-та"];
 const cap=x=>x[0].toUpperCase()+x.slice(1);
 function resolve(line,world){
  const key=cap(line);
  if(songs.includes(key))return [[key==='Му-му'?62:60,key,key]];
  if(/^(ми|ма|та|па|ля|бо|ба)(-(ми|ма|та|па|ля|бо|ба)){0,2}$/i.test(key)){
   return key.split('-').map(sound=>[50,cap(sound),key]);
  }
  const id=window.NicoleCast.source(({forest:83,shop:2,park:0})[world],key);
  if(id==null)throw Error('Unknown recording: '+key);
  return [[id,key]];
 }
 return {resolve};
})();
