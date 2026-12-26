// One performance per requested beat. Only the call controller can start the next beat.
window.NicoleForest=(()=>{
 let frame=0,root=null;
 function stop(){
  if(!root)return;
  cancelAnimationFrame(frame);root.parentElement?.classList.remove('inForest');root.remove();root=null;
 }
 function select({fx,view,beat,line}){
  if(!beat||!view||view.step==='echo')return null;
  const kind=({hop:'jump',jump:'jump',dance:view.variant?'stamp':'spin',music:'note',note:'note',song:line.startsWith('Ми')?'mi':'la'})[fx];
  if(!kind)return null;
  const reverse=beat%2===0;
  return {kind,key:kind+Number(reverse),reverse,low:fx==='hop'&&!!view.variant,
   count:view.players||view.aboard||1,seconds:kind==='note'?2.7:4.2};
 }
 const seq=(n,make)=>Array.from({length:n},(_,i)=>make(i)).join('');
 const group=(x,y,s,body)=>'<g transform="translate('+x+' '+y+') scale('+s+')">'+body+'</g>';
 const gradient=(id,a,b)=>'<linearGradient id="'+id+'" x2="0" y2="1"><stop stop-color="'+a+'"/><stop offset="1" stop-color="'+b+'"/></linearGradient>';
 const flower='<g fill="currentColor">'+seq(5,i=>'<ellipse cy="-9" rx="6" ry="9" transform="rotate('+i*72+')"/>')+'</g><circle r="6" fill="#ffb534"/>';
 function woods(){
  const bank='<path fill="#915938" d="M-65 -50H127Q72 159 99 235Q158 186 203 89L231 87Q194 236 107 291Q83 446 192 578H-56Z"/>'+
   '<path fill="#bd7745" d="M15 -15H96Q18 388 122 531Q21 464 15 -15"/><path stroke="#743e39" fill="none" stroke-width="10" stroke-linecap="round" d="M43 280q-5 80 20 144M8 390q0 59 20 90"/>'+
   seq(10,i=>'<circle cx="'+i*41+'" cy="'+(88-i*14+48*Math.cos(i*2))+'" r="'+(88-i*3)+'" fill="'+['#328659','#489e59','#69bc58'][i%3]+'"/>')+
   seq(6,i=>'<circle cx="'+(i*51+41)+'" cy="'+(8-i*11)+'" r="67" fill="#88cb52"/>')+
   '<path d="M130 112q-38 122 18 204M291 46q-33 86-9 141" fill="none" stroke="#438343" stroke-width="6"/>'+
   seq(8,i=>'<path transform="translate('+(i<5?117+(i-2)**2*4:276)+' '+(i<5?152+33*i:90+36*(i-5))+') scale('+(i%2?1:-1)+' 1)" d="M0 0Q35 -14 42 17Q18 26 0 0" fill="#77b63f"/>');
  return '<defs>'+gradient('sky13','#65cfe4','#fff4ba')+gradient('pond13','#80e4d7','#298db6')+gradient('grass13','#abda4d','#30875b')+'</defs>'+
   '<rect width="1200" height="1000" fill="url(#sky13)"/><g class="sun13"><circle cx="776" cy="197" r="131" fill="#fffada" opacity=".27"/><circle cx="776" cy="197" r="91" fill="#ffef92"/></g>'+
   seq(3,i=>group(323+294*i,207+i%2*89,.78,'<path d="M-104 0Q-120 -44 -55 -36C-48 -108 39 -92 54 -39Q136 -48 139 0Z" fill="#fffdec" opacity=".73"/>'))+
   '<path fill="#86cda2" d="M0 430Q264 165 582 415Q952 223 1200 410V630H0Z"/>'+
   seq(16,i=>group(i*83,550,.5+.18*Math.cos(4*i),'<path d="M0 0V-325L-170 -120H-88L-205 -30H188L99 -120H157L0 -325" fill="'+(i%2?'#59b798':'#66bda1')+'"/>'))+
   '<path d="M0 465Q357 436 586 510Q926 430 1200 461V1000H0Z" fill="url(#grass13)"/>'+
   bank+'<g transform="translate(1200 0) scale(-1 1)">'+bank+'</g>'+
   seq(24,i=>'<circle cx="'+i*53+'" cy="'+(522-54*Math.cos(i*.28))+'" r="'+(48+23*Math.sin(i*1.6))+'" fill="'+['#47995a','#71b34a','#90c84d'][i%3]+'"/>')+
   '<path fill="#fffece" opacity=".19" d="M690 0L216 542H370L724 0M755 0L512 548H576L776 0"/>'+
   seq(36,i=>group((i*229)%1200,535+(i*61)%97,.23+.33*(i%3),'<g color="'+['#fffde3','#ffa1aa','#fff27e'][i%3]+'">'+flower+'</g>'))+
   '<path d="M0 675Q75 561 335 590T814 583Q1122 540 1200 672V1000H0Z" fill="url(#pond13)" stroke="#d4f7af" stroke-width="9"/>'+
   seq(33,i=>'<rect x="'+(i*239%1180)+'" y="'+(603+(i*67%365))+'" width="'+(30+(i*61%118))+'" height="6" rx="3" fill="white" opacity=".35"/>')+
   seq(2,i=>'<g transform="translate('+(i?1200:0)+' 0) scale('+(i?-1:1)+' 1)">'+
    seq(7,j=>group(j*18,939,1,'<path d="M0 0q-68 -72 -48 -164Q5 -85 0 0" fill="#2a8666"/><path d="M0 0v-'+(189-j*14)+'" stroke="#458e51" stroke-width="8"/><rect x="-12" y="'+(-247+j*14)+'" width="24" height="73" rx="12" fill="#a65c3a"/>'))+
    '<ellipse cx="70" cy="1020" rx="342" ry="163" fill="#398954"/><ellipse cx="60" cy="1000" rx="312" ry="135" fill="#75b644"/>'+
    seq(8,j=>group(18+j*40,905+53*Math.sin(j*2.7)+j*6,1.3,'<g color="'+['#ff99b8','#fff3c2','#fbd842'][j%3]+'">'+flower+'</g>'))+'</g>');
 }
 const bug='<g stroke="#49365a" stroke-linecap="round" stroke-width="3" fill="none"><path d="M0 6l12 15 10-1M-6 7l-6 14-7 1M-17 1l-20 8M3 9v14l6 4"/><ellipse cx="8" rx="17" ry="9" fill="#76568c"/><path d="M8 -8v16M17 -5v10" stroke="#ffc467"/><g class="wings13" fill="#f3fdff" stroke="#6e75a2"><ellipse cx="-8" cy="-19" rx="8" ry="19" transform="rotate(-25)"/><ellipse cx="9" cy="-18" rx="8" ry="20" transform="rotate(25)"/></g><circle cx="-10" r="12" fill="#49365a"/><circle cx="-14" cy="-3" r="6" fill="white" stroke="none"/><circle cx="-16" cy="-3" r="2" fill="#2d2447" stroke="none"/></g>';
 const pad='<ellipse cy="9" rx="61" ry="16" fill="#13785e"/><path d="M0 0L44 -13C79 0 50 17 2 17C-86 17 -71 -24 28 -16Z" fill="#a6da45"/><path d="M0 0L-39 -6M0 0L-28 9M0 0L32 10" stroke="#79bd44" stroke-width="2.6"/>';
 const note='<path d="M-11 0V-32L14 -40V-11" fill="none" stroke="currentColor" stroke-width="7" stroke-linejoin="round"/><ellipse cx="-17" rx="10" ry="7" fill="currentColor"/><ellipse cx="7" cy="-10" rx="10" ry="7" fill="currentColor"/>';
 const clamp=x=>Math.max(0,Math.min(1,x)),sin=Math.sin,pi=Math.PI;
 const set=(el,key,v)=>el.setAttribute(key,v),tr=(el,v)=>set(el,'transform',v);
 function character(i,jump){
  const skin=i?'#93cd53':'#52cc89';
  return '<g class="player13"><ellipse class="shade13" fill="#113c4f" opacity=".26"/><g class="pose13">'+
   '<path class="legs13" fill="none" stroke="'+skin+'" stroke-width="10" stroke-linecap="round"/>'+
   window.NicolePond.friend(i).replace('<g class="body11">','<g class="body11"><path class="arm13" stroke="'+skin+'" stroke-linecap="round" stroke-width="11" fill="none"/>')+
   '<ellipse class="lip13" cx="50" cy="58" rx="8" ry="3" fill="#ff8b99"/></g>'+
   (jump?'<g class="splash13" fill="#b9f5ff" stroke="white" stroke-width="2">'+seq(6,()=>'<ellipse rx="6" ry="10"/>')+'</g><path class="tongue13" stroke-linecap="round" stroke="#f55c82" fill="none"/><g class="bug13">'+bug+'</g>':'')+
   seq(3,j=>'<g class="chime13" color="'+['#a343b5','#fa5378','#7447c2'][j]+'">'+note+'</g>')+'</g>';
 }
 function start(stage,spec,pace){
  stop();
  const {kind,count,low,reverse,seconds}=spec,jump=kind==='jump',dual=count>=2,trio=count===3;
  const calm=spec.still||window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const layer=root=document.createElement('div');
  layer.id='forest13';layer.setAttribute('aria-hidden','true');
  layer.innerHTML='<svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg"><g class="woods13">'+woods()+'</g><g class="pads13"></g>'+seq(count,i=>character(i,jump))+'</svg>';
  stage.append(layer);stage.classList.add('inForest');
  const svg=layer.firstChild,actors=Array.from(svg.querySelectorAll('.player13'),g=>{
   const q=s=>g.querySelector('.'+s),all=s=>[...g.querySelectorAll('.'+s)];
   return {pose:q('pose13'),legs:q('legs13'),arm:q('arm13'),hand:q('hand11'),eyes:all('eye11'),mouth:q('mouth11'),lip:q('lip13'),shade:q('shade13'),drops:q('splash13'),tongue:q('tongue13'),fly:q('bug13'),wings:q('wings13'),notes:all('chime13')};
  });
  const began=performance.now();
  let w=0,size,side;
  const foot=747;
  function paint(now){
   if(root!==layer)return;
   const t=Math.min(seconds,Math.max(0,now-began)*pace/1000);
   const width=Math.round(1000*layer.clientWidth/Math.max(1,layer.clientHeight));
   if(width!==w||!size){
    w=Math.max(1,width);size=trio?Math.min(209,w*.256):Math.min(dual?251:310,w*(dual?.322:.428));side=trio?size*1.15:dual?size*.57:0;
    set(svg,'viewBox','0 0 '+w+' 1000');tr(svg.firstChild,'scale('+w/1200+' 1)');
    const sunScale=Math.min(1,w/850);
    tr(svg.querySelector('.sun13'),'translate(776 197) scale('+sunScale*1200/w+' '+sunScale+') translate(-776 -197)');
    const shared=jump&&!calm&&w<size*(trio?6.9:dual?4.6:2.4);
    const centers=jump&&!calm&&!shared?[size*.60+side,w-size*.60-side]:[w/2];
    svg.querySelector('.pads13').innerHTML=centers.map(x=>group(x,foot,shared?w/121:size/100*(trio?2.96:dual?1.88:1),pad)).join('');
   }
   const direction=reverse?-1:1;
   const travel=clamp((t-.39)/1.03),arc=calm?0:4*travel*(1-travel);
   const x0=jump&&!calm?w/2+direction*(travel-.5)*(w-size*1.2-2*side):w/2;
   const y=foot-(jump&&!calm?arc*(low?145:spec.high?400:spec.world?302:375):0);
   const u=clamp((t-.32)/2.82),spin=kind==='spin'&&!calm?2*pi*u*u*(3-2*u):0;
   const sung=jump?[2.47,2.97,3.47]:kind==='note'?[.53]:[.83,1.87,2.91];
   const pulse=Math.max(...sung.map((s,j)=>sin(pi*clamp((t-s)/(kind==='note'?.97:jump?j===2?.55:.39:j===2?.84:.54)))));
   const squat=jump?.24*(sin(pi*clamp(t/.39))+sin(pi*clamp((t-1.42)/.28))):kind==='stamp'?.27*sin(pi*clamp(t/.58)):0;
   const catchUp=jump?clamp((t-1.72)/.28)*clamp((2.35-t)/.24):0;
   for(const [i,a] of actors.entries()){
    const x=x0+(trio?i-1:(i?1:-1))*side;
    const active=kind!=='note'||!dual||i===Number(reverse);
    const song=active?pulse:0;
    const scale=size/100,sx=scale*(1+squat*.56-arc*.08),sy=scale*(1-squat+.1*arc+.052*song);
    const tilt=calm?0:jump?direction*arc*13+song*7*(i?1:-1):(kind==='spin'?spin*180/pi:sin(t*4.5)*(i?-9:9));
    tr(a.shade,'translate('+x+' '+foot+') scale('+scale*(1-arc*.55)+')');set(a.shade,'rx',40);set(a.shade,'ry',6);
    tr(a.pose,'translate('+x+' '+(y-sy*46)+') rotate('+tilt+') scale('+sx+' '+sy+') translate(-50 -48)');
    const leg=calm?0:arc*22;
    set(a.legs,'d','M25 81l-13 '+(4+leg)+'h-5M75 81l13 '+(4+leg)+'h5');
    const lift=calm?0:Math.max(song,arc,Math.abs(sin(spin)));
    set(a.arm,'d','M32 68Q9 84 9 '+(72-lift*31));
    tr(a.hand,'rotate('+(-lift*70)+' 69 67)');
    for(const eye of a.eyes){
     const blink=1-.89*sin(pi*clamp((t-2.27-i*.04)/.21));
     tr(eye,'translate(0 '+(26*(1-blink))+') scale(1 '+blink+')');
     for(const pupil of [...eye.children].slice(1))tr(pupil,'translate('+(jump&&t<2.25?direction*(travel<.7&&!calm?3:-3):0)+' 0)');
    }
    const open=Math.max(catchUp,song,jump?sin(pi*clamp((t-.32)/.44)):0);
    set(a.mouth,'opacity',clamp(open*4));set(a.mouth,'ry',open*9);set(a.lip,'opacity',clamp((open-.52)*3));
    if(jump){
     const splash=clamp((t-1.42)/.55);
     set(a.drops,'opacity',calm?0:sin(pi*splash));
     if(splash>0&&splash<1)Array.from(a.drops.children).forEach((drop,j)=>{
      const sign=j%2?1:-1,k=Math.floor(j/2);
      const px=x+sign*size*(.35+splash*(.14+.09*k)),py=foot-size*(.38-.088*k)*4*splash*(1-splash);
      tr(drop,'translate('+px+' '+py+') rotate('+(sign*32)+') scale('+size/250+')');
     });
     const reach=calm&&!spec.still?Math.round(catchUp):catchUp;
     // The mosquito hovers over the landing site while the frog crosses the pond.
     const landing=x+(calm?0:direction*(1-travel)*(w-size*1.2-2*side));
     const bx=landing-direction*size*(dual?.57:.87)-direction*.08*size*sin(t*7);
     const by=foot-size*(1.15+.09*sin(t*9)+i*.28);
     const my=y-sy*40,tx=x+(bx-x)*reach,ty=my+(by-my)*reach;
     set(a.tongue,'d','M'+x+' '+my+'Q'+(x+(tx-x)*.91)+' '+(my+size*.06*reach)+' '+tx+' '+ty);
     set(a.tongue,'stroke-width',size*.054*clamp(8*reach));
     const caught=t>=2.11;
     tr(a.fly,'translate('+(caught?tx:bx)+' '+(caught?ty:by)+') scale('+direction*scale*.43*(caught?reach:1)+' '+scale*.43*(caught?reach:1)+')');
     tr(a.wings,'scale(1 '+(calm?1:.73+.28*sin(44*t))+')');
    }
    a.notes.forEach((n,j)=>{
     const p=clamp((t-(sung[j]??10))/(jump?.75:1.21));
     set(n,'opacity',active?Math.min(1,5*p,4*(1-p)):0);
     if(!p||p===1)return;
     const dir=jump?-direction:(j%2?-1:1)*(dual&&!i?-1:1);
     tr(n,'translate('+(x+dir*size*(.40+.25*sin(p*3)))+' '+(y-size*(.82+(calm?.15:p*.71)))+') rotate('+(dir*(16-38*p))+') scale('+scale*.58+')');
    });
   }
   if(t<seconds)frame=requestAnimationFrame(paint);
  }
  paint(began);
 }
 return {select,start,stop,woods};
})();
