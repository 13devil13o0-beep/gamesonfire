// A casa de cada Jogo rápido. Quando um jogo tem endereço próprio (telhados.gamesonfire.net), é lá que se joga e se instala como app;
// quem entra por gamesonfire.net/telhados/jogar/ é levado para lá com o progresso. A lista dos que já têm endereço vem de rapidos/subs.js,
// gerado a partir de SUBDOMINIOS em tools/gerar.py. Corre antes de tudo o resto na página do jogo.
const CASA = (() => {
  const DOM = 'gamesonfire.net', L = location, slug = L.pathname.split('/')[1], subs = window.GOF_SUBS || [], teste = L.hostname === slug + '.gamesonfire.pages.dev', propria = teste || L.hostname === slug + '.' + DOM; // <jogo>.gamesonfire.pages.dev: ramo de teste de um jogo ainda por publicar
  const CH = { cartas: ['cartas', 'freecell', 'paciencia'] }[slug] || [slug], R = document.documentElement;
  const minhas = k => k === 'gof-tema' || k === 'gof-r-opcoes' || k === 'gof-r-lingua' || CH.some(c => k.startsWith('gof-r-' + c + '-')), progresso = () => Object.keys(localStorage).some(k => k !== 'gof-tema' && k !== 'gof-r-opcoes' && k !== 'gof-r-lingua' && minhas(k));
  const url = s => subs.includes(s) ? `https://${s}.${DOM}/${s}/jogar/` : `https://${DOM}/${s}/jogar/`, Q = 'gof-r-' + slug + '-quando';
  const C = { propria, url, pedido: null, movido: false, tocou: false, desafio: /^#d=|~d=/.test(L.hash), minha: k => k !== Q && CH.some(c => k.startsWith('gof-r-' + c + '-')) };
  C.instalada = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true || (matchMedia('(display-mode: fullscreen)').matches && !document.fullscreenElement);
  const junta = f => { const o = {}; for (const k of Object.keys(localStorage)) if (f(k)) o[k] = localStorage.getItem(k); return o };
  // dentro do site instalado como app fica-se em gamesonfire.net: noutro endereço, o telemóvel punha a barra do navegador por cima do jogo
  const noSite = C.noSite = L.hostname === DOM && subs.includes(slug) && C.instalada();
  // saída: junta o que há deste jogo e segue para a casa nova. O «#» nunca chega a nenhum servidor.
  if (L.hostname === DOM && subs.includes(slug) && !noSite) { let p = ''; try { const j = JSON.stringify(junta(minhas)); if (j.length < 400000 && j !== '{}') p = btoa(unescape(encodeURIComponent(j))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '') } catch (e) {} C.movido = true; L.replace(url(slug) + L.search + '#p=' + p + (L.hash ? '~' + L.hash.slice(1) : '')) }
  // no site instalado, o progresso acompanha o do endereço do jogo (rapidos/ponte.html): vale o mais recente
  C.marca = () => { try { localStorage.setItem(Q, String(Date.now())) } catch (e) {} };
  if (noSite) addEventListener('load', () => { const O = `https://${slug}.${DOM}`, f = document.createElement('iframe'), aqui = () => parseFloat(localStorage.getItem(Q)) || (progresso() ? .5 : 0); let la = null; f.hidden = true; f.title = 'Progresso'; f.src = O + '/rapidos/ponte.html';
    addEventListener('message', e => { const d = e.data; if (e.origin !== O || e.source !== f.contentWindow || !d || d.gof !== 'tem') return; la = +d.quando || 0; if (C.tocou || !(la > aqui()) || !d.chaves) return; try { for (const k of Object.keys(d.chaves)) if (C.minha(k) && typeof d.chaves[k] === 'string') { JSON.parse(d.chaves[k]); localStorage.setItem(k, d.chaves[k]) } localStorage.setItem(Q, String(la)); L.reload() } catch (x) {} });
    const envia = () => { const q = aqui(); if (la != null && q > la) { la = q; f.contentWindow.postMessage({ gof: 'poe', quando: q, chaves: junta(C.minha) }, O) } }; setInterval(envia, 2500); document.addEventListener('visibilitychange', envia); addEventListener('pagehide', envia); document.body.append(f) });
  // chegada: só aceita o progresso se aqui ainda não houver nenhum, e só chaves deste jogo
  if (propria && L.hash.startsWith('#p=')) { const [p, resto] = L.hash.slice(3).split(/~(.*)/s); try { if (p && p.length < 800000 && !progresso()) { const o = JSON.parse(decodeURIComponent(escape(atob(p.replace(/-/g, '+').replace(/_/g, '/'))))); for (const k of Object.keys(o)) if (minhas(k) && typeof o[k] === 'string') { if (k !== 'gof-tema') JSON.parse(o[k]); localStorage.setItem(k, o[k]) } const t = localStorage.getItem('gof-tema'); if (t === 'claro' || t === 'escuro') R.dataset.tema = t } } catch (e) {} try { history.replaceState(null, '', L.pathname + L.search + (resto ? '#' + resto : '')) } catch (e) {} }
  // manifesto: o do jogo na casa dele, o do site em gamesonfire.net
  const m = document.createElement('link'); m.rel = 'manifest'; m.href = propria ? `/${slug}/app.webmanifest` : '/manifest.webmanifest'; document.head.append(m);
  // ---- instalar. O botão está sempre à vista enquanto o jogo não estiver instalado: ou o navegador instala, ou mostram-se os passos dele
  const UA = navigator.userAgent, ios = /iphone|ipad|ipod/i.test(UA) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1), android = /android/i.test(UA), sitio = propria ? L.hostname : slug + '.' + DOM,
    // aberto a partir do site instalado: a janela ainda não é a do navegador, e só lá se instala
    naApp = noSite || /instalar=app/.test(L.search);
  const passos = () => /FBAN|FBAV|Instagram|Line\/|GSA\/|; wv\)|WhatsApp|Snapchat|TikTok|musical_ly/i.test(UA) ? $t`<p>Estás a ver o jogo dentro de outra app (WhatsApp, Instagram, Gmail…), e aí não se pode instalar.</p><ol><li>Toca nos <b>três pontos</b> ou no ícone de partilha</li><li>Escolhe <b>Abrir no Chrome</b> (ou no Safari, no iPhone)</li><li>Lá, volta a carregar em Jogar</li></ol>`
    : ios ? (noSite || /CriOS|FxiOS|EdgiOS/.test(UA) ? `<p><b>${sitio}</b></p>` : '') + $t`<ol><li>Toca em <b>Partilhar</b> (o quadrado com a seta, em baixo)</li><li>Desce e escolhe <b>Adicionar ao ecrã principal</b></li><li>Toca em <b>Adicionar</b></li></ol>`
    : /SamsungBrowser/i.test(UA) ? $t`<ol><li>Toca no menu <b>☰</b> em baixo</li><li>Escolhe <b>Adicionar página a</b> → <b>Ecrã principal</b></li></ol>`
    : /Firefox/i.test(UA) ? $t`<ol><li>Toca nos <b>três pontos</b></li><li>Escolhe <b>Instalar</b> ou <b>Adicionar ao ecrã principal</b></li></ol>`
    : $t`<ol><li>Toca nos <b>três pontos ⋮</b> em cima, à direita</li><li>Escolhe <b>Instalar app</b> (ou <b>Adicionar ao ecrã principal</b> → <b>Instalar</b>)</li></ol>`;
  // ---- cartão de entrada, a regra de todos os jogos: no site escolhe-se o jogo; aqui, «Instalar» (se ainda não estiver instalado) ou «Jogar»;
  // a seguir abre o cartão de início do jogo. Quem já entra pela app do jogo, ou por um desafio de um amigo, passa logo à frente.
  let pn = null, tem = false, quer = false, veio = 0, falha = '', espera = 0;
  // uma linha pequena com o estado, para quem pedir ajuda: versão do navegador, janela, pedido, instalado, falha
  const codigo = () => [(UA.match(/SamsungBrowser\/\d+|Edg\w*\/\d+|Firefox\/\d+|Chrome\/\d+|Version\/\d+/) || ['?'])[0], android ? 'A' : ios ? 'i' : 'PC', noSite ? 'site' : naApp ? 'janela' : 'sep', 'p' + veio, 'i' + +tem, 's' + +!!(navigator.serviceWorker && navigator.serviceWorker.controller), falha].filter(Boolean).join(' · ');
  const pinta = () => { if (!pn) return; const c = pn.querySelector('.ins'), b = pn.querySelector('#bInst'); b.hidden = tem; b.classList.toggle('p', !tem); pn.querySelector('#bJogar').classList.toggle('p', tem);
    c.innerHTML = tem ? `<b>${$t`Jogo instalado!`}</b>` + $t`<p>Abre-o pelo ícone, no ecrã principal ou na lista de apps. Assim não aparece a barra do navegador.</p>` : !quer || C.pedido ? '' : performance.now() < espera ? '<div class="anda"></div>' : passos() + `<small>${codigo()}</small>` + (noSite ? `<a class="bt" target="_blank" rel="noopener" href="${url(slug)}?instalar=app">${sitio}</a>` : '') };
  const segue = () => { if (pn) pn.remove(); pn = null; try { sessionStorage.setItem('gof-entrou', slug) } catch (e) {} };
  const pede = async () => { const p = C.pedido; if (!p) return; C.pedido = null; let r = null; try { p.prompt(); r = (await p.userChoice).outcome } catch (e) { falha = e.name || 'erro' } quer = !!falha; espera = 0; if (r === 'accepted') { tem = true; segue(); GOF.toast($t`Jogo instalado!`) } else pinta() };
  const passo = () => { quer = true; espera = performance.now() + (ios ? 0 : 4500); pinta(); setTimeout(pinta, 4550) };
  const instala = () => { if (C.pedido) return pede(); if (noSite && !ios) { const a = document.createElement('a'); a.href = url(slug) + '?instalar=app'; a.target = '_blank'; a.rel = 'noopener'; return a.click() }
    // no computador, o Chrome e o Edge recentes instalam a página onde se está, mesmo sem terem feito o pedido
    if (propria && navigator.install && navigator.userActivation && navigator.userActivation.isActive) return navigator.install().then(() => { tem = true; segue(); GOF.toast($t`Jogo instalado!`) }, e => { if (e.name !== 'AbortError') { falha = e.name; passo() } });
    passo() };
  addEventListener('beforeinstallprompt', e => { if (!propria) return; e.preventDefault(); C.pedido = e; veio++; tem = false; pinta(); if (quer && navigator.userActivation && navigator.userActivation.isActive) pede() }); addEventListener('appinstalled', () => { if (!propria) return; C.pedido = null; tem = true; pinta() });
  if (propria && navigator.getInstalledRelatedApps) navigator.getInstalledRelatedApps().then(a => { if (a.length && !C.pedido) { tem = true; pinta() } }).catch(() => {});
  // chama-se depois de montado o cartão de início (#pIni), de onde vêm o nome e a frase do jogo
  C.entrada = () => { const app = propria && C.instalada(); if (app) { const s = document.querySelector('.barra a.ic'); if (s) s.hidden = true } let ja = false; try { ja = sessionStorage.getItem('gof-entrou') === slug && performance.getEntriesByType('navigation')[0].type === 'reload' } catch (e) {}
    if (app || ja || !(propria || noSite) || C.desafio) return; const t = q => document.querySelector('#pIni ' + q).textContent;
    pn = document.createElement('div'); pn.className = 'veu'; pn.id = 'pEnt'; pn.innerHTML = `<div class="cx"><a class="volta" href="https://${DOM}/">‹ Games on Fire</a><img src="/${slug}/icone-192.png" alt="" width="104" height="104"><h1></h1><p></p><div class="col"><button class="bt inst" id="bInst" type="button"><span>${$t`Instalar`}</span><small>${$t`ícone de acesso direto e rápido na próxima vez`}</small></button><div class="ins"></div><button class="bt" id="bJogar" type="button">${$t`Jogar`}</button></div></div>`;
    pn.querySelector('h1').textContent = t('h1'); pn.querySelector('p').textContent = t('p'); document.body.append(pn); pn.querySelector('#bInst').onclick = instala; pn.querySelector('#bJogar').onclick = () => { GOF.inteiro(); segue() }; pinta(); if (propria && /[?&]instalar=/.test(L.search)) instala() };
  // guarda já os ficheiros do jogo, para abrir sem rede logo depois da primeira visita
  addEventListener('load', () => { if (!('serviceWorker' in navigator) || !window.caches || C.movido) return; navigator.serviceWorker.ready.then(async () => { const n = (await caches.keys()).find(k => k.startsWith('gof-')); if (!n) return; const c = await caches.open(n); for (const u of [L.pathname, ...performance.getEntriesByType('resource').map(r => r.name)]) { const x = new URL(u, L.href); if (x.origin === L.origin && !(await c.match(x.href))) c.add(x.href).catch(() => {}) } }).catch(() => {}) });
  return C;
})();
