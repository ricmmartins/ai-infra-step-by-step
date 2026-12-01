// Motor do curso. Cada lição chama reg({id, steps, mount(stage), update(i)}). Textos em inglês ficam em en.js (EN[id] = steps).
const MODS=[['Fundamentos','Foundations'],['Compute e GPU','Compute and GPU'],['Inferência','Inference'],['Operação','Operations'],['Arquitetura Azure','Azure architecture'],['Encerramento','Wrap-up']];
const PLAN=[
['why',0,'Por que AI é diferente','Why AI is different'],['modes',0,'Treino, inferência e agentes','Training, inference and agents'],['data',0,'Dados e I/O','Data and I/O'],['where',0,'Onde cada coisa vive no Azure','Where everything lives on Azure'],
['gpumem',1,'Memória de GPU e OOM','GPU memory and OOM'],['vmfam',1,'Famílias de VM, NVLink e InfiniBand','VM families, NVLink and InfiniBand'],['multigpu',1,'Multi-GPU e precisão','Multi-GPU and precision'],
['prefill',2,'Prefill vs decode','Prefill vs decode'],['batching',2,'Batching e PagedAttention','Batching and PagedAttention'],['rag',2,'RAG','RAG'],['agents',2,'Agentes e amplificação de custo','Agents and cost amplification'],
['deploy',3,'Tipos de deployment e residência','Deployment types and residency'],['aoai',3,'Azure OpenAI: 429, TPM e PTU','Azure OpenAI: 429, TPM and PTU'],['dcgm',3,'Monitoramento com DCGM','Monitoring with DCGM'],['finops',3,'Custo e FinOps','Cost and FinOps'],['trouble',3,'Troubleshooting','Troubleshooting'],
['hybrid',4,'Híbrido e roteamento','Hybrid and routing'],['landing',4,'Landing zones, segurança e decisão','Landing zones, security and decisions'],['closing',5,'Fechamento e próximos passos','Wrap-up and next steps']];
const SV=d=>'<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+d+'</svg>';
const IC={clock:SV('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),coin:SV('<circle cx="12" cy="12" r="9"/><path d="M14.5 9.5c-.5-1-1.5-1.5-2.5-1.5-1.5 0-2.5.8-2.5 2s1 1.7 2.5 2 2.5.8 2.5 2-1 2-2.5 2c-1 0-2-.5-2.5-1.5M12 6v2m0 8v2"/>'),target:SV('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>'),layers:SV('<path d="M12 3l9 5-9 5-9-5 9-5z"/><path d="M3 13l9 5 9-5"/>'),zap:SV('<path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z"/>'),chip:SV('<rect x="6" y="6" width="12" height="12" rx="2"/><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"/>'),network:SV('<rect x="9" y="3" width="6" height="5" rx="1"/><rect x="3" y="16" width="6" height="5" rx="1"/><rect x="15" y="16" width="6" height="5" rx="1"/><path d="M12 8v4M6 16v-4h12v4"/>'),file:SV('<path d="M14 3H7a2 2 0 00-2 2v14a2 2 0 002 2h10a2 2 0 002-2V8l-5-5z"/><path d="M14 3v5h5"/>'),book:SV('<path d="M4 5a2 2 0 012-2h13v16H6a2 2 0 00-2 2V5z"/><path d="M4 21h15"/>'),alert:SV('<path d="M12 3l10 18H2L12 3z"/><path d="M12 10v5m0 3h.01"/>'),server:SV('<rect x="3" y="4" width="18" height="7" rx="2"/><rect x="3" y="13" width="18" height="7" rx="2"/><path d="M7 7.5h.01M7 16.5h.01"/>'),gauge:SV('<path d="M4 16a8 8 0 1116 0"/><path d="M12 16l4-5"/>'),db:SV('<ellipse cx="12" cy="6" rx="8" ry="3"/><path d="M4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6"/><path d="M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>'),check:SV('<circle cx="12" cy="12" r="9"/><path d="M8 12l3 3 5-6"/>'),user:SV('<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0116 0"/>'),dot:SV('<circle cx="12" cy="12" r="3"/>'),bars:SV('<path d="M5 20v-4M10 20v-8M15 20v-12M20 20V4"/>'),list:SV('<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>'),replay:SV('<path d="M3 12a9 9 0 109-9 9 9 0 00-6.7 3L3 8"/><path d="M3 3v5h5"/>'),pause:SV('<rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/>'),play:SV('<path d="M7 4l13 8-13 8V4z"/>'),full:SV('<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>'),left:SV('<path d="M19 12H5M11 6l-6 6 6 6"/>'),right:SV('<path d="M5 12h14M13 6l6 6-6 6"/>')};
const ICMAP=[[/fresc|fresh/,'replay'],[/interconex|interconnect/,'network'],[/lat|tempo|time|ttft|dura/,'clock'],[/cust|cost|pre[cç]o|fatur/,'coin'],[/preci|qualid/,'target'],[/complex|passos|steps/,'layers'],[/token|chamad|calls|requis|request|execu/,'zap'],[/mem|vram|peso|weight|kv|runtime|livre|free|estouro|overflow|otimiz|gradient|ativ|param|bytes|hbm/,'chip'],[/rede|network|banda|vaz|nvlink|infiniband|throughput/,'network'],[/fonte|source|doc/,'file'],[/conhec|knowledge/,'book'],[/risc|risk|blast|idempot|aprova|approval|sla|limite|limit/,'alert'],[/storage|disco|blob|dado|data|nvme/,'db'],[/gpu|util|carga|load|compute|decode|prefill/,'gauge'],[/recomend|resultado|foco|focus|veredito|verdict|cabe|fits/,'check'],[/usu|user|agent|objetivo|goal|percebe|planeja|age|repete/,'user'],[/hosped|hosting|server|cluster|mod[oe]|n[oó]s/,'server']];
const ico=(l,c)=>IC[c||(ICMAP.find(m=>m[0].test((l||'').toLowerCase()))||[0,'dot'])[1]]||IC.dot;
const REPO='ricmmartins/ai-infra-step-by-step';
const LV=[['Iniciante','Beginner'],['Intermediário','Intermediate'],['Avançado','Advanced']];
const META={why:[6,0],modes:[6,0],data:[6,1],where:[9,0],gpumem:[7,0],vmfam:[6,1],multigpu:[6,1],prefill:[5,1],batching:[6,1],rag:[6,1],agents:[7,1],deploy:[8,1],aoai:[9,2],dcgm:[5,2],finops:[7,1],trouble:[13,2],hybrid:[4,2],landing:[7,2],closing:[5,0]};
const SUB={why:['Compare uma aplicação tradicional com um workload de AI e monte o modelo mental.','Compare a traditional app with an AI workload and build the mental model.'],modes:['Training, inference e agents: três cargas, três arquiteturas.','Training, inference and agents: three workloads, three architectures.'],data:['Siga o dado até a GPU e descubra por que ela fica esperando.','Follow the data to the GPU and find out why it sits waiting.'],where:['Quem opera o quê: as quatro camadas de AI no Azure, a hierarquia de recursos e um seletor para escolher por onde começar.','Who runs what: the four AI layers on Azure, the resource hierarchy and a selector to pick where to start.'],gpumem:['Veja a VRAM encher, passo a passo, até o CUDA out of memory.','Watch VRAM fill up, step by step, until CUDA out of memory.'],vmfam:['Scale-up com NVLink, scale-out com InfiniBand e as famílias de VM do Azure.','Scale-up with NVLink, scale-out with InfiniBand and Azure VM families.'],multigpu:['Precisão, memória de treino e paralelismo conforme o tamanho do modelo.','Precision, training memory and parallelism by model size.'],prefill:['Descubra onde o tempo de uma resposta realmente vai.','Find out where the time of a response really goes.'],batching:['Batching contínuo e PagedAttention: mais requisições na mesma GPU.','Continuous batching and PagedAttention: more requests on the same GPU.'],rag:['Do fluxo básico ao Graph RAG: o que cada padrão custa e entrega.','From the basic flow to Graph RAG: what each pattern costs and delivers.'],agents:['O loop do agent multiplicando chamadas, tokens e latência.','The agent loop multiplying calls, tokens and latency.'],deploy:['Onde o dado fica, onde a inference roda e como escolher entre Global, Data Zone, Standard, Provisioned e Batch.','Where data lives, where inference runs, and how to choose between Global, Data Zone, Standard, Provisioned and Batch.'],aoai:['Throttling, TPM, PTU e a história do 429 storm.','Throttling, TPM, PTU and the story of the 429 storm.'],dcgm:['As seis dimensões de observabilidade de AI.','The six dimensions of AI observability.'],finops:['Spot, PTU e custo por modo, com um simulador.','Spot, PTU and cost per mode, with a simulator.'],trouble:['Diagnostique: driver caiu, pod preso em Pending, latência alta.','Diagnose: driver down, pod stuck in Pending, high latency.'],hybrid:['Open weights e modelo gerenciado, com o router como fronteira.','Open weights and managed models, with the router as the boundary.'],landing:['Camadas de governança e as matrizes de decisão.','Governance layers and the decision matrices.'],closing:['O que levar do guia e onde continuar: os dois livros, as quatro perguntas e como contribuir.','What to take from the guide and where to continue: the two books, the four questions and how to contribute.']};
const UI={
pt:{report:'Reportar erro neste passo',pricenote:'Preços copiados dos livros-base, com os valores da época em que foram escritos, em USD e aproximados. Não foram conferidos ao vivo: confirme no Azure Pricing Calculator antes de decidir.',src:'Fontes deste passo',base:'Base da lição',ours:'Conta nossa, mostrada no texto',illus:'Valores ilustrativos ou estimativas, rotulados no texto',rev:'Atualizado em',svc:'Status dos serviços citados',verified:'Status verificado na Microsoft Learn em',gadef:'GA = a página da Learn não tem selo de Preview.',field:'Cenário de campo (ilustrativo)',prac:'Na prática',deep:'Aprofundar',lesson:'Lição',of:'de',step:'Passo',steps:'passos',inlesson:'Nesta lição',nextS:'Próximo',title:'AI Infra passo a passo',prev:'Voltar',next:'Avançar',prevL:'Lição anterior',nextL:'Próxima lição',search:'Buscar lições e conceitos…',none:'Nada encontrado.',soon:'em breve',prog:'Progresso',pick:'Lições',
credit:'Inspirado no curso <a href="https://designed-to-scale.vercel.app/" rel="noopener">System Design</a>, de Dilum Sanjaya. Conteúdo baseado em <a href="https://github.com/ricmmartins/ai-for-infra-pros" rel="noopener">AI for Infra Pros</a> e <a href="https://github.com/ricmmartins/ai-infrastructure-for-architects" rel="noopener">AI for Architects</a>.'},
en:{report:'Report an error in this step',pricenote:'Prices copied from the source books, at the values of when they were written, in USD and approximate. They were not checked live: confirm in the Azure Pricing Calculator before deciding.',src:'Sources for this step',base:'Lesson base',ours:'Our math, shown in the text',illus:'Illustrative values or estimates, labeled in the text',rev:'Updated',svc:'Status of the services cited',verified:'Status checked on Microsoft Learn on',gadef:'GA = the Learn page carries no Preview label.',field:'Field scenario (illustrative)',prac:'In practice',deep:'Go deeper',lesson:'Lesson',of:'of',step:'Step',steps:'steps',inlesson:'In this lesson',nextS:'Next',title:'AI Infra step by step',prev:'Back',next:'Next',prevL:'Previous lesson',nextL:'Next lesson',search:'Search lessons and concepts…',none:'Nothing found.',soon:'coming soon',prog:'Progress',pick:'Lessons',
credit:'Inspired by the <a href="https://designed-to-scale.vercel.app/" rel="noopener">System Design</a> course by Dilum Sanjaya. Content based on <a href="https://github.com/ricmmartins/ai-for-infra-pros" rel="noopener">AI for Infra Pros</a> and <a href="https://github.com/ricmmartins/ai-infrastructure-for-architects" rel="noopener">AI for Architects</a>.'}};
const PRICED=s=>/(US\$ ?|\$)\d/.test([].concat(s.p||[],s.key||'',s.warn||'',s.field||[],s.prac||[],s.deep||[]).join(' '));
const REPORT=s=>{if(!cur)return'';const w=cur.id+' / '+(idx+1)+' ('+LANG.toUpperCase()+') '+s.h,u='https://github.com/'+REPO+'/issues/new?template=erro-no-conteudo.yml&title='+encodeURIComponent('[erro] '+w)+'&onde='+encodeURIComponent(w+' | '+location.href);return'<p class="report"><a href="'+u+'" target="_blank" rel="noopener">'+U('report')+'</a></p>'};
const BOOK={arch:['AI Infrastructure for Architects','ricmmartins/ai-infrastructure-for-architects','chapters/',['01-por-que-ai-e-diferente','02-training-vs-inference-vs-agents','03-compute-memoria-conectividade','04-inference-em-escala','05-rag-retrieval-architectures','06-agents-sistemas-agentic','07-open-weights-ai-local','08-microsoft-foundry-agentes','09-compute-patterns-azure','10-networking-storage-data','11-landing-zones-governanca','12-cost-finops-observabilidade','13-security-privacy-compliance','14-hybrid-multi-pattern','15-case-studies','16-decision-matrices-checklists','17-glossario-visual']],infra:['AI for Infra Pros','ricmmartins/ai-for-infra-pros','docs/chapters/',['01-introduction','02-data','03-compute','04-gpu-deep-dive','05-iac','06-mlops','07-monitoring','08-security','09-cost-engineering','10-platform-ops','11-azure-openai','12-troubleshooting','13-ai-use-cases','14-adoption-framework','15-visual-glossary']]};
const BOOKOF={closing:'arch',why:'arch',modes:'arch',gpumem:'arch',vmfam:'arch',prefill:'arch',batching:'arch',rag:'arch',agents:'arch',hybrid:'arch',landing:'arch',data:'infra',multigpu:'infra',dcgm:'infra',finops:'infra',aoai:'infra',trouble:'infra'};
const CHREF=/(?:\b(Architects|Infra)\s+)?\b(cap\.|cap[íi]tulo|ch\.|chapter)\s?(\d{1,2})\b(\s+(?:de|do|of|in)\s+(?:AI for |AI Infrastructure for )?(Architects|Infra)\b)?/gi;
const LINKREFS=(html,lid)=>html.split(/(<[^>]+>)/).map(t=>t[0]==='<'?t:t.replace(CHREF,(m,pre,w,n,o,suf)=>{const who=pre||suf;const b=BOOK[who?(/^arch/i.test(who)?'arch':'infra'):(BOOKOF[lid]||'arch')],f=b[3][n-1];return f?'<a class="ref" href="https://github.com/'+b[1]+'/blob/HEAD/'+b[2]+f+'.md" target="_blank" rel="noopener" title="'+b[0]+' · '+f+'.md">'+m+'</a>':m})).join('');
// Credibilidade. REV: data da última revisão de cada lição (atualize ao mudar a lição).
// SVC: serviços citados por passo (índice 0-based), com status verificado na Microsoft Learn em VERIF.
// Status: ga = a página da Learn não tem selo de Preview; mixed = GA com partes em Preview; preview; cur = tamanho de VM sem fim de vida anunciado; retired.
const VERIF='2026-11-30';
const REV={deploy:'2026-11-30',where:'2026-11-30',why:'2026-11-30',modes:'2026-11-30',data:'2026-11-30',gpumem:'2026-11-30',vmfam:'2026-11-30',multigpu:'2026-11-30',prefill:'2026-11-30',batching:'2026-11-30',rag:'2026-11-30',agents:'2026-11-30',aoai:'2026-11-30',dcgm:'2026-11-30',finops:'2026-11-30',trouble:'2026-11-30',hybrid:'2026-11-30',landing:'2026-11-30',closing:'2026-11-30'};
const LRN='https://learn.microsoft.com/azure/';
const ARTN={4569066:[1,'AI on Azure 101'],4569083:[2,'Models as a service'],4569086:[3,'Platforms for apps and agents'],4569087:[4,'Managed ML'],4569089:[5,'When you own the infrastructure']};
const BASEOF={deploy:['Microsoft Learn: tipos de deployment do Foundry (verificado em 30/11/2026), com contexto da série AI on Azure e do cap. 11 do AI for Infra Pros','Microsoft Learn: Foundry deployment types (checked November 30, 2026), with background from the AI on Azure series and AI for Infra Pros ch. 11','https://learn.microsoft.com/azure/ai-foundry/foundry-models/concepts/deployment-types'],where:['Série AI on Azure (Ricardo Martins, Microsoft Community Hub, 30/10/2026), reconferida na Microsoft Learn','AI on Azure series (Ricardo Martins, Microsoft Community Hub, October 30, 2026), rechecked on Microsoft Learn','https://techcommunity.microsoft.com/blog/startupsatmicrosoftblog/ai-on-azure-101-training-fine-tuning-inference-and-where-everything-lives/4569066']};
const SV_={blob:['Azure Blob Storage','ga','storage/common/scalability-targets-standard-account'],bf2:['BlobFuse2','ga','storage/blobs/blobfuse2-what-is'],
 h100:['ND H100 v5','cur','virtual-machines/sizes/gpu-accelerated/ndh100v5-series'],gb200:['ND GB200 v6','cur','virtual-machines/sizes/gpu-accelerated/nd-gb200-v6-series'],gb300:['ND GB300 v6','cur','virtual-machines/sizes/gpu-accelerated/nd-gb300-v6-series'],
 fams:['NC T4 v3, ND A100 v4, ND H100 v5, NV A10 v5','cur','virtual-machines/sizes/lifecycle/end-of-life-sizes-list'],
 aksgpu:[['AKS: node pools com GPU','AKS: GPU node pools'],'ga','aks/use-nvidia-gpu'],aksmgpu:[['AKS: node pools de GPU gerenciados (driver, device plugin, DCGM)','AKS: managed GPU node pools (driver, device plugin, DCGM)'],'ga','aks/aks-managed-gpu-nodes'],
 dcgm:[['Métricas DCGM no Azure Managed Prometheus','DCGM metrics in Azure Managed Prometheus'],'ga','aks/monitor-gpu-metrics'],
 deploy:[['Tipos de deployment (Foundry Models)','Deployment types (Foundry Models)'],'ga','ai-foundry/foundry-models/concepts/deployment-types'],ptu:['Provisioned throughput (PTU)','ga','ai-foundry/openai/concepts/provisioned-throughput'],
 spill:['Spillover (PTU → Standard)','ga','ai-foundry/openai/how-to/spillover-traffic-management'],cache:['Prompt caching','ga','ai-foundry/openai/how-to/prompt-caching'],batchapi:['Global Batch / Data Zone Batch','ga','ai-foundry/foundry-models/concepts/deployment-types'],
 sem:[['Azure AI Search: semantic ranker (query rewrite em Preview)','Azure AI Search: semantic ranker (query rewrite in Preview)'],'mixed','search/semantic-search-overview'],
 agentic:[['Azure AI Search: agentic retrieval','Azure AI Search: agentic retrieval'],'mixed','search/agentic-retrieval-overview'],
 cc:['Azure CycleCloud','ga','cyclecloud/overview'],batch:['Azure Batch','ga','batch/batch-technical-overview'],spot:['Azure Spot Virtual Machines','ga','virtual-machines/spot-vms'],
 drv:['NVIDIA GPU Driver Extension (Linux)','ga','virtual-machines/extensions/hpccompute-gpu-linux'],
 mc:[['Managed compute do Foundry (adaptadores LoRA em Preview)','Foundry managed compute (LoRA adapters in Preview)'],'mixed','foundry/concepts/managed-compute-overview'],fw:[['Fireworks on Foundry (LoRA em Preview)','Fireworks on Foundry (LoRA in Preview)'],'mixed','foundry/how-to/fireworks/enable-fireworks-models'],
 agentsvc:[['Foundry Agent Service (alguns recursos em Preview)','Foundry Agent Service (some features in Preview)'],'mixed','foundry/agents/overview'],maf:[['Microsoft Agent Framework (Go em preview)','Microsoft Agent Framework (Go in preview)'],'mixed','https://learn.microsoft.com/agent-framework/overview/'],
 pflow:[['Prompt flow: aposentadoria em 20/04/2027','Prompt flow: retires April 20, 2027'],'eol','machine-learning/overview-what-is-azure-machine-learning'],aml:['Azure Machine Learning','ga','machine-learning/overview-what-is-azure-machine-learning'],
 ft:[['Treino no Foundry (treino programado em Preview)','Training in Foundry (programmed training in Preview)'],'mixed','foundry/fine-tuning/overview'],arch:[['Foundry: recurso e projetos','Foundry: resource and projects'],'ga','foundry/concepts/architecture'],
 aca:[['Container Apps: GPUs sem servidor (modelos do Foundry nelas em Preview)','Container Apps: serverless GPUs (Foundry models on them in Preview)'],'mixed','container-apps/gpu-serverless-overview'],anys:[['Anyscale on Azure (alguns recursos em Preview)','Anyscale on Azure (some features in Preview)'],'mixed','anyscale-on-azure/overview'],
 dbx:['Azure Databricks: machine learning','ga','databricks/machine-learning/'],fab:['Fabric Data Science','ga','https://learn.microsoft.com/fabric/data-science/data-science-overview'],resv:[['Reserva de capacidade sob demanda','On-demand capacity reservation'],'ga','virtual-machines/capacity-reservation-overview']};
const SVC={deploy:{0:['deploy'],1:['deploy','arch'],2:['deploy','ptu','batchapi'],3:['ptu','spill'],4:['cache','ft','mc','fw'],5:['deploy','ptu','batchapi']},where:{0:['deploy','fw'],1:['mc','agentsvc','maf','pflow','anys','aca'],2:['ft','aml'],3:['arch'],4:['deploy','batchapi','mc','aml'],5:['deploy','ptu','batchapi','mc','fw','aca','aml','ft','dbx','fab','aksgpu','cc','batch']},data:{3:['blob','bf2'],5:['bf2']},vmfam:{1:['h100','gb200','gb300'],3:['fams','gb200','gb300'],5:['aksgpu']},
 aoai:{3:['deploy','ptu'],6:['spill','ptu'],7:['cache','batchapi']},dcgm:{2:['aksmgpu','dcgm']},finops:{2:['spot'],4:['ptu']},
 rag:{3:['sem'],4:['agentic']},landing:{5:['cc','batch']},trouble:{1:['drv'],2:['aksgpu'],9:['bf2']}};
const SVU=v=>/^https?:/.test(v[2])?v[2]:LRN+v[2];
const ST={ga:['GA','GA'],cur:['Disponível, sem fim de vida anunciado','Available, no end of life announced'],mixed:['GA, com partes em Preview','GA, with parts in Preview'],preview:['Preview: sem SLA, não use em produção','Preview: no SLA, not for production'],retired:['Retirado','Retired'],eol:['Aposentadoria anunciada','Retirement announced']};
const fmtD=d=>{const[y,m,dd]=d.split('-');return LANG==='en'?new Date(Date.UTC(+y,+m-1,+dd)).toLocaleDateString('en-US',{year:'numeric',month:'long',day:'numeric',timeZone:'UTC'}):dd+'/'+m+'/'+y};
const ESC=t=>String(t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
const SVCB=(lid,i)=>{const ks=(SVC[lid]||{})[i];if(!ks)return'';const en=LANG==='en'?1:0;
 return'<div class="svc"><b>'+U('svc')+'</b><ul>'+ks.map(k=>{const v=SV_[k],nm=Array.isArray(v[0])?v[0][en]:v[0];return'<li><a href="'+SVU(v)+'" target="_blank" rel="noopener">'+ESC(nm)+'</a> <span class="st st-'+v[1]+'">'+ST[v[1]][en]+'</span></li>'}).join('')+'</ul><p class="vd">'+U('verified')+' '+fmtD(VERIF)+'. '+U('gadef')+'</p></div>'};
const SRCL=(s,lid)=>{const txt=[].concat(s.h,s.p||[],s.key||'',s.warn||'',s.field||[],s.prac||[],s.deep||[]).join(' '),out=[],seen=new Set(),add=(lab,url)=>{const k=url||lab;if(!seen.has(k)){seen.add(k);out.push([lab,url])}};
 const plain=txt.replace(/<[^>]+>/g,' ');
 for(const m of plain.matchAll(new RegExp(CHREF.source,'gi'))){const who=m[1]||m[5],bk=who?(/^arch/i.test(who)?'arch':'infra'):(BOOKOF[lid]||'arch'),b=BOOK[bk],n=+m[3],f=b[3][n-1];if(f)add(b[0]+' · '+(LANG==='en'?'ch. ':'cap. ')+n,'https://github.com/'+b[1]+'/blob/HEAD/'+b[2]+f+'.md')}
 for(const m of txt.matchAll(/<a [^>]*href=['"]([^'"]+)['"][^>]*>([^<]*)<\/a>/g)){if(/learn\.microsoft\.com/.test(m[1]))add('Microsoft Learn · '+m[1].replace(/^https:\/\/learn\.microsoft\.com\/(en-us\/)?azure\//,'').replace(/[?#].*$/,''),m[1]);else if(/techcommunity\.microsoft\.com/.test(m[1])){const n=ARTN[(m[1].match(/(\d+)$/)||[])[1]];add((LANG==='en'?'AI on Azure series · Part ':'Série AI on Azure · Parte ')+(n?n[0]+': '+n[1]:m[2]),m[1])}}
 ((SVC[lid]||{})[STEPS(LESSONS[lid]).indexOf(s)]||[]).forEach(k=>add('Microsoft Learn · '+SVU(SV_[k]).replace(/^https:\/\/learn\.microsoft\.com\/(azure\/)?/,''),SVU(SV_[k])));
 if(/conta nossa|our math|our calculation|cálculo é nosso|calculation is ours|interpolação linear nossa|our own linear interpolation/i.test(plain))add(U('ours'));
 if(/ilustrativ|illustrative|didátic|didactic|estimativa|\bestimate/i.test(plain))add(U('illus'));
 if(BASEOF[lid]){const x=BASEOF[lid];add(U('base')+': '+x[LANG==='en'?1:0],x[2])}else{const b=BOOK[BOOKOF[lid]||'arch'];add(U('base')+': '+b[0],'https://github.com/'+b[1])}
 return out};
const SRCB=(s,lid)=>{const l=SRCL(s,lid);return'<details class="src"><summary>'+U('src')+' ('+l.length+')</summary><ul>'+l.map(([t,u])=>'<li>'+(u?'<a href="'+u+'" target="_blank" rel="noopener">'+ESC(t)+'</a>':ESC(t))+'</li>').join('')+'</ul></details>'};
const LESSONS={},EN={};let cur=null,idx=0;
const $=s=>document.querySelector(s);
const ld=(k,d)=>{try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}};
const sv=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
let LANG=ld('aiv-lang',null)||((navigator.language||'').startsWith('pt')?'pt':'en');
const S=(pt,en)=>LANG==='en'?en:pt;
const U=k=>UI[LANG][k];
const reg=l=>{LESSONS[l.id]=l};
const DCACHE={};
const STEPS=L=>{const base=(LANG==='en'&&EN[L.id])||L.steps,dp=typeof DEPTH!=='undefined'&&DEPTH[LANG]&&DEPTH[LANG][L.id];if(!dp)return base;const k=LANG+L.id;if(DCACHE[k])return DCACHE[k];return DCACHE[k]=base.map((s,i)=>{const x=dp[i];if(!x)return s;const p=[].concat(s.p||[]);p.splice(Math.min(1,p.length),0,...(x.p||[]));return{...s,p,deep:[].concat(s.deep||[],x.d||[])}})};
const ids=()=>PLAN.filter(p=>LESSONS[p[0]]).map(p=>p[0]);
const ttl=p=>p[LANG==='en'?3:2];
const doneSet=()=>new Set(ld('aiv-done',[]));
const posOf=id=>ld('aiv-pos',{})[id]||0;
function savePos(id,i){const p=ld('aiv-pos',{});p[id]=i;sv('aiv-pos',p)}
function buildNav(){
 const d=doneSet(),tot=PLAN.length;
 let h='<div class="pg"><b>'+U('prog')+' '+d.size+'/'+tot+'</b><div class="pb"><i style="width:'+d.size/tot*100+'%"></i></div></div>',o='';
 MODS.forEach((m,mi)=>{const mn=m[LANG==='en'?1:0];h+='<b>'+(mi+1)+'. '+mn+'</b>';o+='<optgroup label="'+mn+'">';
  PLAN.forEach(p=>{if(p[1]!==mi)return;const ok=LESSONS[p[0]],t=ttl(p);
   h+=ok?'<a href="#'+p[0]+'" class="'+(cur&&cur.id===p[0]?'on ':'')+(d.has(p[0])?'done':'')+'">'+t+'</a>':'<div>'+t+' ('+U('soon')+')</div>';
   o+='<option value="'+p[0]+'"'+(ok?'':' disabled')+(cur&&cur.id===p[0]?' selected':'')+'>'+(d.has(p[0])?'✓ ':'')+t+(ok?'':' ('+U('soon')+')')+'</option>'});
  o+='</optgroup>'});
 $('#side').innerHTML=h;$('#pick').innerHTML=o}
function chrome(){
 document.documentElement.lang=LANG==='en'?'en':'pt-BR';document.title=U('title');$('#ttl').textContent=U('title');
 $('#q').placeholder=U('search');$('#q').setAttribute('aria-label',U('search'));$('#pick').setAttribute('aria-label',U('pick'));$('footer').innerHTML=U('credit');
 document.querySelectorAll('.lang button').forEach(b=>b.classList.toggle('on',b.dataset.l===LANG))}
function head(){
 const p=PLAN.find(x=>x[0]===cur.id),mi=p[1],same=PLAN.filter(x=>x[1]===mi),k=same.indexOf(p)+1,m=META[cur.id]||[8,1],n=STEPS(cur).length,en=LANG==='en'?1:0;
 $('#lh').innerHTML='<div class="bc">0'+(mi+1)+'. '+MODS[mi][en]+' <i>/</i> '+U('lesson')+' '+k+' '+U('of')+' '+same.length+'</div><h2>'+ttl(p)+'</h2><div class="bd"><span class="b bt">'+IC.clock+m[0]+' min</span><span class="b bl l'+m[1]+'">'+IC.bars+LV[m[1]][en]+'</span><span class="b bs">'+IC.list+n+' '+U('steps')+'</span><span class="b br">'+IC.check+U('rev')+' '+fmtD(REV[cur.id]||VERIF)+'</span></div><p class="sb">'+(SUB[cur.id]||['',''])[en]+'</p>'}
function draw(){
 const ss=STEPS(cur),s=ss[idx],last=ss.length-1,list=ids(),at=list.indexOf(cur.id),hasP=at>0,hasN=at<list.length-1,nl=hasN?ttl(PLAN.find(p=>p[0]===list[at+1])):'';
 head();
 const A=x=>[].concat(x||[]),M=t=>String(t).replace(/`([^`]+)`/g,'<code>$1</code>'),PP=x=>A(x).map(t=>'<p>'+M(t)+'</p>').join('');
 $('#panel').innerHTML=LINKREFS('<h3>'+s.h+'</h3>'+PP(s.p)+(s.field?'<div class="blk field"><b>'+U('field')+'</b>'+PP(s.field)+'</div>':'')+(s.key?'<div class="key">'+M(s.key)+'</div>':'')+(s.warn?'<div class="key warn">'+M(s.warn)+'</div>':'')+(s.prac?'<div class="blk prac"><b>'+U('prac')+'</b>'+PP(s.prac)+'</div>':'')+(s.deep?'<details class="deep"><summary>'+U('deep')+'</summary>'+PP(s.deep)+'</details>':''),cur.id)+SVCB(cur.id,idx)+SRCB(s,cur.id)+(PRICED(s)?'<p class="pricenote">'+U('pricenote')+'</p>':'')+REPORT(s);
 $('#steps').innerHTML='<div class="sh"><b>'+U('inlesson')+'</b><span>'+U('step')+' '+(idx+1)+' '+U('of')+' '+ss.length+'</span></div><div class="sr">'+ss.map((x,k)=>'<button class="sn'+(k===idx?' on':k<idx?' dn':'')+'" data-k="'+k+'"'+(k===idx?' aria-current="step"':'')+' aria-label="'+U('step')+' '+(k+1)+': '+x.h+'">'+(k+1)+'</button>'+(k<last?'<i class="ln'+(k<idx?' dn':'')+'"></i>':'')).join('')+'</div><div class="sname">'+s.h+'</div>';
 $('#steps').querySelectorAll('.sn').forEach(b=>b.onclick=()=>{idx=+b.dataset.k;push=true;draw()});
 $('#prev').innerHTML=IC.left+'<span>'+(idx===0&&hasP?U('prevL'):U('prev'))+'</span>';$('#prev').disabled=idx===0&&!hasP;
 $('#next').innerHTML='<span>'+(idx<last?U('nextS')+': '+ss[idx+1].h:hasN?U('nextL')+': '+nl:U('next'))+'</span>'+IC.right;$('#next').disabled=idx===last&&!hasN;
 $('#prev').setAttribute('aria-label',idx===0&&hasP?U('prevL'):U('prev'));$('#next').setAttribute('aria-label',idx<last?U('nextS')+': '+ss[idx+1].h:hasN?U('nextL')+': '+nl:U('next'));
 savePos(cur.id,idx);
 {const h='#'+cur.id+'/'+(idx+1);if(location.hash!==h)try{history[push?'pushState':'replaceState'](null,'',h)}catch(e){}push=false}
 {const on=document.querySelector('.sn.on');if(on&&on.parentNode&&on.parentNode.scrollWidth>on.parentNode.clientWidth)on.parentNode.scrollLeft=on.offsetLeft-on.parentNode.clientWidth/2+on.offsetWidth/2}
 if(idx===last){const d=doneSet();d.add(cur.id);sv('aiv-done',[...d])}
 buildNav();cur.update(idx)}
function open(id,at){
 const L=LESSONS[id];if(!L)return;cur=L;const n=STEPS(L).length;
 idx=at==='last'?n-1:at!=null?Math.min(at,n-1):(posOf(id)<n-1?posOf(id):0);
 $('#stage').innerHTML='';L.mount($('#stage'));draw();scrollTo(0,0);
}
let push=false;
function go(d){
 const n=idx+d;if(n>=0&&n<STEPS(cur).length){idx=n;push=true;draw();return}
 const list=ids(),nb=list[list.indexOf(cur.id)+d];if(nb){push=true;open(nb,d<0?'last':0)}}
function setLang(l){LANG=l;sv('aiv-lang',l);chrome();if(cur){$('#stage').innerHTML='';cur.mount($('#stage'));draw()}}
function search(v){
 const t=v.trim().toLowerCase(),out=[];if(!t)return out;
 PLAN.forEach(p=>{const L=LESSONS[p[0]],name=ttl(p);
  if(name.toLowerCase().includes(t))out.push([p[0],0,name,L?'':U('soon')]);
  if(L)STEPS(L).forEach((s,i)=>{if((s.h+' '+[].concat(s.p).join(' ')+' '+(s.key||'')+' '+(s.warn||'')+' '+[].concat(s.field||[],s.prac||[],s.deep||[]).join(' ')).toLowerCase().includes(t))out.push([p[0],i,s.h,name])})});
 return out.slice(0,10)}
function showRes(){
 const r=$('#res'),v=$('#q').value,out=search(v);
 if(!v.trim()){r.style.display='none';return}
 r.innerHTML=out.length?out.map(o=>LESSONS[o[0]]?'<button data-id="'+o[0]+'" data-i="'+o[1]+'"><b>'+o[2]+'</b><span>'+o[3]+'</span></button>':'<div><b>'+o[2]+'</b><span>'+o[3]+'</span></div>').join(''):'<div>'+U('none')+'</div>';
 r.style.display='block'}
function start(){
 chrome();
 $('#prev').onclick=()=>go(-1);$('#next').onclick=()=>go(1);
 $('#pick').onchange=e=>{location.hash=e.target.value};
 document.querySelectorAll('.lang button').forEach(b=>b.onclick=()=>setLang(b.dataset.l));
 $('#q').oninput=showRes;$('#q').onkeydown=e=>{if(e.key==='Escape'){e.target.value='';showRes()}};
 $('#res').onclick=e=>{const b=e.target.closest('button');if(!b)return;$('#q').value='';showRes();push=true;open(b.dataset.id,+b.dataset.i)};
 document.addEventListener('click',e=>{if(!e.target.closest('.tools'))$('#res').style.display='none'});
 addEventListener('keydown',e=>{if(['INPUT','SELECT'].includes(e.target.tagName))return;if(e.key==='ArrowRight')go(1);if(e.key==='ArrowLeft')go(-1)});
 const route=()=>{const[h,n]=location.hash.slice(1).split('/'),st=n&&+n>0?+n-1:null;if(cur&&cur.id===h&&st!=null){idx=Math.min(st,STEPS(cur).length-1);draw();return}open(LESSONS[h]?h:ids()[0],LESSONS[h]?st:null)};
 addEventListener('hashchange',route);route()}
