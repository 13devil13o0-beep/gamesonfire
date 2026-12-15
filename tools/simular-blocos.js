// Carreiras simuladas do Porão da Arca: confirma que o nível automático leva cada tipo de jogador a perto de 70% de vitórias.
//   node tools/simular-blocos.js
global.window = global; global.addEventListener = () => {}; global.localStorage = { getItem: () => null, setItem() {} };
const G = require('../rapidos/base.js'), P = require('../blocos/jogar/regras.js');
function partida(d, erro) {
  const R = Math.random, q = P.dif(d), t = Array(64).fill(0); P.espalha(t, R, q.presas, true); let ban = P.carga(t, R, q), c = 0, s = 0, n = 0, g = 1;
  for (;;) { if (P.acabou(t, ban)) { if (g) { g--; ban = P.carga(t, R, q); n += 3; if (P.acabou(t, ban)) return { v: 0, n, s }; continue } return { v: 0, n, s } }
    let b = null; ban.forEach((p, i) => { if (!p) return; const m = P.melhor(t, P.FORMAS[p.f]); if (m) { const v = m.v + (R() - .5) * erro * 14; if (!b || v > b.v) b = { i, m, v } } });
    // quem erra nem sempre vê o melhor sítio
    const f = P.FORMAS[ban[b.i].f]; let { x, y } = b.m; if (R() < erro) { const o = []; for (let a = 0; a <= 8 - f.h; a++) for (let e = 0; e <= 8 - f.w; e++) if (P.cabeEm(t, f, e, a)) o.push([e, a]); [x, y] = o[Math.floor(R() * o.length)] }
    c += P.pousa(t, f, x, y, 1).L.length; n++; ban[b.i] = null;
    if (c >= q.meta) { c = 0; if (++s >= P.SALTOS) return { v: 1, n, s }; P.alija(t); P.espalha(t, R, q.detritos); g = Math.min(2, g + 1) } if (!ban.some(Boolean)) ban = P.carga(t, R, q) } }
console.log('dificuldade fixa, % vitórias por erro do jogador (0 a 0,5):');
for (const d of [0, .25, .5, .75, 1]) console.log(d, [0, .1, .2, .35, .5].map(e => { let w = 0, n = 0; for (let i = 0; i < 150; i++) { const r = partida(d, e); w += r.v; n += r.n } return Math.round(w / 1.5) + '% ' + Math.round(n / 150) + 'p' }).join(' | '));
for (const [nome, e] of [['perito', 0], ['bom', .1], ['mediano', .2], ['fraco', .35], ['muito fraco', .5]]) for (let r = 0; r < 2; r++) { const L = G.nivel('x'), H = []; for (let i = 0; i < 80; i++) { const v = partida(L.dif(), e).v; H.push(v); L.fim(v) } const pc = a => Math.round(a.reduce((x, y) => x + y, 0) / a.length * 100) + '%'; console.log(nome, '| 1-20', pc(H.slice(0, 20)), '| 21-80', pc(H.slice(20)), '| g', L.D.g.toFixed(2), L.nome()) }
