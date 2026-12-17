"""Confere, em todos os Jogos rápidos, as regras comuns do site: cartão de entrada, instalar, ecrã inteiro, línguas, versões e ligações.
   python3 tools/confere.py [jogo …]        (precisa do Playwright com o Chromium)"""
import json, mimetypes, pathlib, re, sys, importlib.util
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright
R = pathlib.Path(__file__).resolve().parent.parent
esp = importlib.util.spec_from_file_location('gerar', R / 'tools/gerar.py'); G = importlib.util.module_from_spec(esp); esp.loader.exec_module(G)
AND = 'Mozilla/5.0 (Linux; Android 15; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Mobile Safari/537.36'
PEDE = "()=>{const e=new Event('beforeinstallprompt');e.prompt=()=>{window.__p=1};e.userChoice=Promise.resolve({outcome:'accepted'});dispatchEvent(e)}"
VIS = "s=>{const e=document.querySelector(s);return !!e&&!e.hidden&&e.getBoundingClientRect().height>0}"
maus = []
def diz(jogo, o, ok, mais=''):
    if not ok: maus.append((jogo, o, mais)); print(f'  FALHA {jogo}: {o} {mais}')
def serve(r):
    u = urlparse(r.request.url)
    if 'gamesonfire' not in u.hostname: return r.abort()
    f = R / u.path.lstrip('/')
    if f.is_dir(): f = f / 'index.html'
    if not f.exists(): return r.fulfill(status=404, body='')
    r.fulfill(body=f.read_bytes(), content_type={'.webmanifest': 'application/manifest+json', '.js': 'text/javascript'}.get(f.suffix, mimetypes.guess_type(str(f))[0] or 'text/plain'))
jogos = [j for j in G.RAPIDOS if len(sys.argv) < 2 or j['slug'] in sys.argv[1:]]
with sync_playwright() as p:
    b = p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
    for j in jogos:
        s, oc = j['slug'], j.get('oculto'); U = f"https://{s}.gamesonfire.{'pages.dev' if oc else 'net'}/{s}/jogar/"; antes = len(maus)
        def abre(lingua='pt-PT', w=390, h=780, pc=False, url=U):
            c = b.new_context(locale=lingua, viewport={'width': w, 'height': h}, **({} if pc else {'has_touch': True, 'is_mobile': True, 'user_agent': AND})); c.route('**/*', serve)
            g = c.new_page(); g.set_default_timeout(6000); g.on('pageerror', lambda e: diz(s, 'erro na página', False, str(e)[:160])); g.goto(url); g.wait_for_timeout(600); return c, g
        # ficheiros
        for f in ('icone-192.png', 'icone-512.png', 'icone-180.png', 'icone-mascara-512.png', 'app.webmanifest', 'index.html', 'jogar/index.html'): diz(s, 'falta ' + f, (R / s / f).exists())
        diz(s, 'falta a capa', (R / j['capa']).exists()); m = json.loads((R / s / 'app.webmanifest').read_text()); diz(s, 'manifesto', m['id'] == '/' and m['start_url'] == f'/{s}/jogar/' and m['scope'] == '/')
        t = (R / s / 'jogar/index.html').read_text(); L = [x for x in re.findall(r'(?:src|href)="([^"]+\.(?:js|css)[^"]*)"', t) if not x.startswith('http')]; diz(s, 'ficheiros sem versão', all('?v=' in x for x in L), str([x for x in L if '?v=' not in x]))
        nu = [x for x in re.findall(r"GOF\.(?:guardar|ler)\('([a-z]+)-", ''.join(f.read_text() for f in (R / s / 'jogar').glob('*.*'))) if x not in (s, 'freecell', 'paciencia', 'missoes')]; diz(s, 'guarda com outro nome', not nu, str(set(nu)))
        casa = (R / 'index.html').read_text(); diz(s, 'cartão no site', (f'/{s}/jogar/"' in casa or f'"{s}/jogar/"' in casa) != bool(oc)); diz(s, 'sitemap', (f'/{s}/<' in (R / 'sitemap.xml').read_text()) != bool(oc))
        if not oc: diz(s, 'endereço próprio', s in G.SUBDOMINIOS)
        # entrada e instalar, no telemóvel e no computador
        for pc in (False, True):
            o = 'computador' if pc else 'telemóvel'; c, g = abre(pc=pc, w=1280 if pc else 390); diz(s, f'cartão de entrada ({o})', g.evaluate(VIS, '#pEnt')); diz(s, f'botão Instalar ({o})', g.evaluate(VIS, '#bInst')); diz(s, f'botão Jogar ({o})', g.evaluate(VIS, '#bJogar')); diz(s, f'botão de partilhar ({o})', g.locator('.s-par').count() == 3 and g.evaluate(VIS, '#pEnt .s-lado svg.qr' if pc else '#pEnt .s-par svg.qr'))
            g.evaluate(PEDE); g.click('#bInst'); g.wait_for_timeout(300); diz(s, f'pede para instalar ({o})', g.evaluate('window.__p') == 1); diz(s, f'abre o início depois de instalar ({o})', not g.evaluate(VIS, '#pEnt') and g.evaluate(VIS, '#pIni')); diz(s, f'um modo em destaque ({o})', g.locator('#pIni .dest').count() > 0); c.close()
            c, g = abre(pc=pc, w=1280 if pc else 390); g.click('#bJogar'); g.wait_for_timeout(500); diz(s, f'ecrã inteiro ({o})', g.evaluate('!!document.fullscreenElement')); g.locator('#pIni .dest').first.click(); g.wait_for_timeout(700); diz(s, f'começa a jogar ({o})', not g.evaluate(VIS, '#pIni')); g.click('#bMenu'); g.wait_for_timeout(200); diz(s, f'pausa ({o})', g.evaluate(VIS, '#pMenu')); diz(s, f'volume da música ({o})', g.locator('#vMus').count() == 1); c.close()
        c, g = abre(); g.add_init_script('delete Navigator.prototype.install'); g.reload(); g.wait_for_timeout(700); diz(s, 'entrada sem botão que não funciona', not g.evaluate(VIS, '#bInst')); g.click('#bJogar'); g.wait_for_timeout(200); g.click('#bInst2'); g.wait_for_timeout(300); diz(s, 'passos para instalar', len(g.inner_text('#instI .ins')) > 30); c.close()
        # línguas
        for l, q in (('de-DE', 'Spielen'), ('sv-SE', 'Play')):
            c, g = abre(l, 320, 568); diz(s, f'língua {l}', g.inner_text('#bJogar') == q, g.inner_text('#bJogar')); diz(s, f'cabe a 320 ({l})', g.evaluate("(()=>{const x=document.querySelector('#pEnt .cx');return x.scrollWidth<=x.clientWidth})()")); c.close()
        print(('ok   ' if len(maus) == antes else 'MAL  ') + s + (' (oculto)' if oc else ''))
    # as páginas do site: nenhuma anda para o lado, e o botão de instalar fica sempre à vista
    antes = len(maus)
    for w in (320, 360, 390, 430, 600, 768, 820, 960, 1280):
        c = b.new_context(viewport={'width': w, 'height': 700}, locale='pt-PT', is_mobile=w < 1000, has_touch=w < 1000); c.route('**/*', serve); g = c.new_page()
        for f in sorted(x for x in R.rglob('index.html') if 'jogar' not in x.parts and 'node_modules' not in x.parts):
            u = f.parent.relative_to(R).as_posix(); g.goto('https://gamesonfire.net/' + ('' if u == '.' else u + '/')); g.evaluate(PEDE); g.wait_for_timeout(60)
            s, d = g.evaluate("[document.documentElement.scrollWidth,(document.querySelector('#instalar')||{getBoundingClientRect:()=>({right:0})}).getBoundingClientRect().right]"); diz('site', f'cabe a {w}: {u}', s <= w and d <= w, f'{s} {round(d)}')
        c.close()
    print('ok   site' if len(maus) == antes else 'MAL  site')
    b.close()
print(f'{len(maus)} falhas' if maus else 'tudo certo'); sys.exit(1 if maus else 0)
