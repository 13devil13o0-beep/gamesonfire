// Porão da Arca: as regras, sem ecrã (os testes em tools/ usam este mesmo ficheiro).
// Porão de 8x8. t[i]: 0 vazio, 1 a 6 caixa normal, 11 a 16 caixa presa (a primeira linha solta-a, a segunda tira-a).
const PORAO = (() => {
  const N = 8;
  // formas e peso: as pequenas ajudam, as grandes apertam
  const F = [['1', 5], ['11', 7], ['111', 9], ['1111', 6], ['11111', 4], ['11/11', 8], ['111/111', 5], ['111/111/111', 3], ['10/11', 9], ['100/100/111', 5], ['10/10/11', 9], ['01/01/11', 9], ['010/111', 8], ['110/011', 5], ['011/110', 5], ['10/01', 3]];
  const FORMAS = []; // todas as rotações diferentes
  F.forEach(([s, p]) => { let g = s.split('/').map(l => [...l].map(Number)); const v = new Set(), R = []; for (let k = 0; k < 4; k++) { const id = g.map(l => l.join('')).join('/'); if (!v.has(id)) { v.add(id); R.push(g) } g = g[0].map((_, c) => g.map(l => l[c]).reverse()) }
    for (const g of R) { const c = []; g.forEach((l, y) => l.forEach((b, x) => { if (b) c.push([x, y]) })); FORMAS.push({ c, w: g[0].length, h: g.length, n: c.length, p: p / R.length }) } });
  const cabeEm = (t, f, x, y) => { if (x < 0 || y < 0 || x + f.w > N || y + f.h > N) return false; for (const [a, b] of f.c) if (t[(y + b) * N + x + a]) return false; return true };
  const cabe = (t, f) => { for (let y = 0; y <= N - f.h; y++) for (let x = 0; x <= N - f.w; x++) if (cabeEm(t, f, x, y)) return true; return false };
  const cheias = t => { const L = []; for (let i = 0; i < N; i++) { let a = true, b = true; for (let k = 0; k < N; k++) { if (!t[i * N + k]) a = false; if (!t[k * N + i]) b = false } if (a) L.push(['l', i]); if (b) L.push(['c', i]) } return L };
  const casas = L => { const s = new Set(); for (const [q, i] of L) for (let k = 0; k < N; k++) s.add(q === 'l' ? i * N + k : k * N + i); return s };
  // pousa a forma e tira as linhas cheias; devolve as linhas e as casas limpas
  const pousa = (t, f, x, y, cor) => { for (const [a, b] of f.c) t[(y + b) * N + x + a] = cor; const L = cheias(t), s = casas(L), fora = []; for (const i of s) { if (t[i] > 10) t[i] -= 10; else { fora.push([i, t[i]]); t[i] = 0 } } return { L, fora } };
  const buracos = t => { let b = 0; for (let i = 0; i < N * N; i++) if (!t[i]) { const x = i % N, y = i / N | 0; let v = 0; if (x === 0 || t[i - 1]) v++; if (x === N - 1 || t[i + 1]) v++; if (y === 0 || t[i - N]) v++; if (y === N - 1 || t[i + N]) v++; if (v >= 3) b += v === 4 ? 2 : 1 } return b };
  const melhor = (t, f) => { let m = null; for (let y = 0; y <= N - f.h; y++) for (let x = 0; x <= N - f.w; x++) if (cabeEm(t, f, x, y)) { const u = t.slice(), r = pousa(u, f, x, y, 1), v = r.L.length * 6 - buracos(u) * 1.1 + (x === 0 || y === 0 || x + f.w === N || y + f.h === N ? .4 : 0); if (!m || v > m.v) m = { v, x, y, u, L: r.L.length } } return m };
  // d (0 a 1) é a dificuldade: ajuda menos, formas maiores, mais linhas por salto e caixas presas
  const dif = d => ({ ajuda: .88 - .8 * d, grande: d, meta: Math.round(5 + 3 * d), presas: d < .3 ? 0 : Math.round((d - .3) * 12), detritos: d < .45 ? 0 : Math.round((d - .45) * 9) });
  const sorteia = (R, grande) => { let s = 0; const w = FORMAS.map(f => { const k = f.p * (f.n >= 5 ? .45 + 1.5 * grande : f.n <= 2 ? 1.3 - .9 * grande : 1); s += k; return k }); let r = R() * s; for (let i = 0; i < w.length; i++) if ((r -= w[i]) <= 0) return i; return 0 };
  // três caixas novas: com «ajuda», escolhe-se entre seis a que melhor assenta no que lá está
  const carga = (t, R, q) => { let u = t.slice(); const P = []; for (let k = 0; k < 3; k++) { let i = sorteia(R, q.grande); if (R() < q.ajuda) { let b = null; for (let j = 0; j < 6; j++) { const c = j ? sorteia(R, q.grande) : i, m = melhor(u, FORMAS[c]); if (m && (!b || m.v + FORMAS[c].n * .25 > b.v)) b = { v: m.v + FORMAS[c].n * .25, c, u: m.u } } if (b) { i = b.c; u = b.u } } P.push({ f: i, cor: 1 + Math.floor(R() * 6) }) }
    if (!P.some(p => cabe(t, FORMAS[p.f])) && q.ajuda > .12) { const o = FORMAS.map((f, i) => i).filter(i => FORMAS[i].n > 1 && cabe(t, FORMAS[i])); if (o.length) P[Math.floor(R() * 3)].f = o[Math.floor(R() * o.length)] }
    for (let i = 2; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [P[i], P[j]] = [P[j], P[i]] } return P };
  const espalha = (t, R, n, presa) => { const s = []; for (let k = 0, g = 0; k < n && g < 200; g++) { const i = Math.floor(R() * 64); if (t[i]) continue; t[i] = 1 + Math.floor(R() * 6) + (presa ? 10 : 0); if (cheias(t).length) { t[i] = 0; continue } s.push(i); k++ } return s };
  const acabou = (t, P) => !P.some(p => p && cabe(t, FORMAS[p.f]));
  // o salto larga pelo caminho as duas linhas mais cheias do porão
  const alija = t => { const c = []; for (let y = 0; y < N; y++) { let n = 0; for (let x = 0; x < N; x++) if (t[y * N + x]) n++; c.push([n, y]) } c.sort((a, b) => b[0] - a[0]); const fora = []; for (const [n, y] of c.slice(0, 2)) if (n) for (let x = 0; x < N; x++) { const i = y * N + x; if (t[i]) { fora.push([i, t[i] % 10]); t[i] = 0 } } return fora };
  const pontos = (n, L, seg) => n + (L ? 10 * L * L + 5 * Math.max(0, seg - 1) * L : 0);
  return { N, FORMAS, SALTOS: 4, cabeEm, cabe, cheias, casas, pousa, melhor, buracos, dif, carga, espalha, acabou, alija, pontos };
})();
if (typeof module !== 'undefined') module.exports = PORAO;
