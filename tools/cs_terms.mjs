/* cs/ の全部の記事の「:::term」から、用語集のデータ cs/text/<言語>/terms.json を作る。
 * 使い方：node tools/cs_terms.mjs        … 作り直して保存する
 *         node tools/cs_terms.mjs --check … 保存してあるものが古ければ、終了コード 1 */
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url'; import vm from 'vm';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'cs');
const g = { window: {} }; g.globalThis = g; vm.createContext(g); for (const f of ['toc', 'parse']) vm.runInContext(fs.readFileSync(`${root}/js/${f}.js`, 'utf8'), g);
const { parse } = g.CSParse || g.window.CSParse, T = g.window.CS_TOC; let bad = 0;
for (const l of T.LANGS) {
  const out = [];
  for (const u of [...T.UNITS, ...T.TECH]) { const walk = bs => bs.forEach(b => { if (b.t === 'term') b.rows.forEach(r => out.push([r[0], r[1] || '', r[2] || '', u.id])); else if (b.blocks) walk(b.blocks); }); walk(parse(fs.readFileSync(`${root}/text/${l}/${u.id}.txt`, 'utf8')).blocks); }
  const s = '[\n' + out.map(x => ' ' + JSON.stringify(x)).join(',\n') + '\n]\n', f = `${root}/text/${l}/terms.json`;
  if (process.argv.includes('--check')) { if (!fs.existsSync(f) || fs.readFileSync(f, 'utf8') !== s) { console.log(`✗ ${l}/terms.json が古いです。node tools/cs_terms.mjs で作り直してください`); bad = 1; } }
  else { fs.writeFileSync(f, s); console.log(l, out.length, '語', s.length, 'バイト'); }
}
process.exit(bad);
