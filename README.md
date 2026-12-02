# AI Infra - Visual guide
**Leia em português: [README.pt-BR.md](README.pt-BR.md)**

Interactive visual guide to AI infrastructure on Azure, in English and Portuguese: 26 lessons in 6 modules, animated isometric scenes, saved progress, search, a visual glossary and step-by-step navigation.

**Open the guide: [ricmmartins.github.io/ai-infra-visual](https://ricmmartins.github.io/ai-infra-visual/)** · Em português: [ricmmartins.github.io/ai-infra-visual/pt/](https://ricmmartins.github.io/ai-infra-visual/pt/)

If the guide helps you, a ⭐ on this repository helps other people find it.

## Demo
| GPU memory: the KV cache grows until OOM | Static vs continuous batching |
|---|---|
| ![OOM](docs/oom.gif) | ![Batching](docs/batching.gif) |

| Azure OpenAI: PTU + Standard overflow | You decide where it overflows: requests slider |
|---|---|
| ![Overflow](docs/overflow.gif) | ![Slider](docs/slider.gif) |

## Contents
1. Foundations: why AI is different, training/inference/agents, data and I/O, where everything lives on Azure
2. Compute and GPU: memory and OOM (with a GPUs-per-model estimator), VM families and interconnect, multi-GPU
3. Inference: prefill vs decode, batching and PagedAttention (with a queue simulator), engines and quantization, RAG, agents
4. Operations: deployment types and residency, quota, capacity and reservations, Azure OpenAI (429, TPM, PTU), DCGM, LLM observability, evaluation and quality, FinOps (with a token vs GPU-hour comparator), troubleshooting
5. Azure architecture: your own infrastructure (GPUs on AKS, KAITO, Ray, Batch, CycleCloud and Container Apps with GPUs), hybrid, multi-region resilience, landing zones, LLM security and shared responsibility, decisions
6. Wrap-up: the guide map, the four questions and where to go next

Extras: a home page with the course map and your progress, a visual glossary with links to the lessons where each term is explained, and a "What's new" page. Each lesson also has a lightweight static page (`l/<id>/`, `pt/l/<id>/`) so search engines can index its text.

Based on [AI for Infra Pros](https://github.com/ricmmartins/ai-for-infra-pros) and [AI Infrastructure for Architects](https://github.com/ricmmartins/ai-infrastructure-for-architects). The "Where everything lives on Azure" lesson builds on the [AI on Azure](https://techcommunity.microsoft.com/blog/startupsatmicrosoftblog/ai-on-azure-101-training-fine-tuning-inference-and-where-everything-lives/4569066) series (Ricardo Martins, Microsoft Community Hub), restated in new words and rechecked on Microsoft Learn.

## Run
Open `index.html` (English) or `pt/index.html` (Portuguese) in a browser. Each one is a single file, no server needed.

## Publish (GitHub Pages)
Commit the generated `index.html`, `pt/index.html`, the static lesson pages in `l/` and `pt/l/`, `sitemap.xml` and `robots.txt`, and enable Pages from the repository root. The `docs/` folder only holds the README GIFs and the share image.

## Develop
```
src/            engine.js, scene.js, kit.js, pages.js, style.css, en.js, lessons/*.js, fonts/ + fonts.css (IBM Plex, OFL)
tests/check.py  PT/EN parity, "In practice" on every step, no horizontal scroll, on Chromium, Firefox and WebKit, plus axe (CI in .github/workflows)
python3 build.py   # builds index.html (EN), pt/index.html (PT), the static lesson pages, sitemap.xml and robots.txt from src/ (static pages need Playwright)
python3 tests/learn_status.py   # checks cited links and GA/Preview status on Microsoft Learn (runs monthly in CI and opens an issue if something changed)
```
See [CONTRIBUTING.md](CONTRIBUTING.md).

## Status
All 26 lessons have "In practice" on all 167 steps, "Go deeper" on 121 and 19 illustrative field scenarios (composites, labeled as such). Ten lessons end with "Test yourself": three questions (in eight of them, two questions and one calculation), checked on the spot. Per-lesson times are computed from word counts, not measured with readers; levels are the author's judgment. CI tests every step on Chromium, Firefox and WebKit (Safari's engine), in EN and PT, at 390 px, and runs axe in light and dark themes. Not tested: real Safari and iPhone, screen readers, and a native-speaker review of the English.

## How the guide shows its sources
- Every lesson shows its last review date.
- Every step lists its sources: book chapters, Microsoft Learn pages and, when present, our own math or illustrative values.
- Steps that cite an Azure service show its status (GA, Preview, retired) and the date it was checked on Microsoft Learn. Preview is never presented as production-ready.
- Prices are not live quotes; each one says where it came from.
- Found an error? Use "Report an error in this step".

## Privacy
No tracking, cookies or external calls. Progress and settings stay in your browser's `localStorage` only.

## Credits
Inspired by the [System Design](https://designed-to-scale.vercel.app/) course by Dilum Sanjaya. No code or text copied.

## License
Code: MIT ([LICENSE](LICENSE)). Content: CC BY-SA 4.0 ([LICENSE-CONTENT.md](LICENSE-CONTENT.md)).
