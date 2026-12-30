/* 単元「計算量」 */
(() => {
  const { add, h, s, svg, txt, box, line, slider } = window.CS;
  const N0 = [10, 20, 50, 100, 200, 500, 1000, 5000, 10000, 100000, 1000000], F = v => v.toLocaleString('en');
  add('guess', (el, t, api) => {
    let k = 3, r = .73; const view = h('div');
    const sa = slider(t('at'), 0, 1000, 1, 730, () => '', v => { r = v / 1000; draw(true); }), oa = sa.el.querySelector('output');
    el.append(slider(t('n'), 0, 10, 1, k, v => F(N0[v]), v => { k = v; draw(true); }).el, sa.el, view);
    function draw(u) {
      const n = N0[k], x = Math.max(1, Math.min(n, Math.round(r * (n - 1)) + 1)), S = []; oa.textContent = F(x);
      let lo = 1, hi = n; while (lo <= hi) { const m = Math.floor((lo + hi) / 2); S.push([lo, hi, m]); if (m === x) break; if (m < x) lo = m + 1; else hi = m - 1; }
      const g = svg(480, 72 + 24 + S.length * 21, { 'aria-label': `${t('lin')} ${F(x)} / ${t('bin')} ${S.length}` }), X = v => (v - 1) / n * 300, W = c => c / n * 300;
      g.append(txt(0, 18, t('lin'), 'b'), txt(478, 18, t('cnt', { n: F(x) }), 'e b mono'), box(0, 26, 300, 16, 'bxs', 2), s('rect', { x: 0, y: 26, width: Math.max(2, W(x)), height: 16, class: 'fr', opacity: .75 }));
      g.append(txt(0, 74, t('bin'), 'b'), txt(478, 74, t('cnt', { n: S.length }), 'e b mono'));
      S.forEach(([a, b, m], i) => { const y = 84 + i * 21; g.append(s('rect', { x: 0, y, width: 300, height: 15, class: 'fx' }), s('rect', { x: X(a), y, width: Math.max(2, W(b - a + 1)), height: 15, class: 'fb', opacity: .45 }), s('rect', { x: Math.min(297, X(m) + W(1) / 2 - 1.5), y: y - 1, width: 3, height: 17, class: 'fk' }), txt(478, y + 13, t('look', { i: i + 1, m: F(m) }), 'e s')); });
      view.replaceChildren(g); if (!u) return; if (k === 10 && S.length <= 20) api.done(0); if (x < S.length) api.done(1);
    }
    draw();
  });
  add('growth', (el, t, api) => {
    const NS = [5, 10, 20, 30, 40, 50, 60, 80, 100, 1000, 5000, 9000, 10000, 11000, 20000, 100000, 1e6, 1e7, 1e8, 1e9]; let k = 5; const view = h('div');
    el.append(slider(t('n'), 0, NS.length - 1, 1, k, v => F(NS[v]), v => { k = v; draw(true); }).el, view);
    const tm = x => { const f = (v, u) => t(u, { n: v < 10 ? v.toFixed(1) : F(Math.round(v)) }); if (x < 1e-3) return t('now'); if (x < 1) return f(x * 1e3, 'ms'); if (x < 60) return f(x, 'sec'); if (x < 3600) return f(x / 60, 'min'); if (x < 86400) return f(x / 3600, 'hour'); if (x < 3.156e7) return f(x / 86400, 'day'); return x / 3.156e7 > 1.38e10 ? t('age') : f(x / 3.156e7, 'year'); };
    const ct = v => v < 1e12 ? F(Math.round(v)) : v === Infinity || v > 1e60 ? '10⁶⁰+' : `${(v / 10 ** Math.floor(Math.log10(v))).toFixed(1)} × 10${[...String(Math.floor(Math.log10(v)))].map(d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]).join('')}`;
    function draw(u) {
      const n = NS[k], L = Math.log2(n), R = [['O(1)', 1], ['O(log n)', L], ['O(n)', n], ['O(n log n)', n * L], ['O(n²)', n * n], ['O(2ⁿ)', 2 ** n]], g = svg(480, 34 + R.length * 40, { 'aria-label': R.map(([a, v]) => `${a} ${tm(v / 1e8)}`).join(' / ') });
      g.append(txt(300, 18, t('steps'), 'e s'), txt(478, 18, t('time'), 'e s'));
      R.forEach(([a, v], i) => { const y = 34 + i * 40, x = v / 1e8, c = x < 1 ? 'fg' : x < 60 ? 'fa' : 'fr', w = Math.min(478, Math.max(4, (Math.log10(Math.max(x, 1e-8)) + 8) / 18 * 478)); g.append(s('rect', { x: 0, y: y + 27, width: 478, height: 6, class: 'fx' }), s('rect', { x: 0, y: y + 27, width: w, height: 6, class: c }), txt(0, y + 19, a, 'b mono'), txt(300, y + 19, ct(v), 'e mono'), txt(478, y + 19, tm(x), 'e b ' + (x < 1 ? 'g' : x < 60 ? 'ac' : 'r'))); });
      view.replaceChildren(g); if (!u) return; if (n === 11000) api.done(0); if (n >= 60 && n <= 100) api.done(1); if (n === 1e6) api.done(2);
    }
    draw();
  });
})();
