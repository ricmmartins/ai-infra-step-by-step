// Motor de cenas isométricas: blocos, ligações e "pacotes" animados. Declarativo: Scene.mount(el).set({nodes,links,flows,chips,caption})
const Scene=(()=>{
const TW=78,TH=39,OX=200,OY=74,NS='http://www.w3.org/2000/svg';
const K={user:{c:['#f5cf7a','#e0b04a','#bf8f33'],h:14,s:.36,p:1},app:{c:['#9bbcf7','#6a96ea','#456fd0'],h:26,s:.8},gpu:{c:['#b3e063','#7fbf00','#5d9100'],h:32,s:.85},db:{c:['#86dccb','#43b9a3','#2e917f'],h:26,s:.76},llm:{c:['#cdb0f5','#a07ae3','#7b55c6'],h:38,s:.9},tool:{c:['#d3d9df','#aab4be','#8793a1'],h:18,s:.62},zone:{c:['#e6edf2','#cdd8e0','#b6c3ce'],h:5,s:2,z:1},kv:{c:['#f7d28a','#ecab3b','#c98618'],h:14,s:.7},bad:{c:['#f19a9a','#d64545','#a93030'],h:14,s:.7},free:{c:['#eef2f5','#dfe6ec','#d0d8e0'],h:2,s:.42},lb:{c:['#c4d8fb','#9dbcf3','#7499dc'],h:18,s:.7}};
const pal=h=>['hsl('+h+' 72% 74%)','hsl('+h+' 62% 57%)','hsl('+h+' 56% 43%)'];
const COL={req:'#f08a3c',data:'#2f7fe0',doc:'#e6b422',ans:'#2fa36b',plan:'#9a63e0',warn:'#d64545'};
const mk=(t,a,h)=>{const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,a[k]);if(h)e.innerHTML=h;return e};
const proj=(x,y)=>[OX+(x-y)*TW/2,OY+(x+y)*TH/2];
// Com 'reduzir movimento' no sistema, a cena começa parada; o botão Play liga a animação (e a escolha vale para as próximas cenas).
const RM=matchMedia('(prefers-reduced-motion:reduce)').matches;let motionOK=(()=>{try{return localStorage.getItem('aiv-motion')==='1'}catch(e){return false}})();
let active=null;
function block(n,k){const s=n.s||k.s,a=s*TW/2,b=s*TH/2,h=n.h||k.h,g=mk('g',{class:'nd'});
 g.innerHTML='<polygon points="'+(-a)+','+(-h)+' 0,'+(-h+b)+' 0,'+b+' '+(-a)+',0" fill="'+k.c[1]+'"/><polygon points="'+a+','+(-h)+' 0,'+(-h+b)+' 0,'+b+' '+a+',0" fill="'+k.c[2]+'"/><polygon class="tp" points="0,'+(-h-b)+' '+a+','+(-h)+' 0,'+(-h+b)+' '+(-a)+','+(-h)+'" fill="'+k.c[0]+'"/>'+(k.p?'<circle cx="0" cy="'+(-h-9)+'" r="7.5" fill="'+k.c[0]+'" stroke="'+k.c[2]+'" stroke-width="1.5"/>':'')+'<g class="lb"></g><g class="tg"></g>';
 return g}
function mount(host){
 active&&active.stop();
 host.innerHTML='<div class="sc"><div class="chips"></div><svg viewBox="40 50 342 212" role="img"><g class="lk"></g><g class="ly"></g><g class="dt"></g></svg><div class="cap"></div><div class="ctl"><div class="lg"></div><div class="ib"><button class="rp"></button><button class="ps"></button><button class="fb"></button></div></div></div>';
 const q=x=>host.querySelector(x),svg=q('svg'),lk=q('.lk'),ly=q('.ly'),dt=q('.dt'),nodes=new Map();
 let flows=[],paused=false,raf=0,last=0,reduce=RM&&!motionOK;
 q('.rp').innerHTML=IC.replay;q('.rp').setAttribute('aria-label',S('Repetir','Replay'));q('.ps').innerHTML=reduce?IC.play:IC.pause;q('.ps').setAttribute('aria-label',reduce?S('Animar','Animate'):S('Pausar','Pause'));q('.fb').innerHTML=IC.full;q('.fb').setAttribute('aria-label',S('Tela cheia','Fullscreen'));
 const pts=f=>f.path.map(id=>{const o=nodes.get(id);return o?[o.x,o.y-o.h*.55]:null}).filter(Boolean);
 const at=(P,d)=>{for(let i=0;i<P.length-1;i++){const l=Math.hypot(P[i+1][0]-P[i][0],P[i+1][1]-P[i][1]);if(d<=l||i===P.length-2){const t=Math.min(1,d/l);return[P[i][0]+(P[i+1][0]-P[i][0])*t,P[i][1]+(P[i+1][1]-P[i][1])*t]}d-=l}return P[0]};
 const plen=P=>P.reduce((s,p,i)=>i?s+Math.hypot(p[0]-P[i-1][0],p[1]-P[i-1][1]):0,0);
 const dot=f=>{const c=mk('circle',{r:4.6,fill:COL[f.color]||f.color,stroke:'#fff','stroke-width':1.6});dt.appendChild(c);return c};
 function tick(t){if(!host.isConnected){return}raf=requestAnimationFrame(tick);const dts=Math.min(50,t-last);last=t;if(paused)return;
  flows.forEach(f=>{const P=pts(f);if(P.length<2)return;const L=plen(P);f.acc+=dts;
   if(f.acc>=f.every&&f.dots.length<24){f.acc=0;const nb=f.burst||1;for(let i=0;i<nb;i++)f.dots.push({d:0,e:dot(f),off:(i-(nb-1)/2)*6})}
   f.dots=f.dots.filter(o=>{o.d+=(f.speed||95)*dts/1000;if(o.d>=L){o.e.remove();return false}const p=at(P,o.d);o.e.setAttribute('cx',p[0]);o.e.setAttribute('cy',p[1]+(o.off||0));return true})})}
 function label(o,n){const b=o.s*TH/2;o.lw=n.label?Math.max(30,(n.label||'').length*6.1+14):0;o.tw=n.tag?Math.max(24,(n.tag||'').length*6+12):0;const w=Math.max(30,(n.label||'').length*6.1+14),tw=Math.max(24,(n.tag||'').length*6+12);
  o.g.querySelector('.lb').innerHTML=n.label?'<rect x="'+(-w/2)+'" y="'+(b+4)+'" width="'+w+'" height="16" rx="8"/><text y="'+(b+15.5)+'" text-anchor="middle">'+n.label+'</text>':'';
  o.g.querySelector('.tg').innerHTML=n.tag?'<rect x="'+(-tw/2)+'" y="'+(-o.h-b-24)+'" width="'+tw+'" height="16" rx="8"/><text y="'+(-o.h-b-12.5)+'" text-anchor="middle">'+n.tag+'</text>':''}

 // Anti-colisão: coloca cada pílula (label/tag) na primeira posição livre, sem sair do viewBox nem cobrir outros blocos/pílulas.
 const VB=[42,52,380,260];
 function place(){
  const L=[...nodes.values()],bodies=L.filter(o=>o.s<1.5).map(o=>({o,x0:o.x-o.s*TW/2,x1:o.x+o.s*TW/2,y0:o.y-o.h-o.s*TH/2,y1:o.y+o.s*TH/2}));
  const ov=(a,b)=>Math.max(0,Math.min(a.x1,b.x1)-Math.max(a.x0,b.x0))*Math.max(0,Math.min(a.y1,b.y1)-Math.max(a.y0,b.y0));
  const placed=[],pills=[];
  L.forEach(o=>{['lb','tg'].forEach(c=>{const w=c==='lb'?o.lw:o.tw;if(!w)return;const b=o.s*TH/2,base=c==='lb'?o.y+b+4:o.y-o.h-b-24,a=o.s*TW/2;pills.push({o,c,w,cx:o.x,y:base})})});
  pills.sort((p,q)=>(p.o.z-q.o.z)||(p.c==='lb'?-1:1));
  pills.forEach(p=>{const a=p.o.s*TW/2,cands=[[0,0],[0,17],[0,-17],[0,34],[0,-34]];
   [1,-1].forEach(s=>{cands.push([s*(p.w/2+a+4),-8],[s*(p.w/2+a+4),8])});cands.push([0,51],[0,-51]);
   let best=null;
   for(const [dx,dy] of cands){let x=p.cx+dx,y=p.y+dy;x=Math.min(VB[2]-p.w/2,Math.max(VB[0]+p.w/2,x));y=Math.min(VB[3]-16,Math.max(VB[1],y));
    const r={x0:x-p.w/2,x1:x+p.w/2,y0:y,y1:y+16};let cost=Math.abs(dx)*.01+Math.abs(dy)*.02+Math.hypot(x-p.cx-dx,y-p.y-dy)*2;
    placed.forEach(q=>cost+=ov(r,q)*3);bodies.forEach(b=>{if(b.o!==p.o&&b.o.z>p.o.z)cost+=ov(r,b)*2;else if(b.o!==p.o)cost+=ov(r,b)*.4});
    if(!best||cost<best.cost)best={cost,x,y,r};if(cost<.5)break}
   placed.push(best.r);p.o.g.querySelector('.'+p.c).setAttribute('transform','translate('+(best.x-p.o.x)+','+(best.y-p.y)+')')})}
 function set(d){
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
  lk.innerHTML='';(d.links||[]).forEach(([a,b,dash,w])=>{const A=nodes.get(a),B=nodes.get(b);if(A&&B)lk.appendChild(mk('line',{x1:A.x,y1:A.y-A.h*.45,x2:B.x,y2:B.y-B.h*.45,class:'lnk'+(dash?' dash':'')+(w?' '+w:'')}))});
  dt.innerHTML='';flows=(d.flows||[]).map(f=>({...f,acc:f.every||800,dots:[]}));
  if(reduce)flows.forEach(f=>{const P=pts(f);if(P.length>1){const L=plen(P);[.25,.55,.85].forEach(t=>{const e=dot(f),p=at(P,L*t);e.setAttribute('cx',p[0]);e.setAttribute('cy',p[1])})}});
  q('.chips').innerHTML=(d.chips||[]).map(c=>'<div class="chip '+(c[2]||'')+'"><span>'+ico(c[0],c[3])+c[0]+'</span><b>'+c[1]+'</b></div>').join('');
  q('.cap').innerHTML=d.caption?'<b>'+S('Neste passo','In this step')+'</b>'+d.caption:'';{const lab=id=>{const n=d.nodes.find(x=>x.id===id);return n&&(n.label||n.tag)||''},nl=d.nodes.filter(n=>n.label||n.tag).map(n=>(n.label||'')+(n.tag?(n.label?' (':'')+n.tag+(n.label?')':''):'')+(n.hl?' ['+S('em destaque','highlighted')+']':'')),ln=(d.links||[]).map(([x,y])=>[lab(x),lab(y)]).filter(p=>p[0]&&p[1]).map(p=>p[0]+' → '+p[1]),fl=(d.flows||[]).filter(f=>f.name).map(f=>f.name+': '+f.path.map(lab).filter(Boolean).join(' → '));svg.setAttribute('aria-label',[String(d.caption||'').replace(/\.\s*$/,''),nl.length?S('Elementos: ','Elements: ')+nl.join(', '):'',ln.length?S('Ligações: ','Connections: ')+ln.join('; '):'',fl.length?S('Fluxos: ','Flows: ')+fl.join('; '):''].filter(Boolean).join('. '))}
  q('.lg').innerHTML=flows.filter(f=>f.name).map(f=>'<span><i style="--c:'+(COL[f.color]||f.color)+'"></i>'+f.name+'</span>').join('')}
 q('.ps').onclick=()=>{if(reduce){reduce=false;motionOK=true;try{localStorage.setItem('aiv-motion','1')}catch(e){}dt.innerHTML='';flows.forEach(f=>{f.acc=f.every||800;f.dots=[]});raf=requestAnimationFrame(t=>{last=t;tick(t)});q('.ps').innerHTML=IC.pause;q('.ps').setAttribute('aria-label',S('Pausar','Pause'));return}paused=!paused;q('.ps').innerHTML=paused?IC.play:IC.pause;q('.ps').setAttribute('aria-label',paused?S('Continuar','Resume'):S('Pausar','Pause'))};
 q('.fb').onclick=()=>host.classList.toggle('full');host.onkeydown=e=>{if(e.key==='Escape')host.classList.remove('full')};
 q('.rp').onclick=()=>{dt.innerHTML='';flows.forEach(f=>{f.acc=f.every||800;f.dots=[]});[...nodes.values()].forEach((o,i)=>{o.g.style.opacity=0;setTimeout(()=>{o.g.style.opacity=1},120+(o.delay||i*90))})};
 const api={set,stop(){cancelAnimationFrame(raf)}};active=api;if(!reduce)raf=requestAnimationFrame(t=>{last=t;tick(t)});return api}
return{mount}})();
