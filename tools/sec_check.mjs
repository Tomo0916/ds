/* sec_check.mjs — sec/（発想からたどる情報セキュリティ）の点検。もとは cs_check.mjs。
 * 使い方：node tools/sec_check.mjs [単元のid …]
 * jsdom が必要（リポジトリには入れない）。JSDOM=/path/to/node_modules/jsdom で場所を指定できる。
 * 見ること：本文の書式／問題の正解と解説／リンク先／体験ツールの文言の抜け／
 *   ボタンをでたらめに押してもエラーが出ないこと／Python のコードと実行結果が一致すること／
 *   js/scope.js の用語（公式の出題範囲）が、割り当てた単元の本文に出てくること */
import fs from 'fs'; import path from 'path'; import { createRequire } from 'module'; import { execFileSync } from 'child_process'; import { fileURLToPath, pathToFileURL } from 'url';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const cs = path.join(root, 'sec');
const require = createRequire(import.meta.url);
const { JSDOM, VirtualConsole } = require(process.env.JSDOM || '/home/claude/tools/node_modules/jsdom');
const rd = f => fs.readFileSync(path.join(cs, f), 'utf8');
await import(pathToFileURL(path.join(cs, 'js/parse.js')));
const { parse } = globalThis.CSParse;
const win = {}; new Function('window', rd('js/toc.js'))(win); const TOC = win.CS_TOC;
let err = 0, warn = 0; const E = (id, m) => { err++; console.log(`✗ ${id}: ${m}`); }, W = (id, m) => { warn++; console.log(`△ ${id}: ${m}`); };
const only = process.argv.slice(2).filter(a => !a.startsWith('-'));
new Function('window', rd('js/scope.js'))(win); const SCOPE = win.SEC_SCOPE;
const all = [...TOC.UNITS.filter(u => u.ok !== 0), ...TOC.PAGES]; const ids = [...TOC.UNITS, ...TOC.PAGES, { id: 'index' }, { id: 'map' }].map(u => u.id), readyIds = all.map(u => u.id);
const walk = (bs, f) => bs.forEach(b => { f(b); if (b.blocks) walk(b.blocks, f); });
const structure = d => { const r = []; walk(d.blocks, b => r.push(b.t + (b.name ? ':' + b.name + ':' + Object.keys(b.s).sort() : '') + (b.t === 'quiz' ? `:${b.opts.length}:${b.a}` : '') + (b.items ? ':' + b.items.length : '') + (b.t === 'table' ? ':' + b.rows.map(r => r.length) : ''))); return r; };

for (const lang of TOC.LANGS) {
  const ui = JSON.parse(rd(`text/${lang}/ui.json`)), uj = JSON.parse(rd('text/ja/ui.json'));
  const keys = (o, p = '') => Object.entries(o).flatMap(([k, v]) => typeof v === 'object' ? keys(v, p + k + '.') : [p + k]);
  const kj = keys(uj), kl = new Set(keys(ui)); kj.filter(k => !kl.has(k)).forEach(k => E(lang + '/ui', '無い: ' + k));
  for (const u of TOC.UNITS) { for (const k of ['t', 'm', 'x']) if (!ui[k][u.id]) E(u.id, `${lang} ui.${k} が無い`); (u.from || []).forEach(f => { if (!ui.e[f + '>' + u.id]) E(u.id, 'つながりの説明が無い: ' + f); }); }
  let quizN = 0, longest = 0;
  for (const u of all) {
    if (only.length && !only.includes(u.id)) continue;
    const id = lang + '/' + u.id; let d, src;
    try { src = rd(`text/${lang}/${u.id}.txt`); d = parse(src); } catch (e) { E(id, e.message); continue; }
    if (!d.meta.title || !d.meta.lead || !d.meta.goals.length) E(id, 'title / lead / 目標が足りない');
    const links = [...src.matchAll(/\[\[([\w-]+)\|/g)].map(m => m[1]); links.filter(l => !ids.includes(l)).forEach(l => E(id, `リンク先が無い: ${l}`)); links.filter(l => TOC.UNITS.some(u => u.id === l) && !readyIds.includes(l)).forEach(l => W(id, `準備中の単元へのリンク: ${l}`));
    if (TOC.UNITS.includes(u)) {
      const flat = src.replace(/\*\*|`/g, '').normalize('NFKC').toLowerCase().replace(/\s/g, '');
      SCOPE.forEach(g => g.terms.forEach(x => { const [n, uid] = x.split('>'); if (uid === u.id && !n.split('|').some(k => flat.includes(k.normalize('NFKC').toLowerCase().replace(/\s/g, '')))) E(id, `出題範囲の用語が本文に無い: ${n}（${g.code}）`); }));
      const ideas = d.blocks.filter(b => b.t === 'idea'); if (ideas.length < 2) W(id, '発想が1つだけ'); ideas.forEach(b => { if (!b.s.need || !b.s.idea) E(id, `${b.at}行目：need / idea が足りない`); });
      if (!d.blocks.some(b => b.t === 'exam')) E(id, ':::exam が無い'); if (!d.blocks.some(b => b.t === 'src')) E(id, ':::src が無い');
    }
    for (const m of src.matchAll(/\]\((\.\.\/[^)\s]*)\)/g)) if (!fs.existsSync(path.join(cs, m[1].split(/[?#]/)[0]))) E(id, 'ファイルが無い: ' + m[1]);
    let prev = null, n = { q: 0, w: 0 }, py = [];
    walk(d.blocks, b => {
      if (b.t === 'quiz') { quizN++; n.q++; if (b.a === undefined) E(id, `${b.at}行目：正解が無い`); if (!b.e) E(id, `${b.at}行目：解説が無い`); if (b.opts.length < 3) W(id, `${b.at}行目：選択肢が少ない`); b.opts.forEach((o, i) => { if (i !== b.a && !b.fb[i] && !b.hint) E(id, `${b.at}行目：「${o}」を選んだときの説明が無い`); }); const len = b.opts.map(o => o.length), mx = Math.max(...len.filter((_, i) => i !== b.a)); if (len[b.a] > mx * 1.15) longest++; }
      if (b.t === 'num') { n.q++; if (!b.ans || !b.e || !b.hint) E(id, `${b.at}行目：num の答え・ヒント・解説が足りない`); }
      if (b.t === 'fig' || b.t === 'try') n.w++;
      if (b.t === 'fig' && !b.s.cap) W(id, `${b.at}行目：図の説明が無い`);
      if (b.t === 'out' && prev && prev.t === 'code' && prev.lang === 'python' && lang === 'ja') py.push([prev.x, b.x, prev.at]);
      if (b.t === 'code' && b.lang === 'python' && b.x.includes('\t')) E(id, 'タブ');
      prev = b;
    });
    if (TOC.UNITS.includes(u)) { if (n.q < 3) W(id, `問題が少ない（${n.q}）`); if (!n.w) W(id, '図も体験も無い'); }
    for (const [code, out, at] of py) {
      try { const r = execFileSync('python3', ['-I', '-c', code], { encoding: 'utf8', timeout: 60000, stdio: ['ignore', 'pipe', 'pipe'] }); if (r.trimEnd() !== out.trimEnd()) E(id, `${at}行目：実行結果がちがう\n--- 本文\n${out}\n--- 実際\n${r}`); }
      catch (e) { const r = (e.stderr || '') + ''; const last = r.trim().split('\n').pop(); if (!out.trimEnd().endsWith(last) || !last) E(id, `${at}行目：Python エラー ${r.slice(-300)}`); }
    }
    if (lang !== 'ja') { const a = structure(parse(rd(`text/ja/${u.id}.txt`))), b = structure(d); a.forEach((x, i) => { if (x !== b[i]) E(id, `日本語版と形がちがう(${i})：${x} / ${b[i]}`); }); if (a.length !== b.length) E(id, 'ブロックの数がちがう'); if (/[ぁ-んァ-ヶ]/.test(src) && lang !== 'easy') W(id, 'かなが残っている'); }
    if (/——|…。|[Ａ-Ｚａ-ｚ０-９]/.test(src)) W(id, '全角英数字などの表記ゆれ');
  }
  if (quizN > 5 && longest / quizN > .5) W(lang, `正解がいちばん長い選択肢になっている問題が多い（${longest}/${quizN}）`);
  console.log(`${lang}: 選択問題 ${quizN}、正解が目立って長い ${longest}`);
}

/* 画面を作って動かす */
const pos = [0, 0, 0, 0, 0];
const lang = 'ja';
for (const u of [null, ...all]) {
  if (only.length && (!u || !only.includes(u.id))) continue;
  const vc = new VirtualConsole(); const id = u ? u.id : 'home'; vc.on('jsdomError', e => { if (!/scrollTo|scrollIntoView|getContext|Not implemented/.test(e.message)) E(id, (e.detail && e.detail.stack || e.stack || e.message).split('\n').slice(0, 3).join(' | ')); }); vc.on('error', m => E(id, String(m)));
  const dom = new JSDOM(rd('index.html').replace(/<link[^>]*>/g, '').replace(/<script[\s\S]*?<\/script>/g, ''), { url: `https://x.test/ds/cs/?lang=${lang}#/${u ? u.id : ''}`, runScripts: 'outside-only', virtualConsole: vc, pretendToBeVisual: true });
  const w = dom.window; w.scrollTo = () => {}; w.Element.prototype.scrollIntoView = () => {};
  w.fetch = async p => { const f = path.join(cs, p.split('?')[0]); return fs.existsSync(f) ? { ok: true, text: async () => fs.readFileSync(f, 'utf8'), json: async () => JSON.parse(fs.readFileSync(f, 'utf8')) } : { ok: false }; };
  const ap = w.HTMLHeadElement.prototype.append; w.HTMLHeadElement.prototype.append = function (e) { if (e.tagName === 'SCRIPT') { try { w.eval(rd(e.getAttribute('src').split('?')[0]) + '\n//# sourceURL=' + e.getAttribute('src')); setTimeout(() => e.onload(), 0); } catch (x) { E(id, e.getAttribute('src') + ' ' + x.stack.split('\n').slice(0, 3).join(' | ')); e.onerror(); } } else ap.call(this, e); };
  for (const f of ['../assets/core.js', 'js/toc.js', 'js/scope.js', 'js/parse.js', 'js/kit.js']) w.eval(rd(f));
  w.CS.onMissing = (n, k) => E(id, `体験「${n}」の文言が無い: ${k}`); w.CS.onError = e => E(id, e.stack.split('\n').slice(0, 4).join(' | '));
  const used = new Set(); if (u) { const o = w.CS.add; w.CS.add = (n, f) => o(n, (el, t, api) => { const tt = (k, v) => { used.add(n + '.' + k); return t(k, v); }; Object.assign(tt, { has: k => { used.add(n + '.' + k); return t.has(k); }, list: k => { used.add(n + '.' + k); return t.list(k); }, html: (k, v) => { used.add(n + '.' + k); return t.html(k, v); } }); f(el, tt, api); }); }
  w.eval(rd('js/app.js')); await w.CS.ready; await new Promise(r => setTimeout(r, 10));
  const main = w.document.getElementById('main'); if (!main.textContent.trim()) E(id, '画面が空');
  if (!u) { const n = main.querySelectorAll('.uc').length; console.log(`home: カード ${n}`); for (const r of ['map', 'map/tls', 'index']) { w.location.hash = '#/' + r; await new Promise(z => setTimeout(z, 30)); console.log(r, main.querySelectorAll('.node').length, main.querySelectorAll('.tracel li').length, main.querySelectorAll('.idl a').length); } w.close(); continue; }
  let seed = 7; const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
  const bad = () => /\bNaN\b|undefined|\bnull\b|\[object|Infinity/.exec([...main.querySelectorAll('.stage')].map(x => (x.querySelector('.vv') ? '' : x.textContent) + ' ' + [...x.querySelectorAll('svg *')].map(e => [...e.attributes].map(a => a.value).join(' ')).join(' ')).join(' '));
  if (bad()) E(id, `はじめから ${bad()[0]}`);
  main.querySelectorAll('.stage svg').forEach(g => { const [, , W0, H0] = g.getAttribute('viewBox').split(' ').map(Number); g.querySelectorAll('text').forEach(x => { const X = +x.getAttribute('x'), Y = +x.getAttribute('y'); if (x.closest('[transform]')) return; const c = x.getAttribute('class') || ''; const fs = c.includes('xl') ? 22 : /\bl\b/.test(c) ? 17 : /\bs\b/.test(c) ? 12 : 14; const len = [...x.textContent].reduce((a, ch) => a + (ch.charCodeAt(0) > 0x2000 ? 1 : .56), 0) * fs; const l = /\bm\b/.test(c) ? X - len / 2 : /\be\b/.test(c) ? X - len : X; if (l < -3 || l + len > W0 + 3 || Y > H0 + 2 || Y < fs * .7 - 2) W(id, `図の文字がはみ出す？「${x.textContent}」 (${Math.round(l)}〜${Math.round(l + len)} / ${W0}, y=${Y}/${H0})`); }); });
  for (let k = 0; k < 400; k++) {
    const b = [...main.querySelectorAll('.stage button:not([disabled]), .stage input, .stage select, .stage [data-hit]')]; if (!b.length) break;
    const x = b[Math.floor(rnd() * b.length)];
    if (x.tagName === 'INPUT' && x.type === 'range') { x.value = +x.min + rnd() * (x.max - x.min); x.dispatchEvent(new w.Event('input', { bubbles: true })); }
    else if (x.tagName === 'INPUT' && x.type !== 'checkbox') { x.value = [String(Math.floor(rnd() * 300)), 'abc', '', '-5', '0.1', '３'][Math.floor(rnd() * 6)]; x.dispatchEvent(new w.Event('input', { bubbles: true })); x.dispatchEvent(new w.Event('change', { bubbles: true })); }
    else if (x.tagName === 'SELECT') { x.selectedIndex = Math.floor(rnd() * x.options.length); x.dispatchEvent(new w.Event('change', { bubbles: true })); }
    else x.dispatchEvent(new w.MouseEvent('click', { bubbles: true }));
    if (k % 25 === 0) await new Promise(r => setTimeout(r, 5));
    if (bad()) { E(id, `操作中に ${bad()[0]}（${x.textContent.slice(0, 20)}）`); break; }
  }
  await new Promise(r => setTimeout(r, 60));
  const GEN = ['seq', 'sorter', 'boxes']; const doc = parse(rd(`text/ja/${u.id}.txt`)); walk(doc.blocks, b => { if (b.t !== 'idea' && b.name && b.s && !GEN.includes(b.name)) Object.keys(b.s).filter(k => !['title', 'lead', 'task', 'cap'].includes(k) && !used.has(b.name + '.' + k)).forEach(k => W(id, `使っていない文言: ${b.name}.${k}`)); });
  /* 問題：正解を押せば正解になる */
  main.querySelectorAll('.quiz').forEach(q => { const i = q.querySelector('input'); if (i) return; const os = [...q.querySelectorAll('.opt')]; os.forEach((o, k) => { o.click(); if (o.classList.contains('good')) pos[k]++; }); if (!q.querySelector('.fb.ok')) E(id, '正解にならない問題'); });
  const tk = main.querySelectorAll('.tasks li').length, dn = main.querySelectorAll('.tasks li.done').length; console.log(`${u.id}: 課題 ${dn}/${tk}（でたらめ操作で達成した数） 図と体験 ${main.querySelectorAll('.stage').length} 問題 ${main.querySelectorAll('.quiz').length}`);
  w.close();
}
console.log('正解の位置（画面）', pos.join('/')); console.log(err ? `エラー ${err}、注意 ${warn}` : `エラーなし、注意 ${warn}`); process.exit(err ? 1 : 0);
