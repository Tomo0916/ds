/* 講座「点と点の、あいだを埋める」 */
(() => {
  const { add, h, s, svg, txt, line, slider, pick } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = (m, c) => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.4em' }, c ? h('b', { class: c }, m) : m);
  const lin = (X, Y) => x => { let i = 0; while (i < X.length - 2 && x > X[i + 1]) i++; return Y[i] + (Y[i + 1] - Y[i]) * (x - X[i]) / (X[i + 1] - X[i]); };
  const poly = (X, Y) => x => X.reduce((a, xi, i) => a + X.reduce((p, xj, j) => j === i ? p : p * (x - xj) / (xi - xj), Y[i]), 0);
  /* 自然3次スプライン：M は各点の曲がり */
  const spl = (X, Y) => { const n = X.length, a = Array(n).fill(0), b = Array(n).fill(1), c = Array(n).fill(0), d = Array(n).fill(0), M = Array(n).fill(0); for (let i = 1; i < n - 1; i++) { const h0 = X[i] - X[i - 1], h1 = X[i + 1] - X[i]; a[i] = h0; b[i] = 2 * (h0 + h1); c[i] = h1; d[i] = 6 * ((Y[i + 1] - Y[i]) / h1 - (Y[i] - Y[i - 1]) / h0); } for (let i = 1; i < n; i++) { const w = a[i] / b[i - 1]; b[i] -= w * c[i - 1]; d[i] -= w * d[i - 1]; } for (let i = n - 1; i >= 0; i--) M[i] = (d[i] - (i < n - 1 ? c[i] * M[i + 1] : 0)) / b[i]; return x => { let i = 0; while (i < n - 2 && x > X[i + 1]) i++; const H = X[i + 1] - X[i], p = (X[i + 1] - x) / H, q = 1 - p; return p * Y[i] + q * Y[i + 1] + ((p ** 3 - p) * M[i] + (q ** 3 - q) * M[i + 1]) * H * H / 6; }; };
  const herm = (X, Y, m) => x => { let i = 0; while (i < X.length - 2 && x > X[i + 1]) i++; const H = X[i + 1] - X[i], u = (x - X[i]) / H; return (2 * u ** 3 - 3 * u * u + 1) * Y[i] + (u ** 3 - 2 * u * u + u) * H * m[i] + (3 * u * u - 2 * u ** 3) * Y[i + 1] + (u ** 3 - u * u) * H * m[i + 1]; };

  add('wiggle', (el, t, api) => {
    let n = 5, k = 'p', seen = {}; const F = { p: poly, l: lin, s: spl }, f = x => 1 / (1 + 25 * x * x), view = h('div'); el.append(slider(t('n'), 5, 21, 2, n, v => t('ko', { n: v }), v => { n = +v; draw(1); }).el, h('div', { class: 'row' }, pick([['p', t('mp')], ['l', t('ml')], ['s', t('ms')]], k, v => { k = v; draw(1); }).el), view);
    function draw(u) {
      const X = [...Array(n)].map((_, i) => -1 + 2 * i / (n - 1)), Y = X.map(f), c = F[k](X, Y), L = [...Array(401)].map((_, i) => -1 + i / 200), e = Math.max(...L.map(x => Math.abs(c(x) - f(x)))), g = svg(480, 210, { 'data-fit': 1, 'aria-label': t('aria', { e: e.toFixed(2) }) }), PX = x => 240 + x * 215, PY = y => 150 - Math.max(-.42, Math.min(1.3, y)) * 104, pth = (q, cl, w, D) => s('path', { d: 'M' + L.map(x => `${PX(x).toFixed(1)} ${PY(q(x)).toFixed(1)}`).join('L'), class: 'ln ' + cl, style: `fill:none;stroke-width:${w}${D ? ';stroke-dasharray:4 5' : ''}` });
      g.append(line(20, 150, 460, 150, 'ln'), pth(f, 'lng', 2.5, 1), pth(c, 'lna', 3)); X.forEach((x, i) => g.append(s('circle', { cx: PX(x), cy: PY(Y[i]), r: 4.5, class: 'fb' }))); g.append(txt(20, 206, t('lg'), 's')); view.replaceChildren(g, h('div', { class: 'read' }, rd(t('er'), e.toFixed(e < .01 ? 4 : 2), e > .5 ? 'ng' : e < .03 ? 'ok' : '')), msg(t(k === 'p' ? (e > 1 ? 's1' : 's0') : k === 'l' ? 's2' : e < .03 ? 's4' : 's3'), k === 'p' && e > 1 ? 'ng' : k === 's' && e < .03 ? 'ok' : '')); if (!u) return; if (k === 'p') { if (n <= 5) seen.a = 1; if (e > 5) api.done(0); } if (k === 's' && e < .01) api.done(1);
    }
    draw();
  });

  add('onepull', (el, t, api) => {
    let v0 = 0, k = 'p'; const X = [0, 1, 2, 3, 4, 5, 6, 7, 8], B = [2, 2.6, 2.2, 1.7, 2, 2.5, 2.3, 1.8, 2.1], view = h('div'); el.append(slider(t('v'), -10, 10, 1, 0, v => (v > 0 ? '+' : '') + (v / 10).toFixed(1), v => { v0 = +v / 10; draw(1); }).el, h('div', { class: 'row' }, pick([['p', t('mp')], ['s', t('ms')]], k, v => { k = v; draw(1); }).el), view);
    function draw(u) {
      const F = k === 'p' ? poly : spl, Y = B.map((y, i) => y + (i === 4 ? v0 : 0)), a = F(X, B), c = F(X, Y), L = [...Array(161)].map((_, i) => i / 20), far = Math.max(...L.filter(x => x <= 1.5 || x >= 6.5).map(x => Math.abs(c(x) - a(x)))), g = svg(480, 210, { 'data-fit': 1, 'aria-label': t('aria', { n: far.toFixed(2) }) }), PX = x => 20 + x * 55, PY = y => 176 - Math.max(-.2, Math.min(4.4, y)) * 37, pth = (q, cl, w, D) => s('path', { d: 'M' + L.map(x => `${PX(x).toFixed(1)} ${PY(q(x)).toFixed(1)}`).join('L'), class: 'ln ' + cl, style: `fill:none;stroke-width:${w}${D ? ';stroke-dasharray:4 5' : ''}` });
      g.append(...[0, 6.5].map(q => s('rect', { x: PX(q), y: 6, width: PX(1.5) - PX(0), height: 176, class: 'bxs', style: 'stroke:none;opacity:.6' })), pth(a, 'ln', 1.8, 1), pth(c, 'lna', 3)); X.forEach((x, i) => g.append(s('circle', { cx: PX(x), cy: PY(Y[i]), r: i === 4 ? 8 : 4.5, class: i === 4 ? 'fr' : 'fb' }))); g.append(txt(PX(.75), 20, t('far'), 'm s'), txt(PX(7.25), 20, t('far'), 'm s'), txt(20, 204, t('lg'), 's')); view.replaceChildren(g, h('div', { class: 'read' }, rd(t('ch'), far.toFixed(2), far > .5 ? 'ng' : v0 && far < .05 ? 'ok' : '')), msg(t(!v0 ? 's0' : k === 'p' ? 's1' : 's2'), v0 ? k === 'p' ? 'ng' : 'ok' : '')); if (!u) return; if (k === 'p' && far > 1) api.done(0); if (k === 's' && Math.abs(v0) >= .8) api.done(1);
    }
    draw();
  });

  add('keyball', (el, t, api) => {
    /* 決め手のコマ：時刻と高さ。床は0 */
    const X = [0, 1, 2, 3, 4, 5], Y = [3, 3, 0, 0, 1.6, 1.6]; let k = 'l', T = 12; const sec = X.map((_, i) => i < 5 ? Y[i + 1] - Y[i] : 0), cm = X.map((_, i) => i === 0 || i === 5 ? 0 : (Y[i + 1] - Y[i - 1]) / 2), mm = X.map((_, i) => i === 0 || i === 5 || sec[i - 1] * sec[i] <= 0 ? 0 : 2 / (1 / sec[i - 1] + 1 / sec[i])), F = { l: lin(X, Y), c: herm(X, Y, cm), m: herm(X, Y, mm) }, view = h('div'); el.append(h('div', { class: 'row' }, pick([['l', t('ml')], ['c', t('mc')], ['m', t('mm')]], k, v => { k = v; draw(1); }).el), slider(t('tm'), 0, 50, 1, T, v => (v / 10).toFixed(1) + t('byo'), v => { T = +v; draw(1); }).el, view);
    function draw(u) {
      const f = F[k], x = T / 10, y = f(x), L = [...Array(201)].map((_, i) => i / 40), lo = Math.min(...L.map(f)), g = svg(480, 210, { 'data-fit': 1, 'aria-label': t('aria', { y: y.toFixed(1) }) }), PX = q => 20 + q * 62, PY = q => 158 - q * 42; g.append(line(20, PY(0), 340, PY(0), 'ln'), s('rect', { x: 372, y: PY(0), width: 96, height: 14, class: 'bxs' }), txt(420, PY(0) + 32, t('fl'), 'm s'), s('path', { d: 'M' + L.map(q => `${PX(q).toFixed(1)} ${PY(f(q)).toFixed(1)}`).join('L'), class: 'ln lna', style: 'fill:none;stroke-width:3' })); X.forEach((q, i) => g.append(s('circle', { cx: PX(q), cy: PY(Y[i]), r: 5.5, class: 'fb' }))); g.append(s('line', { x1: PX(x), y1: 14, x2: PX(x), y2: 186, class: 'ln dash', opacity: .6 }), s('circle', { cx: PX(x), cy: PY(y), r: 6, class: y < -.02 ? 'fr' : 'fg' }), s('circle', { cx: 420, cy: PY(y) - 13, r: 13, class: y < -.02 ? 'fr' : 'fg' }), txt(20, 204, t('lg'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('hi'), y.toFixed(2) + ' m', y < -.02 ? 'ng' : ''), rd(t('lo'), lo.toFixed(2) + ' m', lo < -.02 ? 'ng' : 'ok')), msg(t(k === 'l' ? 's0' : k === 'm' ? 's3' : y < -.02 ? 's2' : 's1'), k === 'm' ? 'ok' : y < -.02 ? 'ng' : '')); if (!u) return; if (k === 'c' && y < -.02) api.done(0); if (k === 'm') api.done(1);
    }
    draw();
  });
})();
