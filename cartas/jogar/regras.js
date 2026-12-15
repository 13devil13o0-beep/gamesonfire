// Cartas na Tasca: regras do FreeCell e da Paciência, sem ecrã (tools/baralhos.js usa este mesmo ficheiro).
// Carta: 0 a 51. Naipe = c/13 (0 copas, 1 espadas, 2 ouros, 3 paus); valor = c%13 (0 é o ás). Copas e ouros são vermelhos.
// Jogada: {de, i, n, para, j}. Sítios: 'c' coluna, 'l' casa livre, 'f' naipe arrumado, 'd' carta virada do monte.
const CARTAS = (() => {
  const np = c => c / 13 | 0, vl = c => c % 13, vm = c => np(c) % 2 === 0;
  const segue = (a, b) => vl(b) === vl(a) + 1 && vm(a) !== vm(b);   // a pode ir para cima de b
  const baralha = R => { const B = Array.from({ length: 52 }, (_, i) => i); for (let i = 51; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [B[i], B[j]] = [B[j], B[i]] } return B };
  const dar = (jogo, R, o) => { const B = baralha(R), e = { jogo, col: [], fun: [0, 0, 0, 0] };
    if (jogo === 'fc') { for (let i = 0; i < 8; i++) e.col.push([]); B.forEach((c, i) => e.col[i % 8].push(c)); e.liv = Array(o || 4).fill(-1) }
    else { e.esc = []; for (let i = 0; i < 7; i++) { e.col.push(B.splice(0, i + 1)); e.esc.push(i) } e.monte = B; e.desc = []; e.vira = o || 1 } return e };
  const copia = e => ({ ...e, col: e.col.map(c => c.slice()), fun: e.fun.slice(), ...(e.liv ? { liv: e.liv.slice() } : { esc: e.esc.slice(), monte: e.monte.slice(), desc: e.desc.slice() }) });
  // quantas cartas do fim da coluna estão em sequência
  const seq = (e, i) => { const c = e.col[i], m = e.esc ? e.esc[i] : 0; let n = c.length > m ? 1 : 0; while (n && c.length - n > m && segue(c[c.length - n], c[c.length - n - 1])) n++; return n };
  // no FreeCell, quantas se podem mover de uma vez com as casas e colunas vazias que há
  const maxMove = (e, j) => { if (e.jogo !== 'fc') return 13; const v = e.col.filter((c, k) => !c.length && k !== j).length; return (e.liv.filter(c => c < 0).length + 1) * 2 ** v };
  const carta = (e, m) => m.de === 'c' ? e.col[m.i][e.col[m.i].length - m.n] : m.de === 'l' ? e.liv[m.i] : m.de === 'd' ? e.desc[e.desc.length - 1] : e.fun[m.i] ? m.i * 13 + e.fun[m.i] - 1 : undefined;
  const pode = (e, m) => { const n = m.n || 1, c = carta(e, m); if (c == null || c < 0) return false; if (m.de === 'c' && n > seq(e, m.i)) return false; if (m.de === m.para && m.i === m.j) return false;
    if (m.para === 'f') return n === 1 && m.de !== 'f' && e.fun[np(c)] === vl(c);
    if (m.para === 'l') return !!e.liv && n === 1 && m.de !== 'l' && e.liv[m.j] < 0;
    const a = e.col[m.j]; if (!a) return false; if (n > maxMove(e, m.j)) return false; if (!a.length) return e.jogo === 'fc' || vl(c) === 12; return segue(c, a[a.length - 1]) };
  const faz = (e, m) => { const n = m.n || 1; let L; if (m.de === 'c') { L = e.col[m.i].splice(-n); if (e.esc && e.esc[m.i] && e.esc[m.i] >= e.col[m.i].length) e.esc[m.i] = e.col[m.i].length - 1 } else if (m.de === 'l') { L = [e.liv[m.i]]; e.liv[m.i] = -1 } else if (m.de === 'd') L = [e.desc.pop()]; else L = [m.i * 13 + --e.fun[m.i]];
    if (m.para === 'f') e.fun[np(L[0])]++; else if (m.para === 'l') e.liv[m.j] = L[0]; else e.col[m.j].push(...L); return L };
  const vira = e => { if (e.monte.length) { for (let k = 0; k < e.vira && e.monte.length; k++) e.desc.push(e.monte.pop()); return 1 } if (e.desc.length) { e.monte = e.desc.reverse(); e.desc = []; return 2 } return 0 };
  const ganhou = e => e.fun[0] + e.fun[1] + e.fun[2] + e.fun[3] === 52;
  // arrumar uma carta é seguro quando já nenhuma mais baixa, da outra cor, pode precisar dela
  const seguro = (e, c) => { const v = vl(c), o = vm(c) ? [1, 3] : [0, 2]; return v < 2 || (e.fun[o[0]] >= v && e.fun[o[1]] >= v) };
  const arrumaveis = (e, tudo) => { const L = []; e.col.forEach((c, i) => { if (c.length) L.push({ de: 'c', i, n: 1, para: 'f' }) }); if (e.liv) e.liv.forEach((c, i) => { if (c >= 0) L.push({ de: 'l', i, para: 'f' }) }); else if (e.desc.length) L.push({ de: 'd', para: 'f' }); return L.filter(m => pode(e, m) && (tudo || seguro(e, carta(e, m)))) };
  const jogadas = e => { const L = arrumaveis(e, true), N = e.col.length; let vz = false;
    const alvos = (b, n) => { let v = false; for (let j = 0; j < N; j++) { if (!e.col[j].length) { if (v) continue; v = true } const m = { ...b, n, para: 'c', j }; if (pode(e, m)) L.push(m) } };
    for (let i = 0; i < N; i++) { const s = seq(e, i); for (let n = 1; n <= s; n++) { if (!e.esc && n === e.col[i].length) { for (let j = 0; j < N; j++) if (e.col[j].length) { const m = { de: 'c', i, n, para: 'c', j }; if (pode(e, m)) L.push(m) } } else if (e.esc && n === e.col[i].length && vl(e.col[i][0]) === 12) continue; else alvos({ de: 'c', i }, n) } }
    if (e.liv) { e.liv.forEach((c, i) => { if (c >= 0) alvos({ de: 'l', i }, 1) }); const l = e.liv.indexOf(-1); if (l >= 0) e.col.forEach((c, i) => { if (c.length) L.push({ de: 'c', i, n: 1, para: 'l', j: l }) }) } else if (e.desc.length) alvos({ de: 'd' }, 1);
    return L };
  // FreeCell: procura uma solução pelo melhor primeiro. Devolve as jogadas, ou null se passar de `max` posições; `nos` conta o esforço.
  const resolve = (e0, max, R) => { R = R || (() => 0); const ver = new Set(), B = []; let nos = 0;
    const chave = e => e.col.map(c => String.fromCharCode(...c.map(x => x + 48))).sort().join('|') + '/' + e.liv.slice().sort((a, b) => a - b).join();
    const nota = e => { let h = 0; for (let s = 0; s < 4; s++) h += (13 - e.fun[s]) * 4; for (const c of e.col) { if (!c.length) { h -= 5; continue } let m = 99; for (let k = 0; k < c.length; k++) { const v = vl(c[k]); if (m < v) h += 2; m = Math.min(m, v); if (k && !segue(c[k], c[k - 1])) h += 1.2; if (v === e.fun[np(c[k])]) h += (c.length - 1 - k) * 1.1 } } for (const c of e.liv) if (c >= 0) h += 3; return h };
    const poe = (e, p, m) => { const J = m ? [m] : []; for (;;) { const a = arrumaveis(e, false)[0]; if (!a) break; faz(e, a); J.push(a) } const k = chave(e); if (ver.has(k)) return false; ver.add(k); const h = Math.max(0, Math.round((nota(e) + (p ? p.g * .25 : 0) + R() * 4) * 2)), n = { e, p, J, g: p ? p.g + 1 : 0 }; (B[h] = B[h] || []).push(n); if (ganhou(e)) { fim = n; return true } return false };
    let fim = null; poe(copia(e0), null, null); let b = 0;
    while (!fim && nos < max) { b = 0; while (b < B.length && !(B[b] && B[b].length)) b++; if (b >= B.length) return { J: null, nos, sem: true }; const n = B[b].pop(); nos++; for (const m of jogadas(n.e)) { const e = copia(n.e); faz(e, m); if (poe(e, n, m)) break } }
    if (!fim) return { J: null, nos }; const J = []; for (let n = fim; n; n = n.p) J.unshift(...n.J); return { J, nos } };
  // Paciência: a melhor jogada só com o que se vê (serve para a dica e para medir os baralhos)
  const boa = (e, R) => { R = R || (() => 0); let b = null; for (const m of jogadas(e)) { const c = carta(e, m); let v = -1;
      if (m.para === 'f') v = seguro(e, c) ? 100 : 34; else if (m.de === 'c') { const r = e.col[m.i].length - m.n; if (e.esc[m.i] && r === e.esc[m.i]) v = 60 + e.esc[m.i] * 3; else if (r === 0 && vl(c) !== 12) v = reiEspera(e) ? 50 : -1; else v = -1 } else if (m.de === 'd') v = vl(c) === 12 ? 45 : 40;
      if (v < 0) continue; v += R() * 22; if (!b || v > b.v) b = { m, v } } return b && b.m };
  const reiEspera = e => (e.desc.length && vl(e.desc[e.desc.length - 1]) === 12) || e.col.some((c, i) => e.esc[i] && vl(c[e.esc[i]]) === 12);
  const joga = (e, R) => { let sem = 0; for (let k = 0; k < 900; k++) { if (ganhou(e)) return true; const m = boa(e, R); if (m && !(m.de === 'd' && R() < .08)) { faz(e, m); sem = 0; continue } const t = e.monte.length + e.desc.length; if (!t || ++sem > Math.ceil(t / e.vira) * 2 + 2) return false; vira(e) } return false };
  // com tudo à vista e o monte vazio, o resto arruma-se sozinho
  const limpo = e => e.esc ? !e.monte.length && e.desc.length < 2 && e.esc.every(x => !x) : e.col.every(c => c.every((x, k) => !k || vl(x) < vl(c[k - 1])));
  return { np, vl, vm, segue, dar, copia, seq, maxMove, carta, pode, faz, vira, ganhou, seguro, arrumaveis, jogadas, resolve, boa, joga, limpo };
})();
if (typeof module !== 'undefined') module.exports = CARTAS;
