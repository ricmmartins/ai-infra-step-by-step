"""CI: build, then verify PT/EN parity, every step has 'Na prática', no JS errors,
and no horizontal scroll at 390 px for every lesson/step in both languages.
Runs on Chromium, Firefox and WebKit (Safari engine). Use BROWSERS=chromium to limit."""
import subprocess, sys, pathlib, os
from playwright.sync_api import sync_playwright
root = pathlib.Path(__file__).resolve().parent.parent
subprocess.run([sys.executable, 'build.py'], cwd=root, check=True)
url = (root / 'index.html').as_uri()
fail = []
with sync_playwright() as p:
  for bn in os.environ.get('BROWSERS','chromium,firefox,webkit').split(','):
    b = getattr(p, bn).launch()
    for lang in ('pt', 'en'):
          pg = b.new_page(viewport={'width': 390, 'height': 844}); errs = []
          pg.on('pageerror', lambda e: errs.append(str(e)))
          pg.goto(url)
          info = pg.evaluate("""l=>{LANG=l;const o={};for(const id in LESSONS){o[id]=STEPS(LESSONS[id]).map(s=>!!s.prac)}return o}""", lang)
          pt = pg.evaluate("""()=>{LANG='pt';const o={};for(const id in LESSONS)o[id]=STEPS(LESSONS[id]).length;return o}""")
          for id, flags in info.items():
              if len(flags) != pt[id]: fail.append(f'{bn}/{lang}:{id} step count differs from PT')
              if not all(flags): fail.append(f'{bn}/{lang}:{id} step without prac')
          for id, flags in info.items():
              for i in range(len(flags)):
                  pg.goto(f'{url}#{id}/{i+1}'); pg.reload()
                  if pg.evaluate('document.documentElement.scrollWidth>innerWidth'): fail.append(f'{bn}/{lang}:{id}/{i+1} horizontal scroll')
          meta = pg.evaluate("""()=>{const bad=[];const ok=new Set(Object.keys(ST));for(const id in LESSONS){if(!/^\\d{4}-\\d{2}-\\d{2}$/.test(REV[id]||''))bad.push(id+': sem REV');const n=STEPS(LESSONS[id]).length;for(const i in SVC[id]||{}){if(+i>=n)bad.push(id+'/'+i+': SVC fora dos passos');for(const k of SVC[id][i]){const v=SV_[k];if(!v)bad.push(id+': SVC '+k+' indefinido');else if(!ok.has(v[1]))bad.push(k+': status '+v[1])}}STEPS(LESSONS[id]).forEach((s,i)=>{if(!SRCL(s,id).length)bad.push(id+'/'+(i+1)+': sem fontes')})}for(const id in SVC)if(!LESSONS[id])bad.push('SVC de lição inexistente: '+id);return bad}""")
          fail += [f'{bn}/{lang}: {m}' for m in meta]
          qz = pg.evaluate("""()=>{const bad=[];if(typeof QZ==='undefined')return bad;for(const id in QZ){if(!LESSONS[id])bad.push('QZ de lição inexistente: '+id);const p=QZ[id].pt,e=QZ[id].en;if(!p||!e||p.length!==e.length){bad.push(id+': QZ sem paridade');continue}p.forEach((x,i)=>{const y=e[i];if(!!x.calc!==!!y.calc||x.a!==y.a||x.ans!==y.ans||x.tol!==y.tol||(x.o||[]).length!==(y.o||[]).length)bad.push(id+'/'+i+': QZ difere entre PT e EN');if(!x.calc&&!(x.a>=0&&x.a<x.o.length))bad.push(id+'/'+i+': resposta fora das opções')})}return bad}""")
          fail += [f'{bn}/{lang}: {m}' for m in qz]
          fail += [f'{bn}/{lang}: JS error {e}' for e in errs]
    b.close()
print('\n'.join(fail) or 'OK'); sys.exit(1 if fail else 0)
