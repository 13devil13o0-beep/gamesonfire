// Músicas originais dos Jogos rápidos, tocadas por síntese: não há gravações. Um jogo pede a sua em ECRA.monta({ musica: { tema, est } }),
// em que est() devolve o estado do jogo naquele momento, p. ex. { aperto: 0–1, bairro: 0–3 }. As notas preparam-se antes de começar.
// Aqui estão também o botão da barra, o volume na pausa e o abaixar da música quando há uma fala ou outro som.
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
  const FEITAS = {}, CORDAS = new Map(), RUIDOS = new Map(), ECOS = new Map(), R0 = acaso(11), som = (c, n, sr) => new AudioBuffer({ numberOfChannels: c, length: n, sampleRate: sr });
  const GUIT = { s: .2, T: 1.9, br: .5 }, VIOLA = { s: .46, T: 1.8, br: .38 }, CONTRA = { s: .5, T: 1.5, br: .16 };
  // corda beliscada (Karplus-Strong): s escurece, T é o tempo até calar
  const corda = (sr, m, s, T, br) => { const k = sr + '|' + m + '|' + s; if (CORDAS.has(k)) return CORDAS.get(k); const f = hz(m), N = Math.floor(sr / f - s), n = Math.min(sr * 3.2, sr * T * 1.15) | 0, b = som(1, n, sr), d = b.getChannelData(0), L = new Float32Array(N), g = 10 ** (-3 / (f * T)); let a = 0, md = 0; for (let i = 0; i < N; i++) { a += ((R0() * 2 - 1) - a) * br; L[i] = a } const bel = Math.max(1, N * .14 | 0), C = L.slice(); for (let i = 0; i < N; i++) { L[i] = C[i] - C[(i - bel + N) % N]; md += L[i] / N } let pk = 0; for (let i = 0; i < N; i++) { L[i] -= md; pk = Math.max(pk, Math.abs(L[i])) } let j = 0, ant = L[N - 1]; for (let i = 0; i < n; i++) { const x = L[j]; d[i] = x / pk * Math.min(1, (n - i) / (sr * .05)); L[j] = g * ((1 - s) * x + s * ant); ant = x; j = (j + 1) % N } const r = { b, t: f / (sr / (N + s)) }; CORDAS.set(k, r); return r };
  function banda(ctx, saida, F) {
    const sr = ctx.sampleRate, mix = ctx.createGain(), seco = ctx.createGain(), sala = ctx.createConvolver(), molhado = ctx.createGain(), comp = ctx.createDynamicsCompressor(), R = acaso(7); mix.gain.value = .9; comp.threshold.value = -16; comp.ratio.value = 3; comp.attack.value = .01; comp.release.value = .25;
    let ruido = RUIDOS.get(sr); if (!ruido) { RUIDOS.set(sr, ruido = som(1, sr, sr)); const d = ruido.getChannelData(0); for (let i = 0; i < sr; i++) d[i] = R() * 2 - 1 }
    const eco = (seg, q) => { const ke = sr + '|' + seg; molhado.gain.value = q; if (ECOS.has(ke)) { sala.buffer = ECOS.get(ke); return } const b = som(2, sr * seg | 0, sr); ECOS.set(ke, b); for (let k = 0; k < 2; k++) { const d = b.getChannelData(k); let f = 0; for (let i = 0; i < d.length; i++) { const u = i / d.length; f += ((R() * 2 - 1) - f) * (.55 - .42 * u); d[i] = f * (1 - u) ** 3 } } sala.buffer = b };
    seco.connect(mix); sala.connect(molhado); molhado.connect(mix); mix.connect(comp); comp.connect(saida);
    const saidas = new Map(), poe = (no, rev = .25, pan = 0) => { const k = rev + '|' + pan; let p = saidas.get(k); if (!p) { p = ctx.createStereoPanner(); p.pan.value = pan; p.connect(seco); if (rev) { const g = ctx.createGain(); g.gain.value = rev; p.connect(g); g.connect(sala) } saidas.set(k, p) } no.connect(p) };
    const pinga = (m, t, v, o) => { const c = corda(sr, m, o.s, o.T, o.br), q = ctx.createBufferSource(), g = ctx.createGain(); q.buffer = c.b; q.playbackRate.value = c.t * 2 ** ((o.des || 0) / 1200); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .004); if (o.d) { g.gain.setValueAtTime(v, t + Math.max(.01, o.d)); g.gain.exponentialRampToValueAtTime(.0008, t + o.d + .12) } if (o.vib) { const l = ctx.createOscillator(), h = ctx.createGain(); l.frequency.value = 5.6; h.gain.setValueAtTime(0, t); h.gain.linearRampToValueAtTime(c.t * .007, t + .28); l.connect(h); h.connect(q.playbackRate); l.start(t); l.stop(t + 2.5) } q.connect(g); q.onended = () => { g.disconnect() }; let f = g; if (o.hp) { f = ctx.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = o.hp; g.connect(f) } poe(f, o.rev, o.pan); q.start(t) };
    const env = (t, v, a, d) => { const g = ctx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0006, t + a + d); return g };
    const osc = (tp, f, t, fim, des = 0) => { const o = ctx.createOscillator(); o.type = tp; o.frequency.value = f; o.detune.value = des; o.start(t); o.stop(fim); return o };
    const feita = (i, m, t, d, g) => { const p = F.pos.get(i + m); if (p == null) return; const q = ctx.createBufferSource(); q.buffer = F.b; q.connect(g); q.start(t, p, Math.min(d, i === 'a' ? 1.12 : .47)) };
    const I = {
      R, eco,
      // guitarra portuguesa: cordas duplas, brilhantes, com vibrato nas notas longas
      guitarra(m, t, d, v = .3) { const vib = d > .55; pinga(m, t, v, { ...GUIT, des: -3, vib, rev: .4, pan: .16, hp: 190 }); pinga(m < 67 ? m + 12 : m, t + .007, v * (m < 67 ? .4 : .8), { ...GUIT, des: 4, vib, rev: .4, pan: .24, hp: 190 }) },
      acordeao(m, t, d, v = .07) { const g = ctx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .025); g.gain.setValueAtTime(v * .85, t + Math.max(.04, d * .85)); g.gain.linearRampToValueAtTime(0, t + d + .03); feita('a', m, t, d + .05, g); poe(g, .25, .1) },
      tuba(m, t, d, v = .3) { const g = env(t, v, .018, d); feita('t', m, t, d + .1, g); poe(g, .12, -.1) },
      viola(m, t, v = .22, d = 0) { pinga(m, t, v, { ...VIOLA, d, rev: .22, pan: -.2 }) },
      contra(m, t, d, v = .4) { pinga(m, t, v, { ...CONTRA, d, rev: .06 }) },
      caixinha(m, t, v = .2) { for (const [k, a, d] of [[1, 1, 1.9], [2.99, .28, .7], [5.6, .12, .3]]) { const g = env(t, v * a, .003, d), f = hz(m) * k; if (f > sr * .45) continue; osc('sine', f, t, t + d + .1).connect(g); poe(g, .45, (m % 7 - 3) * .08) } },
      sino(m, t, v = .12, d = 3) { const g = env(t, v, .012, d), f = hz(m), c = osc('sine', f, t, t + d + .1), mo = osc('sine', f * 2.01, t, t + d + .1), q = env(t, f * 1.3, .004, d * .4); mo.connect(q); q.connect(c.frequency); c.connect(g); poe(g, .9, R() * 1.2 - .6) },
      manto(ms, t, d, v = .05, corte = 900) { const g = ctx.createGain(), f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.Q.value = .4; f.frequency.setValueAtTime(corte * .6, t); f.frequency.linearRampToValueAtTime(corte, t + d * .5); f.frequency.linearRampToValueAtTime(corte * .6, t + d * 1.3); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + d * .4); g.gain.setValueAtTime(v, t + d * .85); g.gain.linearRampToValueAtTime(0, t + d * 1.35); for (const m of ms) for (const x of [-6, 6]) osc('sawtooth', hz(m), t, t + d * 1.36, x).connect(f); f.connect(g); poe(g, .8) },
      gota(m, t, v = .08, pan = 0) { const g = env(t, v, .004, .32), f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 2400; osc('triangle', hz(m), t, t + .5).connect(f); f.connect(g); poe(g, .6, pan) },
      fundo(m, t, d, v = .16) { const g = env(t, v, .06, d); osc('sine', hz(m), t, t + d + .2).connect(g); const h = env(t, v * .6, .06, d * .8); osc('triangle', hz(m) * 2, t, t + d).connect(h); poe(g, .1); poe(h, .1) },
      adufe(t, v = .3) { const g = env(t, v, .002, .16), o = osc('sine', 190, t, t + .22); o.frequency.exponentialRampToValueAtTime(92, t + .09); o.connect(g); poe(g, .2, -.15); I.chia(t, v * .25, 1100, .05, 'bandpass', .7, -.15) },
      palma(t, v = .12) { for (const x of [0, .011, .021]) I.chia(t + x, v, 1350, .075, 'bandpass', 1.4, .3, .4) },
      bombo(t, v = .5) { const g = env(t, v, .003, .24), o = osc('sine', 118, t, t + .3); o.frequency.exponentialRampToValueAtTime(46, t + .13); o.connect(g); poe(g, .08) },
      chia(t, v, f0, d, tp = 'bandpass', Q = .8, pan = 0, rev = .15) { const q = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = env(t, v, .002, d); q.buffer = ruido; f.type = tp; f.frequency.value = f0; f.Q.value = Q; q.connect(f); f.connect(g); poe(g, rev, pan); q.start(t, R() * .7); q.stop(t + d + .05) },
      caixa(t, v = .14) { I.chia(t, v, 2200, .11, 'bandpass', .5, .12); const g = env(t, v * .6, .002, .07); osc('triangle', 196, t, t + .1).connect(g); poe(g, .1, .12) },
      cala(t) { mix.gain.cancelScheduledValues(t); mix.gain.setValueAtTime(mix.gain.value, t); mix.gain.linearRampToValueAtTime(0, t + .35); setTimeout(() => { try { comp.disconnect() } catch (e) {} }, 600) },
    };
    return I;
  }

  // ---- as músicas. Cada uma diz quantas colcheias tem o compasso, a velocidade e o que toca em cada colcheia.
  const FADO = [
    { a: acs('Am Am E7 E7 E7 E7 Am A7 Dm Dm Am Am E7 E7 Am Am'), bpm: 96, m: mel('A4:1 C5:1 E5:3 D5:1 C5:1 B4:1|C5:3 B4:1 A4:4|G#4:1 B4:1 D5:3 C5:1 B4:1 A4:1|B4:3 A4:1 G#4:4|E4:1 G#4:1 B4:1 D5:1 F5:3 E5:1|D5:2 C5:1 B4:1 G#4:2 B4:2|C5:3 B4:1 A4:4|A4:1 C#5:1 E5:1 G5:1 Bb5:2 A5:1 G5:1|F5:4 E5:1 D5:3|A4:1 D5:1 F5:1 A5:1 G5:2 F5:2|E5:4 D5:1 C5:3|A4:1 C5:1 E5:1 A5:1 G5:1 F5:1 E5:2|D5:3 C5:1 B4:2 D5:2|C5:1 B4:1 A4:1 G#4:1 B4:2 E5:2|A4:1 B4:1 C5:1 E5:1 A5:4|E5:1 C5:1 B4:1 G#4:1 A4:4') },
    { a: acs('C C G7 G7 G7 G7 C C F F C A7 Dm G7 C C'), bpm: 108, m: mel('E5:1 G5:1 E5:1 C5:1 D5:1 E5:1 C5:2|G4:1 C5:1 E5:2 D5:1 C5:1 E5:2|D5:1 F5:1 D5:1 B4:1 C5:1 D5:1 B4:2|G4:1 B4:1 D5:2 F5:2 D5:2|F5:1 E5:1 F5:1 G5:1 F5:2 D5:2|B4:1 D5:1 F5:1 A5:1 G5:2 F5:2|E5:1 D5:1 E5:1 G5:1 C6:2 G5:2|E5:3 D5:1 C5:4|A5:1 G5:1 F5:1 A5:1 C6:2 A5:2|F5:1 A5:1 G5:1 F5:1 E5:1 D5:1 C5:2|E5:1 G5:1 C6:2 B5:1 A5:1 G5:2|E5:1 G5:1 C#5:2 E5:1 G5:1 A5:2|F5:2 A5:1 F5:1 D5:2 F5:2|G5:1 F5:1 D5:1 B4:1 G4:2 B4:2|C5:1 E5:1 G5:1 E5:1 C6:4|G5:1 E5:1 D5:1 B4:1 C5:4') },
    { a: acs('Dm Gm A7 Dm Dm Gm C7 F Bb Gm Dm Dm Gm A7 Dm Dm'), bpm: 90, m: mel('D5:3 E5:1 F5:4|G5:3 F5:1 D5:4|E5:3 C#5:1 A4:4|D5:6 A4:2|F5:3 G5:1 A5:4|Bb5:3 A5:1 G5:4|E5:3 F5:1 G5:2 Bb5:2|A5:6 C5:2|D5:3 F5:1 Bb5:4|A5:1 G5:3 D5:4|F5:3 E5:1 D5:4|A4:2 D5:2 F5:2 A5:2|G5:3 F5:1 E5:1 D5:3|C#5:3 D5:1 E5:2 G5:2|F5:2 E5:2 D5:4|D5:8') },
    { a: acs('Em Em B7 B7 B7 B7 Em E7 Am Am Em Em B7 B7 Em Em'), bpm: 116, m: mel('E5:1 G5:1 B5:2 A5:1 G5:1 F#5:1 E5:1|B4:1 E5:1 G5:1 E5:1 B4:2 r:2|D#5:1 F#5:1 A5:2 G5:1 F#5:1 E5:1 D#5:1|B4:1 D#5:1 F#5:1 D#5:1 B4:2 r:2|A5:1 B5:1 C6:2 B5:1 A5:1 F#5:2|D#5:1 E5:1 F#5:1 A5:1 G5:1 F#5:1 D#5:2|E5:1 F#5:1 G5:1 B5:1 E6:4|D6:1 B5:1 G#5:1 E5:1 D5:2 B4:2|C5:1 E5:1 A5:2 B5:1 C6:1 B5:1 A5:1|E5:1 A5:1 C6:1 A5:1 E5:2 r:2|B4:1 E5:1 G5:2 A5:1 B5:1 A5:1 G5:1|E5:1 G5:1 B5:1 G5:1 E5:2 r:2|F#5:1 A5:1 C6:1 B5:1 A5:1 G5:1 F#5:1 E5:1|D#5:2 F#5:2 B4:2 D#5:2|E5:1 G5:1 B5:1 G5:1 E6:4|B5:1 G5:1 F#5:1 D#5:1 E5:4') },
  ];
  const notas = (B, c, q, f) => { for (const e of B.m[c]) if (e.p === q && e.n != null) f(e.n, e.d) };
  const TEMAS = {
    telhados: { eco: [1.5, .5], comp: 8, v: 1, sec: E => FADO[E.bairro], bpm: (E, B) => B.bpm * (1 + .24 * E.aperto),
      toca(I, B, c, q, t, dt, E, volta) { const a = B.a[c], x = E.aperto, V = perto(a, 52, 4);
        if (q === 0 || q === 4) I.contra(baixo(a, q === 4), t, dt * 3.4, .42);
        if (E.bairro === 2) I.viola(V[[0, 1, 2, 3, 2, 1, 2, 1][q]] + (q % 2 ? 0 : 0), t, .16); else if (q % 4 === 2 || E.bairro !== 0 && q % 2 === 1 && q > 1) V.forEach((m, i) => I.viola(m, t + i * .009, q % 4 === 2 ? .15 : .075, dt * 1.3)); else if (E.bairro === 0 && q % 4 === 3) V.slice(1).forEach((m, i) => I.viola(m, t + i * .008, .08, dt));
        if (volta % 3 !== 2 || c > 7) notas(B, c, q, (n, d) => { I.guitarra(n, t, d * dt, .27); if (volta % 2 && d > 1) { const k = perto(a, n - 9, 1)[0]; I.guitarra(k, t + .012, d * dt, .11) } }); else if (q % 2 === 0) I.guitarra(perto(a, 69, 4)[q / 2], t, dt, .13);
        if (E.bairro === 1 && q % 4 === 0 && c % 4 === 3) I.caixinha(q ? 88 : 91, t, .05);
        if (E.bairro === 3) { if (q % 4 === 0) I.adufe(t, .24); if (q % 4 === 2) I.palma(t, .1) }
        if (x > .25) { if (q % 2 === 0) I.adufe(t, .1 + .2 * x); I.chia(t, .05 * x, 6500, .04, 'highpass', .7, .25, .05) }
        if (x > .6) { I.adufe(t + dt / 2, .16 * x); if (q % 2 === 0) I.contra(baixo(a, 0, 40), t + dt / 2, dt * .4, .16 * x) } } },
    cartas: { eco: [1.8, .5], comp: 6, v: 1.15, sec: () => TASCA, bpm: () => 84,
      toca(I, B, c, q, t, dt, E, volta) { const a = B.a[c], V = perto(a, 55, 4); if (q === 0) I.contra(baixo(a, c % 2), t, dt * 5, .36); I.viola(V[[0, 2, 3, 1, 3, 2][q]], t + I.R() * .012, q ? .15 : .12);
        if (volta % 2 === 0 || c > 7) notas(B, c, q, (n, d) => I.guitarra(n, t + I.R() * .015, d * dt, .17)); else notas(B, c, q, n => I.viola(n, t, .2));
        if (q === 2 && I.R() < .1) { const p = I.R() * 1.4 - .7; I.chia(t, .018, 5200, .05, 'bandpass', 9, p, .8); I.sino(98 + (I.R() * 5 | 0), t, .012, .7) } } },
    blocos: { eco: [3.4, .75], comp: 8, v: 1.1, sec: () => PORAO, bpm: () => 66,
      toca(I, B, c, q, t, dt) { const a = B.a[c >> 1]; if (q === 0 && c % 2 === 0) { I.manto(perto(a, 50, 4), t, dt * 16, .022, 1000); I.fundo(baixo(a, 0, 33), t, dt * 14, .2) } if (q === 4 && c % 2) I.fundo(baixo(a, 1, 36), t, dt * 6, .09);
        notas(B, c, q, n => I.sino(n, t, .085, 3.2)); if (q % 2 && I.R() < .16) I.sino(perto(a, 79, 5)[I.R() * 5 | 0], t, .018, 2.2) } },
    planetas: { eco: [2.6, .7], comp: 8, v: 1.15, sec: () => CHUVA, bpm: () => 78,
      toca(I, B, c, q, t, dt) { const a = B.a[c >> 1]; if (q === 0 && c % 2 === 0) { I.manto(perto(a, 52, 4), t, dt * 16, .016, 1300); I.fundo(baixo(a, 0, 33), t, dt * 15, .18) } const V = perto(a, 69, 6); I.gota(V[[5, 3, 4, 2, 3, 1, 2, 0][q]], t, .065, .4 - q * .11); I.gota(V[[4, 2, 3, 1, 2, 0, 1, 3][q]], t + dt * .5, .03, q * .11 - .4);
        notas(B, c, q, n => I.sino(n, t, .06, 2.4)) } },
    biberoes: { eco: [2, .45], comp: 6, v: 1.1, sec: () => NANA, bpm: (E, B) => 76 + 18 * E.aperto,
      toca(I, B, c, q, t, dt, E, volta) { const a = B.a[c], V = perto(a, 60, 3); if (q === 0) I.caixinha(V[0], t, .11); else if (q === 2 || q === 4) { I.caixinha(V[1], t, .05); I.caixinha(V[2], t + .012, .05) } notas(B, c, q, (n, d) => { I.caixinha(n + 12, t, .15); if (volta % 2 && d < 6) I.caixinha(perto(a, n + 3, 1)[0] + 12, t + dt, .04) }); if (q === 0 && c % 8 === 0) I.manto(perto(a, 48, 3), t, dt * 46, .006, 700) } },
    // golpe: contrabaixo a andar, vassouras e guitarra em surdina; aperta com o alarme
    golpe: { eco: [1.3, .4], comp: 8, v: 1, sec: () => NOITE, bpm: E => (E.cena === 2 || E.cena === 3 ? 132 : 112) * (1 + .14 * E.aperto),
      toca(I, B, c, q, t, dt, E, volta) { const a = B.a[c], x = E.aperto, W = [baixo(a, 0, 40), perto(a, baixo(a, 0, 40) + 1, 3)[0], perto(a, baixo(a, 0, 40) + 4, 3)[1], baixo(a, 1, 40) - 1], swing = q % 2 ? dt * .22 : 0; t += swing;
        if (q % 2 === 0) I.contra(W[q / 2], t, dt * 1.7, .4); if (q % 4 === 2) { I.palma(t, .045 + .04 * x); I.chia(t, .05, 7200, .05, 'highpass', .7, .2, .1) } else I.chia(t, q % 2 ? .016 : .03, 5200, .09, 'bandpass', .5, .25, .2);
        if (q === 3 || q === 6) perto(a, 55, 3).forEach((m, i) => I.viola(m, t + i * .006, .085, dt * .5)); if (E.cena === 4) { if (q % 2 === 0) I.gota(perto(a, 76, 4)[(q / 2 + c) % 4], t, .05, (q - 3) * .12); if (q === 0) I.manto(perto(a, 52, 3), t, dt * 8, .03, 900) }
        if (volta % 2 || x > .45) notas(B, c, q, (n, d) => I.guitarra(n - (volta % 4 === 1 ? 12 : 0), t, d * dt, .2)); if (x > .35 && q % 2 === 0) I.adufe(t, .08 + .2 * x); if (x > .7) I.bombo(t, q % 4 ? .12 : .3); if (c % 4 === 3 && q === 7) I.sino(baixo(a, 0, 76), t, .03, 1.6) } },
    azulejos: { eco: [1.1, .35], comp: 4, v: .95, sec: () => MARCHA, bpm: E => 112 * (1 + .28 * E.aperto),
      toca(I, B, c, q, t, dt, E, volta) { const a = B.a[c]; if (q % 2 === 0) { I.tuba(baixo(a, q === 2, 36), t, dt * 1.1, .26); I.bombo(t, q ? .25 : .42) } else { perto(a, 57, 3).forEach(m => I.acordeao(m, t, dt * .42, .02)); I.caixa(t, .1) }
        if (c % 4 === 3 && q > 1 || E.aperto > .5) I.caixa(t + dt / 2, .055); if (q === 0 && c % 8 === 0) I.chia(t, .09, 5200, .9, 'highpass', .5, .2, .3);
        if (volta % 3 === 1 && c < 8) notas(B, c, q, (n, d) => I.guitarra(n, t, d * dt, .24)); else notas(B, c, q, (n, d) => { I.acordeao(n, t, d * dt * .88, .052); if (volta % 2) I.acordeao(perto(a, n - 9, 1)[0], t, d * dt * .88, .022) }) } },
  };
  const NOITE = { a: acs('Em Em Am Em Em C B7 B7'), m: mel('E5:1 r:1 G5:1 A5:1 Bb5:1 A5:1 G5:2|E5:1 r:2 D5:1 E5:4|A4:1 r:1 C5:1 D5:1 Eb5:1 D5:1 C5:2|B4:1 r:2 A4:1 B4:4|E5:1 r:1 G5:1 A5:1 Bb5:1 B5:1 D6:2|C6:1 B5:1 G5:2 E5:4|D#5:1 r:1 F#5:1 A5:1 C6:1 B5:1 A5:2|F#5:1 D#5:1 B4:2 r:4') };
  const TASCA = { a: acs('G G Em Em Am Am D7 D7 G B7 Em C Am D7 G G'), m: mel('D5:2 B4:4|D5:1 E5:1 D5:4|G5:2 E5:4|F#5:1 E5:1 B4:4|C5:2 E5:4|D5:1 C5:1 A4:4|F#4:2 A4:2 C5:2|B4:1 A4:5|B4:2 D5:4|D#5:2 F#5:4|G5:2 F#5:1 E5:3|E5:2 G5:4|C5:2 E5:2 D5:2|C5:2 A4:2 F#4:2|G4:6|r:6') };
  const PORAO = { a: acs('Dm9 Bbmaj7 Fmaj7 Cadd9 Dm9 Bbmaj7 Gm7 Am7'), m: mel('r:2 A5:6|F5:4 E5:4|D5:8|r:4 C5:4|A5:6 G5:2|E5:8|r:2 D5:2 G5:4|E5:8|r:2 A5:4 C6:2|A5:8|F5:4 D5:4|r:8|G5:4 Bb5:4|A5:2 F5:6|E5:8|r:8') };
  const CHUVA = { a: acs('Amaj7 E F#m7 Dmaj7 Amaj7 C#m7 Bm7 E7'), m: mel('E6:4 C#6:4|r:8|B5:4 G#5:4|r:8|A5:4 C#6:4|E6:2 C#6:6|A5:4 F#5:4|r:8|E6:4 G#5:4|r:8|G#5:4 B5:4|E6:8|D6:4 B5:4|A5:2 F#5:6|G#5:4 B5:4|r:8') };
  const NANA = { a: acs('C G7 C F C Am Dm G7 C G7 Am F C G7 C C'), m: mel('E5:2 G5:2 E5:2|F5:3 D5:3|E5:2 C5:2 G4:2|A4:6|C5:2 E5:2 G5:2|A5:3 E5:3|F5:2 D5:2 A4:2|B4:6|E5:2 G5:2 C6:2|B5:3 G5:3|A5:2 E5:2 C5:2|F5:6|G5:2 E5:2 C5:2|D5:3 B4:3|C5:6|r:6') };
  const MARCHA = { a: acs('F F C7 C7 C7 C7 F F F7 Bb Bb F Gm C7 F F'), m: mel('C5:1 F5:1 A5:1 F5:1|C6:2 A5:2|Bb5:1 A5:1 G5:1 E5:1|C5:1 E5:1 G5:2|Bb5:1 G5:1 E5:1 G5:1|C6:2 Bb5:2|A5:1 G5:1 F5:1 A5:1|C6:4|A5:1 C6:1 Eb6:2|D6:2 Bb5:2|D6:1 C6:1 Bb5:1 G5:1|A5:2 F5:2|Bb5:1 A5:1 G5:1 D5:1|E5:1 G5:1 Bb5:1 G5:1|F5:1 A5:1 C6:1 A5:1|F5:4') };
  // toca a música em seco, sem som, para saber que notas vai precisar; e prepara-as aos poucos, para o ecrã não prender
  const precisa = nome => { const T = TEMAS[nome], L = new Set(), nada = () => {}, I = new Proxy({ R: () => .5, guitarra: m => { L.add('g' + m).add('g' + (m < 67 ? m + 12 : m)) }, viola: m => L.add('v' + m), contra: m => L.add('c' + m), acordeao: m => L.add('a' + m), tuba: m => L.add('t' + m) }, { get: (o, k) => o[k] || nada });
    for (let b = 0; b < (nome === 'telhados' ? 4 : 1); b++) for (const aperto of [0, 1]) for (let volta = 0; volta < 6; volta++) { const E = { bairro: b, aperto }, B = T.sec(E); for (let c = 0; c < B.m.length; c++) for (let q = 0; q < T.comp; q++) T.toca(I, B, c, q, 0, .3, E, volta) } return [...L] };
  const arranja = (nome, sr) => { const k = nome + sr; return FEITAS[k] = FEITAS[k] || (async () => { const L = precisa(nome), P = L.filter(x => 'at'.includes(x[0])), F = P.length ? await prepara(sr, P) : { pos: new Map() }; let t = performance.now(); for (const x of L) { const o = { g: GUIT, v: VIOLA, c: CONTRA }[x[0]]; if (!o) continue; corda(sr, +x.slice(1), o.s, o.T, o.br); if (performance.now() - t > 7) { await new Promise(r => setTimeout(r, 9)); t = performance.now() } } return F })() };
  // `pos` é onde continuar, depois de uma pausa
  function cria(ctx, saida, nome, est, F, pos) {
    const T = TEMAS[nome], g = ctx.createGain(); g.gain.value = T.v * 1.7; g.connect(saida); const I = banda(ctx, g, F); I.eco(...T.eco); const E = { bairro: 0, aperto: 0, ...est }; let B = T.sec(E), t = ctx.currentTime + .12, { c, volta } = pos || { c: 0, volta: 0 }, q = 0, fim = false;
    return { est: E, pos: () => ({ c, volta }), agenda(ate) { if (fim) return; if (t < ctx.currentTime) t = ctx.currentTime + .05; while (t < ate) { if (q === 0) { const N = T.sec(E); if (N !== B) { B = N; c = 0; volta = 0 } } const dt = 30 / T.bpm(E, B); T.toca(I, B, c, q, t, dt, E, volta); t += dt; if (++q === T.comp) { q = 0; if (++c === B.m.length) { c = 0; volta++ } } } }, para() { fim = true; I.cala(ctx.currentTime); setTimeout(() => { try { g.disconnect() } catch (e) {} }, 700) } };
  }
  // ---- no jogo: toca enquanto se joga, se o som e a música estiverem ligados. Saída: música -> baixa (falas e sons) -> volume -> jogo
  let C = null, A = null, rel = 0, pede = 0, pos = null, sai = null, baixa = null, amostra = 0, ate = { fala: 0, som: 0 };
  const op = GOF.op; if (!(op.vol >= 0 && op.vol <= 10)) op.vol = 6;
  const ligada = () => op.som && op.mus, quer = () => C && !document.hidden && ligada() && (!(C.parado ? C.parado() : ECRA.parado) || performance.now() < amostra), forca = () => (op.vol / 6) ** 1.6;
  const para = () => { pede++; if (!A) return; pos = A.pos(); A.para(); A = null; clearInterval(rel) };
  const bate = a => { if (!A) return; if (!quer()) return para(); const e = C.est ? C.est() : {}; if (e.aperto != null) A.est.aperto += (e.aperto - A.est.aperto) * (a || .05); if (e.bairro != null) A.est.bairro = e.bairro; A.agenda(A.ctx.currentTime + .45) };
  const ve = async novo => { pinta(); if (novo) { para(); pos = null } if (!quer()) return para(); if (A) return; const { ac, m } = GOF.audio(); if (!ac || !window.OfflineAudioContext) return; const n = ++pede;
    try { const F = await arranja(C.tema, ac.sampleRate); if (n !== pede || !quer() || A) return; if (!sai) { sai = ac.createGain(); baixa = ac.createGain(); sai.gain.value = forca(); baixa.connect(sai); sai.connect(m) } A = cria(ac, baixa, C.tema, C.est ? C.est() : {}, F, pos); A.ctx = ac; bate(1); clearInterval(rel); rel = setInterval(bate, 110) } catch (e) {} };
  // uma fala baixa muito a música; os outros sons, um pouco. Volta devagar quando acabam
  GOF.aoSoar((que, dur) => { if (!baixa) return; const t = baixa.context.currentTime, g = baixa.gain; ate[que] = que === 'fala' ? t + dur : Math.max(ate.som, t + dur); const f = ate.fala > t, fim = Math.max(ate.fala, ate.som, t + .02); g.cancelScheduledValues(t); g.setTargetAtTime(f ? .2 : .6, t, .04); g.setTargetAtTime(1, fim, .3) });
  // ---- comandos: a nota na barra liga e desliga; na pausa há também o volume
  let bB = null, bM = null, vol = null;
  const grava = () => GOF.guardar('opcoes', op);
  const pinta = () => { const l = String(!!ligada()); if (bB) bB.setAttribute('aria-pressed', l); if (bM) bM.setAttribute('aria-pressed', l); if (vol) { vol.value = op.vol; vol.style.setProperty('--v', op.vol * 10 + '%') } };
  const troca = () => { if (ligada()) op.mus = false; else op.mus = op.som = true; grava(); for (const b of document.querySelectorAll('[data-o=som]')) b.setAttribute('aria-pressed', String(op.som)) };
  const poeVol = v => { op.vol = Math.max(0, Math.min(10, v)); op.mus = op.som = true; grava(); for (const b of document.querySelectorAll('[data-o=som]')) b.setAttribute('aria-pressed', 'true'); if (sai) sai.gain.setTargetAtTime(forca(), sai.context.currentTime, .05); amostra = performance.now() + 4000; ve() };
  function liga(c) { C = c; const menu = document.getElementById('bMenu'), cv = document.getElementById('jogo'); bB = document.createElement('button'); bB.type = 'button'; bB.className = 'ic mus'; bB.id = 'bMus'; bB.setAttribute('aria-label', $t`Música`); bB.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18V6l10-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/><path class="nao" d="M4 3l17 18"/></svg>'; menu.before(bB); bB.onclick = () => { troca(); amostra = 0; ve(); cv.focus({ preventScroll: true }) };
    const d = document.createElement('div'); d.className = 'vol'; d.innerHTML = `<button type="button" id="mMus">${$t`Música`}</button><button type="button" id="vMenos" aria-label="${$t`Baixar a música`}">−</button><input type="range" id="vMus" min="0" max="10" step="1" aria-label="${$t`Volume da música`}"><button type="button" id="vMais" aria-label="${$t`Subir a música`}">+</button>`; document.getElementById('mO').after(d); [bM, , vol] = d.children; d.children[1].onclick = () => poeVol(op.vol - 1); d.children[3].onclick = () => poeVol(op.vol + 1); vol.oninput = () => poeVol(+vol.value); bM.onclick = () => { troca(); amostra = ligada() ? performance.now() + 4000 : 0; ve() };
    for (const b of document.querySelectorAll('[data-o=som]')) b.addEventListener('click', () => ve()); pinta() }
  return { liga, ve, para, cria, arranja, TEMAS, get toca() { return A }, get baixa() { return baixa } };
})();
