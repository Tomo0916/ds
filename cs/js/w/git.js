/* 技術の紹介「Git」 */
(() => {
  const { add, h, svg, s, txt, box, line, path, arrow, btn, sha1, bytes } = window.CS;
  const obj = (type, body) => { const b = bytes(body), hd = bytes(`${type} ${b.length}\0`), u = new Uint8Array(hd.length + b.length); u.set(hd); u.set(b, hd.length); return sha1(u); };
  /* tree は「モード 名前 \0 20バイトの番号」を名前順に並べたもの */
  const tree = f => { const P = Object.keys(f).sort().map(n => { const a = bytes(`100644 ${n}\0`), id = f[n].match(/../g).map(x => parseInt(x, 16)); return [...a, ...id]; }).flat(); return obj('tree', new Uint8Array(P)); };
  const commit = (tr, par, msg, i) => obj('commit', `tree ${tr}\n${par ? `parent ${par}\n` : ''}author Aoi <aoi@example.com> ${1767225600 + i * 3600} +0900\ncommitter Aoi <aoi@example.com> ${1767225600 + i * 3600} +0900\n\n${msg}\n`);
  window.CS.gitObj = { obj, tree, commit };
  const sh = x => x.slice(0, 7);
  add('objs', (el, t, api) => {
    const I = { 'index.html': 'title', 'memo.txt': 'milk, eggs', 'style.css': 'color: red' }; let cur, C, seen, grew, note; const view = h('div'), inp = {}, m = h('p', { class: 'msg', 'aria-live': 'polite' });
    el.append(h('p', { class: 'lbl' }, t('now')), h('div', { style: 'display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:8px' }, ...Object.keys(I).map(n => h('label', { style: 'display:block;font-size:14px' }, h('b', { class: 'mono' }, n), inp[n] = h('input', { type: 'text', maxlength: 24, oninput: e => { cur[n] = e.target.value; } })))), h('div', { class: 'row' }, btn(t('commit'), go, 'primary'), btn(t('reset'), init, 'sm')), m, view);
    function init() { cur = { ...I }; for (const n in I) inp[n].value = I[n]; C = []; seen = new Map(); note = ''; go(null); }
    function go(u) {
      const f = {}, nw = []; Object.keys(cur).forEach(n => { f[n] = obj('blob', cur[n] + '\n'); if (!seen.has(f[n])) nw.push(f[n]); }); const tr = tree(f), last = C[C.length - 1];
      if (last && last.tr === tr) { note = t('same'); return draw(); }
      const back = last && Object.keys(f).some(n => f[n] !== last.f[n] && seen.has(f[n])), ch = last ? Object.keys(f).filter(n => f[n] !== last.f[n]).length : 0; if (!seen.has(tr)) nw.push(tr); const id = commit(tr, last && last.id, 'commit ' + (C.length + 1), C.length); nw.push(id); nw.forEach(x => seen.set(x, 1)); C.push({ id, tr, f, nw }); if (C.length > 4) C.shift(); grew = nw.length; note = ''; draw(); if (u && ch === 1 && !back) api.done(0); if (u && back) api.done(1);
    }
    function draw() {
      const g = svg(720, 288, { 'aria-label': t('cnt', { n: seen.size, k: grew }) }), W = 180;
      C.forEach((c, i) => { const x = i * W, now = i === C.length - 1, k = id => now && c.nw.includes(id) ? 'bxa' : 'bxs'; if (i) g.append(arrow(x + 4, 38, x - 22, 38, 'ln')); g.append(box(x + 6, 10, 150, 54, now ? 'bxk' : 'bx', 27), txt(x + 81, 32, t('c'), 'm s', now ? { class: 'm s inv' } : {}), txt(x + 81, 52, sh(c.id), 'm mono b' + (now ? ' inv' : '')));
        g.append(line(x + 81, 64, x + 81, 84, 'ln'), box(x + 16, 84, 130, 40, k(c.tr), 6), txt(x + 81, 101, 'tree', 'm s', { style: 'font-size:11px' }), txt(x + 81, 118, sh(c.tr), 'm mono b', { style: 'font-size:13px' }));
        Object.keys(c.f).forEach((n, j) => { const y = 140 + j * 48; g.append(path(`M${x + 28} 124V${y + 20}H${x + 38}`, 'lns'), box(x + 38, y, 118, 40, k(c.f[n]), 6), txt(x + 97, y + 17, n, 'm s', { style: 'font-size:11px' }), txt(x + 97, y + 34, sh(c.f[n]), 'm mono b', { style: 'font-size:13px' })); }); });
      m.textContent = note; view.replaceChildren(g, h('p', { class: 'lbl', style: 'display:flex;gap:18px;flex-wrap:wrap' }, h('span', {}, h('span', { style: 'color:var(--acc)' }, '■ '), t('new')), h('span', {}, h('span', { style: 'color:var(--rule)' }, '■ '), t('old'))), h('p', { class: 'msg' }, t('cnt', { n: seen.size, k: grew })));
    }
    init();
  });
  add('commits', (el, t, api) => {
    const O = ['first page', 'add photo', 'fix typo', 'change color'], cur = O.slice(), T = O.map((_, i) => obj('blob', 'v' + i)); const ids = a => a.reduce((r, m, i) => [...r, commit(T[i], r[i - 1], m, i)], []), base = ids(O), row = O.map(() => ({ id: h('b', { class: 'mono' }), par: h('span', { class: 'mono' }), box: null })), msg = h('p', { class: 'msg', 'aria-live': 'polite' });
    const ins = O.map((v, i) => h('input', { type: 'text', value: v, maxlength: 40, 'aria-label': `${t('msg')} ${i + 1}`, oninput: e => { cur[i] = e.target.value; draw(true); } }));
    el.append(h('div', { style: 'display:grid;gap:8px' }, ...O.map((_, i) => row[i].box = h('div', { style: 'border:2px solid var(--rule);border-radius:12px;padding:10px 14px;display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:4px 16px;align-items:center' }, h('div', {}, `${i + 1}　`, row[i].id), h('div', { style: 'font-size:14px' }, `${t('par')}: `, row[i].par), ins[i]))), h('div', { class: 'row' }, btn(t('reset'), () => { O.forEach((v, i) => { cur[i] = v; ins[i].value = v; }); draw(); }, 'sm')), msg);
    function draw(u) { const a = ids(cur); let first = -1; a.forEach((x, i) => { const ch = x !== base[i]; if (ch && first < 0) first = i; row[i].id.textContent = sh(x); row[i].id.style.color = ch ? 'var(--ng)' : ''; row[i].par.textContent = i ? sh(a[i - 1]) : t('none'); row[i].par.style.color = i && a[i - 1] !== base[i - 1] ? 'var(--ng)' : ''; row[i].box.style.borderColor = ch ? 'var(--ng)' : 'var(--rule)'; }); msg.textContent = first < 0 ? t('ok') : first === 3 ? '' : t('ng', { n: first + 1, k: 3 - first }); if (!u) return; if (first === 0) api.done(0); if (first === 3) api.done(1); }
    draw();
  });
  add('branch', (el, t, api) => {
    let C, B, cur, msg; const view = h('div'), m = h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.4em' });
    const bs = { c: btn(t('commit'), () => { if (C.length >= 11) return; C.push({ p: [B[cur]], b: cur }); B[cur] = C.length - 1; msg = t.html('mc', { b: cur }); draw(); }, 'primary'), n: btn(t('new'), () => { B.feature = B[cur]; msg = t.html('mn'); draw(); }), s: h('button', { type: 'button', class: 'btn', onclick: () => { cur = cur === 'main' ? 'feature' : 'main'; msg = t.html('ms', { b: cur }); draw(); } }), g: btn(t('merge'), merge) };
    el.append(h('div', { class: 'row' }, bs.c, bs.n, bs.s, bs.g, btn(t('reset'), init, 'sm')), m, view);
    const anc = (a, b) => a === b || C[b].p.some(p => anc(a, p));
    function merge() { const a = B.main, f = B.feature; if (anc(f, a)) msg = t.html('mx'); else if (anc(a, f)) { B.main = f; msg = t.html('mf'); api.done(0); } else { C.push({ p: [a, f], b: 'main' }); B.main = C.length - 1; msg = t.html('mm'); api.done(1); } cur = 'main'; draw(); }
    function init() { C = [{ p: [], b: 'main' }, { p: [0], b: 'main' }]; B = { main: 1 }; cur = 'main'; msg = t.html('m0'); draw(); }
    function draw() {
      const g = svg(720, 210, { 'aria-label': `main: ${B.main + 1}${B.feature !== undefined ? ` / feature: ${B.feature + 1}` : ''}` }), X = i => 36 + i * 58, Y = c => c.b === 'main' ? 70 : 140;
      C.forEach((c, i) => c.p.forEach(p => g.append(path(`M${X(i)} ${Y(c)}C${X(i) - 30} ${Y(c)} ${X(p) + 30} ${Y(C[p])} ${X(p)} ${Y(C[p])}`, 'ln', { style: 'stroke-width:2.5' })))); C.forEach((c, i) => g.append(s('circle', { cx: X(i), cy: Y(c), r: 17, class: c.p.length > 1 ? 'bxg' : c.b === 'main' ? 'bxa' : 'bxb' }), txt(X(i), Y(c) + 5, i + 1, 'm b mono')));
      Object.keys(B).forEach(b => { const c = C[B[b]], up = b === 'main', x = Math.min(X(B[b]), 670), y = up ? Y(c) - 58 : Y(c) + 30, w = up ? 54 : 78; g.append(box(x - w / 2, y, w, 26, b === cur ? 'bxk' : 'bx', 6), txt(x, y + 18, b, 'm b mono' + (b === cur ? ' inv' : ''), { style: 'font-size:13px' }), line(x, up ? y + 26 : y, X(B[b]), up ? Y(c) - 18 : Y(c) + 18, 'ln')); });
      view.replaceChildren(g); m.innerHTML = msg; const has = B.feature !== undefined; bs.n.disabled = has; bs.g.disabled = bs.s.disabled = !has; bs.c.disabled = C.length >= 11; bs.s.textContent = t('sw', { b: cur === 'main' ? 'feature' : 'main' });
    }
    init();
  });
  add('merge3', (el, t, api) => {
    const on = { a: [false, false, false], b: [false, false, false] }; const view = h('div'), ck = (k, i) => { const c = h('input', { type: 'checkbox', onchange: () => { on[k][i] = c.checked; draw(true); } }); return h('label', { class: 'sl', style: 'grid-template-columns:auto 1fr;margin:3px 0' }, c, t('e' + k, { n: t('k' + (i + 1)) })); };
    el.append(h('div', { style: 'display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:4px 18px' }, h('div', {}, ...[0, 1, 2].map(i => ck('a', i))), h('div', {}, ...[0, 1, 2].map(i => ck('b', i)))), view);
    function draw(u) {
      const L = (k, i) => k && on[k][i] ? t(`l${i + 1}${k}`) : t('l' + (i + 1)); let cf = 0, n = 0; const col = (ti, ls) => h('div', { style: 'border:2px solid var(--line);border-radius:12px;overflow:hidden' }, h('div', { style: 'font-weight:700;padding:6px 12px;border-bottom:2px solid var(--line);font-size:14px' }, ti), ...ls.map(([x, c]) => h('div', { style: `padding:5px 12px;font-size:14px;background:${c || 'transparent'}` }, x))), CA = 'var(--accsoft)', CB = 'var(--bluesoft)';
      const out = [0, 1, 2].flatMap(i => { const a = on.a[i], b = on.b[i]; if (a) n++; if (b) n++; if (a && b) { cf++; return [['<<<<<<< A', 'var(--ngbg)'], [L('a', i), CA], ['=======', 'var(--ngbg)'], [L('b', i), CB], ['>>>>>>> B', 'var(--ngbg)']]; } return [[L(a ? 'a' : 'b', i), a ? CA : b ? CB : '']]; }); 
      view.replaceChildren(h('div', { style: 'display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:10px;margin-top:10px' }, col(t('a'), [0, 1, 2].map(i => [L('a', i), on.a[i] ? CA : ''])), col(t('base'), [0, 1, 2].map(i => [L('', i), ''])), col(t('b'), [0, 1, 2].map(i => [L('b', i), on.b[i] ? CB : '']))), h('div', { style: 'max-width:340px;margin:12px auto 0' }, col(t('out'), out)), h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.4em' }, h('b', { class: cf ? 'ng' : 'ok' }, cf ? t('cf') : n ? t('ok') : '')));
      if (!u) return; if (cf) api.done(1); else if (on.a.some(Boolean) && on.b.some(Boolean)) api.done(0);
    }
    draw();
  });
})();
