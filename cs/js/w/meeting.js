/* 技術の紹介「ビデオ会議：ふつうに話せることの、むずかしさ」 */
(() => {
  const { add, h, s, svg, txt, line, slider, pick, btn, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = (m, c) => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.4em' }, c ? h('b', { class: c }, m) : m), row = (l, ...x) => h('div', { class: 'row' }, h('span', { class: 'lbl' }, l), ...x);
  const tick = (l, on, f) => h('label', { class: 'row', style: 'gap:10px;align-items:center;cursor:pointer' }, h('input', { type: 'checkbox', ...(on ? { checked: '' } : {}), onchange: e => f(e.target.checked) }), l);

  add('confroute', (el, t, api) => {
    let n = 4, m = 0, sm = false; const view = h('div'); el.append(slider(t('n'), 2, 16, 1, n, v => t('nin', { n: v }), v => { n = +v; draw(1); }).el, row(t('m'), pick([0, 1, 2].map(i => [i, t('m' + i)]), m, v => { m = +v; draw(1); }).el), view);
    function draw(u) {
      const S = m === 2 && sm, up = m === 0 ? 1.5 * (n - 1) : S ? 1.65 : 1.5, dn = m === 1 ? 1.5 : S ? 1.5 + .15 * (n - 2) : 1.5 * (n - 1), g = svg(480, 290, { 'aria-label': t('aria') }), P = i => { const a = -Math.PI / 2 + i / n * 2 * Math.PI; return [240 + 118 * Math.cos(a), 145 + 118 * Math.sin(a)]; };
      const ln = (a, b, c, w) => { const l = line(a[0], a[1], b[0], b[1], 'ln ' + c); l.style.strokeWidth = w; g.append(l); }; if (m === 0) { for (let i = 1; i < n; i++) for (let j = i + 1; j < n; j++) ln(P(i), P(j), 'lns', 1); for (let i = 1; i < n; i++) ln(P(0), P(i), 'lna', 3.5); } else for (let i = 0; i < n; i++) ln(P(i), [240, 145], i ? 'lns' : 'lna', i ? 2 : 4);
      if (m) g.append(s('rect', { x: 198, y: 126, width: 84, height: 38, rx: 9, class: 'bxa' }), txt(240, 150, t('srv'), 'm s b')); for (let i = 0; i < n; i++) { const [x, y] = P(i); g.append(s('circle', { cx: x, cy: y, r: 15, class: i ? 'bxb' : 'bxa', style: 'stroke-width:2.5' })); if (!i) g.append(txt(x, y + 5, t('me'), 'm s b')); }
      view.replaceChildren(m === 2 ? tick(t('sm'), sm, v => { sm = v; draw(1); }) : '', g, h('div', { class: 'read' }, rd(t('up'), t('mb', { n: up.toFixed(1) }), up > 10 ? 'ng' : up < 4 ? 'ok' : ''), rd(t('dn'), t('mb', { n: dn.toFixed(1) }), dn < 4 ? 'ok' : '')), h('p', {}, h('span', { class: 'lbl' }, t('sv') + '：'), t(`s${m}n`, { n })), msg(t(S ? 's3' : 's' + m))); if (!u) return; if (m === 0 && up > 10) api.done(0); if (n >= 10 && up < 4 && dn < 4 && m === 2) api.done(1);
    }
    draw();
  });

  add('jitterq', (el, t, api) => {
    let w = 0, b = 30; const N = 240, mk = k => { const r = rng(k ? 21 : 9), A = []; let q = 0; for (let i = 0; i < N; i++) { const e = -Math.log(1 - r()); q = k ? Math.max(0, q - 12 + (r() < .06 ? 60 + r() * 90 : 0)) : 0; A.push(20 + e * (k ? 12 : 5) + q + (!k && r() < .02 ? 25 * r() : 0)); } return A; }, D = [mk(0), mk(1)], view = h('div');
    el.append(row(t('w'), pick([0, 1].map(i => [i, t('w' + i)]), w, v => { w = +v; draw(1); }).el), slider(t('b'), 20, 300, 5, b, v => t('ms', { n: v }), v => { b = +v; draw(1); }).el, view);
    function draw(u) {
      const A = D[w], L = A.filter(v => v > b).length / N * 100, one = b + 60, g = svg(480, 236, { 'aria-label': t('aria') }), X = i => 44 + i / N * 430, Y = v => 206 - Math.min(300, v) / 300 * 180; [0, 100, 200, 300].forEach(v => g.append(line(44, Y(v), 474, Y(v), v ? 'lns' : 'ln'), txt(38, Y(v) + 5, v, 'e s mono')));
      A.forEach((v, i) => g.append(s('circle', { cx: X(i).toFixed(1), cy: Y(v).toFixed(1), r: 2.6, class: v > b ? 'fr' : 'fb' }))); const l = line(44, Y(b), 474, Y(b), 'ln lna'); l.style.strokeWidth = 3; g.append(l, txt(44, 14, t('yax'), 's'), txt(474, 230, t('xax'), 'e s'));
      const c = L > 3 ? 's0' : one <= 200 ? 's1' : w ? 's3' : 's2'; view.replaceChildren(g, h('div', { class: 'read' }, rd(t('lost'), t('pc', { n: L.toFixed(1) }), L > 3 ? 'ng' : 'ok'), rd(t('one'), t('ms', { n: one }), one <= 150 ? 'ok' : one > 250 ? 'ng' : '')), msg(t(c))); if (!u) return; if (!w && L <= 1 && one <= 150) api.done(0); if (w && L <= 3) api.done(1);
    }
    draw();
  });

  add('echolearn', (el, t, api) => {
    const T = 16, R0 = [0, 0, .75, .42, .1, -.18, .3, .16, .05, -.1, .12, .06, .02, -.04, .03, .01], R1 = [0, 0, 0, 0, .55, .3, -.12, .2, .24, .08, -.06, .1, .05, .02, 0, .02]; let H, W, both, det, st, r, broke; const view = h('div'), G = () => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r()), left = () => { let a = 0, b = 0; H.forEach((v, i) => { a += (v - W[i]) ** 2; b += v * v; }); return Math.sqrt(a / b) * 100; };
    el.append(view); const reset = () => { H = R0; W = Array(T).fill(0); both = det = false; st = 's0'; r = rng(3); broke = 0; draw(); };
    function talk() { const was = left(), x = Array(T).fill(0); if (!(both && det)) for (let k = 0; k < 100; k++) { x.pop(); x.unshift(G()); let y = 0, p = 0, e2 = 1e-6; for (let i = 0; i < T; i++) { y += H[i] * x[i]; p += W[i] * x[i]; e2 += x[i] * x[i]; } const e = y + (both ? G() * 1.6 : 0) - p; for (let i = 0; i < T; i++) W[i] += .12 * e * x[i] / e2; } const L = left(); st = both ? det ? 's5' : L > 12 ? 's3' : 's1' : L <= 5 ? 's2' : 's1'; draw(); if (!both && L <= 5) api.done(0); if (both && !det && was < 12 && L > 12) broke = 1; if (broke && both && det) api.done(1); }
    function draw() {
      const g = svg(480, 200, { 'aria-label': t('aria') }), X = i => 14 + i * 28.6, Y = v => 128 - v * 110, bar = (i, v, o, c) => { const y = Math.min(Y(0), Y(Math.max(-.6, Math.min(1.05, v)))), a = Math.abs(Y(Math.max(-.6, Math.min(1.05, v))) - Y(0)); g.append(s('rect', { x: X(i) + o, y, width: 11, height: Math.max(1, a), class: c })); }; H.forEach((v, i) => { bar(i, v, 0, 'fs'); bar(i, W[i], 12, 'fa'); }); g.append(line(8, Y(0), 474, Y(0), 'ln'), txt(474, 196, t('xax'), 'e s'));
      const L = left(); view.replaceChildren(h('div', { class: 'row' }, btn(t('go'), talk, 'primary'), btn(t('mv'), () => { H = H === R0 ? R1 : R0; st = 's4'; draw(); }), btn(t('re'), reset, 'sm')), tick(t('both'), both, v => { both = v; }), tick(t('det'), det, v => { det = v; }), g, h('div', { class: 'read' }, rd(t('left'), t('pc', { n: L.toFixed(1) }), L <= 5 ? 'ok' : L > 12 ? 'ng' : '')), msg(t(st), st === 's2' ? 'ok' : st === 's3' ? 'ng' : ''));
    }
    reset();
  });
})();
