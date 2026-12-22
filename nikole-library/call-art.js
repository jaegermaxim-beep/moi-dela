/* Original articulated portraits. Each illustration has its own SVG paint server IDs. */
window.NicoleArt=(()=>{
let serial=0;
const colors=[
 ['#fffdf4','#e6cdbc','#f28789','#4eaf96'],
 ['#ffc1a9','#ed787e','#e56576','#8fbc54'],
 ['#fffcf4','#ead7c7','#ff9e9a','#a68ad1'],
 ['#ffcf88','#e68750','#f68f77','#5baacc'],
 ['#f8d294','#cc854a','#a96740','#e7655f'],
 ['#ffed84','#f8ae38','#f2812e','#70b797'],
 ['#d7a079','#965979','#ffb549','#d6a1da'],
 ['#93e5ee','#458ed0','#f9ab36','#e66d73'],
 ['#ffdab7','#e79773','#5d3d37','#468eac'],
 ['#ffe0c1','#efa181','#91472f','#ca668b']
];
const e=(x,y,a,b,c,d='')=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+a+'" ry="'+b+'" fill="'+c+'" '+d+'/>';
const p=(v,c,d='')=>'<path d="'+v+'" fill="'+c+'" '+d+'/>';
const line=(d,c,w)=>p(d,'none','stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round"');
const group=(cls,v)=>'<g class="'+cls+'">'+v+'</g>';
function portrait(i){
 const [light,dark,pink,shirt]=colors[i], prefix='nc'+(++serial)+'-';
 let defs='';
 function grad(name,a,b){
   defs+='<radialGradient id="'+prefix+name+'" cx="41%" cy="29%" r="75%"><stop stop-color="'+a+'"/><stop offset=".61" stop-color="'+a+'"/><stop offset="1" stop-color="'+b+'"/></radialGradient>';
   return 'url(#'+prefix+name+')';
 }
 const skin=grad('fur',light,dark), cream=grad('cream','#fffbed','#f7e1c6'), ink='#462e38',
 eye=grad('eye','#64443d','#281f32'), blush=grad('cheek','#ff8d88','#ffa29b'),cloth=grad('cloth',shirt,'#473660');
 const human=i>7,bird=i>=5&&!human;
 let back='',mask='',extra='',nose='',hair='',body='',paws='';
 const mirror=v=>'<g transform="translate(320 0) scale(-1 1)">'+v+'</g>';
 const both=v=>v+mirror(v);
 const ears=v=>group('earL',v)+mirror(group('earR',v));
 const disc=(x,y,r,c)=>e(x,y,r,r,c);
 const smile=line('M143 218 Q160 235 177 218',ink,5);
 if(i===0){
   back=ears(p('M87 138C42 57 52 8 78 7Q120 2 140 116Z',skin)+p('M99 114Q55 21 82 24Q101 28 119 110Z','#ffc2ba'));
   mask=both(e(129,206,39,29,'#fffcf6'));
   extra=both(line('M82 200l-32 -6M83 211l-30 5','#906757',2));
 }
 if(i===1){
   body=e(159,322,73,77,skin)+line('M97 294Q157 325 221 294M90 325Q160 355 229 325','#d96369',6);
   back=ears(line('M121 117Q119 69 89 63','#d95e65',7)+disc(89,63,14,skin));
   hair=p('M145 95Q171 40 238 52Q208 97 145 95','#71ae54')+line('M148 94L209 66','#50854b',4);
 }
 if(i===2){
   back=both(p('M84 124Q44 61 22 113Q19 162 84 154',skin)+p('M75 135Q24 94 38 133Q48 147 75 143',pink)+p('M94 111Q72 92 98 49Q102 85 135 96','#e5b575'));
   mask=p('M67 154 Q72 97 140 87 Q132 148 99 153Z','#725960')+e(160,210,67,39,'#ffbfbc');
   nose=both(e(135,204,7,10,'#bd6970'));
 }
 if(i===3){
   back=ears(p('M64 156Q53 51 70 50Q89 44 145 102Z',skin)+p('M77 133L75 72Q88 79 115 108Z','#f69584'));
   mask=both(e(129,209,37,29,cream)+p('M65 167l32 9-32 5M68 189l28 2-25 12','#d67549'));
   hair=p('M127 91Q157 80 192 92L182 116 174 94 159 126 149 95 141 116Z','#df8144');
   extra=both(line('M83 199l-38 -8M84 209l-37 5','#965038',2.5));
 }
 if(i===4){
   back=ears(p('M118 102Q61 55 32 149Q10 241 82 203L106 130Z','#99563a'));
   mask=e(108,162,40,49,'#b87648')+e(160,214,55,35,cream);
 }
 if(bird){
   back=group('earL',p('M147 103Q106 81 112 55Q135 54 149 70Q145 47 165 37Q181 43 179 75Q199 62 209 68Q197 98 175 106',skin));
   if(i===6){
     back=both(p('M66 154L54 72Q93 97 128 92Z',skin));
     mask=both(disc(116,168,52,cream));
   }
   if(i===7)mask=p('M68 174 Q97 190 130 185 Q161 176 192 185 Q230 191 252 174 C249 284 75 287 68 174',cream);
 }
 if(human){
   back=(i===9?p('M45 297Q79 245 53 164C18 5 303 5 269 176Q252 244 283 295Q160 347 45 297',pink):'')+both(e(68,176,18,24,skin));
   hair=p(i===9?'M63 175C26 16 293 18 257 175Q231 154 212 98Q175 139 96 141L102 117Q82 147 63 175':'M66 173Q48 105 85 87L72 65Q96 78 142 58Q215 26 241 95Q272 109 255 174L225 115Q160 134 128 116Q117 132 89 133Z',pink);
   if(i===8)mask=p('M70 183Q89 207 111 202Q157 183 209 202Q235 205 250 183C242 299 79 299 70 183','#805041')+e(160,222,36,20,skin);
   if(i===9)extra=both(disc(64,201,9,'#ffe887'));
   nose=e(160,196,10,6,'#da8663');
 }
 if(!body)body=e(160,327,105,97,cloth)+p('M87 260Q160 320 233 260Q163 229 87 260','#ffffff55')+disc(160,301,6,'#fff8dc');
 if(!human&&i!==1)body+=p('M82 236Q160 268 238 236L242 264Q160 299 78 264Z',shirt)+p('M101 263L144 272L102 325L95 303L74 304Z',shirt);
 if(!bird&&!human&&i!==1&&i!==2)nose=p('M146 196Q160 187 174 196Q160 218 146 196',i===4?ink:'#d57476')+line('M160 206v7',ink,3);
 const eyes=both(group('lid',e(116,170,22,26,'#fffdfb')+group('pupil',e(118,172,18,22,eye)+disc(112,163,6,'white')+disc(125,178,3,'#e2bb99')))+group('brow',line('M100 137Q110 129 121 133',i===6?'#623541':'#9d6150',4)));
 const mouth=bird?group('beak',p('M137 200Q160 184 183 200Q160 240 137 200','#c76a35'))+p('M135 199Q160 174 185 199Q160 208 135 199','#ffa72c'):
 group('smile',smile)+group('say',p('M140 216Q160 222 180 216C178 246 142 246 140 216',ink)+p('M147 232Q160 221 173 232Q160 245 147 232','#f88e8e'));
 const face=back+e(160,175,95,91,skin)+mask+both(e(96,197,17,10,blush,'opacity=".55"'))+hair+eyes+nose+mouth+extra;
 if(i!==1)paws=group('paw',e(75,304,29,39,skin)+(!bird?line('M63 277l1 10M78 275l-1 10',dark,3):''))+e(251,311,29,38,skin);
 return '<svg class="portrait" viewBox="0 0 320 340" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><defs>'+defs+'</defs>'+group('living',body+group('headArt',face)+paws)+'</svg>';
}
function scene(i){
 const twilight=i===6;
 const sky=twilight?'#464376':'#93d9ee', ridge=twilight?'#7870a2':'#92ceab',front=twilight?'#595489':'#67b595';
 let o='<rect width="1200" height="900" fill="'+sky+'"/>'+e(925,200,83,83,twilight?'#fff0dc':'#ffecad')+e(925,200,98,98,'#ffffff26');
 if(twilight)o+=e(960,174,75,75,sky);
 for(let j=0;j<4;j++){
   let x=75+j*320,y=[250,110,285,340][j];
   o+=e(x,y,119,27,'#ffffff73')+e(x+7,y-18,60,42,'#ffffff73');
 }
 o+=p('M0 535Q208 256 584 518Q915 253 1200 478V900H0',ridge)+p('M0 589Q298 433 662 628Q907 414 1200 557V900H0',front);
 for(const x of [65,245,1016,1146]){
  let y=450+(x%3)*48;
  o+=e(x,y+129,75,13,'#25505030')+line('M'+x+' '+(y-120)+'v242','#925e54',22)+e(x,y-80,88,142,twilight?'#3b4068':'#48957b')+e(x-28,y-125,65,95,twilight?'#57517e':'#68b894')+line('M'+x+' '+(y+80)+'v-145m0 85l45-44m-45 9l-44-45','#275e594f',12);
  if(i===1||i===2)for(let k=0;k<5;k++)o+=e(x+53*Math.sin(k*2),y-63-22*k,14,15,'#ff8572');
 }
 if(i===0||i===3||i===5)o+=p('M0 618Q600 519 1200 618V900H0','#ffebbc')+p('M0 636Q600 534 1200 636V900H0','#69c5d7')+line('M55 711q94 -30 222 0M863 676q130 -20 264 0M234 801q183 -20 317 0','#c1f2ef',9);
 else for(let k=0;k<42;k++){
   let x=20+(k*73)%1180,y=640+((k*43)%248);
   o+=e(x,y,11,6,k%2?'#fff7e5':'#ffcd89');
 }
 return '<svg class="land" viewBox="0 0 1200 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">'+o+'</svg>';
}
return {portrait,scene};
})();
