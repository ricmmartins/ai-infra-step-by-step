(function(){
// Lição nova (A5). Fonte principal: Microsoft Learn (quota de vCPU, reserva de capacidade sob demanda, Spot, aposentadorias e
// restrições de capacidade, tamanhos ND), verificada em 30/11/2026. Contexto: série AI on Azure, parte 5, e AI for Infra Pros cap. 12.
const L=(path,t)=>"<a class='ref b' href='https://learn.microsoft.com/azure/"+path+"' target='_blank' rel='noopener'>"+t+"</a>";
const A5=t=>"<a class='ref b' href='https://techcommunity.microsoft.com/blog/startupsatmicrosoftblog/ai-on-azure-when-you-own-the-infrastructure/4569089' target='_blank' rel='noopener'>"+t+"</a>";
const Q=t=>L('quotas/per-vm-quota-requests',t),CR=t=>L('virtual-machines/capacity-reservation-overview',t),SP=t=>L('virtual-machines/spot-vms',t);
const steps=[
{h:'Quota é permissão; capacidade é hardware',
 p:['Para criar uma VM com GPU, duas checagens independentes precisam passar. A quota é um limite administrativo da sua assinatura naquela região: diz quanto você pode pedir. A capacidade é o hardware físico disponível na região ou na zona naquele momento: diz se existe máquina para entregar.','Ter quota aprovada não garante capacidade. Um deployment pode falhar por falta de máquina mesmo com quota sobrando.','Ligue e desligue as duas checagens e veja o que acontece com o pedido.'],
 key:'Quota responde "posso pedir?". Capacidade responde "tem máquina?". Planeje as duas.',
 warn:'Erro comum: tratar a aprovação de quota como reserva. Ela não segura nenhuma máquina para você.',
 field:['Um time consegue aprovação de quota para um cluster de GPUs na sexta-feira e marca o treino para segunda. Na segunda, o deploy falha com erro de alocação: a quota estava lá, as máquinas não. O treino começou dois dias depois, em outra região, com os dados copiados às pressas. Na rodada seguinte, o time conferiu capacidade antes de marcar a data.'],
 prac:['Quando um deploy falha, leia o erro antes de pedir mais quota: excesso de quota cita uso, limite e o quanto faltou; falta de capacidade aparece como falha de alocação. As saídas são diferentes: pedir quota num caso; outra região, zona, tamanho ou reserva de capacidade no outro.'],
 deep:['A Learn repete a distinção em vários lugares: a quota é um limite aprovado, não uma reserva nem uma garantia de capacidade, e um deployment pode ter falha de alocação mesmo com quota disponível ('+L('virtual-machines/sizes/lifecycle/retirements-and-capacity-restrictions','aposentadorias e restrições de capacidade')+', '+CR('reserva de capacidade')+', verificados em 30/11/2026).','O mesmo vale fora das VMs: a quota de PTU no Foundry não garante capacidade de PTU, e a quota do managed compute é separada da quota de VM e medida em GPUs. A lição de tipos de deployment trata do PTU.','Contexto: '+A5('When you own the infrastructure')+', da série AI on Azure (Ricardo Martins), e o cenário 8 da lição de troubleshooting.']},
{h:'Dois níveis de quota de vCPU',
 p:['A quota de VMs comuns é contada em vCPUs, por assinatura e por região, em dois níveis: o total regional e o da família de VM (por exemplo, a família NDSv2 ou a ND H100 v5). Um pedido só passa se couber nos dois.','Quando um aumento de quota de família é aprovado, o Azure aumenta junto a quota regional. VMs Spot têm um pool de quota separado.','Escolha o tamanho, a quantidade e as quotas e veja qual nível barra o pedido. Os limites da cena são ilustrativos.'],
 key:'Conte em vCPUs, não em GPUs: um ND96isr H100 v5 consome 96 vCPUs da quota da família para entregar 8 GPUs.',
 warn:'VM parada, mas não desalocada, continua consumindo quota. Desaloque o que não está em uso antes de pedir aumento.',
 prac:['Antes de pedir aumento, faça a conta: número de VMs × vCPUs por VM, para a família e para o total regional. Peça o valor do pico planejado, não o de hoje, e explique o caso de uso no pedido.'],
 deep:['Pela Learn, quotas ajustáveis são pedidas na página Quotas do portal e costumam ser avaliadas em minutos; quando a quota não está disponível para aumento, o caminho é um chamado de suporte, e a Learn sugere considerar outra série ou região ('+Q('quota de vCPU por família')+', verificado em 30/11/2026). Tamanhos usados na cena: ND96isr H100 v5 com 96 vCPUs e 8 GPUs; ND96amsr A100 v4 com 96 vCPUs e 8 GPUs; ND40rs v2 com 40 vCPUs e 8 GPUs ('+L('virtual-machines/sizes/gpu-accelerated/ndh100v5-series','ND H100 v5')+', '+L('virtual-machines/sizes/gpu-accelerated/ndma100v4-series','NDm A100 v4')+', '+L('virtual-machines/sizes/gpu-accelerated/ndv2-series','NDv2')+').']},
{h:'Reserva de capacidade não é Reserved Instance',
 p:['Os nomes confundem, mas são ferramentas para problemas diferentes. A reserva de capacidade sob demanda separa máquinas para você numa região ou zona, com SLA, sem prazo de compromisso: você cria e apaga quando quiser. Ela consome quota e é cobrada pelo preço da VM enquanto existir, usada ou não.','A Reserved Instance é um compromisso de 1 ou 3 anos que dá desconto, mas não garante capacidade. O Savings Plan para compute também é desconto: um gasto fixo por hora durante 1 ou 3 anos, que não muda nada nos recursos em execução. Os descontos podem ser aplicados sobre a reserva de capacidade, então as duas coisas se combinam.','Escolha uma ferramenta e veja o que ela resolve.'],
 key:'Reserva de capacidade compra garantia. Reserved Instance e Savings Plan compram desconto.',
 warn:'Reserva de capacidade vazia custa o mesmo que a VM ligada. Ela serve para capacidade crítica, não para todo o ambiente.',
 prac:['Use reserva de capacidade para o que não pode faltar (continuidade, recuperação de desastre, escala de aplicação crítica) e aplique desconto (Reserved Instance ou Savings Plan) sobre a base que roda o tempo todo.'],
 deep:['Restrições da Learn: a reserva de capacidade não vale para VMs Spot, Dedicated Host, availability sets nem proximity placement groups; cada reserva é para um tamanho de VM e uma região ou zona; VMs alocadas além da quantidade reservada ficam fora do SLA ('+CR('reserva de capacidade')+', verificado em 30/11/2026).']},
{h:'Nem toda GPU aceita reserva de capacidade',
 p:['A reserva de capacidade só existe para algumas séries. Entre as GPUs, a Learn lista como suportadas, por exemplo, NC A100 v4, NCasT4 v3, NCads A10 v4 e a série NV v3 em diante. A série ND e a NCads H100 v5 não são suportadas.','Para as GPUs de treino em larga escala, então, não existe botão que garanta capacidade. O planejamento passa a ser conversa antecipada e alternativas prontas.','Escolha uma série e veja o que dá para fazer.'],
 key:'Para ND, a garantia de capacidade não é um recurso que você liga: é planejamento com antecedência.',
 warn:'Não presuma suporte pelo nome da família. Confira o tamanho exato na lista da Learn, que muda com o tempo.',
 prac:['Para clusters ND grandes: fale cedo com o time de conta da Microsoft, tenha quota em mais de uma região, deixe um tamanho alternativo testado e planeje checkpoints para poder mudar de lugar no meio do treino.'],
 deep:['A recomendação de falar cedo com o time de conta para capacidade ND grande vem do artigo '+A5('When you own the infrastructure')+'; a lista de séries suportadas e não suportadas vem da Learn ('+CR('reserva de capacidade')+', verificado em 30/11/2026).']},
{h:'Spot: barato, sem SLA e com 30 segundos de aviso',
 p:['VMs Spot usam capacidade ociosa do Azure com desconto. Em troca, não têm SLA e podem ser despejadas a qualquer momento que o Azure precisar da capacidade, com até 30 segundos de aviso por Scheduled Events, entregue em melhor esforço.','Você escolhe o que acontece no despejo: desalocar (padrão), que mantém a VM parada e continua consumindo quota e cobrando os discos, ou apagar, que remove a VM e os discos.','Escolha a política e veja o efeito.'],
 key:'Spot serve para trabalho que aguenta interrupção e retoma de checkpoint. Inference de produção não é esse trabalho.',
 warn:'Com a política de desalocar, a VM despejada continua contando na quota Spot. Sem limpeza, o próximo pedido pode falhar por quota, não por capacidade.',
 prac:['Antes de usar Spot, veja no portal o histórico de preço e a taxa de despejo do tamanho na região; a taxa é por hora, calculada sobre os últimos 7 dias. Escolha região e tamanho com taxa baixa e grave checkpoints com frequência maior que o intervalo de despejo esperado.'],
 deep:['Fonte: '+SP('Spot Virtual Machines')+', verificado em 30/11/2026. A Learn também cita o Spot Plus, em Public Preview, como um nível de Spot com sinais melhores de despejo; por ser Preview, não está no seletor desta lição. A lição de FinOps traz a conta de checkpoint no Spot.']},
{h:'Como garantir GPU para o seu caso',
 p:['Escolha o tipo de carga e a série de GPU e veja a combinação recomendada de quota, capacidade e preço. O seletor junta as regras desta lição; ele não consulta disponibilidade real.'],
 key:'Garantia e desconto são decisões separadas: decida primeiro se a carga pode esperar por capacidade, depois quanto ela roda.',
 warn:'Nenhuma combinação dispensa o teste: crie os recursos na região escolhida antes da data em que precisa deles.',
 prac:['Para cada carga com GPU, registre: série e tamanho, regiões com quota, como a capacidade está garantida (reserva, conversa com o time de conta ou nenhuma), desconto aplicado e o plano B se a alocação falhar.'],
 deep:['As regras do seletor vêm das páginas da Learn citadas nos passos anteriores (quota, reserva de capacidade e Spot), verificadas em 30/11/2026, e do artigo '+A5('When you own the infrastructure')+'.']}];

const SZ=()=>[['ND96isr H100 v5',96,8,'ND H100 v5'],['ND96amsr A100 v4',96,8,'NDm A100 v4'],['ND40rs v2',40,8,'NDSv2']];
const TL=()=>[[S('Reserva de capacidade sob demanda','On-demand capacity reservation'),S('capacidade garantida com SLA','guaranteed capacity with an SLA'),S('preço da VM enquanto existir, usada ou não','the VM price while it exists, used or not'),S('sem prazo: cria e apaga quando quiser','no term: create and delete any time'),'good'],
 ['Reserved Instance',S('desconto','discount'),S('compromisso de 1 ou 3 anos','1- or 3-year commitment'),S('não garante capacidade','does not guarantee capacity'),'warn'],
 ['Savings Plan',S('desconto flexível entre famílias e regiões','flexible discount across families and regions'),S('gasto fixo por hora, por 1 ou 3 anos','fixed hourly spend for 1 or 3 years'),S('não garante capacidade','does not guarantee capacity'),'warn'],
 ['Spot',S('desconto grande sobre capacidade ociosa','deep discount on spare capacity'),S('sem compromisso','no commitment'),S('sem SLA; despejo com até 30 s de aviso','no SLA; eviction with up to 30 s notice'),'bad']];
const SER=()=>[['NC A100 v4',1],['NCasT4 v3',1],['NCads A10 v4',1],[S('NV v3 em diante','NV v3 and later'),1],[S('Série ND (H100, H200, A100, GB200...)','ND series (H100, H200, A100, GB200...)'),0],['NCads H100 v5',0]];
const LD=()=>[S('Treino interrompível com checkpoint','Interruptible training with checkpoints'),S('Inference de produção, contínua','Continuous production inference'),S('Pico planejado (evento, lançamento)','Planned peak (event, launch)'),S('Treino grande, longo e sem folga de prazo','Large, long training with a tight deadline')];
const RC=(l,nd)=>{
 if(l===0)return[S('Spot, com checkpoints frequentes','Spot, with frequent checkpoints'),S('quota Spot separada; política de despejo e limpeza de VMs desalocadas','separate Spot quota; eviction policy and cleanup of deallocated VMs'),'good'];
 if(l===1)return nd?[S('Quota com folga em 2 regiões + desconto (RI ou Savings Plan)','Quota headroom in 2 regions + discount (RI or Savings Plan)'),S('sem reserva de capacidade para essa série: tenha a segunda região testada','no capacity reservation for this series: keep the second region tested'),'warn']:[S('Reserva de capacidade + desconto (RI ou Savings Plan)','Capacity reservation + discount (RI or Savings Plan)'),S('a reserva vazia custa como VM ligada; reserve só a base crítica','an empty reservation costs as much as a running VM; reserve only the critical base'),'good'];
 if(l===2)return nd?[S('Conversa antecipada com o time de conta + quota no pico','Early talk with the account team + quota at peak'),S('sem reserva de capacidade para essa série','no capacity reservation for this series'),'warn']:[S('Reserva de capacidade só na janela do evento','Capacity reservation only for the event window'),S('crie antes, valide e apague depois: cobra enquanto existir','create it ahead, validate it, delete it after: it bills while it exists'),'good'];
 return nd?[S('Time de conta cedo + quota em mais de uma região + checkpoints','Account team early + quota in more than one region + checkpoints'),S('sem botão de garantia para ND: o plano B precisa estar testado','no guarantee switch for ND: plan B must be tested'),'warn']:[S('Reserva de capacidade para o período do treino','Capacity reservation for the training period'),S('confira se o tamanho exato está na lista suportada','check that the exact size is on the supported list'),'good']};

Lesson({id:'quota',steps,
ctrl:[{k:'qo',t:'c',lab:()=>S('Há quota disponível','Quota is available'),on:[0]},{k:'co',t:'c',lab:()=>S('Há capacidade na região','Capacity exists in the region'),on:[0]},
 {k:'vz',t:'s',val:0,opts:()=>SZ().map(z=>z[0]),lab:()=>S('Tamanho de VM','VM size'),on:[1]},
 {k:'vn',t:'r',min:1,max:8,val:2,lab:()=>S('Quantidade de VMs:','Number of VMs:'),on:[1]},
 {k:'fq',t:'r',min:0,max:768,step:96,val:192,lab:()=>S('Quota da família (vCPUs):','Family quota (vCPUs):'),on:[1]},
 {k:'rq',t:'r',min:0,max:768,step:96,val:384,lab:()=>S('Quota regional total (vCPUs):','Total regional quota (vCPUs):'),on:[1]},
 {k:'tl',t:'s',val:0,opts:()=>TL().map(x=>x[0]),lab:()=>S('Ferramenta','Tool'),on:[2]},
 {k:'se',t:'s',val:0,opts:()=>SER().map(x=>x[0]),lab:()=>S('Série','Series'),on:[3]},
 {k:'ev',t:'s',val:0,opts:()=>[S('Desalocar (padrão)','Deallocate (default)'),S('Apagar','Delete')],lab:()=>S('Política de despejo','Eviction policy'),on:[4]},
 {k:'ld',t:'s',val:0,opts:LD,lab:()=>S('Carga','Workload'),on:[5]},
 {k:'nd',t:'c',lab:()=>S('Série sem reserva de capacidade (ND ou NCads H100 v5)','Series without capacity reservation (ND or NCads H100 v5)'),on:[5]}],
scene(i,st){
 const U=N('u','app',.2,1.6,S('Pedido de VM','VM request'),{s:.6});
 if(i===0){const q=st.qo,c=st.co,ok=q&&c;
  return{nodes:[U,N('q',q?'lb':'bad',1.8,1.6,'Quota',{s:.6}),N('c',q?(c?'gpu':'bad'):'free',3.4,1.6,S('Capacidade','Capacity'),{s:.75,tag:ok?S('VM criada','VM created'):''})],links:[['u','q'],['q','c']],
   flows:[F(q?['u','q','c']:['u','q'],q&&!c?'warn':'req','',800)],
   chips:[[S('Resultado','Result'),ok?S('VM criada','VM created'):!q?S('erro de quota: peça aumento ou libere uso','quota error: request more or free up usage'):S('falha de alocação: outra região, zona, tamanho ou reserva','allocation failure: another region, zone, size or reservation'),ok?'good':'bad']],
   caption:S('Duas checagens independentes.','Two independent checks.')}}
 if(i===1){const z=SZ()[st.vz],need=z[1]*st.vn,fOK=need<=st.fq,rOK=need<=st.rq,ok=fOK&&rOK;
  return{nodes:[N('u','app',0.41,3.49,S('Pedido de VM','VM request'),{s:.5}),N('f',fOK?'lb':'bad',0.73,0.6,S('Família ','Family ')+z[3],{s:.5}),N('r',rOK?'lb':'bad',3.42,3.29,S('Total regional','Regional total'),{s:.5}),N('v',ok?'gpu':'free',3.55,0.35,st.vn+'× '+z[0],{s:.65})],
   links:[['u','f'],['u','r'],['f','v'],['r','v']],flows:[F(['u','f'],'req','',800),F(['u','r'],'req','',900),...(ok?[F(['f','v'],'data','',1000)]:[])],
   chips:[[S('Pedido','Request'),st.vn+' × '+z[1]+' vCPUs = '+need+' vCPUs ('+st.vn*z[2]+' GPUs)'],[S('Família','Family'),need+' / '+st.fq,fOK?'good':'bad'],[S('Regional','Regional'),need+' / '+st.rq,rOK?'good':'bad'],[S('Resultado','Result'),ok?S('passa nos dois níveis','passes both tiers'):S('barrado: peça aumento do nível em vermelho','blocked: request more on the red tier'),ok?'good':'bad']],
   caption:S('Conta nossa; quotas ilustrativas.','Our math; illustrative quotas.')}}
 if(i===2){const t=TL()[st.tl];
  return{nodes:[U,N('t',t[4]==='good'?'gpu':t[4]==='bad'?'bad':'kv',2.6,1.6,t[0],{s:.75})],links:[['u','t']],flows:[F(['u','t'],'req','',800)],
   chips:[[S('Compra','Buys'),t[1],t[4]],[S('Custo','Cost'),t[2]],[S('Atenção','Watch out'),t[3]]],caption:t[0]}}
 if(i===3){const s=SER()[st.se],ok=s[1];
  return{nodes:[U,N('s',ok?'gpu':'bad',2.6,1.6,s[0],{s:.75,tag:ok?S('aceita reserva','reservation supported'):S('sem reserva','no reservation')})],links:[['u','s']],flows:[F(['u','s'],ok?'req':'warn','',800)],
   chips:[[S('Reserva de capacidade','Capacity reservation'),ok?S('suportada','supported'):S('não suportada','not supported'),ok?'good':'bad'],[S('Caminho','Path'),ok?S('reserve o que é crítico e aplique desconto','reserve what is critical and apply a discount'):S('time de conta cedo, quota em 2 regiões, plano B testado','account team early, quota in 2 regions, tested plan B')]],
   caption:S('Lista da Learn, verificada em 30/11/2026.','Learn list, checked November 30, 2026.')}}
 if(i===4){const del=st.ev===1;
  return{nodes:[N('a','gpu',.6,1.6,'Spot',{s:.7,tag:S('despejada','evicted')}),N('k',del?'free':'kv',3,1.6,del?S('VM e discos apagados','VM and disks deleted'):S('VM parada, desalocada','VM stopped, deallocated'),{s:.6})],links:[['a','k']],flows:[F(['a','k'],'warn',S('até 30 s','up to 30 s'),1200)],
   chips:[[S('Quota Spot','Spot quota'),del?S('liberada','released'):S('continua consumida','still consumed'),del?'good':'warn'],[S('Cobrança','Billing'),del?S('nada continua','nothing continues'):S('discos continuam cobrando','disks keep billing'),del?'good':'warn'],[S('Reinício','Restart'),del?S('crie de novo','create it again'):S('possível, sem garantia de alocação','possible, with no allocation guarantee')]],caption:S('Política de despejo','Eviction policy')}}
 const r=RC(st.ld,st.nd);
 return{nodes:[N('u','app',.2,1.6,LD()[st.ld],{s:.6}),N('k',r[2]==='good'?'gpu':'kv',2.8,1.6,S('Plano','Plan'),{s:.75})],links:[['u','k']],flows:[F(['u','k'],'plan','',900)],
  chips:[[S('Recomendação','Recommendation'),r[0],r[2]],[S('Atenção','Watch out'),r[1],'warn']],caption:st.nd?S('Série sem reserva de capacidade','Series without capacity reservation'):S('Série com reserva de capacidade','Series with capacity reservation')}}});})();
