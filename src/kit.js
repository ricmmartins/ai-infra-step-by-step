// Atalhos para escrever lições em cena: N (nó), F (fluxo), vram (GPU com células de memória) e Lesson (fábrica).
const N=(id,kind,x,y,label,o)=>({id,kind,x,y,label,...o});
const F=(path,color,name,every,o)=>({path,color,name,every:every||900,...o});
const U0=()=>N('u','user',.2,2.8,S('Usuário','User'));
function vram(used,over,label,tag){
 const ns=[N('g','zone',1.92,1.29,label,{s:2.7,tag})];
 for(let k=0;k<20;k++){const kind=used[k]||'free';ns.push(N('c'+k,kind,1+.46*(k%5),.6+.46*Math.floor(k/5),'',{s:.42,h:kind==='free'?2:10,lift:5}))}
 for(let k=0;k<over;k++)ns.push(N('o'+k,'bad',1+.46*(k%5),.6+.46*(4+Math.floor(k/5)),'',{s:.42,h:10}));
 return ns}
function Lesson(cfg){
 let el,sc;const st={},ct=cfg.ctrl||[];
 const L={id:cfg.id,steps:cfg.steps,
 mount(s){el=s;let h='<div id="sc"></div>';
  ct.forEach(c=>{h+='<div class="sl" data-c="'+c.k+'">'+(c.t==='c'?'<label class="chk"><input type="checkbox" id="'+c.k+'"'+(c.val?' checked':'')+'>'+c.lab()+'</label>':'<label for="'+c.k+'">'+c.lab()+(c.t==='r'?' <b id="'+c.k+'v"></b>':'')+'</label>'+(c.t==='r'?'<input id="'+c.k+'" type="range" min="'+c.min+'" max="'+c.max+'" step="'+(c.step||1)+'" value="'+c.val+'">':c.t==='n'?'<input id="'+c.k+'" type="number" inputmode="decimal" min="'+c.min+'" max="'+c.max+'" step="'+(c.step||'any')+'" value="'+c.val+'">':'<select id="'+c.k+'">'+c.opts().map((o,j)=>'<option value="'+j+'"'+(j===(c.val||0)?' selected':'')+'>'+o+'</option>').join('')+'</select>')+'')+'</div>'});
  s.innerHTML=h;sc=Scene.mount(s.querySelector('#sc'));
  ct.forEach(c=>s.querySelector('#'+c.k).oninput=()=>{L.update(idx);ANN([...el.querySelectorAll('.chips .chip')].map(x=>x.innerText.replace(/\s*\n\s*/g,': ')).join('; '))})},
 update(i){ct.forEach(c=>{const e=el.querySelector('#'+c.k);st[c.k]=c.t==='c'?e.checked:c.t==='n'?Math.min(c.max,Math.max(c.min,isFinite(+e.value)&&e.value!==''?+e.value:c.val)):+e.value;const v=el.querySelector('#'+c.k+'v');if(v)v.textContent=c.fmt?c.fmt(st[c.k]):st[c.k];el.querySelector('[data-c='+c.k+']').classList.toggle('show',c.on.includes(i))});
  sc.set(cfg.scene(i,st))}};
 reg(L)}
// Posição por tela (sx,sy) -> grade isométrica
const at=(x,y)=>{const a=(x-200)/39,b=(y-74)/19.5;return[(a+b)/2,(b-a)/2]};
// Anel: um hub no centro e n satélites em volta. items:[{id,kind,label,tag}]
function ring(hub,items,sel,o){o=o||{};const n=items.length,off=n%2?0:Math.PI/n,ns=[N(hub[0],hub[1],...at(200,152),hub[2],{s:.8,...(hub[3]||{})})],lk=[];
 items.forEach((it,k)=>{const a=-Math.PI/2+off+k*2*Math.PI/n,p=at(200+(o.rx||135)*Math.cos(a),152+(o.ry||52)*Math.sin(a));ns.push(N(it.id,it.kind||'app',p[0],p[1],it.label,{s:.55,hl:k===sel?1:0,tag:it.tag,...(it.o||{})}));lk.push([hub[0],it.id])});
 return{nodes:ns,links:lk}}
const fmtN=n=>n>=1e6?(n/1e6).toFixed(1).replace('.',LANG==='en'?'.':',')+'M':Math.round(n/1000)+'K';
