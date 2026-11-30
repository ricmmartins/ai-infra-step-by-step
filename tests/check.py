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
          fail += [f'{bn}/{lang}: JS error {e}' for e in errs]
    b.close()
print('\n'.join(fail) or 'OK'); sys.exit(1 if fail else 0)
