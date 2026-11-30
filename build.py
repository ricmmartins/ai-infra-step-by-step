#!/usr/bin/env python3
"""Gera index.html (arquivo único) a partir de src/. Rode: python3 build.py"""
import re,pathlib,base64
s=pathlib.Path('src');html=(s/'index.html').read_text()
fonts=re.sub(r'url\(fonts/([^)]+)\)',lambda m:'url(data:font/woff2;base64,'+base64.b64encode((s/'fonts'/m.group(1)).read_bytes()).decode()+')',(s/'fonts.css').read_text())
html=html.replace('<link rel="stylesheet" href="style.css">','<style>\n'+fonts+(s/'style.css').read_text()+'</style>')
html=re.sub(r'<script src="([^"]+)"></script>',lambda m:'<script>\n'+(s/m.group(1)).read_text()+'</script>',html)
pathlib.Path('index.html').write_text(html);print('index.html',len(html),'bytes')
