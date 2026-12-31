/* 「ガベージコレクション」に足した体験 */
(() => {
  const { add, h, s, svg, txt, line, path, slider, pick, btn, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = (m, c) => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, c ? h('b', { class: c }, m) : m), row = (l, ...x) => h('div', { class: 'row' }, h('span', { class: 'lbl' }, l), ...x);

  add('gengc', (el, t, api) => {
    let m = 0, live = 3, u = 0; const view = h('div'); el.append(row(t('m'), pick([0, 1].map(i => [i, t('m' + i)]), m, v => { m = +v; draw(1); }).el), slider(t('live'), 0, 5, 1, live, v => t('ko', { n: [100, 200, 400, 800, 1600, 3200][v].toLocaleString('en') }), v => { live = +v; draw(1); }).el, view);
    /* 1回ごとに若いデータが100個生まれ、4個だけ生き残る。古い世代は10回に1回だけ全部見る */
    function draw(k) {
      const L = [100, 200, 400, 800, 1600, 3200][live], T = [], N = 20; let old = L; for (let i = 1; i <= N; i++) { if (m === 0) T.push([old + 4, 0]); else T.push(i % 10 === 0 ? [old + 4, 1] : [4, 0]); old += 4; } const sum = T.reduce((a, x) => a + x[0], 0), all = [...Array(N)].reduce((a, _, i) => a + L + 4 * (i + 1), 0), g = svg(480, 190, { 'aria-label': t('aria') }), mx = Math.max(...T.map(x => x[0])), Y = v => 160 - Math.max(v ? 2 : 0, v / Math.max(400, L + 80) * 130); g.append(line(40, 160, 474, 160, 'ln'), txt(4, 14, t('yl'), 's')); T.forEach(([v, f], i) => { const x = 44 + i * 21.5; g.append(s('rect', { x, y: Y(v), width: 17, height: 160 - Y(v), rx: 2, style: `fill:var(--${m && !f ? 'ok' : 'acc'})` })); if (i % 5 === 4) g.append(txt(x + 8, 178, i + 1, 'm s')); });
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('sum'), t('ko', { n: sum.toLocaleString('en') }), sum < all / 4 ? 'ok' : ''), rd(t('typ'), t('ko', { n: T[0][0].toLocaleString('en') })), rd(t('mx'), t('ko', { n: mx.toLocaleString('en') }))), msg(t(m ? (sum < all / 4 ? 's1' : 's2') : 's0', { n: Math.round(all / sum) }), m && sum < all / 4 ? 'ok' : '')); if (!k) return; u |= 1 << m; if (m === 0 && live === 5) api.done(0); if (m === 1 && live >= 4) api.done(1);
    }
    draw();
  });
})();
