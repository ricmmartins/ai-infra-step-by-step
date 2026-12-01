(function(){
// Lição nova (B3). Fontes: Microsoft Learn (desempenho e latência do Azure OpenAI, tracing de agentes no Foundry,
// conteúdo sensível em traces, política llm-emit-token-metric do APIM), verificada em 01/12/2026; convenções de GenAI do OpenTelemetry.
const L=(path,t)=>"<a class='ref b' href='https://learn.microsoft.com/azure/"+path+"' target='_blank' rel='noopener'>"+t+"</a>";
const X=(url,t)=>"<a class='ref b' href='"+url+"' target='_blank' rel='noopener'>"+t+"</a>";
const LAT=t=>L('foundry/openai/how-to/latency',t),TR=t=>L('foundry/observability/concepts/trace-agent-concept',t),SEN=t=>L('foundry/observability/how-to/traces-sensitive-content',t),TOK=t=>L('api-management/llm-emit-token-metric-policy',t),OT=t=>X('https://github.com/open-telemetry/semantic-conventions-genai',t);
const steps=[
{h:'Latência sem tokens não diz nada',
 p:['Numa requisição a um LLM, o tempo total depende de quantos tokens o modelo gera. A Learn resume isso numa fórmula: tempo até o último token (TTLT) = tempo até o primeiro token (TTFT) + tempo entre tokens (TBT) × tokens gerados.','Por isso, uma resposta de 5 segundos com 2.000 tokens e outra de 5 segundos com 50 tokens contam histórias opostas. A primeira é normal; a segunda tem algo errado.','Mexa nos três valores e veja o tempo total.'],
 key:'Todo gráfico de latência de LLM precisa ter ao lado o número de tokens gerados. Sem isso, a latência não leva a nenhuma ação.',
 warn:'Erro comum: alertar em latência média sem olhar tokens. Uma mudança no prompt que faz o modelo responder mais longo dispara o alarme sem nada estar quebrado.',
 prac:['Os valores da cena são ilustrativos. Para os seus, use as métricas Time to Response (TTFT), Time Between Tokens (TBT) e Generated Completion Tokens do recurso no Azure Monitor e confira se a fórmula fecha com o Time to Last Byte.'],
 deep:['A fórmula, os nomes das métricas e a frase "latência sem contexto de tokens não é acionável" vêm de '+LAT('desempenho e latência do Azure OpenAI')+' (verificada em 01/12/2026). A lição de prefill e decode explica por que o TTFT depende do prompt e o TBT depende do decode.']},
{h:'Regressão ou só resposta maior?',
 p:['Quando a latência sobe, a Learn sugere um roteiro de dez minutos. Primeiro, coloque o tempo total ao lado dos tokens gerados. Se os dois subiram juntos, é efeito de respostas maiores, não regressão.','Se o tempo subiu e os tokens não, procure pressão de capacidade: utilização do deployment provisionado ou 429 e concorrência no pay-as-you-go. Com streaming, TTFT subindo com prompt estável aponta para utilização; TBT subindo indica deployment sob carga.','Escolha o que você observou e veja o diagnóstico.'],
 key:'Antes de abrir chamado, coloque os valores observados na fórmula. Se ela fecha, a latência está explicada pelos tokens.',
 warn:'Misturar cargas no mesmo deployment piora a latência: chamadas curtas esperam pelas longas no mesmo lote e o cache de prompt perde eficiência. A Learn recomenda deployments separados por carga quando possível.',
 field:['Um time recebe reclamação de lentidão às segundas-feiras. O painel mostra o TTLT p95 dobrando e o time pede mais quota. Ao colocar Generated Completion Tokens no mesmo gráfico, a curva é idêntica: às segundas roda um relatório semanal que gera respostas muito mais longas. Separar o relatório em outro deployment e limitar o max_tokens resolveu sem quota nova.'],
 prac:['Roteiro sem streaming: Time to Last Byte e Generated Completion Tokens, divididos por ModelDeploymentName, no mesmo período. Com streaming: Time to Response, Time Between Tokens e Processed Prompt Tokens. Para capacidade: Provisioned-managed Utilization V2 (PTU) ou Azure OpenAI Requests filtrado por 429.'],
 deep:['O roteiro "avalie sua latência em 10 minutos" e a recomendação de separar cargas estão em '+LAT('desempenho e latência')+' (verificada em 01/12/2026). A lição do Azure OpenAI trata de 429, TPM e PTU em detalhe.']},
{h:'Uma requisição, vários spans',
 p:['Num sistema com RAG e agentes, uma pergunta do usuário vira várias operações: busca de documentos, chamada ao modelo, execução de tool e outra chamada ao modelo. Um trace registra cada operação como um span, com início, fim, tokens e atributos, e mostra quem chamou quem.','No Foundry, o tracing usa as convenções de GenAI do OpenTelemetry e guarda os traces no Application Insights. Ele captura entradas e saídas, uso de tools, consumo de tokens e duração.','Escolha qual etapa está lenta e veja onde o trace aponta.'],
 key:'Métrica diz que está lento; trace diz onde. Ligue o tracing antes de precisar dele.',
 warn:'As convenções de GenAI do OpenTelemetry estão em status Development: nomes de atributos e métricas ainda mudam. Fixe a versão da instrumentação e revise consultas e painéis a cada atualização.',
 prac:['Nomes que você vai ver nos spans: invoke_agent, execute_tool e chat (operação de modelo), com atributos como gen_ai.request.model e contagem de tokens. Use os mesmos nomes de atributo em todos os agentes e tools, como recomenda a Learn, para conseguir consultar tudo junto.'],
 deep:['Tracing no Foundry: GA para agentes de prompt, hospedados e externos; agentes de workflow em Preview ('+TR('tracing de agentes no Foundry')+', verificada em 01/12/2026). O status Development das convenções está na mesma página e no '+OT('repositório das convenções de GenAI')+'. O Application Insights cobra por volume e retenção.']},
{h:'Prompt no log: opt-in, não padrão',
 p:['Prompts, respostas, instruções de sistema e argumentos de tools podem conter dados pessoais e segredos. Pela especificação do OpenTelemetry, capturar esse conteúdo exige opt-in explícito; a variável de ambiente para isso se chama OTEL_INSTRUMENTATION_GENAI_CAPTURE_CONTENT.','No Application Insights, esse conteúdo vai para uma tabela própria, a AppGenAIContent, que pode ser marcada como protegida. Aí só quem tem o papel Privileged Monitoring Data Reader lê o conteúdo; os outros veem o resto do trace.','Ligue a captura, proteja a tabela e veja quem enxerga o quê.'],
 key:'Capture conteúdo só onde ele resolve um problema real, com acesso restrito e retenção definida. O resto do trace (tempos, tokens, erros) já resolve a maior parte dos diagnósticos.',
 warn:'Desde 30/09/2026, o Application Insights grava os valores de conteúdo de GenAI só na AppGenAIContent, para dados novos. Consultas, alertas e workbooks que liam esses valores em AppDependencies, AppTraces ou AppEvents precisam ser atualizados (um opt-out temporário vai até 30/09/2027).',
 prac:['Para proteger: marque a tabela AppGenAIContent como protegida e dê o papel Privileged Monitoring Data Reader, no recurso do Application Insights, só a quem precisa. Teste com um usuário que tem apenas Log Analytics Reader: ele deve ver o trace, mas não o conteúdo.'],
 deep:['Tabela dedicada, papel, datas de migração e a lista de atributos sensíveis: '+SEN('conteúdo sensível em traces')+' (verificada em 01/12/2026); a antecipação da migração usava feature flags de preview. Opt-in e nome da variável de ambiente: '+OT('convenções de GenAI do OpenTelemetry')+'. A Learn também pede para nunca pôr segredos em prompts, argumentos de tools ou atributos.']},
{h:'Tokens por consumidor: quem gastou',
 p:['O Azure Monitor mostra tokens por deployment, mas não por cliente, time ou aplicação. Para isso, um gateway como o API Management pode emitir métricas de tokens com dimensões, pela política llm-emit-token-metric, que envia os números para o Application Insights.','As métricas personalizadas têm limites. O APIM aceita até 5 dimensões por política, 100 valores únicos por dimensão e 1.000 séries ativas por namespace. Passou disso, os dados novos são descartados sem aviso.','Escolha a dimensão e o número de valores e veja se a métrica sobrevive.'],
 key:'Dimensão de métrica é para poucos valores (API, produto, assinatura do APIM). Para algo com milhares de valores, como usuário final, use logs ou traces, não dimensão de métrica.',
 warn:'Com streaming, alguns modelos da OpenAI não mandam a contagem de tokens por padrão: a requisição precisa de include_usage = true. E se o stream for interrompido no meio, a contagem fica errada.',
 prac:['Conta das séries: multiplique o número de valores únicos de cada dimensão. Três dimensões com 10 valores cada dão 1.000 séries, o limite de um namespace. Planeje as dimensões antes de ligar a política.'],
 deep:['Limites, dimensões padrão e o aviso sobre include_usage: '+TOK('política llm-emit-token-metric')+' (verificada em 01/12/2026). A política funciona com APIs no formato OpenAI Chat Completions ou Responses, Anthropic Messages (nos tiers v2) e Google Vertex AI. Contagens de tokens em cache e de raciocínio aparecem como Preview.']},
{h:'Alertas que pegam antes do usuário',
 p:['Um bom conjunto de alertas de LLM cobre quatro coisas: experiência (TTFT e tempo entre tokens), capacidade (429 e utilização), custo (tokens por requisição) e qualidade (nota da avaliação contínua).','Tokens por requisição merecem atenção especial: um salto repentino pode ser um prompt de sistema que cresceu, um agente em loop ou uma resposta que deixou de parar.','Escolha o sintoma e veja qual sinal o pega primeiro.'],
 key:'Alerte em percentis (p95) e em proporção a tokens, não em média de latência. E tenha pelo menos um alerta de qualidade, porque a infra pode estar verde com a resposta ruim.',
 warn:'Os limiares desta cena são ilustrativos. Defina os seus a partir de algumas semanas de histórico do próprio sistema, como a Learn sugere para estimar throughput.',
 prac:['Comece com quatro alertas: Time to Response p95 acima do seu normal; taxa de 429 acima de zero de forma sustentada; tokens de saída por requisição acima do dobro da média; nota da avaliação contínua abaixo do baseline menos a queda aceita.'],
 deep:['Sinais de experiência e capacidade: '+LAT('desempenho e latência')+'. Avaliação contínua e alertas de qualidade: lição de avaliação e qualidade. Métricas de GPU (DCGM) para quem hospeda o modelo: lição de monitoramento com DCGM.']},
{h:'Monte o seu painel',
 p:['Junte as peças num painel por deployment. Na primeira linha, experiência: TTFT e tempo entre tokens. Na segunda, volume: requisições, tokens de entrada e de saída. Na terceira, capacidade: 429 e utilização. Na quarta, custo por requisição e nota de qualidade.','Escolha o tipo de deployment e veja quais painéis fazem sentido.'],
 key:'Um painel de LLM bom responde em um minuto: está lento? por quê (tokens, carga ou capacidade)? quanto custou? a resposta continua boa?',
 warn:'Nem toda métrica existe em todo tipo de deployment. Confira na referência de monitoramento do Azure OpenAI quais métricas o seu tipo publica antes de montar o painel.',
 prac:['Divida tudo por ModelDeploymentName. Ponha latência e tokens sempre lado a lado, no mesmo período. Ligue cada gráfico de qualidade ao ID da execução da avaliação para cruzar com os traces, como a Learn recomenda.'],
 deep:['As métricas por tipo de deployment estão na referência de monitoramento do Azure OpenAI, citada em '+LAT('desempenho e latência')+'. Para modelos que você hospeda (AKS, VMs), as métricas de TTFT e tempo por token vêm do engine ou da instrumentação OpenTelemetry, e as de GPU vêm do DCGM.']}];

const OBS=()=>[[S('Tempo total e tokens subiram juntos','Total time and tokens rose together'),S('respostas maiores: esperado','longer answers: expected'),'good',S('reveja max_tokens e o prompt','review max_tokens and the prompt')],
 [S('Tempo total subiu, tokens iguais','Total time rose, tokens flat'),S('pressão de capacidade','capacity pressure'),'bad',S('PTU: utilização; pay-as-you-go: 429 e concorrência','PTU: utilization; pay-as-you-go: 429s and concurrency')],
 [S('TTFT subiu, prompt do mesmo tamanho','TTFT rose, same prompt size'),S('utilização ou concorrência','utilization or concurrency'),'warn',S('utilização do deployment e requisições simultâneas','deployment utilization and concurrent requests')],
 [S('Tempo entre tokens subiu','Time between tokens rose'),S('deployment sob carga','deployment under load'),'warn',S('carga e separação de workloads','load and workload separation')]];
const SPANS=()=>[[S('Busca (RAG)','Retrieval (RAG)'),'retrieval','db'],['chat','chat','llm'],['execute_tool','execute_tool','tool'],[S('chat (2ª)','chat (2nd)'),'chat','llm']];
const DIMS=()=>[['API ID',S('poucos valores','few values')],[S('Assinatura do APIM','APIM subscription'),S('dezenas de valores','tens of values')],[S('Usuário final','End user'),S('milhares de valores','thousands of values')]];
const SYM=()=>[[S('Usuários dizem que demora para começar','Users say it takes long to start'),S('Time to Response p95','Time to Response p95'),S('experiência','experience')],
 [S('Erros intermitentes em horário de pico','Intermittent errors at peak'),S('taxa de 429','429 rate'),S('capacidade','capacity')],
 [S('Fatura subiu sem mais usuários','Bill rose without more users'),S('tokens de saída por requisição','output tokens per request'),S('custo','cost')],
 [S('Respostas piores, infra verde','Worse answers, infra green'),S('nota da avaliação contínua','continuous evaluation score'),S('qualidade','quality')]];
const DT=()=>[[S('Standard (pay-as-you-go)','Standard (pay-as-you-go)'),S('requisições, tokens, 429 e tempo até o último byte','requests, tokens, 429s and time to last byte'),S('confira se TTFT e TBT existem para o seu tipo','check whether TTFT and TBT exist for your type')],
 [S('Provisionado (PTU)','Provisioned (PTU)'),S('os de Standard + Provisioned-managed Utilization V2','the Standard ones + Provisioned-managed Utilization V2'),S('utilização perto de 100% explica latência','utilization near 100% explains latency')],
 [S('Modelo hospedado por você','Model you host'),S('TTFT e tempo por token do engine + DCGM','engine TTFT and time per token + DCGM'),S('a instrumentação é sua','the instrumentation is yours')]];

Lesson({id:'llmobs',steps,
ctrl:[{k:'tf',t:'r',min:100,max:3000,step:100,val:600,lab:()=>'TTFT:',fmt:v=>v+' ms',on:[0]},
 {k:'tb',t:'r',min:5,max:80,step:5,val:25,lab:()=>S('Tempo entre tokens:','Time between tokens:'),fmt:v=>v+' ms',on:[0]},
 {k:'tk',t:'r',min:50,max:2000,step:50,val:400,lab:()=>S('Tokens gerados:','Tokens generated:'),fmt:v=>v,on:[0]},
 {k:'ob',t:'s',val:0,opts:()=>OBS().map(o=>o[0]),lab:()=>S('O que você observou','What you observed'),on:[1]},
 {k:'sl',t:'s',val:2,opts:()=>SPANS().map(o=>o[0]),lab:()=>S('Etapa lenta','Slow step'),on:[2]},
 {k:'cc',t:'c',lab:()=>S('Captura de conteúdo ligada (opt-in)','Content capture on (opt-in)'),on:[3]},
 {k:'pr',t:'c',val:1,lab:()=>S('Tabela AppGenAIContent protegida','AppGenAIContent table protected'),on:[3]},
 {k:'dm',t:'s',val:1,opts:()=>DIMS().map(o=>o[0]),lab:()=>S('Dimensão','Dimension'),on:[4]},
 {k:'nv',t:'n',min:1,max:5000,val:40,lab:()=>S('Valores únicos:','Unique values:'),on:[4]},
 {k:'sy',t:'s',val:0,opts:()=>SYM().map(o=>o[0]),lab:()=>S('Sintoma','Symptom'),on:[5]},
 {k:'dt',t:'s',val:0,opts:()=>DT().map(o=>o[0]),lab:()=>S('Tipo de deployment','Deployment type'),on:[6]}],
scene(i,st){
 const P=(sx,sy)=>[((sx-200)/39+(sy-74)/19.5)/2,((sy-74)/19.5-(sx-200)/39)/2],at=(id,k,sx,sy,l,o)=>{const q=P(sx,sy);return N(id,k,q[0],q[1],l,o)};
 const fs=ms=>ms>=1000?(Math.round(ms/100)/10).toLocaleString(LANG==='en'?'en-US':'pt-BR')+' s':ms+' ms';
 if(i===0){const gen=st.tb*st.tk,tot=st.tf+gen;
  return{nodes:[at('u','user',85,165,S('Usuário','User'),{s:.45}),at('f','tool',190,120,'TTFT',{s:.45,tag:fs(st.tf)}),at('g','gpu',270,190,S('Geração','Generation'),{s:.55,tag:fs(gen)}),at('t','lb',350,140,'TTLT',{s:.5,tag:fs(tot),hl:1})],
   links:[['u','f'],['f','g'],['g','t']],flows:[F(['u','f','g','t'],'ans','',Math.min(2500,600+st.tb*20))],
   chips:[['TTLT',fs(st.tf)+' + '+st.tb+' ms × '+st.tk+' = '+fs(tot)],[S('Maior parte do tempo','Most of the time'),gen>st.tf?S('geração dos tokens','generating tokens'):S('primeiro token','first token'),gen>st.tf?'warn':''],[S('Valores','Values'),S('ilustrativos','illustrative')]],caption:S('TTLT = TTFT + TBT × tokens gerados','TTLT = TTFT + TBT × tokens generated')}}
 if(i===1){const o=OBS()[st.ob];
  return{nodes:[at('m','lb',95,165,S('Métricas','Metrics'),{s:.55}),at('d',o[2]==='good'?'gpu':o[2]==='bad'?'bad':'kv',300,165,S('Diagnóstico','Diagnosis'),{s:.6,hl:1})],links:[['m','d']],flows:[F(['m','d'],'data','',900)],
   chips:[[S('Diagnóstico','Diagnosis'),o[1],o[2]],[S('Olhe em seguida','Look next at'),o[3]]],caption:o[0]}}
 if(i===2){const sp=SPANS(),ys=[95,140,185,230];
  return{nodes:[at('r','app',90,165,'invoke_agent',{s:.5}),...sp.map((s,k)=>at('s'+k,k===st.sl?'bad':s[2],230+(k%2)*60,ys[k],s[0],{s:.38,hl:k===st.sl?1:0,tag:k===st.sl?S('lento','slow'):''}))],
   links:sp.map((s,k)=>['r','s'+k]),flows:sp.map((s,k)=>F(['r','s'+k],k===st.sl?'warn':'req','',800+k*250)),
   chips:[[S('Span lento','Slow span'),sp[st.sl][0],'bad'],[S('Operação OTel','OTel operation'),sp[st.sl][1]],[S('Onde fica','Where it lives'),'Application Insights']],caption:S('Um trace, quatro spans filhos.','One trace, four child spans.')}}
 if(i===3){const c=st.cc,p=st.pr;
  return{nodes:[at('a','app',90,165,S('Sua aplicação','Your app'),{s:.5}),at('t','db',205,105,'Trace',{s:.45,tag:S('tempos e tokens','times and tokens')}),at('g',c?(p?'kv':'bad'):'free',185,225,'AppGenAIContent',{s:.45,tag:c?(p?S('protegida','protected'):S('aberta','open')):S('vazia','empty')}),at('r','user',345,110,S('Leitor comum','Standard reader'),{s:.4}),at('v','user',345,205,S('Leitor privilegiado','Privileged reader'),{s:.4})],
   links:[['a','t'],['a','g',c?0:1],['t','r'],['g','v',c?0:1],['g','r',c&&!p?0:1]],flows:[F(['a','t','r'],'data','',1000),...(c?[F(['a','g','v'],'doc','',1300)]:[]),...(c&&!p?[F(['g','r'],'warn','',1500)]:[])],
   chips:[[S('Conteúdo capturado','Content captured'),c?S('sim (opt-in)','yes (opt-in)'):S('não (padrão)','no (default)'),c?'warn':'good'],[S('Leitor comum vê o conteúdo','Standard reader sees content'),c&&!p?S('sim','yes'):S('não','no'),c&&!p?'bad':'good']],caption:S('Conteúdo sensível numa tabela à parte.','Sensitive content in a separate table.')}}
 if(i===4){const d=DIMS()[st.dm],n=st.nv,ok=n<=100;
  return{nodes:[at('c','user',85,165,S('Consumidores','Consumers'),{s:.45}),at('g','lb',200,165,'APIM',{s:.55}),at('m','llm',300,110,S('Modelo','Model'),{s:.45}),at('i',ok?'db':'bad',320,215,'App Insights',{s:.5,tag:ok?n+' '+S('valores','values'):S('descartado','discarded')})],
   links:[['c','g'],['g','m'],['g','i',ok?0:1]],flows:[F(['c','g','m'],'req','',800),F(['g','i'],ok?'data':'warn','',1100)],
   chips:[[S('Dimensão','Dimension'),d[0]+' · '+d[1]],[S('Limite por dimensão','Limit per dimension'),S('100 valores únicos','100 unique values')],[S('Resultado','Result'),ok?S('métrica registrada','metric recorded'):S('valores novos descartados sem aviso','new values silently discarded'),ok?'good':'bad']],caption:S('Dimensão de métrica é para poucos valores.','Metric dimensions are for few values.')}}
 if(i===5){const s=SYM()[st.sy];
  return{nodes:[at('p','gpu',95,165,S('Produção','Production'),{s:.55}),at('a','bad',300,165,S('Alerta','Alert'),{s:.5,tag:s[2]})],links:[['p','a']],flows:[F(['p','a'],'warn','',1000)],
   chips:[[S('Sinal que pega primeiro','Signal that catches it first'),s[1],'good'],[S('Família','Family'),s[2]],[S('Limiar','Threshold'),S('do seu histórico (ilustrativo aqui)','from your own history (illustrative here)'),'warn']],caption:s[0]}}
 const d=DT()[st.dt];
 return{nodes:[at('d','llm',95,165,'Deployment',{s:.55}),at('b','lb',300,165,S('Painel','Dashboard'),{s:.6,hl:1})],links:[['d','b']],flows:[F(['d','b'],'data','',900)],
  chips:[[S('Métricas principais','Key metrics'),d[1],'good'],[S('Atenção','Watch out'),d[2],'warn']],caption:d[0]}}});})();
