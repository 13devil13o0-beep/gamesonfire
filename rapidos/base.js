// Base comum dos Jogos rápidos: guardar, som, voz, vibração, nível do perito, desafio do dia e painéis.
// Tudo fica no aparelho de quem joga (localStorage, chaves «gof-r-…»).
const GOF = (() => {
  const $ = id => document.getElementById(id), cl = (v, a, b) => Math.max(a, Math.min(b, v));
  const ler = (k, d) => { try { const v = JSON.parse(localStorage.getItem('gof-r-' + k)); return v == null ? d : v } catch (e) { return d } };
  const guardar = (k, v) => { try { localStorage.setItem('gof-r-' + k, JSON.stringify(v)); if (CASA.tocou && CASA.minha('gof-r-' + k)) CASA.marca() } catch (e) {} };

  // ---- opções, iguais em todos os jogos rápidos
  const op = Object.assign({ som: true, voz: true, vib: true }, ler('opcoes', {})); if (op.mus == null) op.mus = op.som;
  const opcao = k => { op[k] = !op[k]; guardar('opcoes', op); if (k === 'voz' && !op.voz) try { speechSynthesis.cancel() } catch (e) {} return op[k] };

  // ---- som
  let ac = null, m = null;
  const acorda = () => { CASA.tocou = true; if (!ac) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return; ac = new A(); m = ac.createGain(); m.gain.value = .55; m.connect(ac.destination) } if (ac.state === 'suspended') ac.resume() };
  addEventListener('pointerdown', acorda, true); addEventListener('keydown', acorda, true);
  const tom = (f, d, tp, v, f2, esp) => { if (!ac || !op.som) return; if ((v || .2) >= .08) avisa('som', (esp || 0) + d); const t = ac.currentTime + (esp || 0), o = ac.createOscillator(), g = ac.createGain(); o.type = tp || 'sine'; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + d);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v || .2, t + .008); g.gain.exponentialRampToValueAtTime(.0008, t + d); o.connect(g); g.connect(m); o.start(t); o.stop(t + d + .03) };
  const ruido = (d, v, f) => { if (!ac || !op.som) return; if ((v || .2) >= .08) avisa('som', d); const n = Math.floor(ac.sampleRate * d), b = ac.createBuffer(1, n, ac.sampleRate), x = b.getChannelData(0); for (let i = 0; i < n; i++) x[i] = (Math.random() * 2 - 1) * (1 - i / n); const s = ac.createBufferSource(), q = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = b; q.type = 'lowpass'; q.frequency.value = f || 1200; g.gain.value = v || .2; s.connect(q); q.connect(g); g.connect(m); s.start() };
  let avisa = () => {}; // a música pede para saber quando há uma fala ou outro som, para baixar
  const aoSoar = f => { avisa = f };
  const audio = () => ({ ac, m });
  const cala = c => { if (m) m.gain.value = c ? 0 : .55; if (c) try { speechSynthesis.cancel() } catch (e) {} };
  const vib = p => { if (op.vib && navigator.vibrate) try { navigator.vibrate(p) } catch (e) {} };
  const ditas = new Set(); // cada frase só se ouve uma vez por sessão
  const falar = t => { if (!op.voz || !op.som || ditas.has(t)) return; ditas.add(t); try { const v = speechSynthesis.getVoices(), u = new SpeechSynthesisUtterance(t); u.lang = LOCAIS[LANG]; u.voice = v.find(x => x.lang.replace('_', '-').toLowerCase() === LOCAIS[LANG].toLowerCase()) || v.find(x => x.lang.slice(0, 2).toLowerCase() === LANG) || null; if (!PT && v.length && !u.voice) return; /* sem voz nesta língua, fica só o texto */ u.rate = 1.05; const dura = 1.2 + t.length * .085; u.onstart = () => avisa('fala', dura); u.onend = u.onerror = () => avisa('fala', 0); avisa('fala', dura); speechSynthesis.cancel(); speechSynthesis.speak(u) } catch (e) {} };

  // ---- nível do perito: g vai de 0 a 1, sobe com as vitórias e desce mais do dobro com as derrotas, e por isso estabiliza
  // perto de 7 vitórias em cada 10. O nível com nome nunca desce. Duas derrotas seguidas aliviam logo a partida seguinte.
  const NIVEIS = [$t`Cadete`, $t`Piloto`, $t`Ás`, $t`Comandante`, $t`Lenda`], NG = [0, .32, .5, .67, .82];
  const nivel = jogo => {
    const D = Object.assign({ g: .2, top: 0, der: 0, n: 0, modo: 'auto' }, ler(jogo + '-nivel', {}));
    return { D, nome: () => NIVEIS[D.top], seguinte: () => NIVEIS[D.top + 1],
      caminho: () => D.top > 3 ? 1 : cl((D.g - NG[D.top]) / (NG[D.top + 1] - NG[D.top]), 0, 1),
      dif: () => D.modo === 'facil' ? .08 : D.modo === 'normal' ? .4 : cl(D.g - (D.der >= 2 ? .15 : 0), 0, 1),
      modo: x => { D.modo = x; guardar(jogo + '-nivel', D) },
      // devolve o nome do nível novo, se subiu
      fim: venceu => { if (D.modo !== 'auto') return null; const k = D.n < 8 ? 1.6 : 1; D.n++; D.g = cl(D.g + (venceu ? .04 : -.093) * k, 0, 1); D.der = venceu ? 0 : D.der + 1; let l = 0; NG.forEach((v, i) => { if (D.g >= v) l = i }); let s = null; if (l > D.top) { D.top = l; s = NIVEIS[l] } guardar(jogo + '-nivel', D); return s } } };

  // ---- acaso com semente e desafio do dia (o mesmo para todos)
  const semente = s => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0 };
  const acaso = s => { let a = s >>> 0; const f = () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 }; f.estado = () => a >>> 0; return f };
  const hoje = d => { d = d || new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0') };
  const ontem = () => { const d = new Date(); d.setDate(d.getDate() - 1); return hoje(d) };
  const dia = jogo => { const D = Object.assign({ ult: '', seg: 0, pts: 0, rec: 0 }, ler(jogo + '-dia', {}));
    return { feito: () => D.ult === hoje(), pts: () => D.pts, seguidos: () => D.ult === hoje() || D.ult === ontem() ? D.seg : 0, rec: () => D.rec,
      fim: p => { if (D.ult !== hoje()) { D.seg = D.ult === ontem() ? D.seg + 1 : 1; D.ult = hoje(); D.pts = p } else D.pts = Math.max(D.pts, p); D.rec = Math.max(D.rec, p); guardar(jogo + '-dia', D) } } };

  // ---- ecrã
  const toque = () => matchMedia('(pointer: coarse)').matches;
  // cartão de início: os jogos a meio ficam em destaque, para continuar; sem nenhum, destaca-se o primeiro modo, com «Jogar»
  const realca = L => { const V = L.filter(x => !x[0].hidden), algum = V.some(x => x[1]); V.forEach(([b, m], i) => { const d = algum ? m : !i; b.classList.toggle('p', d); b.classList.toggle('dest', d); if (d && !algum) { const n = b.children[0].textContent; b.children[0].textContent = $t`Jogar`; b.children[1].textContent = n } }) };
  const inteiro = () => { const e = document.documentElement; if (toque() && !document.fullscreenElement && e.requestFullscreen) e.requestFullscreen({ navigationUI: 'hide' }).catch(() => {}) };
  let tt = 0; const toast = t => { const e = $('toast'); e.textContent = t; e.classList.add('v'); clearTimeout(tt); tt = setTimeout(() => e.classList.remove('v'), 2600) };
  const num = n => Math.round(n).toLocaleString(LOCAIS[LANG]);
  const partilhar = async t => { try { if (navigator.share) { await navigator.share({ text: t }); return } await navigator.clipboard.writeText(t); toast($t`Resultado copiado`) } catch (e) { if (e && e.name !== 'AbortError') toast($t`Não foi possível partilhar`) } };
  // parte um texto em linhas que caibam em `w`; e a dica: caixa escura centrada em x, com a primeira linha em y
  const linhas = (cx, t, w) => { const L = ['']; for (const p of t.split(' ')) { const u = L[L.length - 1]; if (u && cx.measureText(u + ' ' + p).width > w) L.push(p); else L[L.length - 1] = u ? u + ' ' + p : p } return L };
  const dica = (cx, t, x, y, max, sobe) => { cx.textAlign = 'center'; cx.textBaseline = 'alphabetic'; const L = linhas(cx, t, max - 24), w = Math.min(max, Math.max(...L.map(l => cx.measureText(l).width)) + 24), h = L.length * 19 + 17; if (sobe) y -= h - 36; cx.beginPath(); cx.roundRect(x - w / 2, y, w, h, 11); cx.fillStyle = 'rgba(7,9,26,.9)'; cx.fill(); cx.fillStyle = '#fff'; L.forEach((l, i) => cx.fillText(l, x, y + 23 + i * 19, w - 10)) };
  const calmo = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  return { $, cl, ler, guardar, op, opcao, audio, aoSoar, cala, tom, ruido, vib, falar, NIVEIS, nivel, semente, acaso, hoje, dia, inteiro, realca, toast, linhas, dica, num, partilhar, calmo, toque };
})();
if (typeof module !== 'undefined') module.exports = GOF;
