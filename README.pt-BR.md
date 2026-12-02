# AI Infra passo a passo

**Read in English: [README.md](README.md)**

Guia visual e interativo sobre infraestrutura de AI no Azure, em português e inglês: 26 lições em 6 módulos, cenas isométricas animadas, progresso salvo, busca, glossário visual e navegação por passos.

**Abra o guia: [ricmmartins.github.io/ai-infra-visual/pt/](https://ricmmartins.github.io/ai-infra-visual/pt/)** · In English: [ricmmartins.github.io/ai-infra-visual](https://ricmmartins.github.io/ai-infra-visual/)

Se o guia te ajudou, uma ⭐ neste repositório ajuda outras pessoas a encontrá-lo.

## Demo
| Memória da GPU: o KV cache cresce até o OOM | Batching estático vs contínuo |
|---|---|
| ![OOM](docs/oom.gif) | ![Batching](docs/batching.gif) |

| Azure OpenAI: PTU + Standard como overflow | Você decide onde estoura: slider de requisições |
|---|---|
| ![Overflow](docs/overflow.gif) | ![Slider](docs/slider.gif) |

## Conteúdo
1. Fundamentos: por que AI é diferente, treino/inferência/agentes, dados e I/O, onde cada coisa vive no Azure
2. Compute e GPU: memória e OOM (com estimador de GPUs por modelo), famílias de VM e interconexão, multi-GPU
3. Inferência: prefill vs decode, batching e PagedAttention (com simulador de fila), engines e quantização, RAG, agentes
4. Operação: tipos de deployment e residência, quota, capacidade e reservas, Azure OpenAI (429, TPM, PTU), DCGM, observabilidade de LLM, avaliação e qualidade, FinOps (com comparador token × GPU-hora), troubleshooting
5. Arquitetura Azure: infraestrutura própria (GPU no AKS, KAITO, Ray, Batch, CycleCloud e Container Apps com GPU), híbrido, resiliência multi-região, landing zone, segurança de LLM e responsabilidade compartilhada, decisão
6. Encerramento: o mapa do guia, as quatro perguntas e onde continuar

Extras: página inicial com o mapa do curso e o seu progresso, glossário visual com links para as lições onde cada termo é explicado, e a página "Novidades". Cada lição também tem uma página estática leve (`l/<id>/`, `pt/l/<id>/`) para os buscadores indexarem o texto.

Base: [AI for Infra Pros](https://github.com/ricmmartins/ai-for-infra-pros) e [AI Infrastructure for Architects](https://github.com/ricmmartins/ai-infrastructure-for-architects). A lição "Onde cada coisa vive no Azure" se apoia na série [AI on Azure](https://techcommunity.microsoft.com/blog/startupsatmicrosoftblog/ai-on-azure-101-training-fine-tuning-inference-and-where-everything-lives/4569066) (Ricardo Martins, Microsoft Community Hub), reescrita com palavras novas e reconferida na Microsoft Learn.

## Rodar
Abra `pt/index.html` (português) ou `index.html` (inglês) no navegador. Cada um é um arquivo único, sem servidor.

## Publicar (GitHub Pages)
Faça commit dos arquivos gerados (`index.html`, `pt/index.html`, as páginas estáticas em `l/` e `pt/l/`, `sitemap.xml` e `robots.txt`) e ative o Pages a partir da raiz do repositório. A pasta `docs/` guarda só os GIFs do README e a imagem de compartilhamento.

## Desenvolver
```
src/            engine.js, scene.js, kit.js, pages.js, style.css, en.js, lessons/*.js, fonts/ + fonts.css (IBM Plex, OFL)
tests/check.py  paridade PT/EN, "Na prática" em todo passo, sem scroll horizontal, em Chromium, Firefox e WebKit, mais axe (CI em .github/workflows)
python3 build.py   # gera index.html (EN), pt/index.html (PT), as páginas estáticas por lição, sitemap.xml e robots.txt a partir de src/ (as páginas estáticas precisam do Playwright)
python3 tests/learn_status.py   # confere links citados e o status GA/Preview na Microsoft Learn (roda todo mês no CI e abre uma issue se algo mudou)
```
Veja [CONTRIBUTING.md](CONTRIBUTING.md).

## Status
As 26 lições têm "Na prática" em todos os 167 passos, "Aprofundar" em 121 e 19 cenários de campo ilustrativos (compostos, rotulados como tal). Dez lições terminam com "Teste-se": três perguntas (em oito delas, duas perguntas e uma conta), com correção na hora. Tempos por lição são calculados a partir da contagem de palavras, não medidos com leitores; os níveis são julgamento do autor. O CI testa cada passo em Chromium, Firefox e WebKit (o motor do Safari), em EN e PT, a 390 px, e roda o axe nos temas claro e escuro. Não foram testados: Safari e iPhone reais, leitores de tela e revisão do inglês por falante nativo.

## Como o guia mostra de onde vem cada coisa
- Cada lição mostra a data da última revisão.
- Cada passo tem "Fontes deste passo": capítulos dos livros, páginas da Microsoft Learn e, quando há, a marca de conta nossa ou de valor ilustrativo.
- Passos que citam um serviço do Azure mostram o status (GA, Preview, retirado) e a data em que foi conferido na Microsoft Learn. Preview nunca aparece como pronto para produção.
- Preços não são cotação ao vivo; cada um diz de onde veio.
- Achou um erro? Use "Reportar erro neste passo".

## Privacidade
Sem rastreamento, cookies ou chamadas externas. O progresso e as preferências ficam só no `localStorage` do seu navegador.

## Créditos
Inspirado no curso [System Design](https://designed-to-scale.vercel.app/), de Dilum Sanjaya. Sem código ou texto copiados.

## Licença
Código: MIT ([LICENSE](LICENSE)). Conteúdo: CC BY-SA 4.0 ([LICENSE-CONTENT.md](LICENSE-CONTENT.md)).
