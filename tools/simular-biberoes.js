// Carreiras simuladas da Hora do Biberão. `erro`: com que frequência o jogador verte sem pensar.
global.window = global; global.addEventListener = () => {}; global.localStorage = { getItem: () => null, setItem() {} };
const G = require('../rapidos/base.js'), B = require('../biberoes/jogar/regras.js'), R = Math.random; let tm = 0;
function partida(d, erro) { const t0 = Date.now(), e = B.novo(R, B.dif(d)); tm = Math.max(tm, Date.now() - t0); let T = e.T, p = e.pac, des = 3, ant = null, plano = [];
  while (p > 0) { if (B.ganhou(T)) return { v: 1, e }; const J = B.jogadas(T); if (!J.length) { if (des && ant) { des--; T = ant; plano = []; ant = null; continue } return { v: 0, e } }
    let m; if (R() < erro * (B.dif(d).oc ? 1.4 : 1)) { m = J.map(([a, b]) => [T[b].length ? 2 * B.fio(T[b]) + R() * 3 : R() * 3, a, b]).sort((x, y) => y[0] - x[0])[0].slice(1); plano = [] } else { if (!plano.length) plano = B.resolve(T, 6000) || []; m = plano.shift() || J[0] } ant = B.copia(T); B.verte(T, m[0], m[1]); p-- } return { v: B.ganhou(T) ? 1 : 0, e } }
const J = [['perito', .04], ['bom', .12], ['mediano', .25], ['fraco', .45], ['muito fraco', .7]];
for (const d of [0, .25, .5, .75, 1]) console.log(d, J.map(([n, e]) => { let w = 0, m = 0; for (let i = 0; i < 40; i++) { const r = partida(d, e); w += r.v; m += r.e.min } return n + ' ' + Math.round(w / .4) + '% ' + Math.round(m / 40) }).join(' | '));
for (const [n, e] of J) { const L = G.nivel('x'), H = []; for (let i = 0; i < 70; i++) { const v = partida(L.dif(), e).v; H.push(v); L.fim(v) } const p = a => Math.round(a.reduce((x, y) => x + y, 0) / a.length * 100) + '%'; console.log(n, '| 1-20', p(H.slice(0, 20)), '| 21-70', p(H.slice(20)), '| g', L.D.g.toFixed(2), L.nome()) } console.log('preparar, pior caso', tm, 'ms');
