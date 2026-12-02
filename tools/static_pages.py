#!/usr/bin/env python3
"""Gera uma página estática e leve por lição (l/<id>/ em inglês e pt/l/<id>/ em português), para buscadores.
O texto sai do próprio guia: abre o index.html já gerado num Chromium headless e lê LESSONS/STEPS.
Chamado pelo build.py; devolve a lista de lições para o sitemap."""
import html, json, pathlib, re

BASE = 'https://ricmmartins.github.io/ai-infra-visual/'
LANGS = {'en': ('', 'en', 'Open the interactive lesson', 'Steps', 'Leia em português', 'Previous', 'Next', 'All lessons'),
         'pt': ('pt/', 'pt-BR', 'Abrir a lição interativa', 'Passos', 'Read in English', 'Anterior', 'Próxima', 'Todas as lições')}
KEEP = re.compile(r'</?(a|code|b|strong|em)\b[^>]*>', re.I)

def clean(s):
    s = str(s or '')
    s = re.sub(r'`([^`]+)`', r'<code>\1</code>', s)
    s = re.sub(r'<(?!/?(a|code|b|strong|em)\b)[^>]+>', '', s)
    s = re.sub(r'<a ([^>]*?)class="ref"([^>]*)>', r'<a \1\2>', s)
    return s

def run(root: pathlib.Path):
    from playwright.sync_api import sync_playwright
    data = {}
    with sync_playwright() as p:
        b = p.chromium.launch()
        for k, (path, *_r) in LANGS.items():
            pg = b.new_page()
            pg.goto((root / path / 'index.html').as_uri())
            data[k] = pg.evaluate("""()=>({plan:PLAN.filter(p=>LESSONS[p[0]]).map(p=>[p[0],p[1],p[LANG==='en'?3:2]]),mods:MODS.map(m=>m[LANG==='en'?1:0]),sub:Object.fromEntries(Object.keys(SUB).map(k=>[k,SUB[k][LANG==='en'?1:0]])),
              steps:Object.fromEntries(Object.keys(LESSONS).map(id=>[id,STEPS(LESSONS[id]).map(s=>({h:s.h,p:[].concat(s.p||[]),key:s.key||'',warn:s.warn||'',prac:[].concat(s.prac||[])}))])),title:U('title'),logo:(document.querySelector('h1 .logo')||{}).outerHTML||''})""")
        b.close()
    ids = [p[0] for p in data['en']['plan']]
    for k, (path, lang, open_txt, steps_txt, other_txt, prev_txt, next_txt, all_txt) in LANGS.items():
        d = data[k]; other = 'pt' if k == 'en' else 'en'; opath = LANGS[other][0]
        for n, (lid, mi, title) in enumerate(d['plan']):
            sub = d['sub'].get(lid, '')
            url = f'{BASE}{path}l/{lid}/'
            alt = ''.join(f'<link rel="alternate" hreflang="{LANGS[x][1]}" href="{BASE}{LANGS[x][0]}l/{lid}/">' for x in LANGS) + f'<link rel="alternate" hreflang="x-default" href="{BASE}l/{lid}/">'
            body = ''.join(
                f'<section><h2>{i+1}. {html.escape(s["h"])}</h2>' + ''.join(f'<p>{clean(x)}</p>' for x in s['p']) +
                (f'<p class="key">{clean(s["key"])}</p>' if s['key'] else '') + (f'<p class="warn">{clean(s["warn"])}</p>' if s['warn'] else '') +
                ''.join(f'<p class="prac">{clean(x)}</p>' for x in s['prac']) + '</section>' for i, s in enumerate(d['steps'][lid]))
            nav = []
            if n > 0: nav.append(f'<a href="../{d["plan"][n-1][0]}/">← {prev_txt}: {html.escape(d["plan"][n-1][2])}</a>')
            if n < len(d['plan']) - 1: nav.append(f'<a href="../{d["plan"][n+1][0]}/">{next_txt}: {html.escape(d["plan"][n+1][2])} →</a>')
            desc = html.escape(sub or title)
            page = f'''<!DOCTYPE html><html lang="{lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{html.escape(title)} · {html.escape(d['title'])}</title><meta name="description" content="{desc}">
<link rel="canonical" href="{url}">{alt}<link rel="icon" href="{BASE}docs/favicon.svg?v=2" type="image/svg+xml"><link rel="icon" href="{BASE}docs/favicon-32.png?v=2" sizes="32x32" type="image/png"><link rel="apple-touch-icon" href="{BASE}docs/apple-touch-icon.png?v=2">
<meta property="og:title" content="{html.escape(title)}"><meta property="og:description" content="{desc}"><meta property="og:type" content="article"><meta property="og:url" content="{url}"><meta property="og:image" content="{BASE}docs/og-{k}.png"><meta name="twitter:card" content="summary_large_image">
<style>:root{{color-scheme:light dark;--bg:light-dark(#f3ede2,#0e151b);--card:light-dark(#fffbf4,#16212a);--ink:light-dark(#1b2530,#e6edf2);--mut:light-dark(#5a626b,#93a4b1);--line:light-dark(#d8cdbb,#2a3946)}}
body{{margin:0;background:var(--bg);color:var(--ink);font:17px/1.65 system-ui,-apple-system,"Segoe UI",sans-serif}}main{{max-width:760px;margin:0 auto;padding:24px 18px 60px}}
header a{{display:inline-flex;align-items:center;gap:10px;color:inherit;text-decoration:none;font:700 17px ui-monospace,Consolas,monospace}}header svg{{width:32px;height:32px}}
.bc{{font:500 13px ui-monospace,Consolas,monospace;color:var(--mut);margin-top:22px}}h1{{font:700 30px/1.2 ui-monospace,Consolas,monospace;margin:6px 0 10px}}
.go{{display:inline-block;margin:10px 0 6px;background:light-dark(#cbe3ab,#3f6a2a);color:var(--ink);border:1.5px solid var(--ink);border-radius:8px;padding:9px 16px;font-weight:600;text-decoration:none;box-shadow:2px 2px 0 var(--ink)}}
.alt{{margin-left:14px;color:inherit}}section{{background:var(--card);border:1.5px solid var(--line);border-radius:10px;padding:6px 18px;margin:16px 0}}h2{{font-size:20px;line-height:1.3}}
.key{{border-left:3px solid #3d6fd9;padding-left:10px}}.warn{{border-left:3px solid #c03030;padding-left:10px}}.prac{{border-left:3px solid #1d7a4f;padding-left:10px}}
code{{font:.9em ui-monospace,Consolas,monospace}}a{{color:inherit}}nav{{display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-top:24px}}</style></head>
<body><main><header><a href="../../">{d['logo']}<span>{html.escape(d['title'])}</span></a></header>
<div class="bc">{html.escape(d['mods'][mi])}</div><h1>{html.escape(title)}</h1><p>{html.escape(sub)}</p>
<a class="go" href="../../#{lid}/1">{open_txt}</a><a class="alt" href="{('../../../' if k=='pt' else '../../')}{opath}l/{lid}/">{other_txt}</a>
<h2>{steps_txt}</h2>{body}<nav>{''.join(nav)}</nav><p><a href="../../">{all_txt}</a></p></main></body></html>'''
            out = root / path / 'l' / lid / 'index.html'
            out.parent.mkdir(parents=True, exist_ok=True)
            out.write_text(page)
    return ids
