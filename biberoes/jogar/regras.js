// Hora do Biberão: regras, sem ecrã. Cada biberão é uma lista de sabores, de baixo para cima, e leva 4 doses.
// oc[i]: quantas doses do fundo do biberão i ainda não se sabe o que são (papa surpresa).
const BIBEROES = (() => {
  const CAP = 4, topo = b => b[b.length - 1];
  const fio = (b, oc) => { let n = 0; const t = topo(b); while (n < b.length - (oc || 0) && b[b.length - 1 - n] === t) n++; return n };
  const feito = b => b.length === CAP && b.every(x => x === b[0]);
  const pode = (T, a, b) => a !== b && T[a].length > 0 && T[b].length < CAP && !feito(T[a]) && (!T[b].length || topo(T[b]) === topo(T[a]));
  const verte = (T, a, b, oc) => { const n = Math.min(fio(T[a], oc && oc[a]), CAP - T[b].length), c = topo(T[a]); for (let k = 0; k < n; k++) T[b].push(T[a].pop()); if (oc) mostra(T, oc); return { n, c } };
  const mostra = (T, oc) => T.forEach((b, i) => { if (!b.length) oc[i] = 0; else { if (oc[i] >= b.length) oc[i] = b.length - 1; while (oc[i] > 0 && b[oc[i] - 1] === b[oc[i]] && b.slice(oc[i]).every(x => x === b[oc[i]])) oc[i]-- } });
  const ganhou = T => T.every(b => !b.length || feito(b));
  const copia = T => T.map(b => b.slice());
  const jogadas = T => { const L = []; let v = -1; T.forEach((b, i) => { if (!b.length && v < 0) v = i }); for (let a = 0; a < T.length; a++) { if (!T[a].length || feito(T[a])) continue; const so = fio(T[a]) === T[a].length; for (let b = 0; b < T.length; b++) if (pode(T, a, b)) { if (!T[b].length && (b !== v || so)) continue; L.push([a, b]) } } return L };
  // A*: cada separação entre sabores diferentes pede pelo menos uma vez verter
  const falta = T => { let h = 0; const s = new Set(); for (const b of T) { for (let k = 1; k < b.length; k++) if (b[k] !== b[k - 1]) h++; if (b.length) { if (s.has(b[0])) h++; s.add(b[0]) } } return h };
  const resolve = (T0, max) => { const ver = new Map(), B = []; let nos = 0; const ch = T => T.map(b => b.join('')).sort().join('|'), poe = (T, g, p, m) => { const k = ch(T), o = ver.get(k); if (o != null && o <= g) return; ver.set(k, g); const f = Math.round((g + falta(T) * 1.25) * 4); (B[f] = B[f] || []).push({ T, g, p, m }) }; poe(T0, 0, null, null);
    for (let f = 0; f < B.length;) { if (!B[f] || !B[f].length) { f++; continue } const n = B[f].pop(); if (ganhou(n.T)) { const J = []; for (let x = n; x.p; x = x.p) J.unshift(x.m); return J } if (++nos > max) return null; for (const m of jogadas(n.T)) { const T = copia(n.T); verte(T, m[0], m[1]); const g = n.g + 1; const a = B.length; poe(T, g, n, m); f = Math.min(f, Math.max(0, Math.round((g + falta(T) * 1.25) * 4))) } } return null };
  const dif = d => ({ sab: Math.round(4 + d * 7), vaz: 2, oc: d >= .5, folga: 2.1 - d * 1.05 });
  const novo = (R, q) => { for (;;) { const D = []; for (let s = 1; s <= q.sab; s++) for (let k = 0; k < CAP; k++) D.push(s); for (let i = D.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [D[i], D[j]] = [D[j], D[i]] } const T = []; for (let i = 0; i < q.sab; i++) T.push(D.slice(i * CAP, i * CAP + CAP)); for (let i = 0; i < q.vaz; i++) T.push([]); if (T.some(feito)) continue; const J = resolve(T, 12000); if (!J) continue; const oc = T.map(b => q.oc ? Math.max(0, b.length - 1) : 0); mostra(T, oc); return { T, oc, min: J.length, pac: Math.max(J.length + 1, Math.round(J.length * q.folga)) } } };
  return { CAP, topo, fio, feito, pode, verte, ganhou, copia, jogadas, resolve, dif, novo };
})();
if (typeof module !== 'undefined') module.exports = BIBEROES;
