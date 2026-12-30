/* 技術の紹介「量子コンピュータ」。振幅（実数だけ）を本当に計算する */
(() => {
  const { add, h, s, svg, txt, box, line, path, arrow, btn, slider } = window.CS;
  const R2 = Math.SQRT1_2, fx = v => (Math.abs(v) < 5e-4 ? 0 : v).toFixed(2).replace('-', '−');

  add('qubit', (el, t, api) => {
    let a, b, log, seen; const out = h('div'), msg = h('p', { class: 'msg', 'aria-live': 'polite' });
    const ops = { H: () => [(a + b) * R2, (a - b) * R2], X: () => [b, a], Z: () => [a, -b] };
    function init() { a = 1; b = 0; log = []; msg.className = 'msg'; msg.textContent = t('start'); draw(); }
    function op(k) { if (log.length >= 12) { msg.textContent = t('full'); return; } [a, b] = ops[k](); log.push(k); msg.className = 'msg'; msg.textContent = t('op' + k); draw(); }
    function meas() {
      const p = b * b; let one = 0; for (let i = 0; i < 100; i++) if (Math.random() < p) one++; msg.className = 'msg'; msg.textContent = t('res', { a: 100 - one, b: one }) + (p > .999 || p < .001 ? t('sure') : '');
      const l = log.join(''); if (l === 'H') api.done(0); if (l === 'HH' && p < .001) api.done(1); if (log.includes('Z') && log.length <= 4 && !log.includes('X') && p > .999) api.done(2);
    }
    function draw() {
      const g = svg(720, 270, { 'aria-label': t('aria', { a: fx(a), b: fx(b) }) }), X = 150, Y = 135, r = 100;
      g.append(s('circle', { cx: X, cy: Y, r, class: 'bxs' }), line(X - r, Y, X + r, Y, 'lns'), line(X, Y - r, X, Y + r, 'lns'), txt(X + r + 8, Y + 5, '0', 'mono b'), txt(X, Y - r - 8, '1', 'm mono b'), arrow(X, Y, X + a * r, Y - b * r, 'lna', 'fa'), line(X, Y, X + a * r, Y, 'lnb dash'), line(X + a * r, Y, X + a * r, Y - b * r, 'lng dash'));
      g.append(txt(330, 40, t('amp'), 's'), txt(330, 70, t('a0', { v: fx(a) }), 'mono'), txt(330, 96, t('a1', { v: fx(b) }), 'mono'), txt(330, 140, t('prob'), 's'));
      [[a, 0], [b, 1]].forEach(([v, k]) => { const y = 152 + k * 34, p = v * v; g.append(txt(342, y + 18, k, 'm mono b'), box(360, y, 280, 24, 'bxs', 4)); if (p > .002) g.append(box(360, y, 280 * p, 24, k ? 'bxg' : 'bxb', 4)); g.append(txt(650, y + 17, (p * 100).toFixed(0) + '%', 'mono s')); });
      g.append(txt(330, 252, t('did', { l: log.join(' → ') || '—' }), 's')); out.replaceChildren(g);
    }
    el.append(out, h('div', { class: 'row' }, ...['H', 'X', 'Z'].map(k => btn(t('b' + k), () => op(k))), btn(t('meas'), meas, 'primary'), btn(t('reset'), init, 'sm')), msg); init();
  });

  add('grover', (el, t, api) => {
    const N = 16; let A, goal = 5, st, k; const out = h('div'), msg = h('p', { class: 'msg', 'aria-live': 'polite' }), row = h('div', { class: 'row' });
    function init() { A = Array(N).fill(1 / Math.sqrt(N)); st = 0; k = 0; msg.className = 'msg'; msg.textContent = t('start'); draw(); }
    function step() { if (st === 0) { A[goal] = -A[goal]; st = 1; msg.textContent = t('s1'); } else { const m = A.reduce((x, y) => x + y) / N; A = A.map(v => 2 * m - v); st = 0; k++; const p = A[goal] ** 2; msg.className = 'msg' + (p > .9 ? ' ok' : ''); msg.textContent = t(k > 3 && p < .9 ? 'over' : 's2', { k, p: (p * 100).toFixed(1) }); if (k === 3) api.done(0); if (k >= 5) api.done(1); } draw(); }
    function draw() {
      const g = svg(720, 300, { 'aria-label': t('aria', { p: (A[goal] ** 2 * 100).toFixed(1) }) }), m = A.reduce((x, y) => x + y) / N, w = 42, Y = 150; g.append(line(20, Y, 704, Y, 'ln'));
      A.forEach((v, i) => { const x = 24 + i * w, hh = Math.abs(v) * 122; g.append(box(x + 4, v >= 0 ? Y - hh : Y, w - 8, Math.max(1, hh), i === goal ? 'bxa' : 'bxb', 3), txt(x + w / 2, 292, i, 'm mono s' + (i === goal ? ' b' : ''))); });
      g.append(line(20, Y - m * 122, 704, Y - m * 122, 'lng dash'), txt(704, Math.max(14, Math.min(276, Y - m * 122 - 8)), t('mean'), 'e s')); out.replaceChildren(g);
      row.replaceChildren(btn(t(st ? 'b2' : 'b1'), step, 'primary'), btn(t('reset'), init, 'sm')); info.replaceChildren(h('span', {}, t('p'), h('b', {}, (A[goal] ** 2 * 100).toFixed(1) + '%')), h('span', {}, t('k'), h('b', {}, String(k))));
    }
    const info = h('p', { class: 'read' }); el.append(out, info, row, msg); init();
  });
})();
