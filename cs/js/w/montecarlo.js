/* 単元「でたらめで計算する」 */
(() => {
  const { add, h, s, svg, txt, line, path, pick, slider, btn, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.4em' }, m), row = (l, ...x) => h('div', { class: 'row' }, h('span', { class: 'lbl' }, l), ...x), gl = (x1, y1, x2, y2) => s('line', { x1, y1, x2, y2, style: 'stroke:var(--line);stroke-width:1' });
  const dots = (L, cls, r) => s('path', { d: L.map(([x, y]) => `M${x.toFixed(1)},${y.toFixed(1)}h.01`).join(''), style: `fill:none;stroke:var(${cls});stroke-width:${r};stroke-linecap:round` });

  add('piboard', (el, t, api) => {
    let sd = 1, R = rng(501), n = 0, hit = 0, P = [], H = []; const view = h('div'); el.append(view);
    const put = k => { for (let i = 0; i < k; i++) { const x = R(), y = R(), o = x * x + y * y < 1; n++; if (o) hit++; if (P.length < 3000) P.push([x, y, o]); if (n >= 10 && Math.abs(Math.log10(n) * 8 - Math.round(Math.log10(n) * 8)) < .5 / n * 3.5) H.push([n, Math.abs(4 * hit / n - Math.PI)]); } if (n === 100) api.done(0); if (n >= 1e4) api.done(1); draw(); };
    function draw() {
      const g = svg(480, 232, { 'aria-label': t('aria') }), S = 200, X = x => 6 + x * S, Y = y => 212 - y * S; g.append(s('rect', { x: 6, y: 12, width: S, height: S, style: 'fill:var(--soft);stroke:var(--sub);stroke-width:1' })); const q = n > 3000 ? 2.2 : n > 400 ? 3 : 5; g.append(dots(P.filter(p => p[2]).map(p => [X(p[0]), Y(p[1])]), '--acc', q), dots(P.filter(p => !p[2]).map(p => [X(p[0]), Y(p[1])]), '--blue', q), s('path', { d: `M6,12A${S},${S} 0 0 1 206,212`, class: 'ln', style: 'fill:none;stroke-width:2' }));
      const gx = v => 262 + (Math.log10(v) - 1) / 5 * 210, gy = v => 24 + (0 - Math.log10(Math.max(1e-5, Math.min(1, v)))) / 4 * 176; [[1, '1'], [.1, '0.1'], [.01, '0.01'], [.001, '0.001'], [1e-4, '0.0001']].forEach(([v, l]) => g.append(gl(262, gy(v), 472, gy(v)), txt(257, gy(v) + 5, l, 'e s mono'))); [[10, '10'], [1000, '1000'], [1e5, '100000']].forEach(([v, l]) => g.append(txt(gx(v), 216, l, 'm s mono'))); g.append(txt(472, 230, t('x'), 'e s'), txt(262, 14, t('y'), 's'), line(gx(10), gy(1.3 / Math.sqrt(10)), gx(1e6), gy(1.3e-3), 'ln lnr dash')); if (H.length > 1) g.append(path('M' + H.map(p => gx(p[0]).toFixed(1) + ',' + Math.min(204, gy(p[1])).toFixed(1)).join('L'), 'ln lnb', { style: 'fill:none;stroke-width:2.2' }));
      const e = n ? 4 * hit / n : 0; view.replaceChildren(g, h('div', { class: 'row' }, btn(t('a1'), () => put(100), 'sm'), btn(t('a2'), () => put(1000), 'sm'), btn(t('a3'), () => put(10000), 'sm'), btn(t('re'), () => { sd++; R = rng(500 + sd); n = hit = 0; P = []; H = []; draw(); }, 'sm')), h('div', { class: 'read' }, rd(t('n'), t('ko', { n: n.toLocaleString('en') })), rd(t('e'), n ? e.toFixed(4) : '−'), rd(t('d'), n ? Math.abs(e - Math.PI).toFixed(4) : '−')), msg(t(!n ? 's0' : n < 1000 ? 'm0' : n < 1e4 ? 'm1' : 'm2')));
    }
    draw();
  });

  const tri = (r, a, b, c) => { const f = (c - a) / (b - a); return r < f ? a + Math.sqrt(r * (b - a) * (c - a)) : b - Math.sqrt((1 - r) * (b - a) * (b - c)); }, memo = {}, runs = (w, m) => { const k = w + ',' + m; if (memo[k]) return memo[k]; const R = rng(31), L = new Float64Array(10000); for (let i = 0; i < 10000; i++) { let v = 0; for (let j = 0; j < 5; j++) { const d = tri(R(), 2, w, 3); v = m ? Math.max(v, d) : v + d; } L[i] = v; } return (memo[k] = L.sort()); };
  add('planrisk', (el, t, api) => {
    let w = 10, d = 20, m = 0; const view = h('div'); el.append(slider(t('w'), 4, 20, 1, w, v => t('ni', { n: v }), v => { w = +v; draw(1); }).el, slider(t('d'), 4, 50, 1, d, v => t('ni', { n: v }), v => { d = +v; draw(1); }).el, row(t('s'), pick([[0, t('s0')], [1, t('s1')]], 0, v => { m = +v; draw(1); }).el), view);
    function draw(u) {
      const L = runs(w, m), ok = L.filter(x => x <= d).length / 100, avg = L.reduce((a, b) => a + b, 0) / 1e4, B = new Array(60).fill(0); L.forEach(x => { B[Math.min(59, Math.floor(x))]++; }); const mx = Math.max(...B), g = svg(480, 196, { 'aria-label': t('aria') }), X = v => 8 + v / 55 * 464; B.forEach((n, i) => { if (n && i < 55) g.append(s('rect', { x: X(i) + .8, y: 160 - n / mx * 140, width: 464 / 55 - 1.6, height: Math.max(1, n / mx * 140), style: `fill:var(${i < d ? '--ok' : '--ng'})` })); }); g.append(line(8, 160, 472, 160, 'ln lns'), line(X(d), 12, X(d), 160, 'ln lna')); [0, 10, 20, 30, 40, 50].forEach(v => g.append(txt(X(v), 176, String(v), (v ? 'm' : '') + ' s mono'))); g.append(txt(472, 193, t('x'), 'e s'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('p'), t('pc', { n: ok.toFixed(ok >= 99.95 ? 0 : 1) }), ok >= 90 ? 'ok' : ok < 50 ? 'ng' : ''), rd(t('av'), t('ni', { n: avg.toFixed(1) }))), msg(t(m ? 'm3' : ok >= 90 ? 'm2' : ok >= 50 ? 'm1' : 'm0'))); if (!u) return; if (!m && d === 15 && w >= 8) api.done(0); if (!m && ok >= 90 && L.filter(x => x <= d - 1).length < 9000) api.done(1); if (m && d === 6) api.done(2);
    }
    draw();
  });

  add('biasdisk', (el, t, api) => {
    let k = 1; const S = new Set([1]), view = h('div'); el.append(row(t('k'), pick([0, 1, 2].map(i => [i, t('k' + i)]), 1, v => { k = +v; draw(1); }).el), view);
    function draw(u) {
      const R = rng(12 + k), P = []; while (P.length < 2000) { if (k === 1) { const x = R() * 2 - 1, y = R() * 2 - 1; if (x * x + y * y < 1) P.push([x, y]); } else { const a = R() * 2 * Math.PI, r = k ? Math.sqrt(R()) : R(); P.push([r * Math.cos(a), r * Math.sin(a)]); } } const c = P.filter(p => p[0] ** 2 + p[1] ** 2 < .25).length / 20, g = svg(480, 268, { 'aria-label': t('aria') }), X = v => 240 + v * 126, Y = v => 134 - v * 126; g.append(s('circle', { cx: 240, cy: 134, r: 127, style: 'fill:var(--soft);stroke:var(--sub);stroke-width:1.5' }), dots(P.map(p => [X(p[0]), Y(p[1])]), k ? '--blue' : '--ng', 2.6), s('circle', { cx: 240, cy: 134, r: 63, class: 'ln lna', style: 'fill:none;stroke-width:2.6' }));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('c'), t('pc', { n: c.toFixed(1) }), k ? 'ok' : 'ng')), msg(t('m' + k))); if (!u) return; if (!k) api.done(0); else { S.add(k); if (S.size === 2) api.done(1); }
    }
    draw();
  });
})();
