// Telhados: a física da fuga, sem ecrã. Medidas em metros e segundos; y cresce para cima. Passo fixo e só contas exatas
// (nada de Math.hypot, sin ou exp, que mudam de navegador para navegador): os mesmos toques dão sempre a mesma corrida, em qualquer aparelho.
// É isso que permite mandar um desafio só com os toques. Se a física ou a cidade mudarem, sobe VER, para os desafios antigos não correrem mal.
const TELHADOS = (() => {
  const VER = 2, raiz = (a, b) => Math.sqrt(a * a + b * b);
  const DT = 1 / 120, G = 24, SALTO = 9.6, ALC = 8.2, MAXF = 16;
  const dif = d => ({ vel: 7.2 + d * 4.6, meta: Math.round((260 + d * 420) / 10) * 10, vao: .5 + d * .42, grandes: .16 + d * .3, chamines: .25 + d * .6, duplos: d < .5 ? 0 : (d - .5) * .7, avenidas: d < .2 ? .12 : .3 + d * .12, antenas: d < .3 ? 0 : .5, drones: d < .35 ? 0 : .25 + d * .4, toldos: .3, tropeca: 2.6 + d * 2.2, queda: 4.2 + d * 3.2, perto: 13 - d * 3 });
  // até onde chega um salto que aterra dy acima (ou abaixo) do sítio de onde saiu
  const alcance = (v, dy) => { const q = SALTO * SALTO - 2 * G * dy; return q < 0 ? 0 : v * (SALTO + Math.sqrt(q)) / G };
  const cidade = (R, q) => { const e = { R, q, T: [], A: [], N: [], D: [], k: 0, av: 3 }; e.T.push({ x: -14, w: 34, y: 0, c: [], s: R() }); while (e.T.length < 6) mais(e); return e };
  function mais(e) { const { R, q } = e, a = e.T[e.T.length - 1], x0 = a.x + a.w, grande = e.k > 1 && R() < q.grandes; e.k++; let dy = (R() - .5) * 4.4 - a.y * .22, g; dy = Math.max(-2.6, Math.min(1.5, dy));
    if (grande) { const av = e.k >= e.av && R() < q.avenidas, dois = !av && R() < q.duplos, topo = Math.max(a.y, a.y + dy) + 4.6; if (av) { const n = q.vel < 8.6 ? 3 : 3 + Math.floor(R() * 3); e.av = e.k + 4; g = 8.6 + (n - 1) * 8.2; for (let i = 0; i < n; i++) e.A.push({ x: x0 + 4.4 + i * 8.2, y: topo }); for (let i = 0; i < n - 1; i++) for (let k = 0; k < 2; k++) e.N.push({ x: x0 + 8 + i * 8.2 + k * 1.1, y: topo - 3.1 }) } else if (dois) { g = 17 + R() * 2.5; e.A.push({ x: x0 + 4.6, y: topo }, { x: x0 + 4.6 + 8.2, y: topo }) } else { g = 8.6 + R() * 2.6 + q.vao * 1.6; e.A.push({ x: x0 + g * .47, y: topo }) } if (!av) for (let i = 0; i < 3; i++) e.N.push({ x: x0 + g * (.34 + i * .16), y: topo - 5.1 + Math.abs(i - 1) * .7 }) }
    else { g = Math.max(1.6, alcance(q.vel, dy) * q.vao * (.62 + R() * .38)); if (R() < .5) for (let i = 0; i < 3; i++) e.N.push({ x: x0 + g * (.1 + i * .4), y: a.y + 2 + (i === 1 ? .7 : 0) }) }
    let w = 9 + R() * 11 + q.vel * .55; const ch = w > 12 && R() < q.chamines, tol = !ch && e.k > 2 && R() < q.toldos, dr = !ch && !tol && w > 15 && e.k > 3 && R() < q.drones; if (tol) w = Math.max(w, 9 + q.vel * 2.1);
    const t = { x: x0 + g, w, y: a.y + dy, c: [], s: R(), g: grande };
    if (ch) { const ant = () => R() < q.antenas ? { w: .3, h: 1.35, an: true } : { w: .9, h: .95 + R() * .35 }; t.c.push({ x: t.x + w * (.42 + R() * .12), ...ant() }); if (w > 19 && R() < q.chamines * .7) t.c.push({ x: t.x + w * .42 + 8.4 + R(), ...ant() }) }
    // toldo: atira para o ar, e há natas lá em cima
    else if (tol) { t.t = t.x + 4.5 + R(); for (let i = 0; i < 4; i++) e.N.push({ x: t.t + q.vel * (.28 + i * .17), y: t.y + 3.4 + (i === 1 || i === 2 ? .7 : 0), o: i === 1 }) }
    // drone: anda à altura de um salto; por baixo passa-se a correr
    else if (dr) { const x = t.x + w * .5; e.D.push({ x, y: t.y + 2.55 }); for (let i = 0; i < 4; i++) e.N.push({ x: x - 1.6 + i * 1.1, y: t.y + .9 }) }
    else if (R() < .45) for (let i = 0; i < 4; i++) e.N.push({ x: t.x + w * .4 + i * 1.1, y: t.y + .9 });
    e.T.push(t) }
  const novo = (R, q) => ({ c: cidade(R, q), q, x: 0, y: 0, vx: q.vel * .7, vy: 0, chao: true, corda: null, trop: 0, inv: 0, fuga: q.perto, natas: 0, quer: 0, coi: 0, ar: 0, seg: false, t: 0, quedas: 0, max: 0, voo: 0, bal: 0, triz: 0, toldos: 0, comb: 0, fim: false, ev: [] });
  const gancho = e => { let m = null; for (const a of e.c.A) { const dx = a.x - e.x, dy = a.y - e.y; if (dx > .3 && dx < 7.4 && dy > .8 && raiz(dx, dy) < ALC && (!m || dx < m.x - e.x)) m = a } return m };
  const prime = e => { e.seg = true; e.quer = .13 }, larga = e => { e.seg = false; if (e.corda) solta(e) };
  function solta(e) { e.corda = null; e.vy += 2.6; e.vx = Math.max(e.vx, e.q.vel * .92); e.ar = .2; e.ev.push('solta') }
  function passo(e) { if (e.fim) return; const q = e.q, dt = DT; e.t += dt; e.quer -= dt; e.coi -= dt; e.inv -= dt; e.trop = Math.max(0, e.trop - dt); while (e.c.T[e.c.T.length - 1].x < e.x + 70) mais(e.c); while (e.c.T[0].x + e.c.T[0].w < e.x - 30) e.c.T.shift(); while (e.c.A.length && e.c.A[0].x < e.x - 30) e.c.A.shift();
    const alvo = q.vel * (e.trop ? .45 : 1), xa = e.x; if (e.chao) { e.coi = .09; e.ar = 0; e.vx += (alvo - e.vx) * Math.min(1, dt * (e.vx > alvo ? 9 : 3.2)) } else { e.ar += dt; if (!e.corda) e.vx += (Math.max(alvo * .97, Math.min(e.vx, q.vel * 1.35)) - e.vx) * dt * 1.2 }
    if (e.quer > 0 && e.coi > 0 && !e.corda) { e.vy = SALTO; e.chao = false; e.coi = e.quer = 0; e.ar = 0; e.ev.push('salta') }
    if (e.seg && !e.chao && !e.corda && e.ar > .16) { const a = gancho(e); if (a) { e.voo++; e.bal++; e.comb = Math.max(e.comb, e.voo); if (e.voo > 1) { e.natas += e.voo - 1; e.fuga = Math.min(MAXF, e.fuga + .4); e.ev.push('voo') } e.corda = { x: a.x, y: a.y, l: raiz(a.x - e.x, a.y - e.y), t: 0 }; e.ev.push('corda') } }
    if (!e.chao) e.vy -= G * dt * (e.corda ? .8 : 1); e.x += e.vx * dt; e.y += e.vy * dt;
    if (e.corda) { const c = e.corda; c.t += dt; if (c.t < .7) c.l = Math.max(2.6, c.l - 1.5 * dt); let dx = e.x - c.x, dy = e.y - c.y, d = raiz(dx, dy); if (d > c.l) { dx /= d; dy /= d; e.x = c.x + dx * c.l; e.y = c.y + dy * c.l; const r = e.vx * dx + e.vy * dy; if (r > 0) { e.vx -= r * dx; e.vy -= r * dy } const v = raiz(e.vx, e.vy); if (e.vx > 0 && v < q.vel * 1.25) { e.vx *= 1 + dt * 1.6; e.vy *= 1 + dt * 1.6 } } if (e.x > c.x + c.l * .93 || (e.vx < -1 && e.x > c.x)) solta(e) }
    // telhados: aterrar, agarrar o beiral ou bater na parede
    let chao = false; for (const t of e.c.T) { if (e.x < t.x - .35 || e.x > t.x + t.w + .3) continue; if (xa < t.x - .35 && e.y < t.y - .25) { if (e.y > t.y - 1.7) { e.y = t.y; e.vy = 0; e.vx = q.vel * .55; e.corda = null; chao = true; e.triz++; e.ev.push('beiral'); break } e.x = t.x - .36; e.vx = 0; continue } if (e.x < t.x - .34) continue; if (e.y <= t.y && e.vy <= .01 && e.y > t.y - 1.2) { if (!e.chao) { e.ev.push('aterra'); if (e.corda) e.corda = null } e.y = t.y; e.vy = 0; chao = true; if (t.t && e.x > t.t - .5 && e.x < t.t + 1.5 && !t.tu) { t.tu = true; e.vy = 13.2; e.vx = Math.max(e.vx, q.vel * .96); chao = false; e.quer = 0; e.ar = 0; e.coi = 0; e.toldos++; e.ev.push('toldo') } } for (const c of t.c) if (!c.b && e.inv <= 0 && e.x > c.x - .35 && e.x < c.x + c.w + .2 && e.y < t.y + c.h) { c.b = true; e.trop = .55; e.vx *= .4; e.fuga -= q.tropeca; e.ev.push('tropeca') } } e.chao = chao; if (chao) e.voo = 0;
    for (const d of e.c.D) if (!d.b && e.inv <= 0 && !e.corda && Math.abs(d.x - e.x) < .75 && e.y + 1.7 > d.y - .3 && e.y < d.y + .35) { d.b = true; e.trop = .5; e.vx *= .5; e.vy = Math.min(e.vy, 0); e.fuga -= q.tropeca * .8; e.ev.push('drone') } while (e.c.D.length && e.c.D[0].x < e.x - 30) e.c.D.shift();
    // cair é ficar 7 metros abaixo do telhado de trás e do da frente
    let baixo = 0, ant = null; for (const t of e.c.T) { if (t.x + t.w < e.x) { ant = t; continue } baixo = ant && t.x > e.x ? Math.min(ant.y, t.y) : t.y; break } if (e.y < baixo - 7) { const t = e.c.T.find(t => t.x + t.w > e.x + .5 && t.x > e.x - t.w * .5) || e.c.T[e.c.T.length - 1]; e.x = Math.max(t.x + 1, e.x); e.y = t.y; e.vx = q.vel * .5; e.vy = 0; e.corda = null; e.chao = true; e.inv = 1.2; e.fuga -= q.queda; e.quedas++; e.ev.push('cai') }
    for (const n of e.c.N) if (!n.a && Math.abs(n.x - e.x) < .85 && Math.abs(n.y - e.y - .8) < 1.15) { n.a = true; e.natas += n.o ? 5 : 1; e.fuga = Math.min(MAXF, e.fuga + .3); e.ev.push(n.o ? 'ouro' : 'nata') } if (e.c.N.length && e.c.N[0].x < e.x - 25) e.c.N.shift();
    e.max = Math.max(e.max, e.x); e.fuga = Math.min(MAXF, e.fuga + dt * (e.vx > q.vel * .9 ? .32 : -(q.vel - Math.max(0, e.vx)) * .3)); if (e.fuga <= 0) { e.fuga = 0; e.fim = true; e.ev.push('apanhada') } }
  // a corrida do dia e os desafios: a cidade sai da semente e a dificuldade cresce com a distância
  const cresce = x => Object.assign(dif(Math.min(1, .22 + x / 1700)), { meta: 0 });
  const corrida = R => novo(R, cresce(0));
  // toques: lista de instantes (em passos), alternando carregar e largar. Escrita curta, em base 36, para caber num link.
  const escreve = L => { let a = 0, s = ''; for (const k of L) { const d = k - a; a = k; s += d < 36 ? d.toString(36) : d < 36 + 1296 ? 'A' + (d - 36).toString(36).padStart(2, '0') : 'B' + d.toString(36).padStart(5, '0') } return s };
  const le = s => { const L = []; let a = 0; for (let i = 0; i < s.length;) { let n = 1, d; const c = s[i]; if (c === 'A') { d = 36 + parseInt(s.slice(i + 1, i + 3), 36); n = 3 } else if (c === 'B') { d = parseInt(s.slice(i + 1, i + 6), 36); n = 6 } else d = parseInt(c, 36); if (!(d >= 0)) return null; a += d; L.push(a); i += n } return L };
  // refaz uma corrida a partir dos toques: distância verdadeira e o percurso do fantasma, 10 pontos por segundo
  const refaz = (R, L) => { const e = corrida(R), p = []; let i = 0, k = 0; for (; k < 120 * 1200 && !e.fim; k++) { while (i < L.length && L[i] <= k) { i % 2 ? larga(e) : prime(e); i++ } passo(e); e.ev.length = 0; if ((k + 1) % 60 === 0) Object.assign(e.q, cresce(e.max)); if ((k + 1) % 12 === 0) p.push(Math.round(e.x * 10), Math.round(e.y * 10)) } return { m: Math.floor(e.max), natas: e.natas, p, fim: e.fim } };
  return { VER, cresce, corrida, escreve, le, refaz, DT, G, SALTO, ALC, MAXF, dif, novo, passo, prime, larga, gancho };
})();
if (typeof module !== 'undefined') module.exports = TELHADOS;
