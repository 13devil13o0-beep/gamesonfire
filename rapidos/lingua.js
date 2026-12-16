// Línguas dos Jogos rápidos. Os textos estão escritos em português, dentro de $t`…`; fora do português, $t procura a tradução em I18N
// (rapidos/lang/xx.js, gerado por tools/i18n.js, que também avisa se faltar alguma). As partes variáveis são {0}, {1}…
// A língua é a que a pessoa escolheu, ou a do aparelho; se não a tivermos, inglês. Para experimentar: ?lingua=fr
const LINGUAS = { pt: 'Português', en: 'English', es: 'Español', fr: 'Français', it: 'Italiano', de: 'Deutsch', nl: 'Nederlands', pl: 'Polski', ru: 'Русский', tr: 'Türkçe', hi: 'हिन्दी', id: 'Bahasa Indonesia', ja: '日本語', zh: '简体中文', vi: 'Tiếng Việt' };
const LOCAIS = { pt: 'pt-PT', en: 'en-GB', es: 'es-ES', fr: 'fr-FR', it: 'it-IT', de: 'de-DE', nl: 'nl-NL', pl: 'pl-PL', ru: 'ru-RU', tr: 'tr-TR', hi: 'hi-IN', id: 'id-ID', ja: 'ja-JP', zh: 'zh-CN', vi: 'vi-VN' };
const LANG = (() => {
  try { const q = new URLSearchParams(location.search).get('lingua'); if (LINGUAS[q]) return q } catch (e) {}
  try { const g = JSON.parse(localStorage.getItem('gof-r-lingua')); if (LINGUAS[g]) return g } catch (e) {}
  for (const l of navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || 'en']) { const c = String(l).slice(0, 2).toLowerCase(); if (LINGUAS[c]) return c }
  return 'en' })();
const PT = LANG === 'pt';
let I18N = {};
const $t = (() => { const chaves = new WeakMap(); return (p, ...v) => { let k = chaves.get(p); if (k == null) { k = p.reduce((a, b, i) => a + '{' + (i - 1) + '}' + b); chaves.set(p, k) } return (PT ? k : I18N[k] || k).replace(/\{(\d)\}/g, (_, i) => v[i]) } })();
const LINGUA = {
  // traduz uma página escrita à mão: textos e rótulos
  dom(raiz) { if (PT) return; const w = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT), L = []; while (w.nextNode()) L.push(w.currentNode); for (const n of L) { const k = n.nodeValue.trim(); if (I18N[k] && !/^(SCRIPT|STYLE)$/.test(n.parentNode.nodeName)) n.nodeValue = n.nodeValue.replace(k, () => I18N[k]) } for (const e of raiz.querySelectorAll('[aria-label]')) { const k = e.getAttribute('aria-label'); if (I18N[k]) e.setAttribute('aria-label', I18N[k]) } },
  // nomes e factos das estrelas; sem tradução do facto, ele não aparece
  estrelas(E) { if (!PT) for (const s of E) { s.n = I18N[s.n] || s.n; s.r = I18N[s.r] || '' } },
  muda(l) { if (!LINGUAS[l]) return; try { localStorage.setItem('gof-r-lingua', JSON.stringify(l)) } catch (e) {} const u = new URL(location.href); u.searchParams.delete('lingua'); if (u.href === location.href) location.reload(); else location.replace(u.href) },
  // escolha da língua, no ecrã de início
  liga(onde) { const d = document.createElement('label'); d.className = 'ling'; d.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a9 9 0 100 18 9 9 0 000-18zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/></svg><select aria-label="Language"></select>'; const s = d.lastChild; for (const [k, v] of Object.entries(LINGUAS)) { const o = document.createElement('option'); o.value = k; o.lang = LOCAIS[k]; o.textContent = v; o.selected = k === LANG; s.append(o) } s.onchange = () => LINGUA.muda(s.value); onde.append(d) },
};
document.documentElement.lang = LOCAIS[LANG];
if (!PT) document.write('<script src="../../rapidos/lang/' + LANG + '.js?' + (document.currentScript.src.split('?')[1] || '') + '"><\/script>');
