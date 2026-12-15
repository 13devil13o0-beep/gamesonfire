// Chuva de Planetas: regras, sem ecrã. Medidas em diâmetros de planeta: o campo tem 9 de largura.
// g[l][c]: 0 vazio, 1 a 6 cor, 9 rocha (não faz par; só cai quando perde o apoio), 10 teto. As linhas ímpares (conforme `par`) andam meio planeta ao lado e têm 8.
const PLANETAS = (() => {
  const N = 9, AL = .866, LIM = 11, NY = LIM * AL + 1.55;   // LIM: a linha onde a chuva chega à Arca; NY: altura da nave
  const impar = (e, l) => (l + e.par) % 2 === 1, cols = (e, l) => impar(e, l) ? N - 1 : N;
  const centro = (e, l, c) => [c + (impar(e, l) ? 1 : .5), l * AL + .5];
  const viz = (e, l, c) => { const o = impar(e, l) ? 1 : 0; return [[l, c - 1], [l, c + 1], [l - 1, c - 1 + o], [l - 1, c + o], [l + 1, c - 1 + o], [l + 1, c + o]].filter(([a, b]) => a >= 0 && b >= 0 && b < cols(e, a)) };
  const em = (e, l, c) => e.g[l] ? e.g[l][c] || 0 : 0;
  const linha = (e, R, q, l) => { const L = []; for (let c = 0; c < cols(e, l); c++) { const a = c && R() < q.liga ? L[c - 1] : 0; L.push(a && a < 9 ? a : R() < q.rocha ? 9 : 1 + Math.floor(R() * q.cores)) } return L };
  const dif = d => ({ cores: d < .3 ? 4 : d < .78 ? 5 : 6, linhas: Math.round(4 + d * 4), falhas: Math.round(7 - d * 3.6), rocha: d < .45 ? 0 : (d - .45) * .16, liga: .5 - d * .3, mira: 1 - d * .55, reserva: Math.round(2 + d * 3) });
  // do nível do jogador (0 a 1) para a dificuldade: espalha os jogadores pelos cinco níveis
  const curva = g => g < .2 ? g * 2 : .4 + .6 * (g - .2) / .8;
  const novo = (R, q) => { const e = { par: 0, g: [], falhou: 0, res: q.reserva }; for (let l = 0; l < q.linhas; l++) e.g.push(linha(e, R, q, l)); return e };
  const cores = e => { const s = new Set(); for (const L of e.g) for (const v of L) if (v && v < 9) s.add(v); return [...s].sort() };
  // a próxima cor é sempre uma que ainda exista no céu
  const proxima = (e, R) => { const c = cores(e); return c.length ? c[Math.floor(R() * c.length)] : 1 };
  // percurso do tiro, com os ressaltos nas margens: {pts, l, c}
  const tiro = (e, a) => { let x = N / 2, y = NY, dx = Math.cos(a), dy = Math.sin(a); const pts = [[x, y]], D = .05; for (let k = 0; k < 900; k++) { x += dx * D; y += dy * D; if (x < .5) { x = 1 - x; dx = -dx; pts.push([.5, y]) } else if (x > N - .5) { x = 2 * N - 1 - x; dx = -dx; pts.push([N - .5, y]) } let bate = y <= .5; const l0 = Math.round((y - .5) / AL);
        if (!bate) for (let l = Math.max(0, l0 - 1); l <= l0 + 1 && !bate; l++) if (e.g[l]) for (let c = 0; c < cols(e, l); c++) if (e.g[l][c]) { const [u, v] = centro(e, l, c); if ((u - x) ** 2 + (v - y) ** 2 < .76) { bate = true; break } }
        if (bate) { let m = null; for (let l = Math.max(0, l0 - 1); l <= l0 + 1; l++) for (let c = 0; c < cols(e, l); c++) if (!em(e, l, c)) { const [u, v] = centro(e, l, c), q = (u - x) ** 2 + (v - y) ** 2; if ((!m || q < m.q) && (l === 0 || viz(e, l, c).some(([a, b]) => em(e, a, b)))) m = { q, l, c } } pts.push([x, y]); return m ? { pts, l: m.l, c: m.c } : null } } return null };
  const grupo = (e, l, c) => { const v = em(e, l, c), G = [[l, c]], s = new Set([l + ',' + c]); for (let i = 0; i < G.length; i++) for (const [a, b] of viz(e, ...G[i])) if (em(e, a, b) === v && !s.has(a + ',' + b)) { s.add(a + ',' + b); G.push([a, b]) } return G };
  const soltos = e => { const s = new Set(), Q = []; if (e.g[0]) e.g[0].forEach((v, c) => { if (v) { Q.push([0, c]); s.add('0,' + c) } }); for (let i = 0; i < Q.length; i++) for (const [a, b] of viz(e, ...Q[i])) if (em(e, a, b) && !s.has(a + ',' + b)) { s.add(a + ',' + b); Q.push([a, b]) } const L = []; e.g.forEach((r, l) => r.forEach((v, c) => { if (v && !s.has(l + ',' + c)) L.push([l, c, v]) })); return L };
  const apara = e => { while (e.g.length && e.g[e.g.length - 1].every(v => !v)) e.g.pop() };
  // pousa o planeta: devolve os que rebentam e os que caem. cor 7 é o cometa, que leva tudo à volta.
  const pousa = (e, l, c, cor) => { while (e.g.length <= l) e.g.push(Array(cols(e, e.g.length)).fill(0)); let R = []; if (cor === 7) { e.g[l][c] = 8; R = [[l, c]]; for (const [a, b] of viz(e, l, c)) { const bom = (x, y) => { const v = em(e, x, y); return v && v !== 10 }; if (bom(a, b)) R.push([a, b]); for (const [u, v] of viz(e, a, b)) if (bom(u, v)) R.push([u, v]) } const s = new Set(); R = R.filter(([a, b]) => !s.has(a + ',' + b) && s.add(a + ',' + b)) } else { e.g[l][c] = cor; const G = grupo(e, l, c); if (G.length >= 3) R = G }
    const reb = R.map(([a, b]) => { const v = e.g[a][b]; e.g[a][b] = 0; return [a, b, v] }), cai = reb.length ? soltos(e) : []; for (const [a, b] of cai) e.g[a][b] = 0; apara(e); if (reb.length) e.falhou = 0; else e.falhou++; e.n = (e.n || 0) + 1; return { reb, cai } };
  const desce = (e, R, q) => { e.par ^= 1; e.g.unshift([]); // a reserva de linhas novas tem fim: depois desce o teto, para a partida acabar sempre
    if (e.res === 0) e.g[0] = Array(cols(e, 0)).fill(10); else { e.g[0] = linha(e, R, q, 0); if (e.res) e.res-- } e.falhou = 0; e.n = 0 };
  // desce quando se falha muito, e também de tempos a tempos, para ninguém ficar a empatar
  const deve = (e, q) => e.falhou >= q.falhas || e.n >= q.falhas * 3.5;
  const perdeu = e => e.g.length > LIM && e.g[LIM].some(Boolean) || e.g.length > LIM + 1;
  const limpo = e => e.g.every(L => L.every(v => !v || v >= 9)) || !e.g.length;
  const pontos = (r, c) => r * 10 + c * c * 5 + c * 10;
  return { N, AL, LIM, NY, curva, cols, centro, viz, em, dif, novo, cores, proxima, tiro, pousa, desce, deve, perdeu, limpo, pontos };
})();
if (typeof module !== 'undefined') module.exports = PLANETAS;
