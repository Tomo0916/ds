/* 技術の紹介「電池と充電」 */
(() => {
  const { add, h, s, svg, txt, line, path, box, slider, pick, btn } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = (m, c) => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.4em' }, c ? h('b', { class: c }, m) : m), row = (l, ...x) => h('div', { class: 'row' }, h('span', { class: 'lbl' }, l), ...x);
  /* 残り（0〜1）と、静かなときの電圧 */
  const TB = [[0, 3.3], [.05, 3.5], [.1, 3.6], [.2, 3.7], [.3, 3.75], [.4, 3.79], [.5, 3.83], [.6, 3.9], [.7, 3.97], [.8, 4.05], [.9, 4.12], [1, 4.2]];
  const itp = (T, x, a, b) => { if (x <= T[0][a]) return T[0][b]; for (let i = 1; i < T.length; i++) if (x <= T[i][a]) return T[i - 1][b] + (x - T[i - 1][a]) / (T[i][a] - T[i - 1][a]) * (T[i][b] - T[i - 1][b]); return T[T.length - 1][b]; }, ocv = x => itp(TB, x, 0, 1), soc = v => itp(TB, v, 1, 0);
  const curve = (g, P, c, w) => { const p = path('M' + P.map(q => q.map(z => z.toFixed(1)).join(' ')).join('L'), 'ln ' + c); p.style.strokeWidth = w || 2.5; p.style.fill = 'none'; g.append(p); };

  add('cccv', (el, t, api) => {
    const R = .25, PW = [10, 20, 40], sim = c => { const A = []; let x = 0; for (let m = 0; m <= 180; m++) { const i = Math.max(0, Math.min(c, (4.2 - ocv(x)) / R)), end = i < .05; A.push({ x, i: end ? 0 : i, v: end ? ocv(x) : ocv(x) + i * R, cv: i < c - 1e-9, end }); if (!end) x = Math.min(1, x + i / 60); } return A; }, S = [.5, 1, 2].map(sim), ta = (A, f) => A.findIndex(f); let w = 1, m = 10; const view = h('div');
    el.append(row(t('w'), pick(PW.map((_, i) => [i, t('w' + i)]), w, v => { w = +v; draw(1); }).el), slider(t('t'), 0, 180, 1, m, v => t('min', { n: v }), v => { m = +v; draw(1); }).el, view);
    function draw(u) {
      const A = S[w], q = A[m], g = svg(480, 340, { 'aria-label': t('aria') }), X = k => 52 + k / 180 * 416, F = [['v', 'lv', 24, 3.2, 4.4, 'lna', a => a.v, t('vv', { n: '' })], ['p', 'lp', 130, 0, 44, 'lnb', a => a.i * 20, ''], ['s', 'ls', 236, 0, 1.08, 'lng', a => a.x, '']], tk = [[3.4, 3.8, 4.2], [0, 20, 40], [0, .5, 1]];
      F.forEach(([, l, y0, lo, hi, c, f], j) => { const Y = v => y0 + 74 - (v - lo) / (hi - lo) * 66; tk[j].forEach(v => { g.append(line(52, Y(v), 468, Y(v), 'lns'), txt(46, Y(v) + 4, j === 0 ? v.toFixed(1) : j === 1 ? v + 'W' : Math.round(v * 100) + '%', 'e s mono')); }); g.append(txt(52, y0 - 4, t(l), 's')); if (!j) { const d = line(52, Y(4.2), 468, Y(4.2), 'lnr dash'); g.append(d, txt(468, Y(4.2) - 5, t('top'), 'e s')); } curve(g, A.map((a, k) => [X(k), Y(f(a))]), c); g.append(s('circle', { cx: X(m), cy: Y(f(q)), r: 5, class: ['fa', 'fb', 'fg'][j] })); });
      g.append(line(X(m), 20, X(m), 310, 'lns')); [0, 30, 60, 90, 120, 150, 180].forEach(k => g.append(txt(X(k), 324, k, 'm s mono'))); g.append(txt(468, 338, t('xax'), 'e s'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('v'), t('vv', { n: q.v.toFixed(2) })), rd(t('p'), t('pw', { n: Math.round(q.i * 20) })), rd(t('s'), t('pc', { n: Math.round(q.x * 100) })), rd(t('t80'), t('min', { n: ta(A, a => a.x >= .8) })), rd(t('t100'), t('min', { n: ta(A, a => a.end) }))), msg(t(q.end ? 's2' : q.cv ? 's1' : 's0'))); if (!u) return; if (w === 1 && q.cv && !q.end) api.done(0); if (w === 2) api.done(1);
    }
    draw();
  });

  add('fuelgauge', (el, t, api) => {
    /* 5分きざみで3日。強さは「1時間で満タンぶん」を1とする */
    const N = 864, D = 1 / 12, R = .3, T = []; let x = .92, c = x, rest = 0, est = x; const seen = new Set(); let m = 0;
    for (let k = 0; k < N; k++) { const H = (k * D + 7) % 24, chg = H >= 2 && H < 5.2, game = (H >= 12.3 && H < 12.8) || (H >= 18 && H < 18.6) || (H >= 21 && H < 21.8), slp = (H >= 0 && H < 2) || (H >= 5.2 && H < 7); const i = chg ? (x < .92 ? .3 : 0) : game ? -.22 : slp ? -.006 : -.018; x = Math.max(.02, x + i * D); const rd2 = i * (i > 0 ? 1.02 : .99); c += rd2 * D; est += rd2 * D; rest = Math.abs(i) < .02 ? rest + 1 : 0; const V = ocv(x) + i * R; if (rest > 9) est += (soc(V) - est) * .5; T.push([x, soc(V), Math.min(1, c), est, k, game]); }
    const view = h('div'); el.append(row(t('m'), pick([0, 1, 2].map(i => [i, t('m' + i)]), m, v => { m = +v; draw(1); }).el), view);
    function draw(u) {
      const g = svg(480, 240, { 'aria-label': t('aria') }), X = k => 40 + k / N * 430, Y = v => 206 - v * 180; [0, .5, 1].forEach(v => g.append(line(40, Y(v), 470, Y(v), 'lns'), txt(34, Y(v) + 4, Math.round(v * 100) + '%', 'e s mono'))); [0, 1, 2].forEach(d => { const a = X(d * 288); g.append(txt(X(d * 288 + 144), 228, t('x' + d), 'm s')); if (d) g.append(line(a, 20, a, 212, 'ln dash')); }); curve(g, T.map(q => [X(q[4]), Y(q[0])]), 'ln', 5); g.lastChild.style.opacity = .55; curve(g, T.map(q => [X(q[4]), Y(q[m + 1])]), 'lna', 2.2);
      const E = T.map(q => Math.abs(q[m + 1] - q[0]) * 100), w = Math.max(...E); view.replaceChildren(g, h('div', { class: 'row' }, h('span', { class: 'lbl' }, '■ ' + t('real')), h('span', { style: 'color:var(--acctext)' }, '■ ' + t('est'))), h('div', { class: 'read' }, rd(t('worst'), t('pt', { n: Math.round(w) }), w < 6 ? 'ok' : 'ng'), rd(t('end'), t('pt', { n: Math.round(E[N - 1]) }), E[N - 1] < 4 ? 'ok' : 'ng')), msg(t('s' + m))); if (!u) return; seen.add(m); if (m === 0) api.done(0); if (seen.has(1) && seen.has(2)) { api.done(0); api.done(1); }
    }
    draw();
  });

  add('coldcell', (el, t, api) => {
    let x = 30, T = 25, a = 0, l = 0, fell = null; const CUT = 3.2, view = h('div'), Z = (q, l2) => .15 * (a ? 1.6 : 1) * (1 + (25 - Math.min(25, T)) / 25) * (1 + .5 * Math.max(0, .25 - q) / .25) * (l2 ? .35 : 1.05), V = (q, l2) => ocv(q) - Z(q, l2);
    el.append(slider(t('s'), 1, 100, 1, x, v => t('pc', { n: v }), v => { x = +v; draw(1); }).el, slider(t('t'), -10, 30, 1, T, v => t('deg', { n: v }), v => { T = +v; draw(1); }).el, row(t('a'), pick([0, 1].map(i => [i, t('a' + i)]), a, v => { a = +v; draw(1); }).el), row(t('l'), pick([0, 1].map(i => [i, t('l' + i)]), l, v => { l = +v; draw(1); }).el), view);
    function draw(u) {
      const g = svg(480, 240, { 'aria-label': t('aria') }), X = q => 44 + q * 426, Y = v => 200 - (v - 2.6) / 1.7 * 180, P = [...Array(101)].map((_, i) => i / 100); [3, 3.5, 4].forEach(v => g.append(line(44, Y(v), 470, Y(v), 'lns'), txt(38, Y(v) + 4, v.toFixed(1), 'e s mono'))); [0, 20, 40, 60, 80, 100].forEach(v => g.append(txt(X(v / 100), 217, v, 'm s mono'))); g.append(txt(470, 234, t('xax'), 'e s'));
      curve(g, P.map(q => [X(q), Y(ocv(q))]), 'ln', 3); g.lastChild.style.opacity = .6; curve(g, P.filter(q => V(q, l) > 2.62).map(q => [X(q), Y(V(q, l))]), 'lna', 3); g.append(line(44, Y(CUT), 470, Y(CUT), 'lnr'), txt(470, Y(CUT) + 16, t('cut'), 'e s')); const v = V(x / 100, l), off = v < CUT; g.append(line(X(x / 100), Y(ocv(x / 100)), X(x / 100), Math.min(204, Y(v)), 'dash ln'), s('circle', { cx: X(x / 100), cy: Math.min(204, Y(v)), r: 8, class: off ? 'fr' : 'fg', style: 'stroke:var(--card);stroke-width:2' }));
      const d = P.filter(q => V(q, l) < CUT).pop(); view.replaceChildren(g, h('div', { class: 'read' }, rd(t('v'), t('vv', { n: v.toFixed(2) }), off ? 'ng' : 'ok'), rd(t('off'), d > .03 ? t('pc', { n: Math.round(d * 100) }) : t('none'))), msg(t(off ? 's1' : 's0'), off ? 'ng' : '')); if (!u) return; const k = [x, T, a].join(); if (off && x >= 20) { api.done(0); fell = k; } if (!off && fell === k) api.done(1);
    }
    draw();
  });

  add('pdtalk', (el, t, api) => {
    const CH = [[[5, 3], [9, 2.2]], [[5, 3], [9, 3], [15, 3], [20, 3.25]], [[5, 3], [9, 3], [15, 3], [20, 5]]]; let c = 0, k = 0, d = 0, n = 0; const view = h('div'), ch = f => v => { f(+v); n = 0; draw(); };
    el.append(row(t('c'), pick([0, 1, 2].map(i => [i, t('c' + i)]), c, ch(v => { c = v; })).el), row(t('k'), pick([0, 1].map(i => [i, t('k' + i)]), k, ch(v => { k = v; })).el), row(t('d'), pick([0, 1].map(i => [i, t('d' + i)]), d, ch(v => { d = v; })).el), view);
    function draw(u) {
      const cap = k ? 5 : 3, O = CH[c].map(([v, a]) => [v, Math.min(a, cap)]), P = O.filter(o => o[0] <= (d ? 20 : 9)).reduce((a, b) => b[0] * b[1] > a[0] * a[1] ? b : a), W = Math.round(P[0] * P[1]), vt = o => t('volt', { v: o[0], a: o[1] }), M = [[0, 2, t('m0')], [0, 1, t('m1')], [1, 0, t('m2', { n: cap })], [0, 2, t('m3', { x: O.map(o => o[0] + 'V').join('・') + `（${O[O.length - 1][1]}A）` })], [2, 0, t('m4', { x: vt(P) })], [0, 2, t('m5')], [0, 2, t('m6')]], XX = [70, 240, 410], g = svg(480, 366, { 'aria-label': t('aria') });
      [['src', 0], ['cab', 1], ['snk', 2]].forEach(([w, i]) => g.append(box(XX[i] - 58, 6, 116, 30, 'bx' + (i === 1 ? '' : i ? 'b' : 'a')), txt(XX[i], 27, t(w), 'm s'), line(XX[i], 36, XX[i], 360, 'lns')));
      M.slice(0, n).forEach(([a, b, w], i) => { const y = 74 + i * 46, p = XX[a], q = XX[b], z = Math.sign(q - p), last = i === n - 1; g.append(line(p, y, q - z * 8, y, last ? 'lna' : 'ln'), s('path', { d: `M${q} ${y}l${-z * 10} -5v10z`, class: last ? 'fa' : 'fs' }), txt((p + q) / 2, y - 7, w, 'm s')); const T = g.lastChild; T.style.paintOrder = 'stroke'; T.style.stroke = 'var(--card)'; T.style.strokeWidth = '5px'; });
      const end = n >= M.length, mx = CH[c].reduce((a, b) => Math.max(a, b[0] * b[1]), 0), go = btn(t('go'), () => { n++; draw(1); }, 'primary'); go.disabled = end; const need = d ? 100 : 27, thin = c === 2 && d && !k; view.replaceChildren(g, h('div', { class: 'row' }, go, btn(t('re'), () => { n = 0; draw(); }, 'sm')), h('div', { class: 'read' }, rd(t('w'), end ? t('ww', { n: W }) : '－')), msg(!n ? t('s0') : !end ? t('s1') : t(thin ? 's3' : W < need * .8 ? 's4' : 's2', { n: W }), end ? 'ok' : '')); if (!u || !end) return; api.done(0); if (thin) api.done(1); if (W === 100) api.done(2);
    }
    draw();
  });
})();
