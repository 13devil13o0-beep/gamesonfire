// A casa de cada Jogo rápido. Quando um jogo tem endereço próprio (telhados.gamesonfire.net), é lá que se joga e se instala como app;
// quem entra por gamesonfire.net/telhados/jogar/ é levado para lá com o progresso. A lista dos que já têm endereço vem de rapidos/subs.js,
// gerado a partir de SUBDOMINIOS em tools/gerar.py. Corre antes de tudo o resto na página do jogo.
const CASA = (() => {
  const DOM = 'gamesonfire.net', L = location, slug = L.pathname.split('/')[1], subs = window.GOF_SUBS || [], propria = L.hostname === slug + '.' + DOM;
  const CH = { cartas: ['cartas', 'freecell', 'paciencia'] }[slug] || [slug], R = document.documentElement;
  const minhas = k => k === 'gof-tema' || k === 'gof-r-opcoes' || k === 'gof-r-lingua' || CH.some(c => k.startsWith('gof-r-' + c + '-')), progresso = () => Object.keys(localStorage).some(k => k !== 'gof-tema' && k !== 'gof-r-opcoes' && k !== 'gof-r-lingua' && minhas(k));
  const url = s => subs.includes(s) ? `https://${s}.${DOM}/${s}/jogar/` : `https://${DOM}/${s}/jogar/`;
  const C = { propria, url, pedido: null, movido: false };
  // saída: junta o que há deste jogo e segue para a casa nova. O «#» nunca chega a nenhum servidor.
  if (L.hostname === DOM && subs.includes(slug)) { let p = ''; try { const o = {}; for (const k of Object.keys(localStorage)) if (minhas(k)) o[k] = localStorage.getItem(k); const j = JSON.stringify(o); if (j.length < 400000 && j !== '{}') p = btoa(unescape(encodeURIComponent(j))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '') } catch (e) {} C.movido = true; L.replace(url(slug) + '#p=' + p + (L.hash ? '~' + L.hash.slice(1) : '')) }
  // chegada: só aceita o progresso se aqui ainda não houver nenhum, e só chaves deste jogo
  if (propria && L.hash.startsWith('#p=')) { const [p, resto] = L.hash.slice(3).split(/~(.*)/s); try { if (p && p.length < 800000 && !progresso()) { const o = JSON.parse(decodeURIComponent(escape(atob(p.replace(/-/g, '+').replace(/_/g, '/'))))); for (const k of Object.keys(o)) if (minhas(k) && typeof o[k] === 'string') { if (k !== 'gof-tema') JSON.parse(o[k]); localStorage.setItem(k, o[k]) } const t = localStorage.getItem('gof-tema'); if (t === 'claro' || t === 'escuro') R.dataset.tema = t } } catch (e) {} try { history.replaceState(null, '', L.pathname + L.search + (resto ? '#' + resto : '')) } catch (e) {} }
  // manifesto: o do jogo na casa dele, o do site em gamesonfire.net
  const m = document.createElement('link'); m.rel = 'manifest'; m.href = propria ? `/${slug}/app.webmanifest` : '/manifest.webmanifest'; document.head.append(m);
  C.instalada = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true || (matchMedia('(display-mode: fullscreen)').matches && !document.fullscreenElement);
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  let bt = null; const ver = () => { if (bt) bt.hidden = !(propria && !C.instalada() && (C.pedido || ios)) };
  addEventListener('beforeinstallprompt', e => { if (!propria) return; e.preventDefault(); C.pedido = e; ver() }); addEventListener('appinstalled', () => { C.pedido = null; if (bt) bt.hidden = true });
  // põe o botão «Instalar» no ecrã de início do jogo; na app instalada esconde a seta de sair, que levaria para fora dela
  C.liga = onde => { if (C.instalada()) { const s = document.querySelector('.barra a.ic'); if (s) s.hidden = true } bt = document.createElement('button'); bt.type = 'button'; bt.className = 'bt e'; bt.id = 'bInst'; bt.hidden = true; bt.innerHTML = `<span>${$t`Instalar o jogo`}</span><small>${$t`fica com ícone`}</small>`; onde.append(bt);
    bt.onclick = async () => { if (C.pedido) { const p = C.pedido; C.pedido = null; p.prompt(); await p.userChoice.catch(() => {}); ver(); return } const v = document.createElement('div'); v.className = 'veu'; v.innerHTML = `<div class="cx"><h2>${$t`Instalar no ecrã principal`}</h2><p>${$t`1. Toca em <b>Partilhar</b>, o quadrado com a seta.<br>2. Escolhe <b>Adicionar ao ecrã principal</b>.<br>3. Toca em <b>Adicionar</b>.`}</p><div class="col"><button class="bt p" type="button">${$t`Percebi`}</button></div></div>`; v.onclick = e => { if (e.target === v || e.target.tagName === 'BUTTON') v.remove() }; document.body.append(v) }; ver() };
  // guarda já os ficheiros do jogo, para abrir sem rede logo depois da primeira visita
  addEventListener('load', () => { if (!('serviceWorker' in navigator) || !window.caches || C.movido) return; navigator.serviceWorker.ready.then(async () => { const n = (await caches.keys()).find(k => k.startsWith('gof-')); if (!n) return; const c = await caches.open(n); for (const u of [L.pathname, ...performance.getEntriesByType('resource').map(r => r.name)]) { const x = new URL(u, L.href); if (x.origin === L.origin && !(await c.match(x.href))) c.add(x.href).catch(() => {}) } }).catch(() => {}) });
  return C;
})();
