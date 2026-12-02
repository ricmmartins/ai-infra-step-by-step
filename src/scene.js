// Motor de cenas isométricas: blocos, ligações e "pacotes" animados. Declarativo: Scene.mount(el).set({nodes,links,flows,chips,caption})
const Scene=(()=>{
const TW=78,TH=39,OX=200,OY=74,NS='http://www.w3.org/2000/svg';
// Paleta pastel com contorno escuro: c[0] topo, c[1] face esquerda, c[2] face direita.
const K={user:{c:['#f4efe6','#e7dfd1','#d6ccba'],h:5,s:.62,p:1},app:{c:['#e1ecfc','#bcd2f4','#a2bfee'],h:26,s:.8,ic:'srv'},gpu:{c:['#e6f4cc','#c8e597','#aed676'],h:30,s:.85,ic:'chip'},db:{c:['#dcf3ec','#b0e3d6','#93d4c3'],h:28,s:.74,cyl:1,ic:'db'},llm:{c:['#efe6fc','#d8c6f6','#c2a9ee'],h:36,s:.9,ic:'spark'},tool:{c:['#f0f2f4','#dbe0e5','#c6ced6'],h:18,s:.62,ic:'tool'},zone:{c:['#f1f3f5','#dde3e8','#cdd5dc'],h:5,s:2,z:1},kv:{c:['#fcecc9','#f5d48f','#ecbd65'],h:14,s:.7,ic:'kv'},bad:{c:['#fbdad6','#f3b0a9','#e88f85'],h:14,s:.7,ic:'alert'},free:{c:['#f3f5f7','#e6eaee','#d9dfe5'],h:2,s:.42},lb:{c:['#e6effd','#cbdcf7','#b2caf1'],h:18,s:.7,ic:'lb'}};
const pal=h=>['hsl('+h+' 78% 86%)','hsl('+h+' 64% 74%)','hsl('+h+' 56% 64%)'];
// Ícones de traço (24×24) desenhados na frente dos blocos.
const ICO={srv:'<rect x="4" y="4" width="16" height="6.5" rx="2"/><rect x="4" y="13.5" width="16" height="6.5" rx="2"/><path d="M7.5 7.2h.01M7.5 16.7h.01M11 7.2h6M11 16.7h6"/>',chip:'<rect x="6" y="6" width="12" height="12" rx="2"/><rect x="9.5" y="9.5" width="5" height="5" rx="1"/><path d="M9 3v3M15 3v3M9 18v3M15 18v3M3 9h3M3 15h3M18 9h3M18 15h3"/>',db:'<ellipse cx="12" cy="6" rx="7" ry="2.8"/><path d="M5 6v12c0 1.5 3.1 2.8 7 2.8s7-1.3 7-2.8V6M5 12c0 1.5 3.1 2.8 7 2.8s7-1.3 7-2.8"/>',spark:'<path d="M12 3l1.9 5.2L19 10l-5.1 1.8L12 17l-1.9-5.2L5 10l5.1-1.8z"/><path d="M18.5 15.5l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z"/>',tool:'<path d="M14.5 5.5a4 4 0 0 0-5 5L4 16v4h4l5.5-5.5a4 4 0 0 0 5-5l-2.5 2.5-2.5-.5-.5-2.5z"/>',kv:'<rect x="4" y="5" width="16" height="4" rx="1"/><rect x="4" y="10.5" width="16" height="4" rx="1"/><rect x="4" y="16" width="10" height="4" rx="1"/>',alert:'<path d="M12 4l9 16H3z"/><path d="M12 10v4M12 17h.01"/>',lb:'<circle cx="12" cy="6" r="2.5"/><circle cx="6" cy="18" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="M12 8.5v3.5M12 12l-5 3.6M12 12l5 3.6"/>'};
const PEOPLE=['#b9d3f3','#f3c08f','#bde0a6','#d6c3f1','#f6d88d'];
let uid=0;
const COL={req:'#f08a3c',data:'#2f7fe0',doc:'#e6b422',ans:'#2fa36b',plan:'#9a63e0',warn:'#d64545'};
const mk=(t,a,h)=>{const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,a[k]);if(h)e.innerHTML=h;return e};
const proj=(x,y)=>[OX+(x-y)*TW/2,OY+(x+y)*TH/2];
// Com 'reduzir movimento' no sistema, a cena começa parada; o botão Play liga a animação (e a escolha vale para as próximas cenas).
const RM=matchMedia('(prefers-reduced-motion:reduce)').matches;let motionOK=(()=>{try{return localStorage.getItem('aiv-motion')==='1'}catch(e){return false}})();
let active=null;
// Bloco isométrico com cantos arredondados e contorno escuro (desenho próprio do guia).
const rnd=(P,r)=>{let d='';P.forEach((p,i)=>{const a=P[(i+P.length-1)%P.length],b=P[(i+1)%P.length],u=(q,l)=>{const dx=q[0]-p[0],dy=q[1]-p[1],m=Math.hypot(dx,dy)||1,k=Math.min(r,m/2.2)/m;return[p[0]+dx*k,p[1]+dy*k]},s=u(a),f=u(b);d+=(i?'L':'M')+s[0].toFixed(1)+','+s[1].toFixed(1)+'Q'+p[0]+','+p[1]+' '+f[0].toFixed(1)+','+f[1].toFixed(1)});return d+'Z'};
function block(n,k){const s=n.s||k.s,a=s*TW/2,b=s*TH/2,h=n.h||k.h,g=mk('g',{class:'nd'}),id='c'+(++uid),small=s<.5||h<8,sw=small?1.1:1.9,r=small?1.5:Math.min(7,a*.22),c=k.c;
 const sil=[[0,-h-b],[a,-h],[a,0],[0,b],[-a,0],[-a,-h]],top=[[0,-h-b],[a,-h],[0,-h+b],[-a,-h]];
 const ring='<path class="ring" d="'+rnd([[0,-b*1.35],[a*1.35,0],[0,b*1.35],[-a*1.35,0]],r+2)+'"/>';
 let body;
 if(n.kind==='user'||k.p){const pts=[[-.38,-.1],[.05,-.32],[.38,-.02],[-.05,.18]];
  body='<path d="'+rnd([[0,-b],[a,0],[0,b],[-a,0]],4)+'" fill="'+c[0]+'" stroke="var(--sk)" stroke-width="1.6"/><path d="M'+(-a)+',0 L0,'+b+' L'+a+',0 L'+a+',3 L0,'+(b+3)+' L'+(-a)+',3Z" fill="'+c[2]+'" stroke="var(--sk)" stroke-width="1.2" stroke-linejoin="round"/>'+
   pts.map((p,i)=>{const x=p[0]*a,y=p[1]*b*2-2,col=PEOPLE[(i+(n.id||'').length)%PEOPLE.length];return'<rect x="'+(x-3.4)+'" y="'+(y-9)+'" width="6.8" height="10" rx="3.4" fill="'+col+'" stroke="var(--sk)" stroke-width="1.3"/><circle cx="'+x+'" cy="'+(y-12.3)+'" r="3.1" fill="#fffdf8" stroke="var(--sk)" stroke-width="1.3"/>'}).join('')}
 else if(k.cyl){const ry=b*.62;
  body='<path class="tp" d="M'+(-a)+','+(-h)+' L'+(-a)+',0 A'+a+','+ry+' 0 0 0 '+a+',0 L'+a+','+(-h)+'" fill="'+c[1]+'" stroke="var(--sk)" stroke-width="'+sw+'"/><ellipse cx="0" cy="'+(-h)+'" rx="'+a+'" ry="'+ry+'" fill="'+c[0]+'" stroke="var(--sk)" stroke-width="'+sw+'"/>'}
 else{body='<clipPath id="'+id+'"><path d="'+rnd(sil,r)+'"/></clipPath><g clip-path="url(#'+id+')"><path d="M'+(-a-2)+','+(-h)+' L0,'+(-h+b)+' L0,'+(b+3)+' L'+(-a-2)+',3Z" fill="'+c[1]+'"/><path d="M'+(a+2)+','+(-h)+' L0,'+(-h+b)+' L0,'+(b+3)+' L'+(a+2)+',3Z" fill="'+c[2]+'"/><path d="'+rnd(top,r*.8)+'" fill="'+c[0]+'"/>'+(small?'':'<path d="M'+(-a)+','+(-h)+' L0,'+(-h+b)+' L'+a+','+(-h)+'M0,'+(-h+b)+' L0,'+b+'" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="1.2"/>')+'</g><path class="tp" d="'+rnd(sil,r)+'" fill="none" stroke="var(--sk)" stroke-width="'+sw+'" stroke-linejoin="round"/>'}
 const icon=k.ic&&!small&&s>=.42&&h>=12?(()=>{const z=Math.min(22,Math.max(11,a*.6)),y=k.cyl?-h*.42:-h*.5+b*.35;return'<g transform="translate('+(-z/2)+','+(y-z/2)+') scale('+(z/24)+')" fill="none" stroke="#22262b" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+ICO[k.ic]+'</g>'})():'';
 g.innerHTML=ring+body+icon+'<g class="lb"></g><g class="tg"></g>';
 return g}
function mount(host){
 active&&active.stop();
 host.innerHTML='<div class="sc"><div class="chips"></div><svg viewBox="40 50 342 212" role="img"><defs><marker id="ah" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse"><path d="M0,1 L9,5 L0,9 Z" fill="var(--sk)"/></marker></defs><g class="lk"></g><g class="ly"></g><g class="dt"></g></svg><div class="cap"></div><div class="ctl"><div class="lg"></div><div class="ib"><button class="rp"></button><button class="ps"></button><button class="fb"></button></div></div></div>';
 const q=x=>host.querySelector(x),svg=q('svg'),lk=q('.lk'),ly=q('.ly'),dt=q('.dt'),nodes=new Map();
 let flows=[],paused=false,raf=0,last=0,reduce=RM&&!motionOK;
 q('.rp').innerHTML=IC.replay;q('.rp').setAttribute('aria-label',S('Repetir','Replay'));q('.ps').innerHTML=reduce?IC.play:IC.pause;q('.ps').setAttribute('aria-label',reduce?S('Animar','Animate'):S('Pausar','Pause'));q('.fb').innerHTML=IC.full;q('.fb').setAttribute('aria-label',S('Tela cheia','Fullscreen'));
 const pts=f=>f.path.map(id=>{const o=nodes.get(id);return o?[o.x,o.y-o.h*.55]:null}).filter(Boolean);
 const at=(P,d)=>{for(let i=0;i<P.length-1;i++){const l=Math.hypot(P[i+1][0]-P[i][0],P[i+1][1]-P[i][1]);if(d<=l||i===P.length-2){const t=Math.min(1,d/l);return[P[i][0]+(P[i+1][0]-P[i][0])*t,P[i][1]+(P[i+1][1]-P[i][1])*t]}d-=l}return P[0]};
 const plen=P=>P.reduce((s,p,i)=>i?s+Math.hypot(p[0]-P[i-1][0],p[1]-P[i-1][1]):0,0);
 const dot=f=>{const c=mk('circle',{r:4.4,fill:COL[f.color]||f.color,stroke:'var(--sk)','stroke-width':1.4});dt.appendChild(c);return c};
 function tick(t){if(!host.isConnected){return}raf=requestAnimationFrame(tick);const dts=Math.min(50,t-last);last=t;if(paused)return;
  flows.forEach(f=>{const P=pts(f);if(P.length<2)return;const L=plen(P);f.acc+=dts;
   if(f.acc>=f.every&&f.dots.length<24){f.acc=0;const nb=f.burst||1;for(let i=0;i<nb;i++)f.dots.push({d:0,e:dot(f),off:(i-(nb-1)/2)*6})}
   f.dots=f.dots.filter(o=>{o.d+=(f.speed||95)*dts/1000;if(o.d>=L){o.e.remove();return false}const p=at(P,o.d);o.e.setAttribute('cx',p[0]);o.e.setAttribute('cy',p[1]+(o.off||0));return true})})}
 // Pílulas: em telas estreitas, a cena encolhe; o fator F aumenta letra e pílula para continuarem legíveis.
 let F=1;const fit=()=>{const w=svg.getBoundingClientRect().width||innerWidth;F=w<420?1.45:w<560?1.25:1};
 function label(o,n){const b=o.s*TH/2,H=16*F,sc=t=>Math.min(F,334/((t||'').length*6.1+14)),wl=t=>Math.max(30*F,((t||'').length*6.1+14)*sc(t)),fz=t=>(9.5*sc(t)).toFixed(2);o.lw=n.label?wl(n.label):0;o.tw=n.tag?wl(n.tag):0;o.ph=H;const w=o.lw,tw=o.tw;
  o.g.querySelector('.lb').innerHTML=n.label?'<rect class="sh" x="'+(-w/2+1.5)+'" y="'+(b+5.5)+'" width="'+w+'" height="'+H+'" rx="'+H/2+'"/><rect x="'+(-w/2)+'" y="'+(b+4)+'" width="'+w+'" height="'+H+'" rx="'+H/2+'"/><text y="'+(b+4+H*.72)+'" text-anchor="middle" style="font-size:'+fz(n.label)+'px">'+n.label+'</text>':'';
  const ty=-o.h-b-8-H;
  o.g.querySelector('.tg').innerHTML=n.tag?'<rect class="sh" x="'+(-tw/2+1.5)+'" y="'+(ty+1.5)+'" width="'+tw+'" height="'+H+'" rx="'+H/2+'"/><rect x="'+(-tw/2)+'" y="'+ty+'" width="'+tw+'" height="'+H+'" rx="'+H/2+'"/><text y="'+(ty+H*.72)+'" text-anchor="middle" style="font-size:'+fz(n.tag)+'px">'+n.tag+'</text>':''}

 // Anti-colisão: cada pílula vai para a posição mais barata entre muitas candidatas, evitando outras pílulas e outros blocos e sem sair do viewBox.
 const VB=[42,52,380,260];
 function place(){
  const L=[...nodes.values()],bodies=L.filter(o=>o.s<1.5&&o.kind!=='free').map(o=>({o,x0:o.x-o.s*TW/2,x1:o.x+o.s*TW/2,y0:o.y-o.h-o.s*TH/2,y1:o.y+o.s*TH/2}));
  const ov=(a,b)=>Math.max(0,Math.min(a.x1,b.x1)-Math.max(a.x0,b.x0))*Math.max(0,Math.min(a.y1,b.y1)-Math.max(a.y0,b.y0));
  const placed=[],pills=[],H=16*F;
  L.forEach(o=>{['lb','tg'].forEach(c=>{const w=c==='lb'?o.lw:o.tw;if(!w)return;const b=o.s*TH/2,base=c==='lb'?o.y+b+4:o.y-o.h-b-8-H;pills.push({o,c,w,cx:o.x,y:base})})});
  pills.sort((p,q)=>(p.c==='lb'?-1:1)-(q.c==='lb'?-1:1)||(p.o.z-q.o.z));
  pills.forEach(p=>{const a=p.o.s*TW/2,st=H+2,cands=[[0,0]];
   for(let k=1;k<=4;k++)cands.push([0,k*st],[0,-k*st]);
   [1,-1].forEach(s=>{const sx=s*(p.w/2+a*.85+4);[-st,-st/2,0,st/2,st].forEach(dy=>cands.push([sx,dy+(p.c==='lb'?-p.o.h*.4:p.o.h*.3)]));cands.push([s*p.w*.6,st],[s*p.w*.6,-st])});
   let best=null;
   for(const [dx,dy] of cands){let x=p.cx+dx,y=p.y+dy;x=Math.min(VB[2]-p.w/2,Math.max(VB[0]+p.w/2,x));y=Math.min(VB[3]-H,Math.max(VB[1],y));
    const r={x0:x-p.w/2-2,x1:x+p.w/2+2,y0:y-1,y1:y+H+1};let cost=Math.abs(dx)*.012+Math.abs(dy)*.02+Math.hypot(x-p.cx-dx,y-p.y-dy)*2;
    placed.forEach(q=>cost+=ov(r,q)*6);bodies.forEach(b=>{if(b.o!==p.o)cost+=ov(r,b)*(b.o.z>p.o.z?3:1.6)});
    if(!best||cost<best.cost)best={cost,x,y,r};if(cost<.4)break}
   placed.push(best.r);p.o.g.querySelector('.'+p.c).setAttribute('transform','translate('+(best.x-p.o.x)+','+(best.y-p.y)+')')})}
 function set(d){
  fit();
  const want=new Set(d.nodes.map(n=>n.id));
  nodes.forEach((o,id)=>{if(!want.has(id)){const g=o.g;g.style.opacity=0;nodes.delete(id);setTimeout(()=>g.remove(),500)}});
  d.nodes.forEach(n=>{const k0=K[n.kind]||K.app,k=n.hue!=null?{...k0,c:pal(n.hue)}:k0,[sx0,sy0]=proj(n.x,n.y),sx=sx0,sy=sy0-(n.lift||0),s=n.s||k.s;let o=nodes.get(n.id);
   if(!o||o.kind!==n.kind||o.s!==s||o.hue!==n.hue||o.hh!==(n.h||k.h)){o&&o.g.remove();o={g:block(n,k),kind:n.kind,s,hue:n.hue,hh:n.h||k.h};nodes.set(n.id,o);const g=o.g;g.style.transitionDelay=(n.delay||0)+'ms';g.style.opacity=0;g.style.transform='translate('+sx+'px,'+(sy-18)+'px)';ly.appendChild(g);
    const oo=o;requestAnimationFrame(()=>requestAnimationFrame(()=>{if(nodes.get(n.id)!==oo)return;g.style.opacity=1;g.style.transform='translate('+oo.x+'px,'+oo.y+'px)'}))}
   else{o.g.style.opacity=1;o.g.style.transform='translate('+sx+'px,'+sy+'px)'}
   Object.assign(o,{x:sx,y:sy,h:n.h||k.h,z:k.z?-1:n.x+n.y+(n.lift||0)/1000,delay:n.delay||0});label(o,n);o.g.classList.toggle('hl',!!n.hl)});
  place();
  const ord=[...nodes.values()].sort((a,b)=>a.z-b.z),cur=[...ly.children].filter(c=>ord.some(o=>o.g===c));
  if(ord.some((o,i)=>cur[i]!==o.g))ord.forEach(o=>ly.appendChild(o.g));
  lk.innerHTML='';(d.links||[]).forEach(([a,b,dash,w])=>{const A=nodes.get(a),B=nodes.get(b);if(!A||!B)return;const x1=A.x,y1=A.y-A.h*.45,x2=B.x,y2=B.y-B.h*.45,dx=x2-x1,dy=y2-y1,m=Math.hypot(dx,dy)||1,ra=Math.min(m*.3,A.s*TW*.42+2),rb=Math.min(m*.3,B.s*TW*.42+4),big=B.s<1.5&&B.kind!=='free';lk.appendChild(mk('line',{x1:x1+dx/m*ra,y1:y1+dy/m*ra,x2:x2-dx/m*rb,y2:y2-dy/m*rb,class:'lnk'+(dash?' dash':'')+(w?' '+w:''),...(big&&!dash?{'marker-end':'url(#ah)'}:{})}))});
  dt.innerHTML='';flows=(d.flows||[]).map(f=>({...f,acc:f.every||800,dots:[]}));
  if(reduce)flows.forEach(f=>{const P=pts(f);if(P.length>1){const L=plen(P);[.25,.55,.85].forEach(t=>{const e=dot(f),p=at(P,L*t);e.setAttribute('cx',p[0]);e.setAttribute('cy',p[1])})}});
  q('.chips').innerHTML=(d.chips||[]).map(c=>'<div class="chip '+(c[2]||'')+'"><span>'+icoM(c[0],c[3])+c[0]+'</span><b>'+c[1]+'</b></div>').join('');
  q('.cap').innerHTML=d.caption?'<b>'+S('Neste passo','In this step')+'</b>'+d.caption:'';{const lab=id=>{const n=d.nodes.find(x=>x.id===id);return n&&(n.label||n.tag)||''},nl=d.nodes.filter(n=>n.label||n.tag).map(n=>(n.label||'')+(n.tag?(n.label?' (':'')+n.tag+(n.label?')':''):'')+(n.hl?' ['+S('em destaque','highlighted')+']':'')),ln=(d.links||[]).map(([x,y])=>[lab(x),lab(y)]).filter(p=>p[0]&&p[1]).map(p=>p[0]+' → '+p[1]),fl=(d.flows||[]).filter(f=>f.name).map(f=>f.name+': '+f.path.map(lab).filter(Boolean).join(' → '));svg.setAttribute('aria-label',[String(d.caption||'').replace(/\.\s*$/,''),nl.length?S('Elementos: ','Elements: ')+nl.join(', '):'',ln.length?S('Ligações: ','Connections: ')+ln.join('; '):'',fl.length?S('Fluxos: ','Flows: ')+fl.join('; '):''].filter(Boolean).join('. '))}
  q('.lg').innerHTML=flows.filter(f=>f.name).map(f=>'<span><i style="--c:'+(COL[f.color]||f.color)+'"></i>'+f.name+'</span>').join('')}
 q('.ps').onclick=()=>{if(reduce){reduce=false;motionOK=true;try{localStorage.setItem('aiv-motion','1')}catch(e){}dt.innerHTML='';flows.forEach(f=>{f.acc=f.every||800;f.dots=[]});raf=requestAnimationFrame(t=>{last=t;tick(t)});q('.ps').innerHTML=IC.pause;q('.ps').setAttribute('aria-label',S('Pausar','Pause'));return}paused=!paused;q('.ps').innerHTML=paused?IC.play:IC.pause;q('.ps').setAttribute('aria-label',paused?S('Continuar','Resume'):S('Pausar','Pause'))};
 q('.fb').onclick=()=>host.classList.toggle('full');host.onkeydown=e=>{if(e.key==='Escape')host.classList.remove('full')};
 q('.rp').onclick=()=>{dt.innerHTML='';flows.forEach(f=>{f.acc=f.every||800;f.dots=[]});[...nodes.values()].forEach((o,i)=>{o.g.style.opacity=0;setTimeout(()=>{o.g.style.opacity=1},120+(o.delay||i*90))})};
 const api={set,stop(){cancelAnimationFrame(raf)}};active=api;if(!reduce)raf=requestAnimationFrame(t=>{last=t;tick(t)});return api}
return{mount}})();
