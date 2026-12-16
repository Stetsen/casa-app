// Rembit: verifica as traduções. Corre com: node scripts/check-i18n.mjs
// 1) cada texto usado com t('…') nos ficheiros js tem versão em espanhol e inglês;
// 2) lista as traduções que já não são usadas (no js nem no index.html).
// Sai com erro (código 1) se faltar alguma tradução.
import { readFileSync, readdirSync } from 'node:fs';

const js = readdirSync('js').filter(f => f.endsWith('.js') && f !== 'i18n.js')
  .map(f => readFileSync('js/' + f, 'utf8')).join('\n');
const html = readFileSync('index.html', 'utf8');
const i18n = readFileSync('js/i18n.js', 'utf8');
const es = i18n.slice(i18n.indexOf('es:{'), i18n.indexOf('\nen:{'));
const en = i18n.slice(i18n.indexOf('\nen:{'));

const used = new Set([...js.matchAll(/\bt\('((?:[^'\\]|\\.)*)'/g)].map(m => m[1]));
const has = (block, k) => block.includes(`'${k}':`);
const missing = [...used].filter(k => !has(es, k) || !has(en, k));

const defined = new Set([...es.matchAll(/(?:^|[\n,])'((?:[^'\\]|\\.)*)':/g)].map(m => m[1]));
const unused = [...defined].filter(k => !used.has(k) && !html.includes(k) && !js.includes(`'${k}'`));

console.log(`${used.size} textos usados, ${missing.length} sem tradução, ${unused.length} traduções sem uso.`);
if (missing.length) console.log('Sem tradução:\n  ' + missing.join('\n  '));
if (unused.length) console.log('Sem uso:\n  ' + unused.join('\n  '));
process.exit(missing.length ? 1 : 0);
