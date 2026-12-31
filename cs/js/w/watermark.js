/* 技術の紹介「見えない印：電子透かし」 */
(() => {
  const { add, h, s, svg, txt, line, path, slider, pick, btn, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = (m, c) => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.4em' }, c ? h('b', { class: c }, m) : m), row = (l, ...x) => h('div', { class: 'row' }, h('span', { class: 'lbl' }, l), ...x);

  add('lsbhide', (el, t, api) => {
    const N = 40, F = ['..............', '.###..###...#.', '#....#......#.', '#.....##....#.', '#.......#.....', '.###.###....#.', '..............'], sec = (x, y) => { const r = F[Math.floor((y - 6) / 4)], c = r && r[Math.floor((x - 6) / 2)]; return y >= 6 && x >= 6 && c === '#' ? 1 : 0; }, r0 = rng(9);
    /* 山と太陽の絵。少しざらつかせる */
    const IM = [...Array(N * N)].map((_, i) => { const x = i % N, y = Math.floor(i / N), sun = Math.hypot(x - 30, y - 9) < 5, m1 = y > 34 - 18 * Math.exp(-((x - 13) ** 2) / 90), m2 = y > 36 - 11 * Math.exp(-((x - 29) ** 2) / 60); return Math.round(Math.max(0, Math.min(255, (sun ? 235 : m1 ? 70 + (y - 16) * 1.4 : m2 ? 110 : 150 + y * 1.6) + (r0() - .5) * 12))); });
    let b = 0, c = 0; const view = h('div'); el.append(slider(t('b'), 0, 7, 1, b, v => t('nb', { n: +v + 1 }), v => { b = +v; draw(1); }).el, row(t('c'), pick([0, 1].map(i => [i, t('c' + i)]), c, v => { c = +v; draw(1); }).el), view);
    function draw(u) {
      const O = IM.map((v, i) => (v & ~(1 << b)) | (sec(i % N, Math.floor(i / N)) << b)), Q = c ? O.map(v => Math.min(255, Math.round(v / 10) * 10)) : O, K = Q.map(v => (v >> b) & 1), W = 5.6, g = svg(480, 252, { 'aria-label': t('aria'), 'shape-rendering': 'crispEdges' });
      [[Q, 4, v => `rgb(${v},${v},${v})`], [K, 252, v => v ? 'var(--acc)' : 'var(--soft)']].forEach(([A, x0, f]) => A.forEach((v, i) => g.append(s('rect', { x: (x0 + (i % N) * W).toFixed(1), y: (24 + Math.floor(i / N) * W).toFixed(1), width: W + .3, height: W + .3, style: `fill:${f(v)}` })))); g.append(txt(116, 15, t('l0'), 'm s'), txt(364, 15, t('l1'), 'm s'));
      let on = 0, hit = 0; K.forEach((v, i) => { const w = sec(i % N, Math.floor(i / N)); if (i % N >= 6 && i % N < 34 && i >= 6 * N && i < 34 * N) { on++; if (w === v) hit++; } }); const pc = Math.round(hit / on * 100), good = pc >= 90, seen = b >= 4; view.replaceChildren(g, h('div', { class: 'read' }, rd(t('dif'), t('mx', { n: 1 << b }), seen ? 'ng' : 'ok'), rd(t('ok'), t('pc', { n: pc }), good ? 'ok' : 'ng')), msg(t(!good ? 's2' : c ? 's3' : seen ? 's1' : 's0'), !good ? 'ng' : '')); if (!u) return; if (!seen && pc === 100) api.done(0); if (c && !good) api.done(1); if (c && good) api.done(2);
    }
    draw();
  });

  add('wmcorr', (el, t, api) => {
    let a = 1, e = 4, k = 0, tried = false; const NN = [25, 100, 400, 1600, 2500, 10000, 40000], view = h('div'); el.append(slider(t('a'), .5, 10, .5, a, v => v, v => { a = +v; draw(1); }).el, slider(t('n'), 0, 6, 1, 1, v => t('ko', { n: NN[v].toLocaleString('en-US') }), v => { e = +v; draw(1); }).el, row(t('k'), pick([0, 1].map(i => [i, t('k' + i)]), k, v => { k = +v; draw(1); }).el), view); e = 1;
    const sim = (n, key) => { const im = rng(4), p = rng(77), q = rng(key); let z = 0; for (let i = 0; i < n; i++) { const g = Math.sqrt(-2 * Math.log(im() + 1e-9)) * Math.cos(6.28318 * im()) * 20, w = p() < .5 ? 1 : -1, y = q() < .5 ? 1 : -1; z += (g + a * w) * y; } return z / 20 / Math.sqrt(n); };
    function draw(u) {
      const n = NN[e], z = sim(n, k ? 501 : 77), hi = Math.max(12, Math.ceil(z / 4) * 4), g = svg(480, 210, { 'aria-label': t('aria') }), X = v => 20 + (v + 4) / (hi + 4) * 440, P = []; for (let v = -4; v <= 4.01; v += .1) P.push(`${X(v).toFixed(1)} ${(168 - 128 * Math.exp(-v * v / 2)).toFixed(1)}`); g.append(s('path', { d: `M${X(-4)} 168L${P.join('L')}L${X(4)} 168Z`, style: 'fill:var(--blue);fill-opacity:.4;stroke:var(--blue);stroke-width:2' }), line(20, 168, 464, 168, 'ln')); const st = hi > 40 ? 20 : hi > 16 ? 8 : 4; for (let v = st === 4 ? -4 : 0; v <= hi; v += st) g.append(txt(X(v), 186, v, 'm s mono')); g.append(txt(464, 204, t('xax'), 'e s'), line(X(4), 30, X(4), 168, 'lnr dash'), txt(X(4), 20, t('th'), X(4) > 330 ? 'e s' : 'm s'));
      const x = X(Math.max(-4, Math.min(hi, z))); g.append(line(x, 60, x, 168, 'lna'), s('circle', { cx: x, cy: 56, r: 8, class: 'fa' })); g.lastChild.previousSibling.style.strokeWidth = 4; view.replaceChildren(g, h('div', { class: 'read' }, rd(t('sc'), z.toFixed(1), z > 4 ? 'ok' : '')), msg(t(k ? 's2' : z > 4 ? 's1' : 's0'), !k && z > 4 ? 'ok' : '')); if (!u) return; if (!k && a <= 2 && z >= 6) { api.done(0); tried = true; } if (k && tried) api.done(1);
    }
    draw();
  });

  add('greentext', (el, t, api) => {
    let d = 0, n = 100, r = 0, was = false; const view = h('div'); el.append(slider(t('d'), 0, 100, 5, d, v => t('pc', { n: v }), v => { d = +v; draw(1); }).el, slider(t('n'), 20, 600, 20, n, v => t('go', { n: v }), v => { n = +v; draw(1); }).el, slider(t('r'), 0, 100, 5, r, v => t('pc', { n: v }), v => { r = +v; draw(1); }).el, view);
    function draw(u) {
      const q = rng(14), G = [...Array(n)].map(() => { const a = q(), b = q(), c = q(), e = q(); return b * 100 < r ? e < .5 : a < .5 || c * 100 < d * .6; }), k = G.filter(Boolean).length, z = (k - n / 2) / Math.sqrt(n / 4), C = n > 300 ? 40 : n > 100 ? 30 : 20, W = 464 / C, R = Math.ceil(n / C), g = svg(480, Math.max(40, R * W + 6), { 'aria-label': t('aria') }); G.forEach((v, i) => g.append(s('rect', { x: 8 + (i % C) * W + 1, y: 3 + Math.floor(i / C) * W + 1, width: W - 2, height: W - 2, rx: 2, style: v ? 'fill:var(--ok)' : 'fill:var(--soft);stroke:var(--line)' })));
      const y = z >= 4; view.replaceChildren(g, h('div', { class: 'read' }, rd(t('gr'), t('pc', { n: Math.round(k / n * 100) })), rd(t('z'), z.toFixed(1), y ? 'ok' : '')), msg(t(y ? 's2' : z > 2 ? 's1' : 's0'), y ? 'ok' : '')); if (!u) return; if (y) { api.done(0); was = true; if (d <= 40) api.done(2); } if (was && r > 0 && z < 4) api.done(1);
    }
    draw();
  });
})();
