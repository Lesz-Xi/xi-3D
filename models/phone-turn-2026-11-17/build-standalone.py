#!/usr/bin/env python3
"""Build turn-standalone.html: one file that opens from file:// with nothing else.

The stylesheet, the fonts (as data addresses), three.js, the engine and the page's frames are inlined. The links to the
sketch it came from (reservoir/index.html) stay relative, so keep the standalone beside its reservoir/ folder.
Run build-engine.py first if the reservoir changed.
"""
import base64, pathlib, re, sys

here = pathlib.Path(__file__).resolve().parent
html = (here / 'index.html').read_text(encoding='utf-8')
css = (here / 'styles.css').read_text(encoding='utf-8')

def data_url(rel, mime):
    return f'data:{mime};base64,' + base64.b64encode((here / rel).read_bytes()).decode('ascii')

fonts = {'assets/fonts/switzer-regular.woff2': 'font/woff2', 'assets/fonts/switzer-medium.woff2': 'font/woff2',
         'assets/fonts/PaperMono-VF.ttf': 'font/ttf'}
for rel, mime in fonts.items():
    if f'url("{rel}")' not in css:
        sys.exit(f'build-standalone: {rel} is not in styles.css')
    css = css.replace(f'url("{rel}")', f'url("{data_url(rel, mime)}")')

def inline_js(rel):
    js = (here / rel).read_text(encoding='utf-8')
    if '</script' in js.lower():
        sys.exit(f'build-standalone: {rel} holds a closing script tag and cannot be inlined as it is')
    return f'<script>/* {rel} */\n{js}\n</script>'

link = '<link rel="stylesheet" href="styles.css">'
if link not in html:
    sys.exit('build-standalone: the stylesheet link moved')
html = html.replace(link, f'<style>\n{css}\n</style>')
for rel in ('assets/vendor/three.bundle.js', 'engine.js', 'app.js'):
    tag = f'<script src="{rel}"></script>'
    if tag not in html:
        sys.exit(f'build-standalone: {tag} not found')
    html = html.replace(tag, inline_js(rel))
left = re.findall(r'(?:src|href)="(?!#|data:|reservoir/|https?:)[^"]+"', html)
if left:
    sys.exit(f'build-standalone: still points at files: {left[:5]}')
out = here / 'turn-standalone.html'
out.write_text(html, encoding='utf-8')
print(f'{out.name}: {out.stat().st_size / 1e6:.2f} MB')
