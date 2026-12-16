// Músicas originais dos Jogos rápidos, tocadas por síntese: não há gravações. Um jogo pede a sua em ECRA.monta({ musica: { tema, est } }),
// em que est() devolve o estado do jogo naquele momento, p. ex. { aperto: 0–1 }. Só estão aqui as músicas já aprovadas.
// O acordeão e a tuba, que gastam mais, preparam-se uma vez (nota a nota) e depois só se tocam.
const MUSICA = (() => {
  const NT = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }, hz = m => 440 * 2 ** ((m - 69) / 12);
  const nota = s => { const [, l, a, o] = s.match(/^([A-G])([#b]?)(\d)$/); return NT[l] + (a === '#' ? 1 : a === 'b' ? -1 : 0) + 12 * (+o + 1) };
  // melodia: compassos separados por |, nota:duração em colcheias; r é pausa
  const mel = s => s.split('|').map(c => { let p = 0; return c.trim().split(/\s+/).map(x => { const [n, d] = x.split(':'), e = { p, d: +d, n: n === 'r' ? null : nota(n) }; p += +d; return e }) });
  const TIPOS = { '': [0, 4, 7], m: [0, 3, 7], 7: [0, 4, 7, 10], m7: [0, 3, 7, 10], maj7: [0, 4, 7, 11], m9: [0, 3, 7, 10, 14], add9: [0, 4, 7, 14] };
  const acorde = s => { const [, l, a, t] = s.match(/^([A-G])([#b]?)(.*)$/), r = NT[l] + (a === '#' ? 1 : a === 'b' ? -1 : 0); return { r: (r + 12) % 12, i: TIPOS[t] } };
  const acs = s => s.trim().split(/\s+/).map(acorde);
  const perto = (c, de, n) => { const v = [], pcs = c.i.map(i => (c.r + i) % 12); for (let m = de; v.length < n; m++) if (pcs.includes(m % 12)) v.push(m); return v }, baixo = (c, q = 0, de = 40) => { const pc = (c.r + (q ? 7 : 0)) % 12; let m = de; while (m % 12 !== pc) m++; return m };
  const acaso = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 };

  // ---- instrumentos
  // prepara as notas do acordeão (a) e da tuba (t) num só som, para cada uma gastar depois um único nó
  const prepara = async (sr, L) => { const D = { a: 1.15, t: .5 }, pos = new Map(); let n = 0; for (const k of L) { pos.set(k, n); n += D[k[0]] } const c = new OfflineAudioContext(1, Math.ceil(n * sr), sr), o = (tp, f, des, t, d, no) => { const x = c.createOscillator(); x.type = tp; x.frequency.value = f; x.detune.value = des; x.connect(no); x.start(t); x.stop(t + d) };
    for (const k of L) { const t = pos.get(k), m = +k.slice(1), f = c.createBiquadFilter(), d = D[k[0]] - .02; f.type = 'lowpass'; f.connect(c.destination); if (k[0] === 'a') { f.frequency.value = 2600; f.Q.value = .6; for (const x of [-9, 0, 10]) o('sawtooth', hz(m), x, t, d, f); const s = c.createGain(); s.gain.value = .5; s.connect(f); o('square', hz(m - 12), 3, t, d, s) } else { f.frequency.value = 420; o('sawtooth', hz(m), 0, t, d, f) } } return { b: await new Promise((ok, mau) => { c.oncomplete = e => ok(e.renderedBuffer); const p = c.startRendering(); if (p) p.catch(mau) }), pos } };
  const FEITAS = {};
  function banda(ctx, saida, F) {
    const sr = ctx.sampleRate, mix = ctx.createGain(), seco = ctx.createGain(), sala = ctx.createConvolver(), molhado = ctx.createGain(), comp = ctx.createDynamicsCompressor(), R = acaso(7), cordas = new Map(); mix.gain.value = .9; comp.threshold.value = -16; comp.ratio.value = 3; comp.attack.value = .01; comp.release.value = .25;
    const ruido = ctx.createBuffer(1, sr, sr); { const d = ruido.getChannelData(0); for (let i = 0; i < sr; i++) d[i] = R() * 2 - 1 }
    const eco = (seg, q) => { const b = ctx.createBuffer(2, sr * seg | 0, sr); for (let k = 0; k < 2; k++) { const d = b.getChannelData(k); let f = 0; for (let i = 0; i < d.length; i++) { const u = i / d.length; f += ((R() * 2 - 1) - f) * (.55 - .42 * u); d[i] = f * (1 - u) ** 3 } } sala.buffer = b; molhado.gain.value = q };
    seco.connect(mix); sala.connect(molhado); molhado.connect(mix); mix.connect(comp); comp.connect(saida);
    const saidas = new Map(), poe = (no, rev = .25, pan = 0) => { const k = rev + '|' + pan; let p = saidas.get(k); if (!p) { p = ctx.createStereoPanner(); p.pan.value = pan; p.connect(seco); if (rev) { const g = ctx.createGain(); g.gain.value = rev; p.connect(g); g.connect(sala) } saidas.set(k, p) } no.connect(p) };
    // corda beliscada (Karplus-Strong): s escurece, T é o tempo até calar
    const corda = (m, s, T, br) => { const k = m + '|' + s; if (cordas.has(k)) return cordas.get(k); const f = hz(m), N = Math.floor(sr / f - s), n = Math.min(sr * 3.2, sr * T * 1.15) | 0, b = ctx.createBuffer(1, n, sr), d = b.getChannelData(0), L = new Float32Array(N), g = 10 ** (-3 / (f * T)); let a = 0, md = 0; for (let i = 0; i < N; i++) { a += ((R() * 2 - 1) - a) * br; L[i] = a } const bel = Math.max(1, N * .14 | 0), C = L.slice(); for (let i = 0; i < N; i++) { L[i] = C[i] - C[(i - bel + N) % N]; md += L[i] / N } let pk = 0; for (let i = 0; i < N; i++) { L[i] -= md; pk = Math.max(pk, Math.abs(L[i])) } let j = 0, ant = L[N - 1]; for (let i = 0; i < n; i++) { const x = L[j]; d[i] = x / pk * Math.min(1, (n - i) / (sr * .05)); L[j] = g * ((1 - s) * x + s * ant); ant = x; j = (j + 1) % N } const r = { b, t: f / (sr / (N + s)) }; cordas.set(k, r); return r };
    const pinga = (m, t, v, o) => { const c = corda(m, o.s, o.T, o.br), q = ctx.createBufferSource(), g = ctx.createGain(); q.buffer = c.b; q.playbackRate.value = c.t * 2 ** ((o.des || 0) / 1200); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .004); if (o.d) { g.gain.setValueAtTime(v, t + Math.max(.01, o.d)); g.gain.exponentialRampToValueAtTime(.0008, t + o.d + .12) } if (o.vib) { const l = ctx.createOscillator(), h = ctx.createGain(); l.frequency.value = 5.6; h.gain.setValueAtTime(0, t); h.gain.linearRampToValueAtTime(c.t * .007, t + .28); l.connect(h); h.connect(q.playbackRate); l.start(t); l.stop(t + 2.5) } q.connect(g); q.onended = () => { g.disconnect() }; let f = g; if (o.hp) { f = ctx.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = o.hp; g.connect(f) } poe(f, o.rev, o.pan); q.start(t) };
    const env = (t, v, a, d) => { const g = ctx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0006, t + a + d); return g };
    const osc = (tp, f, t, fim, des = 0) => { const o = ctx.createOscillator(); o.type = tp; o.frequency.value = f; o.detune.value = des; o.start(t); o.stop(fim); return o };
    const feita = (i, m, t, d, g) => { const p = F.pos.get(i + m); if (p == null) return; const q = ctx.createBufferSource(); q.buffer = F.b; q.connect(g); q.start(t, p, Math.min(d, i === 'a' ? 1.12 : .47)) };
    const I = {
      R, eco,
      // guitarra portuguesa: cordas duplas, brilhantes, com vibrato nas notas longas
      guitarra(m, t, d, v = .3) { const vib = d > .55; pinga(m, t, v, { s: .2, T: 1.9, br: .5, des: -3, vib, rev: .4, pan: .16, hp: 190 }); pinga(m < 67 ? m + 12 : m, t + .007, v * (m < 67 ? .4 : .8), { s: .2, T: 1.9, br: .5, des: 4, vib, rev: .4, pan: .24, hp: 190 }) },
      acordeao(m, t, d, v = .07) { const g = ctx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .025); g.gain.setValueAtTime(v * .85, t + Math.max(.04, d * .85)); g.gain.linearRampToValueAtTime(0, t + d + .03); feita('a', m, t, d + .05, g); poe(g, .25, .1) },
      tuba(m, t, d, v = .3) { const g = env(t, v, .018, d); feita('t', m, t, d + .1, g); poe(g, .12, -.1) },
      bombo(t, v = .5) { const g = env(t, v, .003, .24), o = osc('sine', 118, t, t + .3); o.frequency.exponentialRampToValueAtTime(46, t + .13); o.connect(g); poe(g, .08) },
      chia(t, v, f0, d, tp = 'bandpass', Q = .8, pan = 0, rev = .15) { const q = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = env(t, v, .002, d); q.buffer = ruido; f.type = tp; f.frequency.value = f0; f.Q.value = Q; q.connect(f); f.connect(g); poe(g, rev, pan); q.start(t, R() * .7); q.stop(t + d + .05) },
      caixa(t, v = .14) { I.chia(t, v, 2200, .11, 'bandpass', .5, .12); const g = env(t, v * .6, .002, .07); osc('triangle', 196, t, t + .1).connect(g); poe(g, .1, .12) },
      cala(t) { mix.gain.cancelScheduledValues(t); mix.gain.setValueAtTime(mix.gain.value, t); mix.gain.linearRampToValueAtTime(0, t + .35); setTimeout(() => { try { comp.disconnect() } catch (e) {} }, 600) },
    };
    return I;
  }

  // ---- as músicas. Cada uma diz quantas colcheias tem o compasso, a velocidade e o que toca em cada colcheia.
  const notas = (B, c, q, f) => { for (const e of B.m[c]) if (e.p === q && e.n != null) f(e.n, e.d) };
  const TEMAS = {
    azulejos: { notas: () => { const L = new Set(); MARCHA.a.forEach((a, c) => { for (const m of perto(a, 57, 3)) L.add('a' + m); L.add('t' + baixo(a, 0, 36)).add('t' + baixo(a, 1, 36)); for (const e of MARCHA.m[c]) if (e.n != null) L.add('a' + e.n).add('a' + perto(a, e.n - 9, 1)[0]) }); return [...L] }, eco: [1.1, .35], comp: 4, v: .95, sec: () => MARCHA, bpm: E => 112 * (1 + .28 * E.aperto),
      toca(I, B, c, q, t, dt, E, volta) { const a = B.a[c]; if (q % 2 === 0) { I.tuba(baixo(a, q === 2, 36), t, dt * 1.1, .26); I.bombo(t, q ? .25 : .42) } else { perto(a, 57, 3).forEach(m => I.acordeao(m, t, dt * .42, .02)); I.caixa(t, .1) }
        if (c % 4 === 3 && q > 1 || E.aperto > .5) I.caixa(t + dt / 2, .055); if (q === 0 && c % 8 === 0) I.chia(t, .09, 5200, .9, 'highpass', .5, .2, .3);
        if (volta % 3 === 1 && c < 8) notas(B, c, q, (n, d) => I.guitarra(n, t, d * dt, .24)); else notas(B, c, q, (n, d) => { I.acordeao(n, t, d * dt * .88, .052); if (volta % 2) I.acordeao(perto(a, n - 9, 1)[0], t, d * dt * .88, .022) }) } },
  };
  const MARCHA = { a: acs('F F C7 C7 C7 C7 F F F7 Bb Bb F Gm C7 F F'), m: mel('C5:1 F5:1 A5:1 F5:1|C6:2 A5:2|Bb5:1 A5:1 G5:1 E5:1|C5:1 E5:1 G5:2|Bb5:1 G5:1 E5:1 G5:1|C6:2 Bb5:2|A5:1 G5:1 F5:1 A5:1|C6:4|A5:1 C6:1 Eb6:2|D6:2 Bb5:2|D6:1 C6:1 Bb5:1 G5:1|A5:2 F5:2|Bb5:1 A5:1 G5:1 D5:1|E5:1 G5:1 Bb5:1 G5:1|F5:1 A5:1 C6:1 A5:1|F5:4') };
  // `pos` é onde continuar, depois de uma pausa
  function cria(ctx, saida, nome, est, F, pos) {
    const T = TEMAS[nome], g = ctx.createGain(); g.gain.value = T.v * 1.7; g.connect(saida); const I = banda(ctx, g, F); I.eco(...T.eco); const E = { bairro: 0, aperto: 0, ...est }; let B = T.sec(E), t = ctx.currentTime + .12, { c, volta } = pos || { c: 0, volta: 0 }, q = 0, fim = false;
    return { est: E, pos: () => ({ c, volta }), agenda(ate) { if (fim) return; if (t < ctx.currentTime) t = ctx.currentTime + .05; while (t < ate) { if (q === 0) { const N = T.sec(E); if (N !== B) { B = N; c = 0; volta = 0 } } const dt = 30 / T.bpm(E, B); T.toca(I, B, c, q, t, dt, E, volta); t += dt; if (++q === T.comp) { q = 0; if (++c === B.m.length) { c = 0; volta++ } } } }, para() { fim = true; I.cala(ctx.currentTime); setTimeout(() => { try { g.disconnect() } catch (e) {} }, 700) } };
  }
  // ---- no jogo: toca enquanto se joga, se o som e a música estiverem ligados
  let C = null, A = null, rel = 0, pede = 0, pos = null;
  const quer = () => C && !ECRA.parado && !document.hidden && GOF.op.som && GOF.op.mus;
  const para = () => { pede++; if (!A) return; pos = A.pos(); A.para(); A = null; clearInterval(rel) };
  const bate = a => { if (!A) return; if (!quer()) return para(); const e = C.est ? C.est() : {}; if (e.aperto != null) A.est.aperto += (e.aperto - A.est.aperto) * (a || .05); if (e.bairro != null) A.est.bairro = e.bairro; A.agenda(A.ctx.currentTime + .45) };
  const ve = async novo => { if (novo) { para(); pos = null } if (!quer()) return para(); if (A) return; const { ac, m } = GOF.audio(); if (!ac || !window.OfflineAudioContext) return; const n = ++pede; try { const T = TEMAS[C.tema], F = await (FEITAS[C.tema] = FEITAS[C.tema] || (T.notas ? prepara(ac.sampleRate, T.notas()) : Promise.resolve(null))); if (n !== pede || !quer() || A) return; A = cria(ac, m, C.tema, C.est ? C.est() : {}, F, pos); A.ctx = ac; bate(1); clearInterval(rel); rel = setInterval(bate, 110) } catch (e) {} };
  return { liga: c => { C = c }, ve, para, cria, prepara, TEMAS, get toca() { return A } };
})();
