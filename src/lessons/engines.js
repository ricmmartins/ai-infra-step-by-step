(function(){
// Lição nova (B2). Fontes: Microsoft Learn (managed compute do Foundry: runtimes e templates; KAITO), verificada em 01/12/2026;
// documentação do vLLM (tabela de hardware por formato de quantização), Kurtic et al. (2024) e o aviso de manutenção do TGI.
const L=(path,t)=>"<a class='ref b' href='https://learn.microsoft.com/azure/"+path+"' target='_blank' rel='noopener'>"+t+"</a>";
const X=(url,t)=>"<a class='ref b' href='"+url+"' target='_blank' rel='noopener'>"+t+"</a>";
const MC=t=>L('foundry/concepts/managed-compute-overview',t),KA=t=>L('aks/ai-toolchain-operator',t),VQ=t=>X('https://docs.vllm.ai/en/stable/features/quantization/',t),KU=t=>X('https://arxiv.org/abs/2411.02355',t),TGI=t=>X('https://github.com/huggingface/text-generation-inference',t);
const steps=[
{h:'O engine transforma GPU em tokens',
 p:['Os pesos do modelo são só um arquivo. Quem recebe as requisições, monta os lotes, gerencia o KV cache, divide o modelo entre GPUs e devolve os tokens é o engine de inferência (também chamado de runtime de serving).','Engines diferentes servem cargas diferentes. A Learn, na página do managed compute do Foundry, lista os runtimes que a Microsoft usa e para que serve cada um.','Escolha um runtime e veja para que ele serve.'],
 key:'Escolha o engine pela carga (texto, saída estruturada, embeddings, CPU), não pela popularidade. Na dúvida para LLM de texto, o vLLM é o padrão do Foundry para a maioria dos modelos.',
 warn:'O TGI, da Hugging Face, entrou em modo de manutenção e o repositório foi arquivado em março de 2026; o próprio projeto recomenda vLLM ou SGLang. Não comece projeto novo nele.',
 prac:['Antes de escolher, escreva o tipo de saída (texto livre, JSON com schema, embeddings), a GPU disponível e se você precisa de API compatível com a da OpenAI. Essas três respostas já eliminam a maioria das opções.'],
 deep:['A tabela de runtimes, com "para que serve" e as observações de cada um, está em '+MC('managed compute do Foundry')+' (verificada em 01/12/2026). O aviso de manutenção do TGI está no '+TGI('repositório do projeto')+'. As lições de batching e de prefill e decode explicam as técnicas que os engines implementam.']},
{h:'O que se quantiza: pesos, ativações e KV cache',
 p:['Quantizar é guardar números com menos bits. Dá para fazer isso em três lugares. Só nos pesos (por exemplo, W4A16: pesos em 4 bits, contas em 16) diminui a memória do modelo. Nos pesos e nas ativações (W8A8, em FP8 ou INT8) diminui a memória e também deixa as contas mais baratas, se a GPU tiver suporte. No KV cache, sobra mais memória para contexto e concorrência.','Cada formato tem um custo diferente em qualidade e exige suporte diferente do hardware.','Escolha o formato e veja o que ele reduz.'],
 key:'Quantização só de pesos ajuda quem está apertado de memória. W8A8 ajuda também quem está limitado por compute, mas só em GPU com suporte ao formato.',
 warn:'O nome do arquivo não basta: "FP8" pode ser W8A8 (pesos e ativações) ou só pesos. Confira no model card qual esquema foi usado antes de prometer ganho de desempenho.',
 prac:['Bytes por parâmetro: BF16 e FP16 2, INT8 1 e INT4 0,5 (Infra Pros, cap. 4); FP8 também usa 1 byte. Pesos = parâmetros × bytes. Um 70B em BF16 pesa ~140 GB; em INT4, ~35 GB (conta nossa, só os pesos).'],
 deep:['W4A16 e W8A8 são a notação de pesos e ativações usada por Kurtic et al. ('+KU('2024')+'), que avaliaram esses formatos em modelos Llama 3.1 servidos com vLLM. A lição de multi-GPU traz a tabela completa de precisões do cap. 4 de Infra Pros, inclusive para treino.']},
{h:'Nem toda GPU roda todo formato',
 p:['O ganho de um formato depende de a GPU ter kernels para ele. A tabela de hardware do vLLM é um bom mapa: AWQ e GPTQ (4 bits, só pesos) rodam da Turing em diante; INT8 W8A8 também; FP8 W8A8 só em Ada e Hopper.','No Azure, isso se traduz assim: T4 é Turing, A10 e A100 são Ampere, H100 é Hopper. Um checkpoint FP8 numa A100 pode até carregar, mas sem o ganho de conta em 8 bits.','Combine GPU e formato e veja se há suporte.'],
 key:'Antes de baixar um checkpoint quantizado, confirme que a geração da sua GPU tem kernel para aquele formato no engine e na versão que você usa.',
 warn:'Tabelas de suporte mudam a cada versão do engine. A desta cena é a da documentação estável do vLLM consultada em 01/12/2026; confira a da versão que você roda.',
 field:['Um time troca o checkpoint BF16 de um modelo por um FP8 W8A8, esperando mais throughput nas A100 que já tinha. O modelo carrega e responde, mas o throughput quase não muda. A A100 (Ampere) não tem suporte a FP8 W8A8 no engine: o ganho de memória dos pesos veio, o de compute não. Para ganhar nas duas frentes, o time testou INT8 W8A8, que tem suporte na Ampere, e mediu a qualidade antes de trocar.'],
 prac:['Para cada GPU candidata, anote a arquitetura (Turing, Ampere, Ada, Hopper) e cruze com a tabela do engine. Teste o throughput com o seu prompt típico antes e depois de quantizar: se não melhorou, o kernel não está sendo usado.'],
 deep:['Fonte: tabela "supported hardware" em '+VQ('quantização no vLLM')+' (consultada em 01/12/2026): AWQ ❌ Volta, ✅ Turing a Hopper; GPTQ ✅ Volta a Hopper; Marlin (GPTQ/AWQ/FP8/FP4) ✅ Ampere a Hopper; FP8 W8A8 ✅ só Ada e Hopper; INT8 W8A8 ✅ Turing a Hopper. A arquitetura de cada GPU é da NVIDIA.']},
{h:'Qualidade: quanto se perde',
 p:['Perder bits pode custar qualidade. O tamanho do custo depende do formato, do modelo e da tarefa. Um estudo grande de 2024 (Kurtic et al., modelos Llama 3.1 de 8B a 405B) encontrou: FP8 W8A8 praticamente sem perda em todos os tamanhos; INT8 W8A8 bem ajustado com 1% a 3% de queda; INT4 só nos pesos melhor que o esperado, comparável aos formatos de 8 bits.','São médias de benchmarks. A sua tarefa pode ser a exceção, principalmente com saída estruturada, matemática ou idiomas com pouco dado de treino.','Escolha o formato e veja o que o estudo encontrou.'],
 key:'Use o estudo para escolher o que testar primeiro. Para decidir, rode o seu conjunto de avaliação com o modelo quantizado e compare com o baseline em BF16.',
 warn:'Erro comum: medir só perplexidade ou um benchmark genérico. A queda costuma aparecer em casos específicos da sua tarefa, que só o seu conjunto de avaliação cobre.',
 field:['Um time quantiza para INT4 o modelo que extrai campos de contratos e aprova a mudança porque o benchmark genérico ficou estável. Em produção, a taxa de JSON inválido sobe em contratos longos. O conjunto de avaliação do time não tinha contratos longos. A correção foi incluir esses casos no conjunto e comparar INT4 e INT8 com eles antes de escolher.'],
 prac:['Use o portão de qualidade da lição de avaliação: mesma bateria, baseline em BF16, candidata quantizada e queda máxima aceita definida antes de rodar.'],
 deep:['Fonte: Kurtic et al., "Give Me BF16 or Give Me Death? Accuracy-Performance Trade-Offs in LLM Quantization" ('+KU('arXiv 2411.02355')+'). As conclusões citadas estão no resumo do artigo. Os números valem para os modelos e benchmarks do estudo, não para qualquer modelo.']},
{h:'Latência ou throughput muda a escolha',
 p:['O mesmo estudo mediu desempenho com vLLM e chegou a uma regra prática. Em uso síncrono, com poucas requisições de cada vez e foco em latência, INT4 só nos pesos (W4A16) foi o mais eficiente em custo: o gargalo é ler os pesos da memória. Com continuous batching e muitas requisições simultâneas, W8A8 foi o melhor: o gargalo passa a ser compute.','Isso conversa com a lição de prefill e decode: o decode lê os pesos a cada token, então pesos menores ajudam; com lote grande, a conta pesa mais.','Escolha o padrão de carga e veja o formato a testar primeiro.'],
 key:'Pouca concorrência e latência como meta: teste W4A16 primeiro. Muita concorrência com continuous batching: teste W8A8 primeiro, se a GPU tiver suporte.',
 warn:'Regra prática não substitui teste de carga. Meça TTFT, tokens por segundo e custo por milhão de tokens com o seu tráfego antes e depois.',
 prac:['No teste de carga, varie a concorrência (1, 8, 32, 64 requisições simultâneas, por exemplo) e registre throughput e latência por formato. O formato vencedor pode mudar conforme a concorrência.'],
 deep:['A recomendação por padrão de carga está no resumo de '+KU('Kurtic et al. (2024)')+'. As concorrências do "Na prática" são só um exemplo de roteiro (ilustrativo).']},
{h:'Quanto sobra para o KV cache',
 p:['Quantizar os pesos libera memória que vai para o KV cache: mais contexto ou mais requisições ao mesmo tempo na mesma GPU. Às vezes, a quantização é o que faz o modelo caber numa GPU só, sem tensor parallelism.','Escolha o tamanho do modelo, o formato e a GPU e veja quanto sobra depois dos pesos.'],
 key:'O ganho real da quantização é o que sobra para o KV cache. Se ainda não cabe, a próxima alavanca é dividir o modelo entre GPUs, não quantizar mais.',
 warn:'A conta da cena é um piso: deixa de fora ativações e o que cada engine reserva. Use o estimador da lição de memória de GPU para o caso completo e valide com nvidia-smi sob carga.',
 prac:['Conta nossa: pesos = bilhões de parâmetros × bytes por parâmetro (em GB); livre = memória da GPU × 0,9 − 2 GB de overhead − pesos. O 0,9 e os 2 GB são valores de exemplo, os mesmos da lição de memória de GPU.'],
 deep:['A memória por GPU vem das páginas da Learn usadas no estimador da lição de memória de GPU (A100 80 GB, H100 80 GB, H200 141 GB) e do cap. 3 de Infra Pros (A10 24 GiB). O estimador também calcula o KV cache por modelo real.']},
{h:'No Azure, quem escolhe o engine',
 p:['No managed compute do Foundry, você escolhe um template, e ele fixa o runtime, as GPUs, o contexto e a quantização. A Microsoft constrói, assina e atualiza o contêiner, inclusive com correções de segurança aplicadas em deployments que já estão no ar.','No KAITO, o engine é o vLLM. Em AKS, VM ou Container Apps com imagem própria, a escolha e a atualização do engine e da quantização ficam com o seu time.','Escolha o caminho e veja quem decide o quê.'],
 key:'Quanto mais controle sobre engine e quantização, mais trabalho de atualização e segurança. Pegue esse controle só quando o template pronto não atender.',
 warn:'No managed compute, o template é o único botão de "como o modelo roda": se a combinação de contexto, GPU e quantização que você quer não existe em um template, ela não está disponível ali.',
 prac:['Compare os templates de um modelo no catálogo do Foundry (a Learn mostra o Qwen3-32B com quatro: A100 ou H100, contexto de 40K ou 128K) antes de decidir hospedar o engine você mesmo.'],
 deep:['Templates, runtimes e atualização automática: '+MC('managed compute do Foundry')+'. vLLM no KAITO: '+KA('AI toolchain operator')+'. Ambas verificadas em 01/12/2026. A lição de infraestrutura própria detalha quem opera cada camada no AKS, no Batch e no Container Apps.']}];

const RT=()=>[['vLLM',S('serving de LLM com alto throughput','high-throughput LLM serving'),S('continuous batching, PagedAttention, tensor parallelism, troca de LoRA; padrão para a maioria dos LLMs','continuous batching, PagedAttention, tensor parallelism, LoRA hot-swap; default for most LLMs')],
 ['SGLang',S('saída estruturada','structured output'),S('geração restrita por JSON, regex e gramática, para agentes e uso de tools','JSON, regex and grammar-constrained generation for agents and tool use')],
 ['TensorRT-LLM',S('serving otimizado para NVIDIA','NVIDIA-optimized serving'),S('baixa latência nas famílias de modelo em que ele vence','low latency for model families where it wins')],
 ['NVIDIA NIM',S('microsserviços da NVIDIA','NVIDIA Inference Microservices'),S('backend TensorRT-LLM com API NIM, para modelos publicados pela NVIDIA','TensorRT-LLM backend with the NIM API, for NVIDIA-published models')],
 ['TEI',S('embeddings, rerankers e classificadores','embeddings, rerankers and classifiers'),S('kernels específicos para o caminho de retrieval','accelerator-specific kernels for the retrieval path')],
 ['llama.cpp',S('CPU e GPU pequena','CPU and small GPUs'),S('modelos GGUF quantizados com API compatível com OpenAI','GGUF-quantized models behind an OpenAI-compatible API')]];
const FMT=()=>[['BF16 (W16A16)',2,0,S('nada (referência)','nothing (baseline)'),S('referência de qualidade','quality baseline')],
 ['FP8 W8A8',1,1,S('pesos e conta','weights and compute'),S('praticamente sem perda no estudo','effectively lossless in the study')],
 ['INT8 W8A8',1,1,S('pesos e conta','weights and compute'),S('1% a 3% de queda, bem ajustado','1% to 3% drop, well tuned')],
 ['INT4 W4A16 (AWQ/GPTQ)',.5,0,S('pesos','weights'),S('comparável aos de 8 bits no estudo','comparable to 8-bit in the study')],
 [S('KV cache em FP8','FP8 KV cache'),2,0,S('KV cache','KV cache'),S('meça no seu caso','measure on your case')]];
const ARCH=()=>[['T4','Turing'],['A10','Ampere'],['A100','Ampere'],['H100','Hopper']];
const QF=()=>[['AWQ (INT4)',[1,1,1]],['GPTQ (INT4)',[1,1,1]],['INT8 W8A8',[1,1,1]],['FP8 W8A8',[0,0,1]]];
const ARCHI={Turing:0,Ampere:1,Hopper:2};
const LOADP=()=>[[S('Uma requisição por vez, latência é a meta','One request at a time, latency is the goal'),'W4A16',S('o gargalo é ler os pesos da memória','the bottleneck is reading weights from memory')],[S('Muitas simultâneas, continuous batching','Many concurrent, continuous batching'),'W8A8',S('o gargalo passa a ser compute','the bottleneck becomes compute')],[S('Misto','Mixed'),S('teste os dois','test both'),S('depende do caso, segundo o estudo','depends on the case, per the study')]];
const GM=()=>[['A10 24 GB',24],['A100 80 GB',80],['H100 80 GB',80],['H200 141 GB',141]];
const BY=()=>[['BF16',2],['FP8/INT8',1],['INT4',.5]];
const PATH=()=>[[S('Managed compute do Foundry','Foundry managed compute'),S('o template (runtime, GPU, contexto, quantização)','the template (runtime, GPU, context, quantization)'),'Microsoft',S('você escolhe entre os templates que existem','you pick among the templates that exist')],
 ['KAITO (AKS)',S('o preset do modelo; engine vLLM','the model preset; vLLM engine'),S('add-on do AKS e o seu time','the AKS add-on and your team'),S('versão do add-on uma atrás do KAITO aberto','add-on one release behind open-source KAITO')],
 [S('AKS ou VM com imagem própria','AKS or VM with your own image'),S('tudo: engine, versão, formato, flags','everything: engine, version, format, flags'),S('o seu time','your team'),S('CVEs e upgrades do engine são seus','engine CVEs and upgrades are yours')],
 [S('Container Apps com GPU','Container Apps with GPU'),S('a imagem: engine e formato','the image: engine and format'),S('o seu time (a plataforma cuida do driver)','your team (the platform handles the driver)'),S('modelo cabe numa GPU por réplica','model fits one GPU per replica')]];

Lesson({id:'engines',steps,
ctrl:[{k:'rt',t:'s',val:0,opts:()=>RT().map(o=>o[0]),lab:()=>'Runtime',on:[0]},
 {k:'fm',t:'s',val:3,opts:()=>FMT().map(o=>o[0]),lab:()=>S('Formato','Format'),on:[1]},
 {k:'ga',t:'s',val:2,opts:()=>ARCH().map(o=>o[0]+' ('+o[1]+')'),lab:()=>'GPU',on:[2]},
 {k:'qf',t:'s',val:3,opts:()=>QF().map(o=>o[0]),lab:()=>S('Formato','Format'),on:[2]},
 {k:'fq',t:'s',val:1,opts:()=>FMT().slice(0,4).map(o=>o[0]),lab:()=>S('Formato','Format'),on:[3]},
 {k:'lp',t:'s',val:0,opts:()=>LOADP().map(o=>o[0]),lab:()=>S('Padrão de carga','Load pattern'),on:[4]},
 {k:'pb',t:'r',min:7,max:72,step:1,val:32,lab:()=>S('Parâmetros:','Parameters:'),fmt:v=>v+'B',on:[5]},
 {k:'by',t:'s',val:0,opts:()=>BY().map(o=>o[0]),lab:()=>S('Formato dos pesos','Weight format'),on:[5]},
 {k:'gm',t:'s',val:1,opts:()=>GM().map(o=>o[0]),lab:()=>'GPU',on:[5]},
 {k:'pa',t:'s',val:0,opts:()=>PATH().map(o=>o[0]),lab:()=>S('Caminho','Path'),on:[6]}],
scene(i,st){
 const P=(sx,sy)=>[((sx-200)/39+(sy-74)/19.5)/2,((sy-74)/19.5-(sx-200)/39)/2],at=(id,k,sx,sy,l,o)=>{const q=P(sx,sy);return N(id,k,q[0],q[1],l,o)};
 if(i===0){const r=RT()[st.rt];
  return{nodes:[at('u','user',85,165,S('Requisições','Requests'),{s:.45}),at('e','lb',210,165,r[0],{s:.6,hl:1}),at('g','gpu',330,120,'GPU',{s:.5}),at('w','db',330,220,S('Pesos','Weights'),{s:.45})],
   links:[['u','e'],['e','g'],['w','g']],flows:[F(['u','e','g'],'req','',800),F(['g','e','u'],'ans','',1100)],
   chips:[[S('Use para','Use for'),r[1],'good'],[S('Observações','Notes'),r[2]]],caption:S('Runtimes da página de managed compute da Learn.','Runtimes from the Learn managed compute page.')}}
 if(i===1){const f=FMT()[st.fm],kv=st.fm===4;
  return{nodes:[at('w',f[1]<2?'gpu':'db',110,140,S('Pesos','Weights'),{s:.5,tag:kv?'16 bits':f[1]*8+' bits',hl:!kv&&f[1]<2?1:0}),at('a','tool',210,200,S('Ativações','Activations'),{s:.45,tag:f[2]?'8 bits':'16 bits',hl:f[2]}),at('k','kv',320,140,'KV cache',{s:.5,tag:kv?'8 bits':'16 bits',hl:kv?1:0})],
   links:[['w','a'],['a','k']],flows:[F(['w','a','k'],'data','',1000)],
   chips:[[S('Reduz','Reduces'),f[3],'good'],[S('Qualidade','Quality'),f[4],st.fm===2?'warn':''],[S('Pesos de um 70B','Weights of a 70B'),kv?S('não muda (~140 GB)','unchanged (~140 GB)'):'~'+Math.round(70*f[1])+' GB '+S('(conta nossa)','(our math)')]],caption:f[0]}}
 if(i===2){const a=ARCH()[st.ga],q=QF()[st.qf],ok=q[1][ARCHI[a[1]]];
  return{nodes:[at('c','db',100,165,q[0],{s:.5}),at('e','lb',210,165,'vLLM',{s:.5}),at('g',ok?'gpu':'bad',320,165,a[0],{s:.6,tag:a[1]})],
   links:[['c','e'],['e','g',ok?0:1]],flows:ok?[F(['c','e','g'],'data','',900)]:[F(['c','e'],'data','',900),F(['e','g'],'warn','',1200)],
   chips:[[S('Suporte na tabela do vLLM','Support in the vLLM table'),ok?S('sim','yes'):S('não','no'),ok?'good':'bad'],[S('Arquitetura','Architecture'),a[1]],[S('Se não há suporte','If unsupported'),S('sem ganho de conta; teste outro formato','no compute gain; test another format'),'warn']],caption:a[0]+' · '+q[0]}}
 if(i===3){const f=FMT()[st.fq],lvl=[0,0,1,1][st.fq];
  return{nodes:[at('b','llm',100,115,'BF16',{s:.5,tag:'baseline'}),at('q',lvl?'tool':'llm',100,220,f[0].split(' (')[0],{s:.5}),at('e','lb',300,165,S('Sua avaliação','Your evaluation'),{s:.55,hl:1})],
   links:[['b','e'],['q','e']],flows:[F(['b','e'],'doc','',1000),F(['q','e'],'doc','',1200)],
   chips:[[S('No estudo','In the study'),f[4],lvl?'warn':'good'],[S('Decide','Decides'),S('o seu conjunto de avaliação','your evaluation set'),'good']],caption:S('Kurtic et al. (2024), modelos Llama 3.1.','Kurtic et al. (2024), Llama 3.1 models.')}}
 if(i===4){const l=LOADP()[st.lp],many=st.lp===1;
  return{nodes:[at('u','user',90,165,S('Requisições','Requests'),{s:.45}),at('e','lb',210,165,'vLLM',{s:.55}),at('g','gpu',330,165,'GPU',{s:.6,tag:l[1]})],
   links:[['u','e'],['e','g']],flows:[F(['u','e','g'],'req','',many?500:1500,many?{burst:4}:undefined)],
   chips:[[S('Teste primeiro','Test first'),l[1],'good'],[S('Por quê','Why'),l[2]]],caption:l[0]}}
 if(i===5){const b=BY()[st.by],g=GM()[st.gm],w=Math.round(st.pb*b[1]*10)/10,free=Math.round((g[1]*.9-2-w)*10)/10,ok=free>0;
  return{nodes:[at('w','db',95,165,S('Pesos','Weights'),{s:.5,tag:w+' GB'}),at('g',ok?'gpu':'bad',230,165,g[0],{s:.65,tag:ok?S('cabe','fits'):S('não cabe','does not fit')}),at('k','kv',340,200,'KV cache',{s:.45,hl:ok?1:0,tag:ok?free+' GB':'0 GB'})],
   links:[['w','g'],['g','k',ok?0:1]],flows:[F(['w','g'],'data','',1000)],
   chips:[[S('Pesos','Weights'),w+' GB','' ],[S('Livre para KV cache','Free for KV cache'),ok?free+' GB':S('falta '+(-free)+' GB','short by '+(-free)+' GB'),ok?(free<10?'warn':'good'):'bad'],[S('Conta','Math'),S('conta nossa, piso','our math, a floor')]],caption:st.pb+'B · '+b[0]+' · '+g[0]}}
 const p=PATH()[st.pa];
 return{nodes:[at('a','app',95,165,S('Sua aplicação','Your app'),{s:.5}),at('e','lb',215,165,'Engine',{s:.6,hl:st.pa>=2?1:0,tag:st.pa===0?'Microsoft':st.pa===1?'vLLM':S('seu','yours')}),at('g','gpu',330,165,'GPU',{s:.55})],
  links:[['a','e'],['e','g']],flows:[F(['a','e','g'],'req','',900)],
  chips:[[S('Você escolhe','You choose'),p[1]],[S('Atualiza o engine','Updates the engine'),p[2],st.pa>=2?'warn':'good'],[S('Atenção','Watch out'),p[3],'warn']],caption:p[0]}}});})();
