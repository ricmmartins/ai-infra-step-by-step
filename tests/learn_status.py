#!/usr/bin/env python3
"""Verificação mensal: links citados no guia e status dos serviços na Microsoft Learn.

- Cada link (páginas da Learn montadas com L('caminho') e URLs completas em src/) precisa responder 200.
- Para cada serviço em SV_ (src/engine.js), compara o status do guia com o que a página da Learn mostra hoje:
  marcado como GA/cur mas com "preview" no título da página, ou marcado como preview sem "preview" na página.
Sai com código 1 e imprime um relatório em Markdown quando encontra algo para revisar."""
import re, sys, pathlib, urllib.request, urllib.error, concurrent.futures as cf, html

root = pathlib.Path(__file__).resolve().parent.parent
src = root / 'src'
text = '\n'.join(p.read_text() for p in src.rglob('*.js'))
LEARN = 'https://learn.microsoft.com/en-us/azure/'

urls = set()
for m in re.finditer(r"\bL\('([^']+)'", text):
    urls.add(LEARN + m.group(1))
for m in re.finditer(r"https://[^\s'\"<>\\)]+", text):
    u = m.group(0).rstrip('.,;')
    if any(x in u for x in ('fonts.g', 'w3.org', 'github.com/' + 'ricmmartins/ai-infra-visual/issues')) or u.endswith('/'+'') and u.count('/') <= 3:
        continue
    if u.endswith(("startupsatmicrosoftblog/", "learn.microsoft.com/azure/")):
        continue  # prefixos usados para montar links, não links em si
    urls.add(u)

services = []
for m in re.finditer(r"(\w+):\[(\[[^\]]*\]|'[^']*'),'(ga|mixed|preview|cur|retired|eol)','([^']+)'\]", text):
    key, name, status, path = m.groups()
    url = path if path.startswith('http') else LEARN + path
    services.append((key, re.sub(r"[\[\]']", '', name).split(',')[0], status, url))

def get(u):
    req = urllib.request.Request(u, headers={'User-Agent': 'ai-infra-visual-link-check'})
    try:
        with urllib.request.urlopen(req, timeout=30) as r:
            return r.status, r.read(400000).decode('utf-8', 'replace')
    except urllib.error.HTTPError as e:
        return e.code, ''
    except Exception as e:  # rede, timeout
        return 0, str(e)

problems = []
with cf.ThreadPoolExecutor(12) as ex:
    res = dict(zip(sorted(urls), ex.map(get, sorted(urls))))
for u, (code, _) in res.items():
    if code != 200:
        problems.append(f'- Link respondeu {code or "erro"}: {u}')

with cf.ThreadPoolExecutor(12) as ex:
    pages = list(ex.map(lambda s: get(s[3]), services))
for (key, name, status, url), (code, body) in zip(services, pages):
    if code != 200:
        problems.append(f'- Status de `{key}` ({name}): página respondeu {code or "erro"}: {url}')
        continue
    title = html.unescape((re.search(r'<title>(.*?)</title>', body, re.S) or [None, ''])[1]).lower()
    head = html.unescape(re.sub(r'<[^>]+>', ' ', body[:200000])).lower()
    # o aviso genérico "items marked preview in this article..." vale só para itens específicos da página
    head = re.sub(r'items marked \(?preview\)? in this article are currently in preview', '', head)
    preview_now = 'preview' in title or bool(re.search(r'(is|are) (currently )?in (public )?preview', head))
    if status in ('ga', 'cur') and preview_now:
        problems.append(f'- `{key}` ({name}) está como **{status}** no guia, mas a página cita preview: {url}')
    if status == 'preview' and not preview_now and 'preview' not in head:
        problems.append(f'- `{key}` ({name}) está como **preview** no guia, mas a página não cita preview: {url}')

print(f'# Verificação mensal do guia\n\nLinks conferidos: {len(urls)}. Serviços conferidos: {len(services)}.\n')
if problems:
    print('Itens para revisar (confirme na página antes de mudar o guia):\n')
    print('\n'.join(problems))
    sys.exit(1)
print('Nada a revisar.')
