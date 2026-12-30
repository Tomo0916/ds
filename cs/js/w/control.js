/* 技術の紹介「思いどおりに動かす制御」：フィードバックの図、サーモスタット、PID、遅れ */
(() => {
  const { add, h, s, svg, txt, box, line, path, arrow, btn, pick, slider } = window.CS;
  const f1 = v => v.toFixed(1).replace('-', '−'), rd = (l, v, c) => h('div', {}, h('span', {}, l), h('b', { class: c || '' }, v));
  /* 折れ線のグラフ：x0..x1, y0..y1 を枠に合わせる */
  const plot = (t, W, H, x1, y0, y1, xs, ys, xl) => { const L = 56, R = W - 14, T = 14, B = H - 30, X = v => L + v / x1 * (R - L), Y = v => B - (Math.max(y0, Math.min(y1, v)) - y0) / (y1 - y0) * (B - T), g = svg(W, H, { 'aria-label': t('aria') }); ys.forEach(v => g.append(line(L, Y(v), R, Y(v), 'ln lns'), txt(L - 8, Y(v) + 5, String(v).replace('-', '−'), 'e s mono'))); xs.forEach(v => g.append(txt(X(v), H - 8, xl(v), 'm s'))); return { g, X, Y, L, R, T, B, curve: (P, cls, w) => g.append(path('M' + P.map(p => X(p[0]).toFixed(1) + ',' + Y(p[1]).toFixed(1)).join('L'), 'ln ' + cls, { style: `fill:none;stroke-width:${w || 3}` })) }; };

  add('loop', (el, t) => {
    const g = svg(720, 210, { 'aria-label': t('back') }), b = (x, w, l, c) => g.append(box(x, 56, w, 46, 'bx ' + (c || '')), txt(x + w / 2, 85, t(l), 'm b'));
    g.append(txt(10, 85, t('goal'), 'b'), arrow(50, 79, 84, 79, 'ln')); b(84, 96, 'cmp'); g.append(arrow(180, 79, 236, 79, 'ln'), txt(207, 68, t('diff'), 'm s')); b(236, 128, 'dec', 'bxa'); g.append(arrow(364, 79, 404, 79, 'ln')); b(404, 90, 'act', 'bxa'); g.append(arrow(494, 79, 534, 79, 'ln')); b(534, 116, 'thing', 'bxb');
    g.append(line(650, 79, 704, 79, 'ln'), txt(592, 16, t('dist'), 'm s r'), arrow(592, 24, 592, 54, 'ln lnr', 'fr'), line(684, 79, 684, 168, 'ln lng'), arrow(684, 168, 440, 168, 'ln lng', 'fg'), box(344, 146, 96, 44, 'bx bxg'), txt(392, 174, t('sen'), 'm b'), line(344, 168, 132, 168, 'ln lng'), arrow(132, 168, 132, 104, 'ln lng', 'fg'), txt(560, 192, t('back'), 'm s g')); el.append(g);
  });

  add('thermo', (el, t, api) => {
    let o = 5, w = 1, u = false; const view = h('div'), TAU = 40, dt = .1, N = 2400;
    const run = () => { const A = [], B = []; let a = o + 6, b = a, on = true, sw = 0; for (let i = 0; i <= N; i++) { const m = i * dt; if (i % 6 === 0) { A.push([m, a]); B.push([m, b]); } const p = on; if (b > 20 + w) on = false; else if (b < 20 - w) on = true; if (p !== on) sw++; a += ((o - a) + ((m % 6) < 3 ? 30 : 0)) / TAU * dt; b += ((o - b) + (on ? 30 : 0)) / TAU * dt; } return { A, B, sw }; };
    el.append(slider(t('out'), -8, 18, 1, o, v => String(v).replace('-', '−') + '℃', v => { o = v; u = true; draw(); }).el, slider(t('band'), .2, 2, .2, w, v => t('bandv', { n: v.toFixed(1) }), v => { w = v; u = true; draw(); }).el, view);
    function draw() {
      const r = run(), p = plot(t, 720, 280, 240, 0, 35, [0, 60, 120, 180, 240], [0, 10, 20, 30], v => t('h', { n: v / 60 })), ea = r.A.slice(-10).reduce((a, x) => a + x[1], 0) / 10, eb = r.B.at(-1)[1];
      p.g.append(line(p.L, p.Y(20), p.R, p.Y(20), 'ln lng dash')); p.curve(r.A, 'lnb'); p.curve(r.B, 'lna');
      const key = (c, l) => h('span', { style: 'display:inline-flex;align-items:center;gap:6px;margin-right:14px' }, h('i', { style: `width:22px;height:4px;border-radius:2px;background:var(${c})` }), l);
      view.replaceChildren(h('div', { class: 'read' }, rd(t('end0'), f1(ea) + '℃', Math.abs(ea - 20) > 2 ? 'ng' : ''), rd(t('end1'), f1(eb) + '℃', 'ok'), rd(t('sw'), r.sw)), p.g, h('p', { class: 'lbl' }, key('--blue', t('open')), key('--acc', t('closed')), key('--ok', t('goal'))), h('p', { class: 'msg', 'aria-live': 'polite' }, t(Math.abs(o - 5) < 1 ? 'fit' : 'cold')));
      if (u) { if (o <= -5) api.done(0); if (w <= .2) api.done(1); }
    }
    draw();
  });

  const fly = (P, I, D, wind) => { let y = 0, v = 0, S = 0; const o = [], dt = .01; for (let i = 0; i <= 1200; i++) { o.push(y); const e = 5 - y, want = P * e + I * S - D * v, c = Math.max(0, Math.min(20, want)); if (c === want) S += e * dt; v += (c - 10 - .4 * v - (wind && i >= 600 ? 3 : 0)) * dt; y += v * dt; if (y < 0) { y = 0; v = Math.max(0, v); } } return o; };
  add('pid', (el, t, api) => {
    let P = 0, I = 0, D = 0, W = 0, u = false, tm = null, k = null; const view = h('div'), stop = () => { clearInterval(tm); tm = null; }, ch = f => v => { stop(); k = null; f(v); u = true; draw(); };
    const sl = (l, mx, f) => slider(t(l), 0, mx, 1, 0, v => v, ch(f)).el;
    el.append(sl('p', 40, v => { P = v; }), sl('d', 16, v => { D = v; }), sl('i', 40, v => { I = v; }), h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('wind')), pick([[0, t('w0')], [1, t('w1')]], 0, ch(v => { W = v; })).el, btn(t('fly'), () => { stop(); if (!window.CS.anim()) return; k = 0; tm = setInterval(() => { if (!el.isConnected) return stop(); k = Math.min(1200, k + 6); draw(); if (k >= 1200) stop(); }, 30); }, 'sm')), view);
    function draw() {
      const o = fly(P, I, D, W), a = o.slice(0, 601), c = o.slice(400, 601), mx = Math.max(...a), sw = Math.max(...c) - Math.min(...c), g6 = 5 - o[600], g12 = 5 - o[1200], p = plot(t, 720, 330, 12, 0, 9, [0, 2, 4, 6, 8, 10, 12], [0, 2.5, 5, 7.5], v => v + t('sec'));
      if (W) p.g.append(s('rect', { x: p.X(6), y: p.T, width: p.X(12) - p.X(6), height: p.B - p.T, style: 'fill:var(--ngbg);opacity:.6' })); p.g.append(line(p.L, p.Y(5), p.R, p.Y(5), 'ln lng dash'), txt(p.R - 4, p.Y(5) + 20, t('goal'), 'e s g'));
      const pts = o.map((y, i) => [i / 100, y]).filter((_, i) => i % 5 === 0); if (k !== null) { p.curve(pts, 'lns', 2); p.curve(pts.slice(0, Math.max(2, k / 5 | 0)), 'lna'); } else p.curve(pts, 'lna');
      const j = k === null ? 1200 : k, x = p.X(j / 100) - (k === null ? 22 : 0), y = p.Y(o[j]) - 5; p.g.append(s('g', { transform: `translate(${x.toFixed(1)},${y.toFixed(1)})` }, line(-20, -8, 20, -8, 'ln lnb'), line(-20, -8, -20, -14, 'ln lnb'), line(20, -8, 20, -14, 'ln lnb'), line(-31, -15, -9, -15, 'ln lnb'), line(9, -15, 31, -15, 'ln lnb'), s('rect', { x: -9, y: -12, width: 18, height: 12, rx: 4, class: 'fb' })));
      const sg = v => (v > .0049 ? '' : v < -.0049 ? '+' : '') + (-v).toFixed(2).replace('-', '−').replace(/^−0\.00$/, '0.00') + ' m', key = P === 0 && I === 0 ? 'zero' : P * 5 <= 10 && I === 0 ? 'weak' : (.4 + D) * P <= I ? 'grow' : sw > .3 ? 'osc' : Math.abs(g6) < .05 ? 'nice' : I === 0 && P > 0 && Math.abs(g6 - 10 / P) < .1 ? 'low' : 'slow';
      view.replaceChildren(h('div', { class: 'read' }, rd(t('over'), Math.max(0, mx - 5).toFixed(2) + ' m'), rd(t('swing'), sw.toFixed(2) + ' m', sw > .3 ? 'ng' : ''), rd(t('gap'), sg(g6), Math.abs(g6) < .05 ? 'ok' : ''), ...(W ? [rd(t('last'), sg(g12), Math.abs(g12) < .05 ? 'ok' : '')] : [])), p.g, h('p', { class: 'msg', 'aria-live': 'polite' }, t(key)));
      if (!u) return; if (P >= 3 && !I && !D && sw > .3) api.done(0); if (P >= 3 && !I && D && sw < .1 && g6 > .05) api.done(1); if (I && sw < .1 && Math.abs(g6) < .05) { api.done(2); if (W && Math.abs(g12) < .05) api.done(3); }
    }
    draw();
  });

  add('shower', (el, t, api) => {
    let L = 2, K = .5, u = false; const view = h('div');
    const run = () => { const dt = .05, n = Math.round(L / dt), tap = [], out = []; let c = 20; for (let i = 0; i <= 1200; i++) { tap.push(c); const y = i - n >= 0 ? tap[i - n] : 20; out.push(y); c = Math.max(10, Math.min(75, c + K * (40 - y) * dt)); } return { tap, out, dt }; };
    el.append(slider(t('lag'), 0, 6, .5, L, v => t('lagv', { n: v.toFixed(1) }), v => { L = v; u = true; draw(); }).el, slider(t('k'), .05, 1, .05, K, v => v.toFixed(2), v => { K = v; u = true; draw(); }).el, view);
    function draw() {
      const r = run(), q = K * L, st = q <= 1 / Math.E ? 'calm' : q < Math.PI / 2 ? 'wave' : 'wild', p = plot(t, 720, 290, 60, 10, 75, [0, 10, 20, 30, 40, 50, 60], [20, 40, 60], v => v + t('sec')), c = a => a.map((y, i) => [i * r.dt, y]).filter((_, i) => i % 4 === 0);
      p.g.append(line(p.L, p.Y(40), p.R, p.Y(40), 'ln lng dash')); p.curve(c(r.tap), 'lnb', 2); p.curve(c(r.out), 'lna');
      const key = (c, l) => h('span', { style: 'display:inline-flex;align-items:center;gap:6px;margin-right:14px' }, h('i', { style: `width:22px;height:4px;border-radius:2px;background:var(${c})` }), l);
      view.replaceChildren(h('div', { class: 'read' }, rd(t('prod'), q.toFixed(2), st === 'wild' ? 'ng' : st === 'calm' ? 'ok' : '')), p.g, h('p', { class: 'lbl' }, key('--blue', t('tap')), key('--acc', t('out')), key('--ok', t('goal'))), h('p', { class: 'msg', 'aria-live': 'polite' }, t(st)));
      if (!u) return; if (L === 0 && K === 1) api.done(0); if (L === 4 && st === 'wild') api.done(1); if (L === 4 && st === 'calm') api.done(2);
    }
    draw();
  });
})();
