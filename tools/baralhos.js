// Escolhe os baralhos de Cartas na Tasca: só entram os que têm solução provada, por ordem de dificuldade.
//   node tools/baralhos.js > cartas/jogar/baralhos.js
// FreeCell: a dificuldade é o esforço do computador a resolver (mediana de 5 tentativas). Paciência: a percentagem de vezes
// que um jogador simulado, que só vê as cartas viradas, consegue ganhar.
global.window = global; global.addEventListener = () => {}; global.localStorage = { getItem: () => null, setItem() {} };
const G = require('../rapidos/base.js'), C = require('../cartas/jogar/regras.js');
const R = G.acaso(20261215), out = {}, med = a => a.sort((x, y) => x - y)[a.length >> 1];
for (const [k, o, total] of [['fc4', 4, 360], ['fc3', 3, 120]]) { const L = []; for (let s = 1; L.length < total; s++) { const n = []; let ok = false; for (let t = 0; t < 5; t++) { const r = C.resolve(C.dar('fc', G.acaso(s), o), 4000, R); if (r.J) ok = true; n.push(r.J ? r.nos : 4000) } if (ok) L.push([med(n), s]) } L.sort((a, b) => a[0] - b[0]); out[k] = L.map(x => x[1]); console.error(k, 'esforço', [0, .25, .5, .75, .99].map(q => L[Math.floor(q * L.length)][0]).join(' ')) }
for (const [k, o, total] of [['p1', 1, 360], ['p3', 3, 160]]) { const L = []; let s = 1; for (; L.length < total; s++) { let w = 0; for (let t = 0; t < 60; t++) if (C.joga(C.dar('pac', G.acaso(s), o), R)) w++; if (w) L.push([w / 60, s]) } L.sort((a, b) => b[0] - a[0]); out[k] = L.map(x => x[1]); console.error(k, 'vistos', s, 'vitórias', [0, .25, .5, .75, .99].map(q => Math.round(L[Math.floor(q * L.length)][0] * 100) + '%').join(' ')) }
console.log('// Gerado por tools/baralhos.js. Cada número é um baralho com solução, do mais fácil para o mais difícil.\nconst BARALHOS = ' + JSON.stringify(out) + ';');
