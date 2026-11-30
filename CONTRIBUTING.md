# Contribuindo / Contributing

Obrigado por ajudar. / Thanks for helping.

## Regras de conteúdo
1. **Fonte ou rótulo.** Todo número precisa de fonte (link ou capítulo dos repositórios-base) ou do rótulo "ilustrativo" / "estimativa".
2. **PT e EN juntos.** Mudou um passo em `src/lessons/<id>.js`? Atualize o mesmo passo em `src/en.js`. PRs com só um idioma não passam.
3. **Estrutura de um passo:** cena e texto (`h`, `p`), `key` (ideia central), `field` (história de campo), `warn` (erro comum e o que quebra), `prac` (métrica, comando ou decisão) e `deep` (aprofundar, opcional).
4. **Cenários de campo.** São situações típicas, compostas, e aparecem rotuladas como ilustrativas. Não apresente um cenário inventado como experiência real de uma pessoa ou empresa, e não cite nomes de clientes. Se for um caso real e autorizado, diga isso no texto.
5. **Tom:** direto, de quem já operou isso. Sem frases de efeito vazias.

## Código
- Sem dependências de runtime novas. O site é HTML/CSS/JS estático.
- Edite só `src/`. Gere o arquivo único com `python3 build.py`.
- Antes do PR: abra todas as lições em PT e EN, em 390 px e 1280 px, sem erros no console; teclado completo (Tab, setas) e `prefers-reduced-motion` respeitados.

## Licença
Código: MIT. Conteúdo: CC BY-SA 4.0. Ao contribuir, você concorda com isso.

## Créditos
A experiência visual é inspirada no curso System Design, de Dilum Sanjaya (https://designed-to-scale.vercel.app/). Mantenha o crédito no rodapé.

## Tempo estimado por lição / Estimated time per lesson
`META` em `src/engine.js` guarda `[minutos, nível]`. Os minutos são calculados, não medidos com leitores: (palavras de `p`, `key`, `warn`, `field`, `prac` e `h`) ÷ 200 palavras/min + 30 s por passo para mexer na cena; blocos "Aprofundar" não entram. Recalcule ao mudar o conteúdo. O nível (0 base, 1 intermediário, 2 avançado) é julgamento do autor.
Minutes are computed, not measured with readers: words in the main blocks ÷ 200 wpm + 30 s per step to play with the scene; "Go deeper" blocks excluded. Level is the author's judgment.
