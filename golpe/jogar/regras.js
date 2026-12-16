// Telhados: O Golpe. As regras do filme, sem ecrã: medidas em metros e segundos, y cresce para cima, a rua está em y = 0.
// Tudo onde se pisa é uma plataforma de um só sentido (T): telhados, varandas, toldos e andares. Salta-se através delas e agarra-se o beiral sozinho.
const GOLPE = (() => {
  const VER = 1, DT = 1 / 120, G = 26, SALTO = 10.8, CORRE = 8.4, ALC = 12.5, ANDAR = 3.1;
  const raiz = (a, b) => Math.sqrt(a * a + b * b), cl = (v, a, b) => Math.max(a, Math.min(b, v));
  const R_ = s => { let a = s >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 } };

  // ---------- Alfama verdadeira: as casas do lado norte da Rua de São João da Praça, da Rua de São Pedro, do Largo do Chafariz de Dentro e da Rua dos Remédios.
  // [início, fim, andares] em metros ao longo da rua, medidos no OpenStreetMap (© contribuidores do OpenStreetMap, ODbL). Sem andares no mapa, 0: escolhe-se 3 ou 4.
  const CASAS = [[25.9, 36.1, 4], [36.1, 52.8, 5], [52.8, 68.9, 4], [73.8, 89.1, 3], [89.1, 109.4, 6], [109.4, 125.4, 4], [131.1, 134.4, 4], [134.4, 151, 4], [151, 159, 4], [168.4, 170.9, 3], [175.8, 191.5, 0], [191.5, 204.4, 0], [205.8, 217.6, 0], [219.1, 225.8, 0], [225.8, 235.9, 0], [235.9, 241.1, 0], [241.1, 248.1, 0], [253.1, 261.9, 0], [262.4, 275.3, 0], [275.3, 279.5, 0], [398.4, 402.1, 0], [402.1, 406.6, 0], [406.6, 411.8, 0], [411.8, 429.4, 3, 'ermida'], [431.4, 438.3, 0], [438.3, 443.2, 0], [443.2, 448.1, 0], [448.1, 454, 0], [462.8, 470.8, 0], [470.8, 477.4, 0], [477.4, 480.9, 0], [482.4, 488.7, 0], [488.7, 498, 0], [498, 511.8, 4, 'ouro'], [511.8, 518.1, 0], [520.7, 525.6, 0], [525.6, 529.2, 0], [529.2, 536.5, 0], [536.5, 546.4, 4], [546.4, 551.8, 4], [551.8, 564.7, 3], [566.3, 572.2, 0], [572.2, 575.9, 0], [575.9, 581.9, 0], [581.9, 588.6, 0], [588.6, 593.5, 0], [593.5, 597.8, 0], [606.1, 611.7, 0], [611.7, 615.9, 0], [615.9, 624.7, 0], [624.7, 630.9, 5], [651, 657.3, 0], [657.3, 663.4, 0], [663.4, 671.7, 5], [671.7, 682.4, 0], [682.4, 692.9, 0], [697.1, 714.3, 5], [714.3, 725.5, 5], [725.5, 748.8, 5, 'heli']];
  const RUAS = [[26, 'Rua de São João da Praça'], [171, 'Rua de São Pedro'], [279, 'Largo do Chafariz de Dentro'], [398, 'Rua dos Remédios']];
  const BECOS = [[71, 'Tv. do Chafariz de El-Rei'], [128, 'Largo de São Rafael'], [163, 'Rua da Galé'], [218, 'Beco do Pocinho'], [250, 'Tv. de São Miguel'], [430, 'Rua da Regueira'], [458, 'Calçadinha de Santo Estêvão'], [519, 'Beco de Maria da Guerra'], [565, 'Rua de Santo Estêvão'], [602, 'Rua do Vigário'], [641, 'Largo Dona Rosa'], [695, 'Beco do Surra']];

  // ---------- construção de um mapa
  const mapa = (nome, w) => ({ nome, w, T: [], A: [], G: [], C: [], D: [], J: [], Q: [], L: [], casas: [], K: [], ruas: [], becos: [], ini: [2, 0], fim: w });
  const plat = (m, x, w, y, t) => m.T.push({ x, w, y, t });
  // uma fila de prédios: telhado, varandas em escada para se poder subir da rua, e cordas por cima dos vãos
  function quarteirao(m, L, R, o) {
    let ant = null; L.forEach(([a, b, n, tipo], i) => { n = n || (R() < .45 ? 3 : 4); if (o.sobe) n += o.sobe(i); const w = b - a, h = n * ANDAR + .5, c = { x: a, w, h, n, tipo: tipo || '', s: R(), v: [] }; m.casas.push(c); plat(m, a, w, h, 'telhado');
      const viz = ant && a - ant.x - ant.w < 3 ? ant.h : 0, col = Math.max(1, Math.floor(w / 9)); for (let k = 0; k < col; k++) { const vw = Math.min(w - .6, 2.5 + R() * .8), vx = k ? a + w * k / col + R() * 1.5 : a + .3; if (k && R() < .3) continue; for (let f = 1; f < n; f++) { const t = { x: Math.min(vx, b - vw - .2), w: vw, y: f * ANDAR + .1 }; plat(m, t.x, t.w, t.y, 'varanda'); c.v.push(t) } }
      if (ant) { const g = a - ant.x - ant.w; if (g > 3 && g < 25) { const k = Math.max(1, Math.round(g / 9)); for (let q = 0; q < k; q++) m.A.push({ x: a - g + g * (q + .5) / k, y: Math.max(h, ant.h) + 4.2 }) } else if (g >= 25) { const k = Math.round(g / 9.2); for (let q = 0; q < k; q++) m.A.push({ x: a - g + g * (q + .5) / k, y: 14.6 + (q % 2) * .8, luz: 1 }) } }
      if (w > 12 && R() < .5) { const x = a + w * (.5 + R() * .25); c.ant = x; m.A.push({ x, y: h + 5.4, mastro: h }) } ant = c }) }
  const moedas = (m, x, y, n, dx, dy) => { for (let i = 0; i < n; i++) m.J.push({ x: x + i * (dx == null ? 1.2 : dx), y: y + (dy ? Math.sin((i + .5) / n * Math.PI) * dy : 0), t: 'm' }) };
  const topo = (m, x) => { let y = 0; for (const c of m.casas) if (x >= c.x && x <= c.x + c.w) y = c.h; return y };
  const guarda = (m, x0, x1, y, o) => m.G.push(Object.assign({ x: (x0 + x1) / 2, x0, x1, y, d: 1, t: 0, st: 'ronda', susp: 0, par: 0 }, o));

  // cena 1: pelos telhados até à ourivesaria, a cortar os dois alarmes
  function alfama(q, parte) { const R = R_(1147), D = 26, L = CASAS.map(c => [c[0] - D, c[1] - D, c[2], c[3]]), m = mapa('alfama', 723); quarteirao(m, L, R, {}); m.ruas = RUAS.map(([x, n]) => [x - D, n]); m.becos = BECOS.map(([x, n]) => [x - D, n]); m.luz = [253, 372];
    for (let x = 8; x < 720; x += 17) if (x < 250 || x > 374) m.A.push({ x, y: 7.6, candeeiro: 1 });
    const casa = t => m.casas.find(c => c.tipo === t), ou = casa('ouro'), he = casa('heli');
    if (parte === 1) { m.ini = [4, topo(m, 4)]; m.fim = ou.x + ou.w * .55; m.claraboia = { x: m.fim, y: ou.h }; m.q0 = 2; for (const x of [167, 392]) m.Q.push({ x, y: topo(m, x), t: 0 });
      for (const [a, b] of [[14, 34], [70, 92], [112, 124], [152, 176], [196, 214], [406, 424], [436, 454]]) guarda(m, a, b, 0); if (q.d > .3) guarda(m, 290, 318, 0); for (const z of m.Q) { const c = m.casas.find(c => z.x >= c.x && z.x <= c.x + c.w); guarda(m, c.x + 1, c.x + c.w - 1, c.h, { lento: 1 }) }
      for (const [x, y] of [[66, 10], [143, 9], [228, 9.5], [430, 9]]) m.C.push({ x, y: Math.max(y, topo(m, x - 1) + 2.4), a: -1.57, amp: .75, T: 4.6, f: x });
      for (const x of [20, 47, 92, 139, 186, 240, 384, 402, 440, 462]) moedas(m, x, topo(m, x + 1) + 1, 4); for (let i = 0; i < 12; i++) moedas(m, 262 + i * 9.2, 10.6, 2, 1.2); m.K = [4, 112, 186, 372, 440] }
    else { m.ini = [ou.x + ou.w * .7, ou.h]; m.fim = he.x + he.w * .62; m.heli = { x: m.fim, y: he.h }; m.helP = { x: m.ini[0] - 34, y: 30, lx: m.ini[0] - 34, t: 0 };
      for (const [a, b] of [[500, 520], [548, 566], [584, 600], [608, 622], [640, 656], [672, 690]]) guarda(m, a, b, 0, { alerta: 1 }); guarda(m, 566, 571, topo(m, 568), { alerta: 1 }); guarda(m, 690, 698, topo(m, 694), { lento: 1 });
      for (const [a, b, y] of [[512, 540, 5], [575, 612, 6], [630, 664, 6], ...(q.d > .35 ? [[600, 640, 9]] : [])]) m.D.push({ x: a, x0: a, x1: b, y: Math.max(topo(m, a), topo(m, b), 10) + y, d: 1, v: 3.4 });
      for (const c of m.casas) if (c.x > 486 && c.w > 5 && R() < .6) { const w = 2.6, x = c.x + c.w * .5 - w / 2; plat(m, x, w, c.h + 2.5, 'toldo'); (c.t = c.t || []).push(x) } for (let x = 500; x < 716; x += 24) moedas(m, x, Math.max(6, topo(m, x)) + 1, 4); m.K = [m.ini[0], 548, 606, 660] }
    return m }

  // cena 2: dentro da ourivesaria (inventada). Entra-se pela claraboia, descem-se três andares aos esses, e o cofre está em baixo
  function loja(q) { const m = mapa('loja', 44), Y = [13.5, 9, 4.5, 0]; m.ini = [3, 13.5]; plat(m, 0, 36, Y[0], 'soalho'); plat(m, 8, 36, Y[1], 'soalho'); plat(m, 0, 36, Y[2], 'soalho'); m.fim = 999; m.A.push({ x: 40, y: 17.5, lustre: 1 }, { x: 4, y: 12.8, lustre: 1 }, { x: 40, y: 8.3, lustre: 1 });
    const las = (x, f, T, on, ph) => m.L.push({ x, y0: Y[f], y1: Y[f] + 3.9, T, on, ph }); las(12, 0, 2.6, .5, 0); las(20, 0, 2.2, .5, .9); las(28, 0, 2.6, .55, .3); las(30, 1, 2.2, .5, 0); las(21, 1, 2.2, .5, 1.1); las(12, 1, 2.8, .58, .5); las(13, 2, 2, .5, .2); las(19, 2, 2, .5, 1.2); if (q.d > .4) las(27, 2, 1.9, .5, .6);
    m.C.push({ x: 24, y: Y[0] + 3.7, a: -1.57, amp: .8, T: 4.4, f: 0 }, { x: 25.5, y: Y[1] + 3.7, a: -1.57, amp: .8, T: 4.2, f: 2 }); guarda(m, 20, 33, Y[2], {}); guarda(m, 8, 24, 0, { lento: 1 });
    for (const [x, f] of [[9, 0], [16, 0], [33, 0], [37, 1], [17, 1], [8, 2], [23, 2], [33, 2]]) m.J.push({ x, y: Y[f] + 1.1, t: 'j' }); m.cofre = { x: 35, y: 0, ok: 0 }; m.saida = { x: 41.5, y: 0 }; m.K = [3]; return m }

  // cena 4: a cidade inventada, depois do Tejo. Prédios mais altos, vãos maiores e painéis de néon onde se pisa
  function lume(q) { const R = R_(907), m = mapa('lume', 262), L = []; let x = 0; while (x < 245) { const w = 11 + R() * 9; L.push([x, x + w, 4 + Math.floor(R() * 4)]); x += w + (R() < .3 ? 1.2 : 6 + R() * 7) } L[0][2] = 6; quarteirao(m, L, R, {}); const u = m.casas[m.casas.length - 1]; m.ini = [3, m.casas[0].h]; m.fim = u.x + u.w * .6; m.porta = { x: m.fim, y: u.h }; m.w = u.x + u.w + 14;
    for (const c of m.casas.slice(1, -1)) if (R() < .55) { const w = 4.5, px = c.x + c.w + 1, y = c.h + 1 + R() * 2; plat(m, px, w, y, 'neon') } for (const c of m.casas.slice(1)) moedas(m, c.x + 2, c.h + 1, 4);
    for (const [a, b] of [[40, 76], [96, 140], [160, 206]]) m.D.push({ x: a, x0: a, x1: b, y: Math.max(topo(m, a), topo(m, b), 15) + 6.5, d: 1, v: 3.6 }); for (const i of [3, 6, 9]) { const c = m.casas[i]; if (c) guarda(m, c.x + 2, c.x + c.w - 2, c.h, { alerta: 1 }) } m.K = [3, m.casas[4].x + 2, m.casas[8] ? m.casas[8].x + 2 : 999]; return m }

  // o voo: de Alfama à cidade do outro lado, por cima do Tejo
  function voo(q) { const R = R_(311), m = mapa('voo', 640); m.ini = [0, 22]; m.fim = 640; m.voo = 1; for (let x = 70; x < 590; x += 46 - q.d * 10) { const k = R(); if (k < .4) m.L.push({ x, y0: 0, y1: 11 + R() * 9, torre: 1 }); else m.D.push({ x, y: 14 + R() * 14, y0: 14 + R() * 14, a: 4 + R() * 4, T: 2.4 + R() * 1.6, f: R() * 7, ar: 1 }) } for (let x = 40; x < 610; x += 34) { const y = 14 + R() * 16; for (let i = 0; i < 4; i++) m.J.push({ x: x + i * 3, y: y + Math.sin(i * .9) * 1.4, t: 'm' }) } m.K = [0, 210, 420]; return m }

  const dif = d => ({ d, vista: 6.4 + d * 3, ronda: 1.5 + d * .9, corre: 5.6 + d * 1.5, sobe: .8 + d * .55, desce: 20 - d * 7, laser: 1 + d * .25, foco: 5.8 + d * 1.6 });
  // as cenas, pela ordem do filme
  const CENAS = [q => alfama(q, 1), loja, q => alfama(q, 2), voo, lume], NC = CENAS.length;
  // heróis: salto, corda e o poder de cada um
  const HEROIS = [{ id: 'andorinha', planar: 1 }, { id: 'lince', duplo: 1, corre: 1.12 }, { id: 'faisca', corda: 1.15 }];

  function novo(cena, d, heroi, k) { const q = dif(d), m = CENAS[cena](q), h = HEROIS[heroi] || HEROIS[0], e = { cena, m, q, h, heroi, x: 0, y: 0, vx: 0, vy: 0, d: 1, chao: true, t: 0, corda: null, quer: 0, coi: 0, ar: 0, duplo: 0, passa: 0, inv: 0, alerta: 0, viu: 9, visto: 0, pod: 0, uso: 0, pulso: 0, k: k || 0, moedas: 0, joias: 0, apanhas: 0, cortou: 0, vistas: 0, max: 0, cofre: null, estado: 'joga', caiu: 0, ev: [], roda: 0, p: 0, esc: false };
    poe(e); return e }
  // volta ao último ponto seguro
  function poe(e) { const m = e.m, k = e.k; if (k) { e.x = m.K[k]; let y = 0; for (const t of m.T) if ((t.t === 'telhado' || t.t === 'soalho') && e.x >= t.x && e.x <= t.x + t.w) y = Math.max(y, t.y); e.y = m.voo ? 20 : y } else { e.x = m.ini[0]; e.y = m.ini[1] } e.vx = m.voo ? 12 : 0; e.vy = 0; e.corda = null; e.alerta = 0; e.viu = 9; e.inv = 1.6; e.estado = 'joga'; e.cofre = null; e.passa = 0; e.quer = 0; if (m.helP) { m.helP.x = e.x - 34; m.helP.lx = e.x - 34; m.helP.t = 0 } for (const g of m.G) { g.x = (g.x0 + g.x1) / 2; g.st = 'ronda'; g.susp = 0 } }

  const gancho = (e, c) => { const A = ALC * (e.h.corda || 1), f = c && Math.abs(c.x) > .25 ? Math.sign(c.x) : e.d; let m = null, v = -1e9; for (const a of e.m.A) { const dx = (a.x - e.x) * f, dy = a.y - e.y, r = raiz(dx, dy); if (r > A || dy < 1.4 || dx < -1.5) continue; const s = -Math.abs(dx - 5) * 1 - Math.abs(dy - 6) * .55; if (s > v) { v = s; m = a } } return m };
  function solta(e) { if (!e.corda) return; e.corda = null; e.vy += 2.4; e.ar = 0; e.ev.push('solta') }
  // quem é apanhado várias vezes no mesmo sítio tem mais folga da vez seguinte
  const ajuda = e => Math.max(.45, 1 - .16 * (e.falhas || 0));
  const perto = (a, b, r) => Math.abs(a.x - b.x) < r && Math.abs(a.y - b.y) < 1.6;
  const mais = (e, v, quem) => { e.visto = v; e.viu = 0; e.alerta += v * e.q.sobe * ajuda(e) * DT; e.quem = quem };
  function bate(e, v, quem) { if (e.inv > 0) return false; e.alerta += v * ajuda(e); e.inv = 1.4; e.viu = 0; e.ev.push(quem); return true }

  // c: { x, y: -1 a 1, salta, corda, poder: carregado ou não }
  function passo(e, c) { if (e.estado !== 'joga') return; const m = e.m, q = e.q, dt = DT; e.t += dt; e.inv -= dt; e.viu += dt; e.pod = Math.max(0, e.pod - dt); e.uso = Math.max(0, e.uso - dt); e.pulso = Math.max(0, e.pulso - dt); const sj = c.salta && !e.cs, pj = c.poder && !e.cp, cj = c.corda && !e.cc; e.cs = c.salta; e.cp = c.poder; e.cc = c.corda;
    if (e.cofre) return cofre(e, sj || cj || pj);
    if (m.voo) return voa(e, c);
    if (sj) e.quer = .13; e.quer -= dt; e.coi -= dt; e.passa -= dt; if (Math.abs(c.x) > .15) e.d = Math.sign(c.x);
    if (pj && e.pod <= 0) { e.pod = 8; if (e.h.planar) { e.vy = 12.5; e.uso = 2.6; solta(e); e.chao = false } else if (e.h.duplo) { e.uso = .42; e.inv = Math.max(e.inv, .5); e.vy = Math.max(e.vy, 1.5); solta(e) } else { e.uso = .5; e.pulso = 6 } e.ev.push('poder') }
    const vm = CORRE * (e.h.corre || 1), alvo = c.x * vm, xa = e.x, ya = e.y;
    if (e.uso > 0 && e.h.duplo) { e.vx = e.d * 26; e.vy = 0 } else if (e.chao) { e.vx += (alvo - e.vx) * Math.min(1, dt * (Math.abs(alvo) > Math.abs(e.vx) ? 8 : 12)); e.ar = 0; e.coi = .1; e.duplo = 0 } else { e.ar += dt; if (!e.corda) { const a = Math.abs(e.vx) > vm && Math.sign(alvo) === Math.sign(e.vx) ? .5 : 4.2; e.vx += (alvo - e.vx) * Math.min(1, dt * a) } }
    if (e.quer > 0) { if (e.corda) { solta(e); e.quer = 0 } else if (e.coi > 0) { if (c.y < -.6 && e.y > .2) { e.passa = .28; e.chao = false; e.quer = e.coi = 0; e.vy = -1 } else { e.vy = SALTO; e.chao = false; e.coi = e.quer = 0; e.ev.push('salta') } } else if (e.h.duplo && !e.duplo && e.ar > .12) { e.duplo = 1; e.vy = SALTO * .92; e.quer = 0; e.ev.push('salta') } }
    if (c.y < -.75 && e.chao && e.y > .2) { e.desce = (e.desce || 0) + dt; if (e.desce > .16) { e.passa = .28; e.chao = false; e.vy = -1; e.desce = 0 } } else e.desce = 0;
    if (cj || c.corda && !e.corda && !e.chao && e.ar > .12 && !e.larg) { const a = gancho(e, c); if (a) { e.corda = { x: a.x, y: a.y, l: Math.max(2.6, raiz(a.x - e.x, a.y - e.y) * (e.chao ? .82 : .97)), a }; if (e.chao) { e.chao = false; e.vy = 5 } e.baloicos = (e.baloicos || 0) + 1; e.ev.push('corda') } else if (cj) e.ev.push('nada') }
    if (!c.corda && e.corda) solta(e);
    if (!e.chao) { const pl = e.h.planar && (e.uso > 0 || c.salta && e.vy < 0) && !e.corda; e.vy -= G * dt * (e.corda ? .82 : 1); if (pl && e.vy < -3.4) e.vy += (-3.4 - e.vy) * Math.min(1, dt * 9); e.plana = pl && e.vy < 0; e.vy = Math.max(e.vy, -24) } else e.plana = false;
    e.x += e.vx * dt; e.y += e.vy * dt;
    if (e.corda) { const k = e.corda; if (c.y > .4) k.l = Math.max(2.4, k.l - 4.2 * dt); else if (c.y < -.4) k.l = Math.min(13, k.l + 4.2 * dt); let dx = e.x - k.x, dy = e.y - k.y, d = raiz(dx, dy); if (d > k.l) { dx /= d; dy /= d; e.x = k.x + dx * k.l; e.y = k.y + dy * k.l; const r = e.vx * dx + e.vy * dy; if (r > 0) { e.vx -= r * dx; e.vy -= r * dy } const tx = -dy, ty = dx, vt = e.vx * tx + e.vy * ty, s = Math.sign(tx) || 1; if (Math.abs(c.x) > .2 && dy < -.15) { const a = c.x * s * 10.5 * dt; if (Math.abs(vt) < 15 || Math.sign(a) !== Math.sign(vt)) { e.vx += tx * a; e.vy += ty * a } } } if (e.y > k.y + .5) solta(e) }
    // pisar: só ao descer. Se faltar pouco para o beiral, agarra-se e sobe
    let chao = false; if (e.vy <= .01 && !e.corda || e.corda && e.vy < 0 && e.y < ya) for (const t of m.T) if (e.x > t.x - .25 && e.x < t.x + t.w + .25 && ya >= t.y - .02 && e.y <= t.y && !(e.passa > 0)) { if (!e.chao) { e.ev.push(e.vy < -13 ? 'rola' : 'aterra'); if (e.vy < -13) e.roda = .45 } if (e.corda) e.corda = null; e.y = t.y; e.vy = 0; chao = true; e.em = t; break }
    if (!chao && !e.corda && e.vy < 3.2 && e.vy > -7 && e.passa <= 0 && c.y > -.4) for (const t of m.T) if (t.y > e.y + .12 && t.y < e.y + 1.75 && e.x > t.x - .55 && e.x < t.x + t.w + .55) { e.y = t.y; e.vy = 0; e.x = cl(e.x, t.x, t.x + t.w); chao = true; e.em = t; e.ev.push('beiral'); break }
    if (e.y <= 0) { if (!e.chao && !chao) { e.ev.push(e.vy < -13 ? 'rola' : 'aterra'); if (e.vy < -13) e.roda = .45 } e.y = 0; e.vy = 0; chao = true; e.em = null; if (e.corda) e.corda = null } e.chao = chao; e.roda = Math.max(0, e.roda - dt); e.x = cl(e.x, .4, m.w - .4); e.max = Math.max(e.max, e.x);
    // por baixo de uma varanda ou de um toldo, de cima não se vê nada
    e.esc = false; for (const t of m.T) if (t.y > e.y + 1.2 && t.y < e.y + 4.5 && e.x > t.x - .2 && e.x < t.x + t.w + .2) { e.esc = true; break }
    // ---- quem vê
    const viva = e.inv <= 0 && !(e.uso > 0 && e.h.duplo); for (const g of m.G) { const dx = e.x - g.x, dy = e.y - g.y; if (g.tonto > 0) { g.tonto -= dt; continue } const ve = viva && dx * g.d > -.4 && Math.abs(dx) < q.vista * (g.st === 'corre' ? 1.25 : 1) && dy > -1.4 && dy < 2.8; if (ve) { mais(e, 62, 'guarda'); g.susp = 1.6; if (g.st !== 'corre') { g.st = 'corre'; e.ev.push('ei') } } g.susp -= dt;
      if (g.st === 'corre') { if (g.susp > 0) { g.d = Math.sign(dx) || g.d; g.x = cl(g.x + g.d * q.corre * dt * (Math.abs(dx) > .5 ? 1 : 0), g.x0 - 9, g.x1 + 9) } else g.st = 'ronda' } else { g.par -= dt; if (g.par <= 0) { g.x += g.d * q.ronda * (g.lento ? .6 : 1) * dt; if (g.x > g.x1) { g.d = -1; g.x = g.x1; g.par = .9 } else if (g.x < g.x0) { g.d = 1; g.x = g.x0; g.par = .9 } } }
      if (viva && Math.abs(dx) < .85 && Math.abs(dy) < 1.5) { if (e.vy < -6 && dy > .5) { g.tonto = 5; g.st = 'ronda'; e.vy = 8; e.ev.push('tonto') } else if (bate(e, 34, 'agarra')) { e.vy = 8; e.vx = (Math.sign(dx) || 1) * 7; e.chao = false; e.corda = null } } }
    if (e.pulso <= 0) { for (const k of m.C) { k.an = k.a + k.amp * Math.sin(e.t / k.T * 6.283 + k.f); if (!viva) continue; const dx = e.x - k.x, dy = e.y + .9 - k.y, r = raiz(dx, dy); if (r < 9.5) { let a = Math.atan2(dy, dx) - k.an; while (a > 3.1416) a -= 6.2832; while (a < -3.1416) a += 6.2832; if (Math.abs(a) < .3) mais(e, 48, 'camara') } }
      for (const l of m.L) { const u = ((e.t * q.laser + l.ph) % l.T) / l.T; l.on_ = u < l.on; l.vai = u > .86; if (l.on_ && viva && Math.abs(e.x - l.x) < .42 && e.y < l.y1 && e.y + 1.6 > l.y0 && bate(e, 30, 'laser')) { e.vx = -e.d * 6; e.vy = 4; e.chao = false } }
      for (const d of m.D) { d.x += d.d * d.v * dt; if (d.x > d.x1) d.d = -1; else if (d.x < d.x0) d.d = 1; const dy = d.y - e.y - .9; if (viva && !e.esc && dy > 0 && dy < 9.5 && Math.abs(e.x - d.x) < .5 + dy * .3) mais(e, 44, 'drone') } } else for (const l of m.L) l.on_ = false;
    if (m.helP) { const h = m.helP; h.t += dt; const folga = h.t % 11 > 8, a = folga ? e.x + 20 * Math.sin(h.t) : e.x; h.x += cl(e.x - 3 - h.x, -9 * dt, 9 * dt); h.lx += cl(a - h.lx, -q.foco * dt, q.foco * dt); h.ve = false; if (viva && !e.esc && Math.abs(e.x - h.lx) < 2.7) { h.ve = true; mais(e, 40, 'heli') } }
    apanha(e); if (e.viu > .9) e.alerta = Math.max(0, e.alerta - q.desce * dt); if (e.viu > .3) e.visto = 0; if (e.visto && !e.via) e.vistas++; e.via = e.visto > 0;
    if (e.alerta >= 100) { e.alerta = 100; cai(e); return }
    for (let i = e.k + 1; i < m.K.length; i++) if (e.x > m.K[i] && e.chao && (e.cena !== 0 || m.Q.every(z => z.ok || z.x > m.K[i]))) { e.k = i; e.falhas = 0; e.ev.push('ponto') }
    // ---- objetivos
    for (const z of m.Q) if (!z.ok) { if (perto(e, z, 1.5) && e.chao) { z.t += dt; if (z.t > .9) { z.ok = 1; e.cortou++; e.ev.push('corta') } } else z.t = Math.max(0, z.t - dt * .4) }
    if (m.cofre && !m.cofre.ok && perto(e, m.cofre, 1.3) && e.chao) { e.cofre = { n: 0, a: 0, v: 2.1 + q.d * 1.2, z: 1.3, w: .62 - q.d * .18, t: 0 }; e.vx = 0; e.ev.push('cofre') }
    const f = m.claraboia || m.saida || m.heli || m.porta; if (f && perto(e, f, 1.4) && e.chao && (!m.Q.length || e.cortou >= m.q0) && (!m.cofre || m.cofre.ok)) { e.estado = 'passou'; e.ev.push('passou') } }
  // o cofre: três voltas, carregar quando o ponteiro está no verde
  function cofre(e, toca) { const k = e.cofre, m = e.m; k.t += DT; k.a = (k.a + k.v * DT) % 6.2832; if (k.mau > 0) k.mau -= DT; if (!toca || k.t < .35) return; let a = Math.abs(k.a - k.z); a = Math.min(a, 6.2832 - a); if (a < k.w / 2 + .05) { k.n++; e.ev.push('clique'); if (k.n === 3) { m.cofre.ok = 1; e.cofre = null; e.joias += 3; e.ev.push('abriu'); return } k.z = (k.z + 2.1 + k.n * .9) % 6.2832; k.v = -k.v * 1.12; if (k.v < 0) k.v = -k.v; k.t = .15 } else { k.mau = .4; e.alerta = Math.min(96, e.alerta + 14); e.viu = 0; e.ev.push('erro') } }
  function voa(e, c) { const m = e.m, dt = DT; if (e.pod <= 0 && c.poder) { e.pod = 8; e.uso = 1; if (e.h.corda) e.pulso = 6; else e.inv = Math.max(e.inv, 1.2); e.ev.push('poder') } e.vx += (13.5 + c.x * 4.5 + (e.uso > 0 && !e.h.corda ? 8 : 0) - e.vx) * dt * 1.6; const s = c.salta || c.corda ? 1 : 0; e.vy += ((s ? 1 : c.y) * 11 - e.vy) * dt * 2.6; e.x += e.vx * dt; e.y += e.vy * dt; if (e.y < 5) { e.y = 5; e.vy = Math.max(0, e.vy) } if (e.y > 33) { e.y = 33; e.vy = Math.min(0, e.vy) }
    for (const d of m.D) { d.y = d.y0 + d.a * Math.sin(e.t / d.T * 6.283 + d.f); if (e.pulso <= 0 && Math.abs(d.x - e.x) < 2.6 && Math.abs(d.y - e.y) < 1.7 && bate(e, 26, 'choque')) { e.vx = 5; e.vy = e.y > d.y ? 6 : -6 } } for (const l of m.L) if (Math.abs(l.x - e.x) < 2.8 && e.y < l.y1 + 1 && bate(e, 26, 'choque')) { e.vx = 5; e.vy = 11 }
    for (let i = e.k + 1; i < m.K.length; i++) if (e.x > m.K[i]) { e.k = i; e.ev.push('ponto') } apanha(e, 2.4); if (e.viu > 1.2) e.alerta = Math.max(0, e.alerta - 5 * dt); e.max = e.x; if (e.alerta >= 100) { e.alerta = 100; cai(e) } else if (e.x > m.fim) { e.estado = 'passou'; e.ev.push('passou') } }
  function cai(e) { e.falhas = e.kf === e.k ? (e.falhas || 0) + 1 : 1; e.kf = e.k; e.apanhas++; e.estado = 'apanhado'; e.ev.push('apanhado') }
  function apanha(e, r) { r = r || 1.15; for (const j of e.m.J) if (!j.a && Math.abs(j.x - e.x) < r && Math.abs(j.y - e.y - .8) < r + .2) { j.a = 1; if (j.t === 'j') { e.joias++; e.ev.push('joia') } else { e.moedas++; e.ev.push('moeda') } } }
  return { VER, DT, G, SALTO, CORRE, ALC, ANDAR, NC, HEROIS, CASAS, dif, novo, poe, passo, gancho, topo, mapa: (c, d) => CENAS[c](dif(d || 0)) };
})();
if (typeof module !== 'undefined') module.exports = GOLPE;
