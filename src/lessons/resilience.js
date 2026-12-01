(function(){
// Lição nova (B4). Fontes: Microsoft Learn (alta disponibilidade e resiliência do Foundry, backends do API Management,
// confiabilidade do Foundry IQ / Azure AI Search), verificada em 01/12/2026.
const L=(path,t)=>"<a class='ref b' href='https://learn.microsoft.com/azure/"+path+"' target='_blank' rel='noopener'>"+t+"</a>";
const HA=t=>L('foundry/how-to/high-availability-resiliency',t),BE=t=>L('api-management/backends',t),SR=t=>L('reliability/reliability-foundry-iq',t);
const steps=[
{h:'Nada faz failover sozinho',
 p:['A Learn é direta: o Foundry não oferece failover automático nem recuperação de desastre. Se a região cai, quem leva o tráfego para outra região é você, com recursos já criados lá.','Algumas peças replicam por conta própria, como o Key Vault. A maioria não: projetos do Foundry, contas de storage, registro de contêiner, Application Insights e o índice de busca precisam existir na segunda região por iniciativa sua.','Escolha um componente e veja quem cuida da réplica.'],
 key:'Resiliência entre regiões é desenho, não configuração. Liste cada componente do caminho e escreva quem replica e como.',
 warn:'Jobs que estavam rodando durante a queda não passam sozinhos para a região secundária: precisam ser reenviados. E o Foundry não sincroniza artefatos nem metadados entre projetos.',
 prac:['Use infraestrutura como código e o mesmo pipeline para as duas regiões, com as mesmas atribuições de papel e a mesma rede. Assim a região secundária não fica diferente da primária com o tempo.'],
 deep:['A frase sobre failover, a tabela de quem replica cada serviço e o aviso sobre jobs vêm de '+HA('alta disponibilidade e resiliência do Foundry')+' (verificada em 01/12/2026). A página também recomenda zonas de disponibilidade dentro da região, que protegem contra a queda de um datacenter, não da região inteira.']},
{h:'Global e Data Zone não substituem failover',
 p:['Deployments Global Standard e Data Zone Standard podem processar a inferência em várias regiões dentro do escopo permitido. Isso ajuda com capacidade, mas a Learn avisa: esse roteamento não substitui o failover regional da aplicação.','Se o endpoint do recurso na sua região fica inacessível, a requisição nem chega ao roteamento interno. Para isso, você precisa de um segundo recurso em outra região e de um gateway ou lógica na aplicação que troque de endpoint.','Derrube a região do recurso e veja o que continua respondendo.'],
 key:'Prefira Global Standard se a residência permitir; Data Zone é a próxima opção. Em qualquer caso, tenha um segundo recurso em outra região e algo que troque de endpoint.',
 warn:'Quota e disponibilidade de modelo variam por região, tipo de deployment e assinatura. Confirme que o modelo existe e tem quota na região secundária antes de precisar dela.',
 prac:['Crie na região secundária um deployment para cada modelo usado na primária, dimensionado para a carga esperada (não para toda a quota disponível). Guarde os endpoints em configuração central, como o Azure App Configuration, e não no código.'],
 deep:['A recomendação de preferir Global, depois Data Zone, e de duplicar deployments na região secundária está em '+HA('resiliência de deployments de modelo')+' (verificada em 01/12/2026). A lição de tipos de deployment explica escopos e residência.']},
{h:'Gateway com prioridade e circuit breaker',
 p:['O API Management agrupa backends num pool e escolhe para onde mandar cada requisição: em rodízio, por peso ou por prioridade. No modo por prioridade, o grupo de menor prioridade só recebe tráfego quando todos os backends do grupo acima estão com o circuit breaker aberto.','O circuit breaker para de mandar requisições a um backend depois de um número de falhas num intervalo, por um tempo definido. Com Azure OpenAI, a regra precisa contar o 429 e aceitar o Retry-After, que pode ser longo (a Learn cita até um dia).','Escolha o que o backend primário responde e configure o circuit breaker.'],
 key:'Sem circuit breaker que conte 429, o pool continua mandando tráfego para um backend estrangulado enquanto o secundário fica parado.',
 warn:'O circuit breaker não existe no tier Consumption do API Management, aceita uma regra por backend e é aproximado: instâncias diferentes do gateway não se sincronizam. Um pool aceita até 30 backends.',
 field:['Um time monta um pool com o recurso da região A em prioridade 1 e o da região B em prioridade 2. O circuit breaker conta só erros 5xx. Num pico, a região A responde 429 com Retry-After longo, e o gateway segue mandando tudo para ela: os usuários recebem 429 enquanto a região B não recebe nada. A correção foi incluir 429 na faixa de falhas e aceitar o Retry-After.'],
 prac:['Regra inicial: faixa de falhas 429 e 500–599, aceitar Retry-After, e uma contagem e um intervalo coerentes com o seu volume. Teste forçando 429 no primário (por exemplo, com quota baixa num ambiente de teste) e confirme que o tráfego muda de grupo.'],
 deep:['Modos de balanceamento, comportamento por prioridade, limite de 30 backends, limitações do circuit breaker e o aviso sobre o Retry-After do Azure OpenAI: '+BE('backends do API Management')+' (verificada em 01/12/2026). A lição do Azure OpenAI trata do 429 e do retry no cliente.']},
{h:'PTU em uma região, Standard em outra',
 p:['Para cargas críticas, a Learn sugere uma cadeia de failover. O tráfego vai primeiro para um PTU dedicado da aplicação. Se ele falhar, segue para um pool de PTU compartilhado da empresa (um Data Zone PTU) e, por fim, para um deployment Standard.','O ponto-chave é a geografia: o PTU da aplicação e o pool da empresa ficam em regiões diferentes, e o PTU principal fica numa região diferente do Standard principal. Assim, uma região caindo não leva os dois juntos.','Escolha o que falhou e veja para onde o tráfego vai.'],
 key:'Espalhe as capacidades por regiões. Duas camadas de capacidade na mesma região caem juntas.',
 warn:'O spillover do PTU cuida de excesso de demanda, não de região fora do ar. Para queda regional, a troca de endpoint precisa estar no gateway ou na aplicação.',
 prac:['Desenhe a cadeia como uma tabela: ordem, deployment, tipo, região. Confira se nenhuma região aparece em duas linhas consecutivas e se o gateway sabe pular de uma linha para a próxima.'],
 deep:['A cadeia PTU da aplicação → pool de PTU da empresa → Standard e a regra de regiões diferentes estão em '+HA('deployments provisionados')+' (verificada em 01/12/2026). A lição do Azure OpenAI explica PTU e spillover.']},
{h:'O gateway também precisa sobreviver',
 p:['Se todo o tráfego passa por um gateway numa região só, a queda dessa região derruba tudo, mesmo com modelos em duas regiões. A Learn recomenda gateways em várias regiões (instâncias separadas do API Management ou o recurso multirregião dele) e um balanceador global na frente, como o Azure Front Door, em modo ativo/ativo ou ativo/passivo.','Com rede privada, entram mais peças: conectividade híbrida resiliente (ExpressRoute desenhado para alta disponibilidade), private endpoints em cada região e DNS preparado para a troca.','Escolha o tipo de acesso e veja o que precisa existir nas duas regiões.'],
 key:'Desenhe a resiliência de fora para dentro: balanceador global, gateway, modelo, dados. Um elo numa região só vira ponto único de falha.',
 warn:'Teste a troca de região com a rede real. DNS privado, rotas e firewall costumam ser o motivo de a região secundária "estar pronta" e mesmo assim não receber tráfego.',
 prac:['Faça um teste de failover pelo menos trimestral, como a Learn sugere para verificar a prontidão: derrube o caminho primário num ambiente controlado, meça quanto tempo leva até a secundária atender e compare com o RTO combinado.'],
 deep:['Front Door na frente de instâncias do APIM, conectividade privada e verificação periódica: '+HA('infraestrutura de suporte e failover')+' (verificada em 01/12/2026).']},
{h:'RAG: o índice não viaja sozinho',
 p:['O Foundry IQ (Azure AI Search) é um serviço de uma região só e não replica índices nem faz failover entre regiões. Para resistir à queda de uma região, você cria um serviço em cada região e mantém os índices sincronizados.','Há um detalhe que pega muita gente: se a consulta usa um vetorizador e o modelo de embedding não responde, a consulta inteira falha, inclusive a híbrida. Não há volta automática para busca só por palavra-chave.','Configure réplicas, a região secundária e o modelo de embedding e veja se a busca sobrevive.'],
 key:'O failover do RAG inclui três coisas: o serviço de busca, o índice sincronizado e o modelo de embedding acessível na região secundária.',
 warn:'Dentro da região, réplicas protegem contra a queda de uma zona: com 2 ou mais, o serviço tenta espalhá-las por zonas. Para ter SLA, são pelo menos 2 réplicas para leitura e 3 para leitura e escrita (no modelo Dedicated).',
 field:['Um time testa o failover do chat e tudo parece certo: o modelo de chat responde na região secundária. Na primeira pergunta com RAG, a busca falha. O índice existia nas duas regiões, mas o vetorizador apontava para um deployment de embedding que só existia na região primária. A correção foi criar o deployment de embedding também na secundária e apontar o índice de lá para ele.'],
 prac:['Para sincronizar: rode os mesmos indexers nas duas regiões a partir de uma fonte replicada, ou faça push dos documentos para os dois serviços. Reserve capacidade na região secundária antes de precisar: restrição de capacidade regional pode impedir criar o serviço na hora da queda.'],
 deep:['Serviço de uma região, sem replicação de índices, falha do vetorizador, réplicas, zonas e SLA: '+SR('confiabilidade do Foundry IQ')+' (verificada em 01/12/2026). O Foundry IQ também não tem backup próprio; a Learn indica amostras de backup e restauração do índice, e manter a fonte dos dados para reconstruí-lo.']},
{h:'Escolha a estratégia: hot/hot, hot/warm ou hot/cold',
 p:['A Learn descreve três estratégias. Hot/hot: as duas regiões ativas, troca em minutos e perda de dados perto de zero, com o maior custo. Hot/warm: a secundária tem o essencial (como os modelos) pronto para subir, com recuperação de 30 minutos a 2 horas. Hot/cold: a secundária tem os recursos criados, mas os modelos e pipelines são implantados na hora, com 2 a 8 horas.','A estratégia pode variar por componente: hot/hot para os deployments de produção e hot/cold para o ambiente de desenvolvimento, por exemplo.','Escolha a estratégia e veja o que você ganha e o que paga.'],
 key:'Comece pelo RTO e pelo RPO que o negócio aceita e escolha a estratégia mais barata que os cumpre. Escreva isso por componente.',
 warn:'Com modelo hospedado em GPU própria, a secundária fria esbarra em capacidade: quota é por região e não garante que a GPU exista na hora. Hot/cold com GPU pode não subir quando a região inteira estiver procurando o mesmo recurso.',
 prac:['Escreva uma linha por componente: estratégia, RTO, RPO, quem dispara a troca e como se volta. Revise junto com o teste trimestral de failover.'],
 deep:['A tabela de estratégias, com RTO, RPO e custo aproximados, está em '+HA('planejamento multirregional')+' (verificada em 01/12/2026). A lição de quota explica por que quota não é capacidade.']}];

const CMP=()=>[[S('Projeto do Foundry','Foundry project'),S('você','you'),S('crie um projeto em cada região','create a project in each region')],
 ['Key Vault','Microsoft',S('use a mesma instância; faz failover sozinho','use the same instance; it fails over on its own')],
 [S('Conta de storage','Storage account'),S('você','you'),S('configure a redundância; o projeto não usa o failover padrão de GRS/GZRS','configure redundancy; the project does not use default GRS/GZRS failover')],
 ['Container Registry',S('você','you'),S('ligue a geo-replicação','turn on geo-replication')],
 ['Application Insights',S('você','you'),S('crie um em cada região','create one in each region')],
 ['Foundry IQ (AI Search)',S('você','you'),S('serviço em cada região e índices sincronizados','a service in each region and synced indexes')]];
const PRI=()=>[[S('Responde normalmente','Responds normally'),0],[S('429 com Retry-After longo','429 with a long Retry-After'),1],[S('Erros 5xx','5xx errors'),2]];
const CB=()=>[[S('Sem circuit breaker','No circuit breaker'),[]],[S('Conta só 5xx','Counts only 5xx'),[2]],[S('Conta 429 e 5xx, aceita Retry-After','Counts 429 and 5xx, accepts Retry-After'),[1,2]]];
const FAIL=()=>[[S('Nada','Nothing'),0],[S('PTU da aplicação (região A)','App PTU (region A)'),1],[S('Região A inteira','All of region A'),2],[S('PTU da aplicação e pool da empresa','App PTU and enterprise pool'),3]];
const NETS=()=>[[S('Público (backbone da Microsoft)','Public (Microsoft backbone)'),S('Front Door + APIM em 2 regiões + recursos de modelo em 2 regiões','Front Door + APIM in 2 regions + model resources in 2 regions')],[S('Privado (rede corporativa)','Private (corporate network)'),S('ExpressRoute resiliente + APIM em 2 regiões + private endpoints em cada região + DNS para a troca','resilient ExpressRoute + APIM in 2 regions + private endpoints in each region + DNS for the switch')]];
const STR=()=>[['Hot/hot',S('minutos','minutes'),S('perto de zero','near zero'),S('o mais alto','highest')],['Hot/warm',S('30 min a 2 h','30 min to 2 h'),S('minutos a horas','minutes to hours'),S('moderado','moderate')],['Hot/cold',S('2 a 8 h','2 to 8 h'),S('horas','hours'),S('o mais baixo','lowest')]];

Lesson({id:'resil',steps,
ctrl:[{k:'cp',t:'s',val:2,opts:()=>CMP().map(o=>o[0]),lab:()=>S('Componente','Component'),on:[0]},
 {k:'dn',t:'c',val:1,lab:()=>S('Região do recurso fora do ar','Resource region down'),on:[1]},
 {k:'sec',t:'c',lab:()=>S('Recurso secundário + gateway','Secondary resource + gateway'),on:[1]},
 {k:'pr',t:'s',val:1,opts:()=>PRI().map(o=>o[0]),lab:()=>S('Backend primário','Primary backend'),on:[2]},
 {k:'cb',t:'s',val:1,opts:()=>CB().map(o=>o[0]),lab:()=>'Circuit breaker',on:[2]},
 {k:'fl',t:'s',val:1,opts:()=>FAIL().map(o=>o[0]),lab:()=>S('O que falhou','What failed'),on:[3]},
 {k:'nt',t:'s',val:0,opts:()=>NETS().map(o=>o[0]),lab:()=>S('Acesso','Access'),on:[4]},
 {k:'gw2',t:'c',val:1,lab:()=>S('Gateway também na região B','Gateway also in region B'),on:[4]},
 {k:'rp',t:'r',min:1,max:4,step:1,val:1,lab:()=>S('Réplicas na região A:','Replicas in region A:'),fmt:v=>v,on:[5]},
 {k:'s2',t:'c',val:1,lab:()=>S('Serviço na região B com índice sincronizado','Service in region B with synced index'),on:[5]},
 {k:'em',t:'c',lab:()=>S('Modelo de embedding também na região B','Embedding model also in region B'),on:[5]},
 {k:'ad',t:'c',lab:()=>S('Região A fora do ar','Region A down'),on:[5]},
 {k:'st',t:'s',val:1,opts:()=>STR().map(o=>o[0]),lab:()=>S('Estratégia','Strategy'),on:[6]},
 {k:'gp',t:'c',lab:()=>S('Modelo hospedado em GPU própria','Model hosted on your own GPUs'),on:[6]}],
scene(i,st){
 const P=(sx,sy)=>[((sx-200)/39+(sy-74)/19.5)/2,((sy-74)/19.5-(sx-200)/39)/2],at=(id,k,sx,sy,l,o)=>{const q=P(sx,sy);return N(id,k,q[0],q[1],l,o)};
 if(i===0){const c=CMP()[st.cp],ms=st.cp===1;
  return{nodes:[at('a','zone',120,150,S('Região A','Region A'),{s:.6}),at('b','zone',300,150,S('Região B','Region B'),{s:.6}),at('c',ms?'lb':'db',210,225,c[0],{s:.45,hl:1})],
   links:[['a','c'],['b','c',ms?0:1]],flows:ms?[F(['a','c','b'],'data','',1200)]:[F(['a','c'],'data','',1200)],
   chips:[[S('Replica','Replicated by'),c[1],ms?'good':'warn'],[S('Como','How'),c[2]]],caption:S('Quem cuida da segunda região?','Who takes care of the second region?')}}
 if(i===1){const dn=st.dn,sc=st.sec,ok=!dn||sc;
  return{nodes:[at('u','app',85,165,S('Aplicação','App'),{s:.5}),...(sc?[at('g','lb',180,165,'Gateway',{s:.45})]:[]),at('a',dn?'bad':'llm',300,110,S('Recurso A (Global)','Resource A (Global)'),{s:.5,tag:dn?S('fora do ar','down'):''}),...(sc?[at('b','llm',300,225,S('Recurso B','Resource B'),{s:.5,hl:dn?1:0})]:[])],
   links:sc?[['u','g'],['g','a',dn?1:0],['g','b']]:[['u','a',dn?1:0]],
   flows:sc?[F(['u','g',dn?'b':'a'],'req','',800)]:(dn?[F(['u','a'],'warn','',900)]:[F(['u','a'],'req','',800)]),
   chips:[[S('Resultado','Result'),ok?S('a aplicação continua respondendo','the app keeps answering'):S('fora do ar: o endpoint não responde','down: the endpoint does not answer'),ok?'good':'bad'],[S('Lembrete','Reminder'),S('roteamento Global não troca o endpoint por você','Global routing does not switch the endpoint for you')]],caption:S('O endpoint do recurso é regional.','The resource endpoint is regional.')}}
 if(i===2){const p=PRI()[st.pr][1],c=CB()[st.cb],trip=c[1].includes(p),toB=p>0&&trip;
  return{nodes:[at('u','user',85,165,S('Clientes','Clients'),{s:.45}),at('g','lb',190,165,'APIM',{s:.55,tag:trip?S('circuito aberto','circuit open'):''}),at('a',p?'bad':'llm',305,110,S('A · prioridade 1','A · priority 1'),{s:.5,tag:p===1?'429':p===2?'5xx':'OK'}),at('b','llm',305,225,S('B · prioridade 2','B · priority 2'),{s:.5,hl:toB?1:0})],
   links:[['u','g'],['g','a',toB?1:0],['g','b',toB?0:1]],flows:[F(['u','g',toB?'b':'a'],toB||!p?'req':'warn','',800)],
   chips:[[S('Tráfego vai para','Traffic goes to'),toB?'B':'A',toB||!p?'good':'bad'],[S('Usuários recebem','Users get'),!p||toB?S('respostas','answers'):p===1?'429':'5xx',!p||toB?'good':'bad'],['Circuit breaker',c[0]]],caption:S('Grupo 2 só recebe quando o grupo 1 inteiro está com o circuito aberto.','Group 2 only gets traffic when all of group 1 has an open circuit.')}}
 if(i===3){const f=FAIL()[st.fl][1],aDown=f===1||f===2||f===3,eDown=f===3,sDown=f===2;
  const tgt=!aDown?'w':!eDown?'e':'s';
  return{nodes:[at('u','app',80,165,S('Aplicação','App'),{s:.45}),at('w',aDown?'bad':'gpu',210,95,S('PTU da aplicação (A)','App PTU (A)'),{s:.45,hl:tgt==='w'?1:0}),at('e',eDown?'bad':'gpu',255,165,S('Pool de PTU da empresa (B)','Enterprise PTU pool (B)'),{s:.45,hl:tgt==='e'?1:0}),at('s',sDown?'bad':'llm',300,235,'Standard (C)',{s:.45,hl:tgt==='s'?1:0})],
   links:[['u','w'],['u','e'],['u','s']],flows:[F(['u',tgt],'req','',800)],
   chips:[[S('Atende','Serving'),tgt==='w'?S('PTU da aplicação','App PTU'):tgt==='e'?S('pool de PTU da empresa','enterprise PTU pool'):'Standard',tgt==='w'?'good':'warn'],[S('Por quê funciona','Why it works'),S('cada camada numa região diferente','each layer in a different region')]],caption:FAIL()[st.fl][0]}}
 if(i===4){const n=NETS()[st.nt],g2=st.gw2;
  return{nodes:[at('f','lb',95,165,st.nt?'ExpressRoute':'Front Door',{s:.5}),at('ga','lb',220,100,S('Gateway A','Gateway A'),{s:.45}),at('gb',g2?'lb':'free',220,230,S('Gateway B','Gateway B'),{s:.45,tag:g2?'':S('não existe','missing')}),at('ma','llm',335,100,S('Modelo A','Model A'),{s:.45}),at('mb','llm',335,230,S('Modelo B','Model B'),{s:.45})],
   links:[['f','ga'],['f','gb',g2?0:1],['ga','ma'],['gb','mb',g2?0:1],['ga','mb',1]],flows:[F(['f','ga','ma'],'req','',900),...(g2?[F(['f','gb','mb'],'req','',1100)]:[])],
   chips:[[S('Precisa existir nas duas regiões','Must exist in both regions'),n[1]],[S('Se a região A cair','If region A goes down'),g2?S('o tráfego segue pela B','traffic continues through B'):S('cai tudo: o gateway era ponto único','everything goes down: the gateway was a single point'),g2?'good':'bad']],caption:n[0]}}
 if(i===5){const rp=st.rp,s2=st.s2,em=st.em,ad=st.ad,ok=ad?(s2&&em):true,zr=rp>=2;
  return{nodes:[at('a',ad?'bad':'db',120,110,S('Busca A','Search A'),{s:.5,tag:rp+' '+S('réplica'+(rp>1?'s':''),'replica'+(rp>1?'s':''))}),at('b',s2?'db':'free',120,225,S('Busca B','Search B'),{s:.5,tag:s2?S('índice sincronizado','synced index'):S('não existe','missing')}),at('q','app',250,165,S('Consulta','Query'),{s:.45}),at('e',ad&&!em?'bad':'llm',345,165,'Embedding',{s:.45,tag:em?S('A e B','A and B'):S('só A','A only')})],
   links:[['q','a',ad?1:0],['q','b',s2?0:1],['q','e']],flows:ok?[F(['q',ad?'b':'a'],'doc','',900),F(['q','e'],'req','',1100)]:[F(['q','e'],'warn','',1000)],
   chips:[[S('Busca','Search'),ok?S('funciona','works'):S('falha (sem volta para palavra-chave)','fails (no keyword fallback)'),ok?'good':'bad'],[S('Na região A','In region A'),zr?S('réplicas espalhadas por zonas','replicas spread across zones'):S('1 réplica: sem redundância de zona','1 replica: no zone redundancy'),zr?'good':'warn'],['SLA',rp>=3?S('leitura e escrita','read and write'):rp===2?S('só leitura','read only'):S('nenhum','none'),rp>=3?'good':rp===2?'warn':'bad']],caption:S('Serviço, índice e embedding nas duas regiões.','Service, index and embedding in both regions.')}}
 const s=STR()[st.st],g=st.gp&&st.st===2;
 return{nodes:[at('a','zone',120,150,S('Região A','Region A'),{s:.6,hl:1}),at('b',g?'bad':st.st===0?'zone':'free',300,150,S('Região B','Region B'),{s:.6,tag:st.st===0?S('ativa','active'):st.st===1?S('essencial pronto','essentials ready'):S('fria','cold')})],
  links:[['a','b',st.st===0?0:1]],flows:st.st===0?[F(['a','b'],'data','',1000),F(['b','a'],'data','',1300)]:[F(['a','b'],'data','',1600)],
  chips:[['RTO',s[1]],['RPO',s[2]],[S('Custo','Cost'),s[3]],...(g?[[S('GPU própria','Your own GPUs'),S('capacidade na hora não é garantida','capacity at that moment is not guaranteed'),'bad']]:[])],caption:s[0]}}});})();
