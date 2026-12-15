"""Passa os ícones dos Jogos rápidos de tools/icones/*.svg para PNG (precisa do Playwright com o Chromium).
   python3 tools/icones.py"""
import pathlib
from playwright.sync_api import sync_playwright
R = pathlib.Path(__file__).resolve().parent.parent
with sync_playwright() as p:
    b = p.chromium.launch(); g = b.new_page()
    for f in sorted((R / 'tools/icones').glob('*.svg')):
        s = f.read_text()
        for nome, n, raio in (('icone-192', 192, .2), ('icone-512', 512, .2), ('icone-mascara-512', 512, 0), ('icone-180', 180, 0)):
            g.set_viewport_size({'width': n, 'height': n})
            g.set_content(f'<style>*{{margin:0}}svg{{display:block;width:{n}px;height:{n}px;border-radius:{raio * n}px}}</style>{s}')
            g.screenshot(path=str(R / f.stem / f'{nome}.png'), omit_background=True)
    b.close()
