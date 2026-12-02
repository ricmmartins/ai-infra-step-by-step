#!/usr/bin/env python3
"""Gera o site (arquivo único) a partir de src/: index.html em inglês na raiz e pt/index.html em português,
cada um com lang, título, descrição, canonical e hreflang próprios, mais sitemap.xml e robots.txt. Rode: python3 build.py"""
import re,pathlib,base64
BASE='https://ricmmartins.github.io/ai-infra-visual/'
s=pathlib.Path('src');html=(s/'index.html').read_text()
fonts=re.sub(r'url\(fonts/([^)]+)\)',lambda m:'url(data:font/woff2;base64,'+base64.b64encode((s/'fonts'/m.group(1)).read_bytes()).decode()+')',(s/'fonts.css').read_text())
html=html.replace('<link rel="stylesheet" href="style.css">','<style>\n'+fonts+(s/'style.css').read_text()+'</style>')
html=re.sub(r'<script src="([^"]+)"></script>',lambda m:'<script>\n'+(s/m.group(1)).read_text()+'</script>',html)
LANGS={'en':dict(path='',lang='en',title='AI Infra - Visual guide',locale='en_US',
  desc='Interactive visual guide to AI infrastructure on Azure: GPUs, inference, RAG, agents, Azure OpenAI, FinOps, observability and troubleshooting. Also in Portuguese.',
  ogd='Interactive visual guide to AI infrastructure, in English and Portuguese.'),
 'pt':dict(path='pt/',lang='pt-BR',title='AI Infra - Guia visual',locale='pt_BR',
  desc='Guia visual e interativo sobre infraestrutura de AI no Azure: GPU, inferência, RAG, agentes, Azure OpenAI, FinOps, observabilidade e troubleshooting. Também em inglês.',
  ogd='Guia visual e interativo sobre infraestrutura de AI, em português e inglês.')}
alt=''.join(f'<link rel="alternate" hreflang="{v["lang"]}" href="{BASE}{v["path"]}">\n' for v in LANGS.values())+f'<link rel="alternate" hreflang="x-default" href="{BASE}">\n'
for k,v in LANGS.items():
  h=html.replace('<html lang="en">',f'<html lang="{v["lang"]}">').replace('<title>AI Infra - Visual guide</title>',f'<title>{v["title"]}</title>')
  h=re.sub(r'<meta name="description" content="[^"]*">',f'<meta name="description" content="{v["desc"]}">',h)
  h=re.sub(r'<meta property="og:title" content="[^"]*">',f'<meta property="og:title" content="{v["title"]}">',h)
  h=re.sub(r'<meta property="og:description" content="[^"]*">',f'<meta property="og:description" content="{v["ogd"]}">',h)
  h=h.replace('docs/og.png','docs/og-'+k+'.png')
  h=h.replace('<!--SEO-->',f'<link rel="canonical" href="{BASE}{v["path"]}">\n{alt}<meta property="og:url" content="{BASE}{v["path"]}">\n<meta property="og:locale" content="{v["locale"]}">')
  out=pathlib.Path(v['path'] or '.')/'index.html';out.parent.mkdir(exist_ok=True);out.write_text(h);print(out,len(h),'bytes')
# Páginas estáticas por lição (para buscadores); precisam do Playwright. Sem ele, o sitemap fica só com as duas páginas principais.
lessons=[]
try:
  import sys;sys.path.insert(0,'tools');import static_pages;lessons=static_pages.run(pathlib.Path('.').resolve());print(len(lessons),'lições estáticas por idioma')
except ImportError:
  print('aviso: playwright indisponível; páginas estáticas por lição não geradas')
links=''.join(f'    <xhtml:link rel="alternate" hreflang="{v["lang"]}" href="{BASE}{v["path"]}"/>\n' for v in LANGS.values())
def entry(sfx):
  alts=''.join(f'    <xhtml:link rel="alternate" hreflang="{v["lang"]}" href="{BASE}{v["path"]}{sfx}"/>\n' for v in LANGS.values())
  return ''.join(f'  <url>\n    <loc>{BASE}{v["path"]}{sfx}</loc>\n{alts}  </url>\n' for v in LANGS.values())
pathlib.Path('sitemap.xml').write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n'+entry('')+''.join(entry(f'l/{i}/') for i in lessons)+'</urlset>\n')
pathlib.Path('robots.txt').write_text(f'User-agent: *\nAllow: /\nSitemap: {BASE}sitemap.xml\n')
