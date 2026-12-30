/* 単元「累積和と、しゃくとり法」 */
(() => {
  const { add, h, s, svg, txt, arrow, pick, slider, btn, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.4em' }, m), row = (l, ...x) => h('div', { class: 'row' }, h('span', { class: 'lbl' }, l), ...x);
  const A = [3, 1, 4, 1, 5, 9, 2, 6, 5, 3, 5, 8], sum = a => a.reduce((x, y) => x + y, 0), P = A.reduce((p, x) => [...p, p[p.length - 1] + x], [0]);
  const bar = (x, y, w, v, k, c, bg) => [s('rect', { x, y: y - v * k, width: w, height: v * k, rx: 3, style: `fill:var(${bg});stroke:var(${c});stroke-width:1.5` }), txt(x + w / 2, y - v * k - 5, String(v), 'm mono s')];

  add('psum', (el, t, api) => {
    let l = 3, r = 6; const view = h('div'), mv = w => v => { if (w) { r = v; if (l > r) L.set(l = r); } else { l = v; if (r < l) R.set(r = l); } draw(1); }, D = v => t('dn', { n: v }), L = slider(t('l'), 1, 12, 1, l, D, mv(0)), R = slider(t('r'), 1, 12, 1, r, D, mv(1)); el.append(L.el, R.el, view);
    function draw(u) {
      const S = P[r] - P[l - 1], g = svg(480, 236, { 'aria-label': t('aria') }), X = i => 42 + (i - 1) * 36; g.append(txt(6, 14, t('top'), 's'), txt(6, 172, t('bot'), 's'));
      A.forEach((v, i) => { const on = i + 1 >= l && i + 1 <= r; g.append(...bar(X(i + 1) + 3, 138, 30, v, 11, on ? '--acc' : '--line', on ? '--accsoft' : '--soft'), txt(X(i + 1) + 18, 153, String(i + 1), 'm s')); });
      P.forEach((v, i) => { const on = i === r ? '--ok' : i === l - 1 ? '--ng' : ''; g.append(s('rect', { x: X(i) + 1, y: 182, width: 34, height: 30, rx: 5, style: `fill:var(${on === '--ok' ? '--okbg' : on ? '--ngbg' : '--card'});stroke:var(${on || '--line'});stroke-width:${on ? 3 : 1}` }), txt(X(i) + 18, 202, String(v), 'm mono s b')); });
      view.replaceChildren(h('div', { class: 'read' }, rd(t('s'), t('sn', { n: S }))), h('div', { class: 'read' }, rd(t('a'), t('an', { n: r - l })), rd(t('b'), t('bn'), 'ok')), g, msg(t(l === 1 ? 'm0' : 'm', { a: P[l - 1], b: P[r], s: S, r, q: l - 1 }))); if (!u) return; if (r - l >= 9) api.done(0); if (l === r) api.done(1);
    }
    draw();
  });

  add('psum2', (el, t, api) => {
    const N = 7, r = rng(11), G = Array.from({ length: N }, () => Array.from({ length: N }, () => 1 + Math.floor(r() * 9))), S = (y, x) => sum(G.slice(0, y).map(q => sum(q.slice(0, x)))); let a = [2, 2], b = [4, 5], half = null, k = 0; const view = h('div'), pk = pick([0, 1, 2, 3].map(i => [i, t('k' + i)]), 0, v => { k = v; draw(1); }); el.append(view, row(t('k'), pk.el));
    function draw(u) {
      const y0 = Math.min(a[0], b[0]), y1 = Math.max(a[0], b[0]) + 1, x0 = Math.min(a[1], b[1]), x1 = Math.max(a[1], b[1]) + 1, V = [S(y1, x1), S(y0, x1), S(y1, x0), S(y0, x0)], run = [V[0], V[0] - V[1], V[0] - V[1] - V[2], V[0] - V[1] - V[2] + V[3]][k], n = (y1 - y0) * (x1 - x0);
      const cells = G.flatMap((q, y) => q.map((v, x) => { const c = (y < y1 && x < x1 ? 1 : 0) - (k > 0 && y < y0 && x < x1 ? 1 : 0) - (k > 1 && y < y1 && x < x0 ? 1 : 0) + (k > 2 && y < y0 && x < x0 ? 1 : 0), inn = y >= y0 && y < y1 && x >= x0 && x < x1, hf = half && half[0] === y && half[1] === x; return h('button', { type: 'button', 'aria-label': t('cell', { r: y + 1, c: x + 1 }) + ' ' + v, onclick: () => { if (!half) half = [y, x]; else { a = half; b = [y, x]; half = null; k = 0; pk.set(0); } draw(1); }, style: `aspect-ratio:1;min-width:0;padding:0;font:700 1rem monospace;cursor:pointer;border-radius:6px;color:var(--ink);background:var(${c < 0 ? '--ngbg' : c > 0 ? (inn ? '--accsoft' : '--bluesoft') : '--card'});border:${inn || hf ? 2.5 : 1}px solid var(${hf ? '--ok' : c < 0 ? '--ng' : inn ? '--acc' : '--line'})` }, String(v)); }));
      view.replaceChildren(h('div', { class: 'read' }, rd(t('s'), String(run), k === 3 ? 'ok' : ''), rd(t('u'), t('un', { n: k + 1 })), rd(t('c'), t('cn', { n }))), h('div', { role: 'group', 'aria-label': t('aria'), style: `display:grid;grid-template-columns:repeat(${N},1fr);gap:4px;max-width:340px;margin:.4em 0` }, ...cells), msg(half ? t('p1') : t(k === 2 && !V[3] ? 'f4' : 'f' + k, { v: V[k], x: sum(G.slice(y0, y1).map(q => sum(q.slice(x0, x1)))) })));
      if (!u || half) return; if (k === 3 && n >= 12) api.done(0); if (k === 2 && x0 && y0) api.done(1);
    }
    draw();
  });

  add('imos', (el, t, api) => {
    const S0 = [[9, 12], [10, 11], [10, 15], [13, 16]]; let S = [...S0], r = rng(5); const view = h('div'), H0 = 9, H1 = 21;
    const more = lg => { if (S.length >= 10) S.shift(); const a = H0 + Math.floor(r() * (lg ? 3 : 10)), b = lg ? H1 - Math.floor(r() * 2) : Math.min(H1, a + 1 + Math.floor(r() * 4)); S.push([a, b]); draw(1); };
    el.append(h('div', { class: 'row' }, btn(t('ad'), () => more(0), 'primary'), btn(t('lg'), () => more(1)), btn(t('re'), () => { S = [...S0]; r = rng(5); draw(); }, 'sm')), view);
    function draw(u) {
      const d = Array(H1 + 1).fill(0); S.forEach(([a, b]) => { d[a]++; d[b]--; }); let c = 0; const C = d.map(x => c += x), mx = Math.max(...C), top = S.length * 13 + 14, g = svg(480, top + 176, { 'aria-label': t('aria') }), X = v => 52 + (v - H0) * 34, all = sum(S.map(([a, b]) => b - a));
      for (let v = H0; v <= H1; v++) g.append(s('line', { x1: X(v), x2: X(v), y1: 4, y2: top + 150, style: 'stroke:var(--line);stroke-width:.8;opacity:.6' }), txt(X(v), top + 168, String(v), 'm s'));
      S.forEach(([a, b], i) => g.append(s('line', { x1: X(a) + 3, x2: X(b) - 3, y1: 12 + i * 13, y2: 12 + i * 13, style: 'stroke:var(--blue);stroke-width:7;stroke-linecap:round' }))); g.append(txt(4, top + 17, t('mk'), 's'), txt(4, top + 128, t('ct'), 's'));
      for (let v = H0; v <= H1; v++) { if (d[v]) g.append(s('rect', { x: X(v) - 15, y: top + 1, width: 30, height: 23, rx: 5, style: `fill:var(${d[v] > 0 ? '--okbg' : '--ngbg'});stroke:var(${d[v] > 0 ? '--ok' : '--ng'});stroke-width:1.4` }), txt(X(v), top + 17, (d[v] > 0 ? '+' : '−') + Math.abs(d[v]), 'm mono s b')); if (v < H1 && C[v]) { const q = C[v] === mx; g.append(...bar(X(v) + 3, top + 148, 28, C[v], Math.min(17, 96 / mx), q ? '--acc' : '--blue', q ? '--accsoft' : '--bluesoft')); } }
      view.replaceChildren(h('div', { class: 'read' }, rd(t('mx'), t('mn', { n: mx }), mx >= 5 ? 'ng' : '')), h('div', { class: 'read' }, rd(t('w1'), t('wn', { n: all })), rd(t('w2'), t('wn', { n: S.length * 2 }), 'ok')), g, msg(t('m', { h: C.indexOf(mx) }))); if (!u) return; if (mx >= 5) api.done(0); if (all >= S.length * 6) api.done(1);
    }
    draw();
  });

  add('caterp', (el, t, api) => {
    let lim = 10, l, r, S, best, bw, mv, note, fin; const n = A.length, view = h('div'), res = new Set(), reset = () => { l = r = S = best = mv = 0; bw = [0, 0]; note = 'st'; fin = false; };
    const step = () => { if (fin) return; if (S > lim) { S -= A[l++]; mv++; note = S > lim ? 'm3' : 'm2'; } else if (r < n) { S += A[r++]; mv++; note = S > lim ? 'm1' : 'm0'; } if (S <= lim && r - l > best) { best = r - l; bw = [l, r]; } if (r === n && S <= lim) { fin = true; note = 'fin'; res.add(lim + ':' + best); api.done(0); if (new Set([...res].map(x => x.split(':')[1])).size > 1) api.done(1); } };
    el.append(slider(t('m'), 5, 30, 1, 10, v => t('mn', { n: v }), v => { lim = v; reset(); draw(); }).el, h('div', { class: 'row' }, btn(t('nx'), () => { step(); draw(); }, 'primary'), btn(t('en'), () => { while (!fin) step(); draw(); }), btn(t('re'), () => { reset(); draw(); }, 'sm')), view); reset();
    function draw() {
      const g = svg(480, 206, { 'aria-label': t('aria') }), X = i => 24 + i * 36; A.forEach((v, i) => { const on = i >= l && i < r, ng = on && S > lim; g.append(...bar(X(i) + 3, 142, 30, v, 12, ng ? '--ng' : on ? '--acc' : '--line', ng ? '--ngbg' : on ? '--accsoft' : '--soft')); });
      if (r > l) g.append(s('rect', { x: X(l), y: 12, width: (r - l) * 36, height: 134, rx: 8, style: `fill:none;stroke:var(${S > lim ? '--ng' : '--acc'});stroke-width:2.4` }));
      if (best) g.append(s('line', { x1: X(bw[0]) + 4, x2: X(bw[1]) - 4, y1: 162, y2: 162, style: 'stroke:var(--ok);stroke-width:6;stroke-linecap:round' }), txt((X(bw[0]) + X(bw[1])) / 2, 186, t('b') + ' ' + t('bn', { n: best }), (bw[0] + bw[1] < 6 ? '' : bw[0] + bw[1] > 18 ? 'e' : 'm') + ' s'));
      view.replaceChildren(h('div', { class: 'read' }, rd(t('s'), String(S), S > lim ? 'ng' : ''), rd(t('b'), t('bn', { n: best }), 'ok'), rd(t('c'), t('cn', { n: mv }))), g, h('p', { class: 'lbl' }, t('al', { n: n * (n + 1) / 2 })), msg(t(note)));
    }
    draw();
  });
})();
