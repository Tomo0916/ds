/* cs/ の全部の記事の「:::term」から用語集のデータ cs/text/<言語>/terms.json を、
 * 題の説明・目標・見出しから、一覧ページの検索に使う cs/text/<言語>/find.json を作る。
 * 使い方：node tools/cs_terms.mjs        … 作り直して保存する
 *         node tools/cs_terms.mjs --check … 保存してあるものが古ければ、終了コード 1 */
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url'; import vm from 'vm';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'cs');
const g = { window: {} }; g.globalThis = g; vm.createContext(g); for (const f of ['toc', 'parse']) vm.runInContext(fs.readFileSync(`${root}/js/${f}.js`, 'utf8'), g);
const { parse } = g.CSParse || g.window.CSParse, T = g.window.CS_TOC; let bad = 0;
for (const l of T.LANGS) {
  const out = [], find = {};
  for (const u of [...T.UNITS, ...T.TECH]) { const walk = bs => bs.forEach(b => { if (b.t === 'term') b.rows.forEach(r => out.push([r[0], r[1] || '', r[2] || '', u.id])); else if (b.blocks) walk(b.blocks); }); const d = parse(fs.readFileSync(`${root}/text/${l}/${u.id}.txt`, 'utf8')); walk(d.blocks);
    /* [前書きと目標, 見出し, 見出し, …] */
    const plain = x => x.replace(/\[\[[^\]|]*\|([^\]]*)\]\]/g, '$1').replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/[*`]|<[^>]*>/g, ''), hs = []; (function hd(bs) { bs.forEach(b => { if (b.t === 'h2') hs.push(plain(b.x)); else if (b.t === 'try') hs.push(plain((b.s || {}).title || '')); if (b.blocks) hd(b.blocks); }); })(d.blocks); find[u.id] = [plain([d.meta.lead || '', ...(d.meta.goals || [])].join(' ')), ...hs.filter(Boolean)]; }
  const put = (n, s, m) => { const f = `${root}/text/${l}/${n}`; if (process.argv.includes('--check')) { if (!fs.existsSync(f) || fs.readFileSync(f, 'utf8') !== s) { console.log(`✗ ${l}/${n} が古いです。node tools/cs_terms.mjs で作り直してください`); bad = 1; } } else { fs.writeFileSync(f, s); console.log(l, m, s.length, '文字'); } };
  put('terms.json', '[\n' + out.map(x => ' ' + JSON.stringify(x)).join(',\n') + '\n]\n', out.length + ' 語');
  put('find.json', '{\n' + Object.entries(find).map(([k, v]) => ` ${JSON.stringify(k)}: ${JSON.stringify(v)}`).join(',\n') + '\n}\n', Object.keys(find).length + ' 本');
}
process.exit(bad);
