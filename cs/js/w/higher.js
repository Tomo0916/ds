/* 単元「関数を渡す」 */
(() => {
  const { add, h, pick, btn } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.4em' }, m), row = (l, ...x) => h('div', { class: 'row' }, h('span', { class: 'lbl' }, l), ...x), pre = s => h('div', { style: 'font-family:monospace;background:var(--soft);border-radius:8px;padding:8px 12px;overflow-x:auto;white-space:pre;line-height:1.7' }, s);

  add('fpipe', (el, t, api) => {
    const D = [[0, 150, 2], [1, 120, 1], [2, 480, 3], [3, 90, 4], [4, 30, 9], [5, 210, 1]], S = [0, 0, 0], view = h('div'), F = [() => true, o => o[1] >= 120, o => o[2] >= 3], M = [o => o[1] * o[2], o => Math.floor(o[1] * 110 / 100), o => o[2]], Rr = [a => a.reduce((x, y) => x + y, 0), a => Math.max(...a), a => a.length], CF = ['', ' if o[1] >= 120', ' if o[2] >= 3'], CM = ['o[1] * o[2]', 'o[1] * 110 // 100', 'o[2]'];
    ['f', 'm', 'r'].forEach((k, j) => el.append(row(t(k), pick([0, 1, 2].map(i => [i, t(k + i)]), 0, v => { S[j] = v; draw(1); }).el))); el.append(view);
    function draw(u) {
      const keep = D.map(F[S[0]]), v = D.map(M[S[1]]), res = Rr[S[2]](v.filter((_, i) => keep[i])), cell = (x, st) => h('td', { style: 'padding:6px 8px;white-space:nowrap;' + (st || '') }, x), pill = (x, c) => h('span', { style: `display:inline-block;border-radius:6px;padding:2px 8px;background:var(${c});font-family:monospace;font-weight:700` }, x);
      const tb = h('table', { class: 't' }, h('tr', {}, ...[0, 1, 2, 3].map(i => h('th', {}, t('h' + i)))), ...D.map((o, i) => h('tr', { style: keep[i] ? '' : 'opacity:.4' }, cell(h('span', {}, h('b', {}, t('i' + o[0])), ' ', h('span', { class: 'mono', style: 'font-size:.9em' }, t('yen', { p: o[1], n: o[2] })))), cell(keep[i] ? '✓' : '✕', `color:var(${keep[i] ? '--ok' : '--ng'});font-weight:700`), cell(keep[i] ? pill(String(v[i]), '--bluesoft') : ''), i ? '' : h('td', { rowspan: D.length, style: 'vertical-align:middle;text-align:center' }, h('span', { style: 'font:700 1.5rem monospace;color:var(--ok)' }, String(res))))));
      const inner = `${CM[S[1]]} for o in orders${CF[S[0]]}`; view.replaceChildren(h('div', { class: 'scroll' }, tb), h('p', { class: 'lbl' }, t('cd')), pre(S[2] === 2 ? `len([${inner}])` : `${S[2] ? 'max' : 'sum'}(${inner})`)); if (!u) return; if (S[0] === 1 && S[2] === 2) api.done(0); if (S[0] === 2 && S[1] === 0 && S[2] === 1) api.done(1); if (S[0] === 0 && S[1] === 2 && S[2] === 0) api.done(2);
    }
    draw();
  });

  add('purefn', (el, t, api) => {
    let f = 0, e = 0; const did = [new Set(), new Set()], view = h('div'); el.append(row(t('f'), pick([0, 1].map(i => [i, t('f' + i)]), 0, v => { f = v; draw(1); }).el), row(t('e'), pick([0, 1, 2].map(i => [i, t('e' + i)]), 0, v => { e = v; draw(1); }).el), view);
    const run = () => { let total = 0; const fn = f ? x => 2 + x : x => (total += x); return { fn, tot: () => total }; };
    function draw(u) {
      const H = t('c' + e).split('|').map(x => x.trim()); let C, T;
      if (e === 0) { const a = run(); C = [5, 5, 5].map(x => String(a.fn(x))); T = a.tot(); }
      else if (e === 1) { const a = run(), p = a.fn(5), q = a.fn(10), b = run(), q2 = b.fn(10), p2 = b.fn(5); C = [t('l1', { a: p, b: q }), t('l1', { a: p2, b: q2 })]; T = b.tot(); }
      else { const a = run(), p = a.fn(5), q = a.fn(5), b = run(), z = b.fn(5); C = [t('l2', { a: p, b: q }), t('l2', { a: z, b: z })]; T = b.tot(); }
      const same = C.every(x => x === C[0]); view.replaceChildren(h('div', { style: 'display:flex;flex-wrap:wrap;gap:8px;margin:.8em 0' }, ...C.map((x, i) => h('div', { style: `flex:1 1 ${e ? 170 : 84}px;border:2px solid var(${same ? '--ok' : '--ng'});background:var(${same ? '--okbg' : '--ngbg'});border-radius:9px;padding:8px 10px` }, h('div', { class: 'lbl' }, H[i]), h('b', { style: `font-family:monospace;font-size:${e ? 1 : 1.35}rem` }, x)))), f ? '' : h('p', { class: 'lbl' }, t('ot') + '：', h('b', { style: 'font-family:monospace;color:var(--ink)' }, String(T))), h('p', { class: 'msg', 'aria-live': 'polite' }, h('b', { class: same ? 'ok' : 'ng' }, t(same ? 'ok' : 'ng'))));
      if (!u) return; did[f].add(e); did[f].add(0); if (did[f].size === 3) api.done(f);
    }
    draw();
  });

  add('lazyrun', (el, t, api) => {
    let m = 0, i, a, b, got, hit, sq, fin; const N = 60, view = h('div'), reset = () => { i = 1; a = b = 0; got = []; hit = []; sq = new Set(); fin = false; };
    const step = () => { if (fin) return; if (m) { const last = hit[hit.length - 1]; if (last && !sq.has(last)) { sq.add(last); b++; got.push(last * last); if (got.length === 3) fin = true; } else { a++; if (i % 7 === 0) hit.push(i); i++; } } else if (i <= N) { a++; if (i % 7 === 0) hit.push(i); i++; } else { const q = hit.find(x => !sq.has(x)); sq.add(q); b++; if (sq.size === hit.length) { fin = true; got = hit.slice(0, 3).map(x => x * x); } } if (fin) api.done(m); };
    el.append(row(t('m'), pick([0, 1].map(k => [k, t('m' + k)]), 0, v => { m = v; reset(); draw(); }).el), h('div', { class: 'row' }, btn(t('nx'), () => { step(); draw(); }, 'primary'), btn(t('en'), () => { while (!fin) step(); draw(); }), btn(t('re'), () => { reset(); draw(); }, 'sm')), view); reset();
    function draw() {
      const g = h('div', { role: 'img', 'aria-label': t('aria'), style: 'display:grid;grid-template-columns:repeat(12,1fr);gap:4px;max-width:470px;margin:.6em 0' }, ...Array.from({ length: N }, (_, k) => { const x = k + 1, see = x < i, q = sq.has(x), y = see && x % 7 === 0; return h('div', { style: `text-align:center;font:700 .85rem monospace;padding:6px 0;border-radius:5px;border:1.5px solid var(${q ? '--ok' : y ? '--acc' : see ? '--blue' : '--line'});background:var(${q ? '--okbg' : y ? '--accsoft' : see ? '--bluesoft' : '--card'})` }, String(x)); }));
      view.replaceChildren(h('div', { class: 'read' }, rd(t('a'), t('cn', { n: a })), rd(t('b'), t('cn', { n: b }))), g, h('p', { class: 'lbl' }, t('out') + '：', h('b', { style: 'font-family:monospace;color:var(--ink)' }, got.length ? got.join(', ') : t('none'))), msg(t(fin ? 'f' + (m + 1) : a ? 's' + (m + 1) : 's0')));
    }
    draw();
  });
})();
