// Código QR feito no próprio aparelho, sem serviços de fora. QR.svg(texto, tamanho) devolve um SVG preto em branco, com a margem que as câmaras pedem.
// Versões 1 a 6 com correção média (M), até 106 letras: chega para qualquer endereço nosso. Cores nunca: muitas câmaras deixam de ler.
const QR = (() => {
  const CAP = [[16, 10, 1], [28, 16, 1], [44, 26, 1], [64, 18, 2], [86, 24, 2], [108, 16, 4]], AL = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ $%*+-./:', EX = [], LG = []; // palavras de dados, de correção por bloco, e blocos
  for (let i = 0, x = 1; i < 255; i++) { EX[i] = x; LG[x] = i; x <<= 1; if (x > 255) x ^= 285 }
  const mul = (a, b) => a && b ? EX[(LG[a] + LG[b]) % 255] : 0;
  function resto(D, n) { let g = [1]; for (let i = 0; i < n; i++) { const r = Array(g.length + 1).fill(0); g.forEach((c, k) => { r[k] ^= c; r[k + 1] ^= mul(c, EX[i]) }); g = r } const R = [...D, ...Array(n).fill(0)]; for (let i = 0; i < D.length; i++) { const f = R[i]; if (f) g.forEach((c, k) => { R[i + k] ^= mul(c, f) }) } return R.slice(D.length) }
  function matriz(t) {
    const alfa = [...t].every(c => AL.includes(c)), B = alfa ? [] : [...new TextEncoder().encode(t)], bits = []; const poe = (v, n) => { for (let i = n - 1; i >= 0; i--) bits.push(v >> i & 1) };
    const n = alfa ? t.length : B.length, gasta = alfa ? 13 + Math.floor(n / 2) * 11 + n % 2 * 6 : 12 + n * 8, V = CAP.findIndex(c => c[0] * 8 >= gasta); if (V < 0) return null; const [tot, ec, bl] = CAP[V], T = 21 + V * 4;
    if (alfa) { poe(2, 4); poe(n, 9); for (let i = 0; i < n; i += 2) i + 1 < n ? poe(AL.indexOf(t[i]) * 45 + AL.indexOf(t[i + 1]), 11) : poe(AL.indexOf(t[i]), 6) } else { poe(4, 4); poe(n, 8); B.forEach(b => poe(b, 8)) }
    poe(0, Math.min(4, tot * 8 - bits.length)); while (bits.length % 8) bits.push(0); const D = []; for (let i = 0; i < bits.length; i += 8) D.push(parseInt(bits.slice(i, i + 8).join(''), 2)); for (let k = 0; D.length < tot; k ^= 1) D.push(k ? 17 : 236);
    const p = tot / bl, X = [...Array(bl)].map((_, i) => D.slice(i * p, i * p + p)), E = X.map(x => resto(x, ec)), S = []; for (let i = 0; i < p; i++) X.forEach(x => S.push(x[i])); for (let i = 0; i < ec; i++) E.forEach(x => S.push(x[i]));
    const M = [...Array(T)].map(() => Array(T).fill(null)), q = (x, y, v) => { if (x >= 0 && y >= 0 && x < T && y < T) M[y][x] = v };
    for (const [a, b] of [[0, 0], [T - 7, 0], [0, T - 7]]) for (let y = -1; y < 8; y++) for (let x = -1; x < 8; x++) { const d = Math.max(Math.abs(x - 3), Math.abs(y - 3)); q(a + x, b + y, d === 3 || d < 2 ? 1 : 0) }
    if (V) for (let y = -2; y < 3; y++) for (let x = -2; x < 3; x++) M[T - 7 + y][T - 7 + x] = Math.max(Math.abs(x), Math.abs(y)) === 1 ? 0 : 1;
    for (let i = 8; i < T - 8; i++) M[6][i] = M[i][6] = i % 2 ? 0 : 1;
    const F = 0x5412; for (let i = 0; i < 15; i++) { const v = F >> i & 1; if (i < 6) M[i][8] = v; else if (i < 8) M[i + 1][8] = v; else M[T - 15 + i][8] = v; if (i < 8) M[8][T - 1 - i] = v; else if (i < 9) M[8][7] = v; else M[8][14 - i] = v } M[T - 8][8] = 1;
    let k = 0, sobe = true; for (let c = T - 1; c > 0; c -= 2) { if (c === 6) c--; for (let i = 0; i < T; i++) { const y = sobe ? T - 1 - i : i; for (const x of [c, c - 1]) if (M[y][x] === null) { const b = k < S.length * 8 ? S[k >> 3] >> 7 - (k & 7) & 1 : 0; k++; M[y][x] = b ^ ((x + y) % 2 ? 0 : 1) } } sobe = !sobe }
    return M }
  // num endereço sem caminho as maiúsculas valem o mesmo e o código fica mais pequeno
  const curto = u => /^https:\/\/[^/?#]+\/?$/i.test(u) ? u.replace(/\/$/, '').toUpperCase() : u;
  function svg(u, t, rotulo) { const M = matriz(curto(u)); if (!M) return ''; const n = M.length + 8; let d = ''; M.forEach((L, y) => { for (let x = 0; x < L.length; x++) if (L[x]) { let w = 1; while (L[x + w]) w++; d += `M${x + 4} ${y + 4}h${w}v1h-${w}z`; x += w } }); return `<svg class="qr" viewBox="0 0 ${n} ${n}" width="${t}" height="${t}" shape-rendering="crispEdges" ${rotulo ? `role="img" aria-label="${rotulo}"` : 'aria-hidden="true"'} style="display:block;background:#fff;border-radius:${Math.max(4, Math.round(t * .05))}px;flex:none"><path fill="#000" d="${d}"/></svg>` }
  return { svg, matriz } })();
