// Anúncios entre partidas, num só sítio para todos os Jogos rápidos. Está DESLIGADO: só se liga quando a conta AdSense estiver aprovada,
// a Google aceitar o site no programa H5 Games Ads e houver aviso de consentimento certificado no site (obrigatório na Europa).
// Regras nossas: nunca a meio de uma partida, nunca antes da primeira, no máximo um a cada 3 partidas e a cada 3 minutos, e nunca dão vantagem.
// Para ligar: ATIVA = true. Os jogos não precisam de mudar nada.
const PUB = (() => {
  const ATIVA = false, CLIENTE = 'ca-pub-5194189885671918', PARTIDAS = 3, PAUSA = 180000;
  const P = { ativa: ATIVA, n: 0, ult: Date.now() };
  if (ATIVA) { const s = document.createElement('script'); s.async = true; s.crossOrigin = 'anonymous'; s.src = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=' + CLIENTE; document.head.append(s); window.adsbygoogle = window.adsbygoogle || []; window.adBreak = window.adConfig = function (o) { window.adsbygoogle.push(o) }; window.adConfig({ preloadAdBreaks: 'on', sound: 'on' }) }
  // chama-se no fim de cada partida, quando a pessoa carrega para seguir. `seguir` corre sempre, uma só vez, com ou sem anúncio.
  P.entre = (nome, seguir) => { P.n++; let ido = false; const vai = () => { if (!ido) { ido = true; seguir() } }; if (!P.ativa || !window.adBreak || P.n < PARTIDAS || Date.now() - P.ult < PAUSA) return vai();
    const rede = setTimeout(vai, 3000); try { window.adBreak({ type: 'next', name: nome, beforeAd: () => { clearTimeout(rede); P.n = 0; P.ult = Date.now(); GOF.cala(true) }, afterAd: () => { P.ult = Date.now(); GOF.cala(false) }, adBreakDone: () => { clearTimeout(rede); vai() } }) } catch (e) { clearTimeout(rede); vai() } };
  return P;
})();
