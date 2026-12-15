// Painel de Azulejos: regras, sem ecrã. Parede de 8 por 13; as peças têm 2 a 5 azulejos e caem uma de cada vez.
const AZULEJOS = (() => {
  const W = 8, H = 13;
  // forma, quantidade de azulejos e vidrado (1 cobalto, 2 amarelo, 3 verde, 4 manganês, 5 turquesa)
  const F = [['11', 1], ['111', 2], ['11/10', 3], ['111/100', 1], ['111/001', 4], ['111/010', 5], ['11/11', 2], ['111/110', 3], ['111/101', 4], ['110/011/001', 5]].map(([s, v]) => { const c = []; s.split('/').forEach((l, y) => [...l].forEach((b, x) => { if (b === '1') c.push([x, y]) })); const r = [c]; for (let k = 0; k < 3; k++) { const u = r[k], my = Math.max(...u.map(p => p[1])); r.push(u.map(([x, y]) => [my - y, x])) } return { v, n: c.length, r } });
  const cabe = (g, f, r, x, y) => { for (const [a, b] of F[f].r[r]) { const X = x + a, Y = y + b; if (X < 0 || X >= W || Y >= H || (Y >= 0 && g[Y * W + X])) return false } return true };
  const larg = (f, r) => Math.max(...F[f].r[r].map(p => p[0])) + 1, alt = (f, r) => Math.max(...F[f].r[r].map(p => p[1])) + 1;
  // rodar: se não couber no sítio, tenta encostar-se ao lado ou subir
  const roda = (g, p, s) => { const r = (p.r + (s || 1) + 4) % 4, dx = Math.round((larg(p.f, p.r) - larg(p.f, r)) / 2); for (const [a, b] of [[dx, 0], [dx - 1, 0], [dx + 1, 0], [dx, -1], [dx - 2, 0], [dx + 2, 0], [dx - 1, -1], [dx + 1, -1]]) if (cabe(g, p.f, r, p.x + a, p.y + b)) return { ...p, r, x: p.x + a, y: p.y + b }; return null };
  const fundo = (g, p) => { let y = p.y; while (cabe(g, p.f, p.r, p.x, y + 1)) y++; return y };
  const nasce = f => ({ f, r: 0, x: Math.floor((W - larg(f, 0)) / 2), y: -alt(f, 0) + 1 });
  // assenta a peça; devolve as linhas cheias (já tiradas) e se transbordou
  const assenta = (g, p) => { let fora = false; for (const [a, b] of F[p.f].r[p.r]) { const Y = p.y + b; if (Y < 0) fora = true; else g[Y * W + p.x + a] = F[p.f].v } const L = [], tira = []; for (let y = 0; y < H; y++) { let c = true; for (let x = 0; x < W; x++) if (!g[y * W + x]) { c = false; break } if (c) { L.push(y); tira.push(g.slice(y * W, y * W + W)) } } for (const y of L) { g.splice(y * W, W); g.unshift(...Array(W).fill(0)) } return { L, tira, fora } };
  const dif = d => ({ passo: 1.05 * (.15 / 1.05) ** d, ajuda: Math.max(0, .75 - d), partidas: d < .35 ? 0 : Math.round((d - .35) * 7), grandes: .1 + d * 1.3, meta: Math.round(6 + d * 8) });
  const sorteia = (R, q, ant) => { const w = F.map((f, i) => (f.n === 5 ? q.grandes : f.n === 2 ? .55 : 1) * (i === ant ? .25 : 1)); let s = w.reduce((a, b) => a + b, 0) * R(); for (let i = 0; i < w.length; i++) if ((s -= w[i]) <= 0) return i; return 0 };
  const parede = (R, q) => { const g = Array(W * H).fill(0); for (let k = 0; k < q.partidas; k++) { const b = Math.floor(R() * W), c = (b + 2 + Math.floor(R() * 4)) % W; for (let x = 0; x < W; x++) if (x !== b && x !== c) g[(H - 1 - k) * W + x] = 9 } return g };
  const pontos = (n, seg) => (n ? [0, 100, 260, 480, 760, 1100][n] : 0) + Math.max(0, seg - 1) * 40;
  const nota = g => { let h = 0, ant = null, b = 0, m = 0, des = 0; for (let x = 0; x < W; x++) { let y = 0; while (y < H && !g[y * W + x]) y++; const a = H - y; h += a; m = Math.max(m, a); for (let k = y + 1; k < H; k++) if (!g[k * W + x]) b++; if (ant != null) des += Math.abs(a - ant); ant = a } return -h * .5 - b * 4 - des * .55 - (m > 9 ? (m - 9) * 5 : 0) };
  const melhor = (g, f, R, erro) => { let m = null; for (let r = 0; r < 4; r++) for (let x = 0; x <= W - larg(f, r); x++) { const p = { f, r, x, y: -alt(f, r) }; if (!cabe(g, f, r, x, p.y)) continue; p.y = fundo(g, p); const u = g.slice(), a = assenta(u, p); const v = nota(u) + a.L.length * 7 - (a.fora ? 99 : 0) + (erro ? (R() - .5) * erro : 0); if (!m || v > m.v) m = { v, p } } return m };
  // nos níveis baixos, a peça seguinte é muitas vezes uma que assenta bem na parede
  const escolhe = (g, R, q, ant) => { let f = sorteia(R, q, ant); if (R() < q.ajuda) { let b = melhor(g, f, R, 0); for (let k = 0; k < 2; k++) { const c = sorteia(R, q, ant), m = melhor(g, c, R, 0); if (m && (!b || m.v > b.v)) { b = m; f = c } } } return f };
  return { escolhe, W, H, F, cabe, larg, alt, roda, fundo, nasce, assenta, dif, sorteia, parede, pontos, melhor };
})();
if (typeof module !== 'undefined') module.exports = AZULEJOS;
