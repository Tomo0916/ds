/* 講座「行でしまうか、列でしまうか」 */
(() => {
  const { add, h, s, svg, txt, line, slider, pick, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.4em' }, m), row = (l, ...x) => h('div', { class: 'row' }, h('span', { class: 'lbl' }, l), ...x), sm = x => h('p', { class: 'lbl', style: 'margin:.4em 0 0' }, x);
  const HUE = ['--blue', '--ok', '--acc', '--sub', '--ng', '--ink'];

  add('rowcol', (el, t, api) => {
    const C = t('c').split('/'), R = 24, K = 6; let k = 0, q = 1, seen = new Set(), good = new Set(); const view = h('div');
    el.append(row(t('k'), pick([[0, t('k0')], [1, t('k1')]], 0, v => { k = +v; draw(1); }).el), row(t('q'), pick([0, 1, 2].map(i => [i, t('q' + i)]), q, v => { q = +v; draw(1); }).el), view);
    /* 1ブロック＝6マス。行ごとなら1人分、列ごとなら1列の6人分（列ごとに4ブロック） */
    function draw(u) {
      const rows = q === 2 ? R + 1 : R, use = (r, c) => q === 0 ? r === 6 : q === 1 ? c === 4 : r === R, B = [];
      if (!k) for (let r = 0; r < rows; r++) B.push(Array.from({ length: K }, (_, c) => [r, c])); else for (let c = 0; c < K; c++) for (let b = 0; b < Math.ceil(rows / 6); b++) B.push(Array.from({ length: 6 }, (_, i) => [b * 6 + i, c]).filter(x => x[0] < rows));
      const hot = B.map(b => b.some(([r, c]) => use(r, c))), n = hot.filter(Boolean).length, cell = (r, c, on) => h('i', { style: `display:block;height:12px;border-radius:2px;background:var(${HUE[c]});opacity:${on ? 1 : .28}` });
      const tb = h('div', { style: 'display:grid;grid-template-columns:repeat(6,1fr);gap:2px 5px;max-width:420px' }, ...C.map((x, c) => h('span', { style: `font-size:12px;text-align:center;border-bottom:4px solid var(${HUE[c]})` }, x)), ...Array.from({ length: 5 }, (_, i) => q === 0 ? 4 + i : q === 1 ? i : 20 + i).flatMap(r => Array.from({ length: K }, (_, c) => cell(r, c, use(r, c) || (q === 2 && r === R)))));
      view.replaceChildren(sm(t('dk')), h('div', { role: 'img', 'aria-label': t('aria'), style: 'display:grid;grid-template-columns:repeat(auto-fill,minmax(86px,1fr));gap:6px;margin:8px 0;min-height:168px;align-content:start' }, ...B.map((b, i) => h('div', { style: `display:grid;grid-template-columns:repeat(6,1fr);gap:2px;padding:4px;border-radius:7px;border:3px solid var(${hot[i] ? '--acc' : '--rule'});background:var(${hot[i] ? '--accsoft' : '--card'})` }, ...b.map(([r, c]) => cell(r, c, use(r, c)))))), sm(t('tb')), tb, h('div', { class: 'read' }, rd(t('n'), t('of', { n, m: B.length }))), msg(t('m' + q + k)));
      if (!u) return; if (q === 1) { seen.add(k); if (seen.size === 2) api.done(0); } else if (!k) { good.add(q); if (good.size === 2) api.done(1); }
    }
    draw();
  });

  add('colzip', (el, t, api) => {
    const N = 10000, r = rng(77), D = Array.from({ length: N }, () => [Math.floor(r() * 47), Math.floor(r() * 7), Math.floor(r() * 500), 100 + Math.floor(r() * 9900)]), S = [D, [...D].sort((a, b) => a[0] - b[0]), [...D].sort((a, b) => a[0] - b[0] || a[1] - b[1])], RAW = [12, 4, 8, 4], BIT = [6, 3, 9, 14], VAL = [47, 7, 500, 0]; let k = 0; const view = h('div'); el.append(row(t('s'), pick([0, 1, 2].map(i => [i, t('s' + i)]), 0, v => { k = +v; draw(); if (k === 1) api.done(0); if (k === 2) api.done(1); }).el), view);
    const res = S.map(T => [0, 1, 2, 3].map(c => { let n = 1; for (let i = 1; i < N; i++) if (T[i][c] !== T[i - 1][c]) n++; const dict = VAL[c] * RAW[c], a = dict + N * BIT[c] / 8, b = dict + n * (BIT[c] + 14) / 8; return [n, Math.min(a, b), b < a]; })), raw = N * RAW.reduce((a, b) => a + b, 0), f = x => t('kb', { n: x < 1000 ? (x / 1000).toFixed(2) : x < 10000 ? (x / 1000).toFixed(1) : Math.round(x / 1000) });
    function draw() {
      const R = res[k], sum = R.reduce((a, x) => a + x[1], 0), bar = (l, v, max, c, ex) => h('div', { style: 'margin:9px 0' }, h('div', { style: 'display:flex;justify-content:space-between;gap:10px' }, h('span', { class: 'lbl' }, l + (ex ? '　' + ex : '')), h('b', { class: 'mono' }, f(v))), h('div', { style: 'height:18px;border-radius:5px;background:var(--soft);overflow:hidden' }, h('div', { style: `height:100%;width:${Math.max(.4, v / max * 100)}%;background:var(${c})` })));
      view.replaceChildren(bar(t('r'), raw, raw, '--sub'), bar(t('t'), sum, raw, '--ok'), h('div', { role: 'group', 'aria-label': t('aria'), style: 'margin:14px 0 0;padding-left:14px;border-left:3px solid var(--rule)' }, ...R.map((x, c) => bar(t('c' + c), x[1], 20000, '--blue', t('run', { n: x[0].toLocaleString('en') })))), msg(t('m' + k)), sm(t('note')));
    }
    draw();
  });

  add('blockskip', (el, t, api) => {
    const N = 16 * 64, r = rng(31), D = Array.from({ length: N }, () => 100 + Math.floor(Math.pow(r(), 1.4) * 880)), S = [D, [...D].sort((a, b) => a - b)]; let o = 0, a = 700; const view = h('div'); el.append(row(t('o'), pick([[0, t('o0')], [1, t('o1')]], 0, v => { o = +v; draw(1); }).el), slider(t('a'), 0, 1000, 50, a, n => t('yen', { n: n.toLocaleString('en'), m: (+n + 100).toLocaleString('en') }), v => { a = +v; draw(1); }).el, view);
    function draw(u) {
      const B = Array.from({ length: 16 }, (_, i) => S[o].slice(i * 64, i * 64 + 64)), M = B.map(b => [Math.min(...b), Math.max(...b)]), op = M.map(([x, y]) => x <= a + 100 && y >= a), hit = B.map(b => b.some(v => v >= a && v <= a + 100)), n = op.filter(Boolean).length, X = v => 30 + v / 1100 * 430, g = svg(480, 316, { 'aria-label': t('aria') });
      g.append(s('rect', { x: X(a), y: 8, width: X(100) - X(0), height: 276, style: 'fill:var(--okbg);stroke:var(--ok);stroke-width:1.5' })); [0, 250, 500, 750, 1000].forEach(v => g.append(line(X(v), 8, X(v), 284, 'lns'), txt(X(v), 304, v.toLocaleString('en'), 'm s')));
      M.forEach(([x, y], i) => g.append(txt(20, 24 + i * 17, i + 1, 'e s'), s('rect', { x: X(x), y: 13 + i * 17, width: Math.max(3, X(y) - X(x)), height: 11, rx: 4, style: `fill:var(${op[i] ? '--acc' : '--sub'});opacity:${op[i] ? 1 : .45}` })));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('r'), t('of', { n }), n > 8 ? 'ng' : 'ok'), rd(t('hit'), t('of', { n: hit.filter(Boolean).length }))), msg(t(!n ? 'm2' : o ? 'm1' : n < 9 ? 'm3' : 'm0'))); if (!u) return; if (!o && n >= 12) api.done(0); if (o && n && n <= 3) api.done(1);
    }
    draw();
  });
})();
