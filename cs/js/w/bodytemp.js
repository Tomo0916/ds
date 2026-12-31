/* 技術の紹介「体温計：30秒で、10分後を予想する」 */
(() => {
  const { add, h, s, svg, txt, line, path, slider, pick, btn, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.4em' }, m);
  const curve = q => x => q.Te - (q.Te - q.T0) * (q.a * Math.exp(-x / q.t1) + (1 - q.a) * Math.exp(-x / q.t2)), dg = v => v.toFixed(2) + '℃';
  const three = (f, x, w) => { const a = f(x - 2 * w), b = f(x - w), c = f(x), r = (c - b) / (b - a); return r >= .995 || r <= 0 ? null : c + (c - b) * r / (1 - r); };
  /* 200人分の測り終えた記録から、「今の温度と上がり方 → 10分後」を最小二乗法で学ぶ */
  const pop = (seed, n) => { const r = rng(seed), nr = () => (r() + r() + r() + r() - 2) * 1.73; return Array.from({ length: n }, () => ({ Te: 36.7 + nr() * .5, T0: 26 + nr() * 2, a: Math.min(.95, .86 + nr() * .012), t1: 9 + nr() * 1.3, t2: 130 + nr() * 22 })); };
  const feat = (f, x) => { const w = x / 4; return [1, f(x) - 35, f(x) - f(x - w), f(x - w) - f(x - 2 * w), f(x - 2 * w) - f(x - 3 * w)]; };
  function learn(L, x) { const A = Array.from({ length: 5 }, () => [0, 0, 0, 0, 0, 0]); L.forEach(q => { const f = curve(q), v = feat(f, x), y = f(600) - f(x); for (let i = 0; i < 5; i++) { for (let j = 0; j < 5; j++) A[i][j] += v[i] * v[j]; A[i][5] += v[i] * y; } }); for (let i = 0; i < 5; i++) A[i][i] += 1e-7; for (let i = 0; i < 5; i++) { let p = i; for (let k = i + 1; k < 5; k++) if (Math.abs(A[k][i]) > Math.abs(A[p][i])) p = k; [A[i], A[p]] = [A[p], A[i]]; for (let k = 0; k < 5; k++) if (k !== i) { const m = A[k][i] / A[i][i]; for (let j = i; j < 6; j++) A[k][j] -= m * A[i][j]; } } const W = A.map((r, i) => r[5] / r[i]); return f => f(x) + feat(f, x).reduce((q, v, i) => q + v * W[i], 0); }
  const TR = pop(11, 200), TE = pop(77, 200), rms = L => Math.sqrt(L.reduce((a, b) => a + b * b, 0) / L.length);

  add('thcurve', (el, t, api) => {
    let x = 30, m = 'mata', u = 0; const Q = { Te: 36.8, T0: 25, a: .86, t1: 9, t2: 130 }, f = curve(Q), view = h('div'); el.append(slider(t('jikan'), 15, 600, 5, x, v => t('byo', { n: v }), v => { x = +v; u = 1; draw(); }).el, h('div', { class: 'row' }, pick(['mata', 'mittu', 'kata'].map(k => [k, t(k)]), m, v => { m = v; u = 1; draw(); }).el), view);
    function draw() {
      const now = f(x), goal = f(600), w = x / 4, pr = m === 'mittu' ? three(f, x, w) : m === 'kata' ? learn(TR, x)(f) : now, v = pr == null ? now : pr, g = svg(480, 220, { 'data-fit': 1, 'aria-label': t('aria') }), X = q => 40 + q * .715, Y = q => 186 - (q - 32) * 32; [32, 33, 34, 35, 36, 37].forEach(q => g.append(line(40, Y(q), 470, Y(q), 'lns', { 'stroke-width': .7 }), txt(36, Y(q) + 4, String(q), 'e s'))); [0, 120, 240, 360, 480, 600].forEach(q => g.append(txt(X(q), 204, q ? t('fun', { n: q / 60 }) : '0', q === 600 ? 'e s' : 'm s'))); let d = '', d2 = '', st = 0; for (let q = 0; q <= 600; q += 2) { const y = f(q); if (y < 32) continue; const c = (st ? 'L' : 'M') + X(q).toFixed(1) + ' ' + Y(y).toFixed(1); st = 1; if (q <= x) d += c; d2 += c; } g.append(path(d2, 'dash', {}), path(d, 'lna', { style: 'fill:none;stroke-width:3' })); if (m !== 'mata') { g.append(line(X(x), Y(v), 470, Y(v), 'lnb', { 'stroke-width': 3 })); if (m === 'mittu') [x - 2 * w, x - w, x].forEach(q => { if (f(q) >= 32) g.append(s('circle', { cx: X(q), cy: Y(f(q)), r: 5, class: 'fb' })); }); } g.append(s('circle', { cx: X(x), cy: Y(now), r: 6, class: 'fa' }));
      const er = v - goal, ok = Math.abs(er) <= .1; view.replaceChildren(g, h('div', { class: 'read' }, rd(t('ima'), dg(now)), rd(t('hyoji'), dg(v), ok ? 'ok' : 'bad'), rd(t('sa'), (er > 0 ? '+' : '') + (Math.abs(er) < .005 ? 0 : er).toFixed(2) + '℃')), msg(t(m === 'mata' ? ok ? 's_mata1' : 's_mata0' : m === 'mittu' ? ok ? 's_mittu1' : 's_mittu0' : 's_kata'))); view.dataset.v = [x, m, now.toFixed(2), v.toFixed(2)].join(); if (!u) return; if (m === 'mata' && ok) api.done(0); if (m === 'kata' && ok && x <= 30) api.done(1);
    }
    draw();
  });

  add('therr', (el, t, api) => {
    let x = 20, u = 0; const view = h('div'); el.append(slider(t('jikan'), 10, 180, 5, x, v => t('byo', { n: v }), v => { x = +v; u = 1; draw(); }).el, view);
    function draw() {
      const L = learn(TR, x), er = { mata: [], mittu: [], kata: [] }; TE.forEach(q => { const f = curve(q), y = f(600), c = three(f, x, x / 4); er.mata.push(f(x) - y); er.mittu.push((c == null ? f(x) : c) - y); er.kata.push(L(f) - y); }); const g = svg(480, 196, { 'data-fit': 1, 'aria-label': t('aria') }), X = v => 300 + Math.max(-2.05, Math.min(.75, v)) * 122; [-2, -1.5, -1, -.5, 0, .5].forEach(v => g.append(line(X(v), 14, X(v), 170, v ? 'lns' : 'ln', { 'stroke-width': v ? .8 : 2 }), txt(X(v), 188, v ? (v > 0 ? '+' : '') + v : '0', 'm s'))); const R = rng(4); ['mata', 'mittu', 'kata'].forEach((k, i) => { er[k].forEach(v => g.append(s('circle', { cx: X(v), cy: 32 + i * 52 + (R() - .5) * 26, r: 2.4, class: ['fs', 'fb', 'fa'][i], opacity: .7 }))); g.append(txt(472, 24 + i * 52, t(k), 'e s hl')); });
      const E = Object.fromEntries(Object.entries(er).map(([k, v]) => [k, rms(v)])); view.replaceChildren(g, h('div', { class: 'read' }, ...['mata', 'mittu', 'kata'].map(k => rd(t(k), '±' + dg(E[k]), E[k] < .1 ? 'ok' : E[k] > .5 ? 'bad' : ''))), msg(t(E.kata < .1 ? 's_yoi' : 's_mada'))); view.dataset.v = [x, ...Object.values(E).map(v => v.toFixed(3))].join(); if (!u) return; if (E.kata < .1) api.done(0); if (E.mittu < .2) api.done(1);
    }
    draw();
  });

  add('thhitai', (el, t, api) => {
    let a = 0, m = 0, u = 0; const view = h('div'); el.append(slider(t('soto'), -5, 38, 1, a, v => v + '℃', v => { a = +v; u = 1; draw(); }).el, slider(t('yasumu'), 0, 15, 1, m, v => t('fun', { n: v }), v => { m = +v; u = 1; draw(); }).el, view);
    function draw() {
      const skin = x => 34 + (x - 22) * .16, s0 = skin(a), s1 = skin(22), now = x => s1 + (s0 - s1) * Math.exp(-x / 3.6), body = 36.6, conv = v => v + (body - s1), rd1 = conv(now(m)), er = rd1 - body, g = svg(480, 186, { 'data-fit': 1, 'aria-label': t('aria') }), X = v => 40 + v * 28, Y = v => 156 - (v - 29.5) * 15; [30, 32, 34, 36, 38].forEach(v => g.append(line(40, Y(v), 470, Y(v), 'lns', { 'stroke-width': .7 }), txt(36, Y(v) + 4, String(v), 'e s'))); [0, 5, 10, 15].forEach(v => g.append(txt(X(v), 178, t('fun', { n: v }), 'm s'))); const pl = (fn, c) => path('M' + Array.from({ length: 61 }, (_, i) => X(i / 4).toFixed(1) + ' ' + Y(fn(i / 4)).toFixed(1)).join('L'), c, { style: 'fill:none;stroke-width:3' }); g.append(line(40, Y(body), 460, Y(body), 'dash'), txt(464, Y(body) - 6, t('hontou'), 'e s'), pl(now, 'lnb'), pl(v => conv(now(v)), 'lna'), s('circle', { cx: X(m), cy: Y(rd1), r: 6, class: 'fa' }), s('circle', { cx: X(m), cy: Y(now(m)), r: 6, class: 'fb' }));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('hifu'), dg(now(m))), rd(t('hyoji'), dg(rd1), Math.abs(er) <= .2 ? 'ok' : 'bad')), msg(t(Math.abs(er) <= .2 ? 's_ok' : er < 0 ? 's_hikui' : 's_takai'))); view.dataset.v = [a, m, rd1.toFixed(2)].join(); if (!u) return; if (a <= 5 && Math.abs(er) <= .2) api.done(0); if (er > .5) api.done(1);
    }
    draw();
  });
})();
