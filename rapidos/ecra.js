// Ecrãs comuns dos Jogos rápidos: barra, início, pausa, resultado, tela e confetes. Cada jogo chama ECRA.monta({...}) uma vez.
const ECRA = (() => {
  const { $, cl } = GOF, NS = { parado: true, T: {}, W: 0, H: 0 }; let C = null, cv, cx, vivo = 0, conf = [], modo = '', ult = 0;
  const ico = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
  const bt = (id, t, p) => `<button class="bt${p ? ' p' : ''}" id="${id}" type="button">${t}</button>`;
  // C: {slug, nome, frase, ajudaTela, niveis:[[rótulo, NV]], modos:[{id, nome, sub}], joga(id), recomeca(), pausa(), continua(), sobrePausa(), recT, partilha(), musica:{tema, est()}, mede(W,H), desenha(t, cx, dt)}
  function monta(c) { C = c; const ops = [['som', $t`Som`], ['voz', $t`Voz`], ['vib', $t`Vibração`]].filter(o => !(c.sem || []).includes(o[0]));
    document.body.insertAdjacentHTML('beforeend', `<canvas id="jogo" tabindex="0" role="application" aria-label="${c.ajudaTela}"></canvas>
<header class="barra"><a class="ic" href="../" aria-label="${$t`Sair do jogo`}">${ico('M15 5l-7 7 7 7')}</a><b>${c.nome}</b><span class="esp"></span><span id="hud"></span><button class="ic" id="bMenu" type="button" aria-label="${$t`Pausa e opções`}">${ico('M9 5v14M15 5v14')}</button></header>
<div id="toast" role="status"></div><div class="sr" id="voz" aria-live="polite"></div>
<div class="veu" id="pIni"><div class="cx"><h1>${c.nome}</h1><p>${c.frase}</p><div class="col">${c.modos.map((m, i) => `<button class="bt e${i ? '' : ' p'}" data-modo="${m.id}" type="button"><span></span><small></small></button>`).join('')}</div><div id="extra"></div>
<div class="niv">${c.niveis.map((n, i) => `<div class="cab"><span><b id="nN${i}"></b>${n[0] ? ' · ' + n[0] : ''}</span><span id="nP${i}"></span></div><div class="pb"${i < c.niveis.length - 1 ? ' style="margin-bottom:10px"' : ''}><i id="nB${i}"></i></div>`).join('')}
<div class="seg" id="nM" role="group" aria-label="${$t`Dificuldade`}"><button type="button" data-m="auto">${$t`Automática`}</button><button type="button" data-m="facil">${$t`Fácil`}</button><button type="button" data-m="normal">${$t`Normal`}</button></div></div></div></div>
<div class="veu" id="pMenu" hidden><div class="cx"><h2>${$t`Pausa`}</h2><p id="mT"></p><div class="seg" id="mO" role="group" aria-label="${$t`Opções`}" style="margin:0 0 12px">${ops.map(o => `<button type="button" data-o="${o[0]}">${o[1]}</button>`).join('')}</div>
<div class="col du">${bt('bCont', $t`Continuar`, 1)}${bt('bRec', c.recT || $t`Recomeçar`)}${bt('bIni', $t`Mudar de modo`)}</div></div></div>
<div class="veu" id="pRes" hidden><div class="cx"><h2 id="rT"></h2><p id="rP"></p><div class="nums" id="rN"></div><div id="rL" class="tab" hidden></div><div class="facto" id="rF"><b></b><span></span></div><div class="col du">${bt('bOutra', '', 1)}${bt('bPart', $t`Partilhar`)}${bt('bIni2', $t`Mudar de modo`)}</div></div></div>`);
    cv = $('jogo'); cx = cv.getContext('2d'); NS.cv = cv; NS.cx = cx;
    for (const b of document.querySelectorAll('[data-modo]')) b.onclick = () => joga(b.dataset.modo);
    for (const b of $('nM').children) b.onclick = () => { c.niveis.forEach(n => n[1].modo(b.dataset.m)); pinta() };
    for (const b of $('mO').children) b.onclick = () => b.setAttribute('aria-pressed', String(GOF.opcao(b.dataset.o)));
    $('bMenu').onclick = pausa; $('bCont').onclick = continua; $('bRec').onclick = () => { comeca(); c.recomeca(); toca(1) }; $('bIni').onclick = inicio; $('bIni2').onclick = () => PUB.entre(c.slug, inicio); $('bOutra').onclick = () => PUB.entre(c.slug, () => { comeca(); c.outra ? c.outra(modo) : c.recomeca(); toca(1) }); $('bPart').onclick = () => c.envia && c.envia(modo) ? 0 : GOF.partilhar(c.partilha() + '\n' + (PT ? `https://gamesonfire.net/${c.slug}/` : CASA.url(c.slug)));
    addEventListener('keydown', e => { if (e.key === 'Escape') { if (!$('pMenu').hidden) continua(); else pausa() } }); document.addEventListener('visibilitychange', () => { if (document.hidden) pausa() });
    addEventListener('resize', tela); const s = getComputedStyle(document.documentElement); for (const k of ['bg', 'bg2', 'pa', 'ink', 'mut', 'line', 'c', 'c2']) NS.T[k] = s.getPropertyValue('--' + k).trim(); NS.T.claro = document.documentElement.dataset.tema === 'claro';
    if (c.musica) MUSICA.liga(c.musica); LINGUA.liga(document.querySelector('#pIni .cx')); if (!PT) document.title = c.nome + ' | Games on Fire'; tela(); inicio(); CASA.entrada(); PARTILHA.poe(c.nome, c.convite || c.nome + ': ' + c.frase, CASA.url(c.slug)); if ('serviceWorker' in navigator) navigator.serviceWorker.register('../../sw.js').catch(() => {}) }
  function tela() { const d = Math.min(2.5, devicePixelRatio || 1); NS.W = innerWidth; NS.H = innerHeight; cv.width = Math.round(NS.W * d); cv.height = Math.round(NS.H * d); cx.setTransform(d, 0, 0, d, 0, 0); C.mede(NS.W, NS.H); acorda() }
  const fecha = () => { for (const p of ['pIni', 'pMenu', 'pRes']) $(p).hidden = true };
  function comeca() { fecha(); NS.parado = false; GOF.inteiro(); cv.focus({ preventScroll: true }); acorda() }
  const toca = novo => { if (C.musica) MUSICA.ve(novo) };
  function joga(id) { modo = id; NS.modo = id; comeca(); C.joga(id); toca(1) }
  function continua() { fecha(); NS.parado = false; cv.focus({ preventScroll: true }); if (C.continua) C.continua(); toca(); acorda() }
  function pausa() { if (NS.parado) return; NS.parado = true; toca(); if (C.pausa) C.pausa(); for (const b of $('mO').children) b.setAttribute('aria-pressed', String(GOF.op[b.dataset.o])); $('mT').textContent = C.sobrePausa(); $('bRec').hidden = !!(C.semRecomecar && C.semRecomecar()); $('pMenu').hidden = false; $('bCont').focus({ preventScroll: true }) }
  function inicio() { NS.parado = true; fecha(); C.modos.forEach(m => { const b = document.querySelector(`[data-modo="${m.id}"]`); b.hidden = !!m.mostra && !m.mostra(); b.children[0].textContent = typeof m.nome === 'function' ? m.nome() : m.nome; b.children[1].textContent = m.sub ? m.sub() : '' }); GOF.realca(C.modos.map(m => [document.querySelector(`[data-modo="${m.id}"]`), !!m.meio && m.meio()])); if (C.extra) C.extra($('extra')); pinta(); $('pIni').hidden = false; acorda() }
  function pinta() { C.niveis.forEach(([, N], i) => { $('nN' + i).textContent = N.nome(); $('nP' + i).textContent = N.D.modo !== 'auto' ? (i ? '' : $t`O nível só sobe na Automática`) : N.seguinte() ? $t`a caminho de ${N.seguinte()}` : $t`o nível mais alto`; $('nB' + i).style.width = Math.round(N.caminho() * 100) + '%' }); for (const b of $('nM').children) b.setAttribute('aria-pressed', String(b.dataset.m === C.niveis[0][1].D.modo)) }
  // tabela: [título, [[nome, valor, sou eu], ...]]
  function tabela(l) { const d = $('rL'); d.hidden = !l; d.innerHTML = ''; if (!l) return; const h = document.createElement('b'); h.textContent = l[0]; d.append(h); l[1].forEach(([a, b, eu], i) => { const x = document.createElement('div'); if (eu) x.className = 'eu'; for (const t of [i + 1 + (PT ? '.º' : '.'), a, b]) { const s = document.createElement('span'); s.textContent = t; x.append(s) } d.append(x) }) }
  // r: {t, p, nums:[[rótulo, valor]], facto:[nome, texto], outra}
  function resultado(r, ms) { NS.parado = true; toca(); setTimeout(() => { $('rT').textContent = r.t; $('rP').textContent = r.p; $('rN').innerHTML = ''; for (const [a, b] of r.nums) { const d = document.createElement('div'), s = document.createElement('small'), g = document.createElement('strong'); s.textContent = a; g.textContent = b; d.append(s, g); $('rN').append(d) } tabela(r.lista); $('bPart').textContent = r.parte || $t`Partilhar`; $('rF').hidden = !r.facto; if (r.facto) { $('rF').children[0].textContent = r.facto[0]; $('rF').children[1].textContent = r.facto[1] } $('bOutra').textContent = r.outra || $t`Jogar outra vez`; $('pRes').hidden = false; $('bOutra').focus({ preventScroll: true }) }, ms == null ? 900 : ms) }
  function acorda() { if (!vivo) vivo = requestAnimationFrame(volta) }
  // desenha() devolve true enquanto houver movimento; parado, o ecrã não gasta bateria
  function volta(t) { vivo = 0; const agora = performance.now(), dt = Math.min(.05, ult ? (agora - ult) / 1000 : 0); ult = agora; cx.fillStyle = NS.T.bg; cx.fillRect(0, 0, NS.W, NS.H); let m = C.desenha(agora, cx, dt);
    if (conf.length) { m = true; conf = conf.filter(p => (p.v -= dt) > 0); for (const p of conf) { p.vy += 900 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.a += p.r * dt; cx.save(); cx.translate(p.x, p.y); cx.rotate(p.a); cx.globalAlpha = Math.min(1, p.v * 2); cx.fillStyle = p.c; cx.fillRect(-5, -3, 10, 6); cx.restore() } }
    if (m) acorda(); else ult = 0 }
  function festa(cores, x, y) { if (GOF.calmo()) return; x = x == null ? NS.W / 2 : x; y = y == null ? NS.H * .4 : y; for (let i = 0; i < 90; i++) { const a = Math.random() * 7, v = 150 + Math.random() * 520; conf.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 260, a, r: (Math.random() - .5) * 14, c: cores[i % cores.length], v: 1 + Math.random() }) } acorda() }
  const rr = (x, y, w, h, r) => { cx.beginPath(); cx.roundRect(x, y, w, h, r) };
  // texto do dia para a partilha, e legendas dos modos diários
  const dataPT = d => PT ? d.split('-').reverse().join('/') : new Date(d + 'T12:00:00').toLocaleDateString(LOCAIS[LANG]);
  const subDia = D => D.feito() ? $t`${GOF.num(D.pts())} pontos hoje` : D.seguidos() ? D.seguidos() > 1 ? $t`${D.seguidos()} dias seguidos` : $t`1 dia seguido` : $t`igual para todos`;
  const fraseDia = D => D.seguidos() > 1 ? $t`${D.seguidos()} dias seguidos. Amanhã há outro.` : $t`Amanhã há outro, igual para todos.`;
  return Object.assign(NS, { monta, joga, aberto: () => !$('pIni').hidden, acorda, resultado, inicio, pausa, festa, rr, dataPT, subDia, fraseDia, fimConf: () => { conf = [] } });
})();
