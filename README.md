# AI Infra passo a passo / step by step

Guia visual e interativo (PT-BR e EN) sobre infraestrutura de AI: 26 lições em 6 módulos (a última é o fechamento, com links para os dois livros), com cenas isométricas animadas, progresso salvo, busca e navegação por passos.

Interactive, bilingual visual guide to AI infrastructure: 26 lessons, 6 modules (the last is a wrap-up linking to both books), animated isometric scenes, saved progress, search and step navigation.

## Demo
| Memória da GPU: o KV cache cresce até o OOM / GPU memory: KV cache grows until OOM | Batching estático vs contínuo / Static vs continuous batching |
|---|---|
| ![OOM](docs/oom.gif) | ![Batching](docs/batching.gif) |

| Azure OpenAI: PTU + Standard como overflow / PTU + Standard overflow | Você decide onde estoura: slider de requisições / You decide where it overflows: requests slider |
|---|---|
| ![Overflow](docs/overflow.gif) | ![Slider](docs/slider.gif) |

## Conteúdo
1. Fundamentos: por que AI é diferente, treino/inferência/agentes, dados e I/O, onde cada coisa vive no Azure
2. Compute e GPU: memória e OOM (com estimador de GPUs por modelo), famílias de VM e interconexão, multi-GPU
3. Inferência: prefill vs decode, batching e PagedAttention (com simulador de fila), engines e quantização, RAG, agentes
4. Operação: tipos de deployment e residência, quota, capacidade e reservas, Azure OpenAI (429, TPM, PTU), DCGM, observabilidade de LLM, avaliação e qualidade, FinOps (com comparador token × GPU-hora), troubleshooting
5. Arquitetura Azure: infraestrutura própria (GPU no AKS, KAITO, Ray, Batch, CycleCloud e Container Apps com GPU), híbrido, resiliência multi-região, landing zone, segurança de LLM e responsabilidade compartilhada, decisão
6. Encerramento: o mapa do guia, as quatro perguntas e onde continuar

Base: [AI for Infra Pros](https://github.com/ricmmartins/ai-for-infra-pros) e [AI Infrastructure for Architects](https://github.com/ricmmartins/ai-infrastructure-for-architects). A lição "Onde cada coisa vive no Azure" se apoia na série [AI on Azure](https://techcommunity.microsoft.com/blog/startupsatmicrosoftblog/ai-on-azure-101-training-fine-tuning-inference-and-where-everything-lives/4569066) (Ricardo Martins, Microsoft Community Hub), reescrita com palavras novas e reconferida na Microsoft Learn. / The "Where everything lives on Azure" lesson builds on the AI on Azure series, restated in new words and rechecked on Microsoft Learn.

## Rodar
Abra `index.html` no navegador. É um arquivo único, sem servidor.

## Publicar (GitHub Pages)
Faça commit de `index.html` na raiz e ative Pages em Settings > Pages (branch principal, pasta `/`). A pasta `docs/` guarda só os GIFs do README. / Commit `index.html` at the repo root and enable Pages from the root; `docs/` only holds the README GIFs.

## Desenvolver
```
src/            engine.js, scene.js, kit.js, style.css, en.js, lessons/*.js, fonts/ + fonts.css (IBM Plex, OFL)
tests/check.py  paridade PT/EN, "Na prática" em todo passo, sem scroll horizontal, em Chromium, Firefox e WebKit (CI em .github/workflows)
python3 build.py   # gera index.html a partir de src/
```
Veja [CONTRIBUTING.md](CONTRIBUTING.md).

## Status
As 26 lições têm "Na prática" em todos os 167 passos, "Aprofundar" em 121 e 19 cenários de campo ilustrativos (compostos, rotulados como tal). Dez lições (memória de GPU, prefill e decode, batching, engines e quantização, RAG, agents, Azure OpenAI, observabilidade de LLM, infraestrutura própria e resiliência multi-região) terminam com "Teste-se": três perguntas (em oito delas, duas perguntas e uma conta), com correção na hora. Tempos por lição são calculados a partir da contagem de palavras (ver CONTRIBUTING.md), não medidos com leitores; os níveis são julgamento do autor. O CI testa cada passo em Chromium, Firefox e WebKit (o motor do Safari), em PT e EN, a 390 px. Não foram testados: Safari e iPhone reais, leitores de tela e revisão do inglês por falante nativo.
All 26 lessons have "In practice" on all 167 steps, "Go deeper" on 121 and 19 illustrative field scenarios (composites, labeled as such). Ten lessons (GPU memory, prefill and decode, batching, engines and quantization, RAG, agents, Azure OpenAI, LLM observability, your own infrastructure and multi-region resilience) end with "Test yourself": three questions (in eight of them, two questions and one calculation), checked on the spot. Per-lesson times are computed from word counts, not measured with readers; levels are the author's judgment. CI tests every step on Chromium, Firefox and WebKit (Safari's engine), in PT and EN, at 390 px. Not tested: real Safari and iPhone, screen readers, and a native-speaker review of the English.

## Como o guia mostra de onde vem cada coisa / How the guide shows its sources
- Cada lição mostra a data da última revisão. / Every lesson shows its last review date.
- Cada passo tem "Fontes deste passo": capítulos dos livros, páginas da Microsoft Learn e, quando há, a marca de conta nossa ou de valor ilustrativo. / Every step lists its sources: book chapters, Microsoft Learn pages and, when present, our own math or illustrative values.
- Passos que citam um serviço do Azure mostram o status (GA, Preview, retirado) e a data em que foi conferido na Microsoft Learn. Preview nunca aparece como pronto para produção. / Steps that cite an Azure service show its status and the date it was checked on Microsoft Learn. Preview is never presented as production-ready.
- Preços vêm dos livros e não são cotação ao vivo. / Prices come from the books and are not live quotes.
- Achou um erro? Use "Reportar erro neste passo". / Found an error? Use "Report an error in this step".

## Privacidade / Privacy
Sem rastreamento, cookies ou chamadas externas. O progresso e o idioma ficam só no `localStorage` do seu navegador. / No tracking, cookies or external calls. Progress and language stay in your browser's `localStorage` only.

## Créditos
Inspirado no curso [System Design](https://designed-to-scale.vercel.app/), de Dilum Sanjaya. Sem código ou texto copiados.

## Licença
Código: MIT ([LICENSE](LICENSE)). Conteúdo: CC BY-SA 4.0 ([LICENSE-CONTENT.md](LICENSE-CONTENT.md)).
