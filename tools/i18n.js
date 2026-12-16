// Traduções dos Jogos rápidos.   node tools/i18n.js          junta tools/i18n/xx.json em rapidos/lang/xx.js e verifica tudo
//                                node tools/i18n.js falta    mostra o que falta traduzir, por língua
// As chaves são os textos em português dentro de $t`…`, mais os textos do HTML de blocos/jogar e os nomes das estrelas.
const fs = require('fs'), path = require('path'); process.chdir(path.join(__dirname, '..'));
const LS = ['en', 'es', 'fr', 'it', 'de', 'nl', 'pl', 'ru', 'tr', 'hi', 'id', 'ja', 'zh', 'vi'], FS = ['rapidos/base.js', 'rapidos/ecra.js', 'rapidos/casa.js', 'rapidos/partilha.js', 'rapidos/musica.js', ...['telhados', 'blocos', 'cartas', 'planetas', 'biberoes', 'azulejos'].flatMap(s => fs.readdirSync(s + '/jogar').filter(f => /\.(js|html)$/.test(f)).map(f => `${s}/jogar/${f}`))];
// jogos ainda em preparação: os textos já contam, mas faltarem traduções não dá erro. Ao publicar, tirar daqui.
const PREPARA = [], K = new Map(), poe = (k, f) => { if (!K.has(k)) K.set(k, f) }, NOMES = new Set(['Porão da Arca', 'Telhados', 'Games on Fire']);
// lê um modelo `…${…}…` a partir do acento inicial; devolve a chave com {0}, {1}… e trata também os que estiverem lá dentro
function modelo(s, i) { let k = '', n = 0; for (;;) { if (s[i] === '\\') { k += s[i + 1]; i += 2 } else if (s[i] === '`') return [k, i + 1]; else if (s[i] === '$' && s[i + 1] === '{') { k += '{' + n++ + '}'; let p = 1; i += 2; while (p) { if (s[i] === '`') i = modelo(s, i + 1)[1]; else { if (s[i] === "'" ) { i++; while (s[i] !== "'") i += s[i] === '\\' ? 2 : 1 } if (s[i] === '{') p++; if (s[i] === '}') p--; i++ } } } else k += s[i++] } }
for (const f of FS) { const s = fs.readFileSync(f, 'utf8'); for (let i = -1; (i = s.indexOf('$t`', i + 1)) >= 0;) poe(modelo(s, i + 3)[0], f);
  if (f === 'blocos/jogar/index.html') { const h = s.slice(s.indexOf('<body>'), s.indexOf('<script src="../../rapidos/base.js')); for (const m of h.matchAll(/>([^<>]+)<|aria-label="([^"]+)"/g)) { const k = (m[1] || m[2]).trim(); if (/[A-Za-zÀ-ú]/.test(k) && !NOMES.has(k)) poe(k, f) } } }
const ctx = { LINGUA: { estrelas: E => ctx.E = E } }; new Function('LINGUA', fs.readFileSync('rapidos/estrelas.js', 'utf8'))(ctx.LINGUA); const FACTOS = new Set(); for (const e of ctx.E) { if (/^(Sol$|Estrela )/.test(e.n)) poe(e.n, 'estrelas'); FACTOS.add(e.r); poe(e.r, 'factos') }
if (process.argv[2] === 'chaves') { console.log(JSON.stringify([...K], null, 0)); process.exit() }
let erros = 0; const tags = s => (s.match(/<[^>]+>|\{\d\}/g) || []).sort().join();
for (const l of LS) { const a = `tools/i18n/${l}.json`, T = fs.existsSync(a) ? JSON.parse(fs.readFileSync(a, 'utf8')) : {}, o = {}, falta = []; let prep = 0;
  for (const [k] of K) { const t = T[k]; if (!t) { if (PREPARA.some(p => K.get(k).startsWith(p))) prep++; else if (!FACTOS.has(k) || l === 'en') falta.push(k); continue } if (tags(k) !== tags(t)) { console.log(l, 'PARTES', k, '|', t); erros++ } if (k !== k.trim() || t !== t.trim()) { console.log(l, 'ESPAÇOS', k); erros++ } o[k] = t }
  for (const k of Object.keys(T)) if (!K.has(k)) console.log(l, 'já não se usa:', k); if (falta.length) { erros++; if (process.argv[2] === 'falta') falta.forEach(k => console.log(l, 'FALTA', k)) }
  fs.writeFileSync(`rapidos/lang/${l}.js`, '// Gerado por tools/i18n.js. Não editar à mão.\nI18N = ' + JSON.stringify(o) + ';\n'); console.log(l, Object.keys(o).length, 'de', K.size, falta.length ? 'por traduzir: ' + falta.length : 'completo', prep ? '(em preparação: ' + prep + ')' : '') }
process.exit(erros ? 1 : 0);
