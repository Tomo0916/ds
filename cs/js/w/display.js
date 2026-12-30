/* 技術の紹介「画面のしくみ」 */
(() => {
  const { add, h, s, svg, txt, pick, slider, btn } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.4em' }, m), row = (l, ...x) => h('div', { class: 'row' }, h('span', { class: 'lbl' }, l), ...x);

  add('subpix', (el, t, api) => {
    let c = [255, 140, 40]; const view = h('div'), S = ['r', 'g', 'b'].map((k, i) => slider(t(k), 0, 255, 5, c[i], String, v => { c[i] = v; draw(1); })), PRE = [[255, 255, 255], [255, 255, 0], [130, 130, 130], [0, 0, 0]];
    S.forEach(x => el.append(x.el)); el.append(h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('pre')), ...PRE.map((p, i) => btn(t('p' + i), () => { c = [...p]; S.forEach((x, j) => x.set(p[j])); draw(1); }, 'sm'))), view);
    function draw(u) {
      const g = svg(480, 220, { 'aria-label': t('aria') }); g.append(s('rect', { x: 4, y: 4, width: 296, height: 212, rx: 14, style: 'fill:rgb(8,8,10);stroke:var(--sub);stroke-width:3' }));
      for (let y = 0; y < 3; y++) for (let x = 0; x < 4; x++) c.forEach((v, i) => { const q = [0, 0, 0]; q[i] = v; g.append(s('rect', { x: 16 + x * 70 + i * 21, y: 14 + y * 66, width: 17, height: 58, rx: 4, style: `fill:rgb(${q.join(',')});stroke:rgb(60,60,66);stroke-width:1` })); });
      const col = `rgb(${c.join(',')})`; g.append(s('rect', { x: 330, y: 44, width: 130, height: 120, rx: 12, style: `fill:${col};stroke:var(--sub);stroke-width:2` }), txt(395, 30, t('ey'), 'm s'), txt(395, 190, '#' + c.map(v => v.toString(16).padStart(2, '0').toUpperCase()).join(''), 'm mono b'));
      const [r, a, b] = c, k = r + a + b === 0 ? 'k' : r === 255 && a === 255 && b === 255 ? 'w' : r > 150 && Math.abs(r - a) <= 20 && b < 40 ? 'y' : 'e'; view.replaceChildren(g, msg(t(k))); if (!u) return; if (k === 'y') api.done(0); if (r === a && a === b && r > 40 && r < 225) api.done(1);
    }
    draw();
  });

  add('frametear', (el, t, api) => {
    let m = 0, f = 60; const F = [30, 45, 60, 90, 120, 180, 240], view = h('div'); el.append(row(t('m'), pick([0, 1].map(i => [i, t('m' + i)]), 0, v => { m = v; draw(1); }).el), slider(t('f'), 0, 6, 1, 2, v => t('fn', { n: F[v] }), v => { f = F[v]; draw(1); }).el, view);
    function draw(u) {
      const T = 16.7, H = 200, W = 456, g = svg(480, 236, { 'aria-label': t('aria') }), gap = 1000 / f, off = 6.2, seg = [[0, 0]]; if (!m) for (let q = off, k = 1; q < T; q += gap, k++) seg.push([q / T * H, k]);
      g.append(s('rect', { x: 10, y: 8, width: W + 4, height: H + 4, rx: 8, style: 'fill:var(--bluesoft);stroke:var(--sub);stroke-width:2.5' }));
      seg.forEach(([y, k], i) => { const y1 = i + 1 < seg.length ? seg[i + 1][0] : H, x = 120 + k * 5200 / f; [0, 1].forEach(j => { const X = 12 + (x + j * 210) % W; g.append(s('rect', { x: X, y: 10 + y, width: Math.min(46, W + 10 - X), height: y1 - y, style: 'fill:var(--acc)' })); }); if (i) g.append(s('line', { x1: 12, x2: W + 12, y1: 10 + y, y2: 10 + y, style: 'stroke:var(--ng);stroke-width:2;stroke-dasharray:6 4' })); });
      const n = seg.length - 1; view.replaceChildren(h('div', { class: 'read' }, rd(t('c'), t('cn', { n }), n ? 'ng' : 'ok'), rd(t('sh'), t('sn', { n: n + 1 }))), g, h('p', { class: 'lbl' }, h('span', { style: 'color:var(--ng);font-weight:700' }, '┅ '), t('ln')), msg(t(m ? 'r2' : 'r0'))); if (!u) return; if (n >= 2) api.done(0); if (m) api.done(1);
    }
    draw();
  });

  add('vbudget', (el, t, api) => {
    let w = 12, b = 0, hz = 60, a16 = false; const view = h('div'); el.append(slider(t('w'), 4, 40, 1, 12, v => t('wn', { n: v }), v => { w = v; draw(1); }).el, row(t('b'), pick([0, 1].map(i => [i, t('b' + i)]), 0, v => { b = v; draw(1); }).el), row(t('h'), pick([60, 120].map((v, i) => [v, t('h' + i)]), 60, v => { hz = v; draw(1); }).el), view);
    function run(N) { const K = 1000 / hz, L = [], free = Array(b + 1).fill(0); let rdy = 0, last = 0; while (true) { const st = Math.max(rdy, free.shift()), e = st + w, k = Math.max(last + 1, Math.ceil(e / K - 1e-9)); if (k > N) return L; rdy = e; free.push(k * K); last = k; L.push([st, e, k]); } }
    function draw(u) {
      const K = 1000 / hz, SPAN = 200, N = Math.round(SPAN / K), all = run(hz), L = all.filter(x => x[2] <= N), fps = all.length, g = svg(560, 150, { 'aria-label': t('aria') }), X = v => 10 + v * 540 / SPAN;
      for (let k = 0; k <= N; k++) g.append(s('line', { x1: X(k * K), x2: X(k * K), y1: 6, y2: 140, style: 'stroke:var(--sub);stroke-width:1;stroke-dasharray:3 3;opacity:.7' }));
      L.forEach(([st, e], i) => g.append(s('rect', { x: X(st) + 1, y: 14, width: Math.max(2, X(e) - X(st) - 2), height: 36, rx: 5, style: `fill:var(${i % 2 ? '--bluesoft' : '--accsoft'});stroke:var(${i % 2 ? '--blue' : '--acc'});stroke-width:1.8` }), txt((X(st) + X(e)) / 2, 38, String(i + 1), 'm mono b')));
      let cur = 0, j = 0; for (let k = 1; k < N; k++) { const nw = L[j] && L[j][2] === k; if (nw) { cur = ++j; } g.append(s('rect', { x: X(k * K) + 1.5, y: 82, width: K * 540 / SPAN - 3, height: 44, rx: 5, style: `fill:var(${!cur ? '--soft' : nw ? '--okbg' : '--ngbg'});stroke:var(${!cur ? '--line' : nw ? '--ok' : '--ng'});stroke-width:1.8` })); if (cur) g.append(txt(X(k * K + K / 2), 110, String(cur), 'm mono b')); }
      const ok = fps === hz; view.replaceChildren(h('div', { class: 'read' }, rd(t('n'), t('nn', { n: fps }), ok ? 'ok' : 'ng'), rd(t('d'), t('dn', { n: K.toFixed(1) }))), g, msg(t(ok ? 'r0' : b ? 'r2' : 'r1'))); if (!u) return; if (!b && hz === 60) { if (w === 16) a16 = true; if (w === 18 && a16) api.done(0); } if (b && w === 18 && hz === 60) api.done(1); if (hz === 120 && ok) api.done(2);
    }
    draw();
  });
})();
