/* 単元「確実に届ける通信」の体験：置き場所を大きくすると、遅くなる */
(() => {
  const { add, h, s, svg, txt, line, path, slider, pick } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = (m, c) => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, c ? h('b', { class: c }, m) : m), row = (l, ...x) => h('div', { class: 'row' }, h('span', { class: 'lbl' }, l), ...x);
  const pl = (P, c, w) => { const p = path('M' + P.map(q => q.map(v => v.toFixed(1)).join(' ')).join('L'), 'ln'); p.setAttribute('style', `fill:none;stroke:${c};stroke-width:${w || 3};stroke-linejoin:round`); return p; };

  add('bufbloat', (el, t, api) => {
    const BDP = 40; let buf = 20, m = 0; const T = 120, view = h('div'); el.append(row(t('m'), pick([0, 1, 2].map(i => [i, t('m' + i)]), m, v => { m = +v; draw(1); }).el), slider(t('b'), 0, 80, 5, buf, v => t('ko', { n: v }), v => { buf = +v; draw(1); }).el, view);
    const run = (m, buf) => { const W = [], cap = BDP + buf; let w = 2, th = m === 0 ? 1e9 : 0, loss = 0, use = 0, dl = 0; for (let k = 0; k < T; k++) { W.push(w); use += Math.min(1, w / BDP); dl += Math.max(0, Math.min(w, cap) - BDP) / BDP; if (w > cap) { loss += w - cap; w = m === 1 ? Math.max(1, w - 4) : Math.max(1, w / 2); th = w; } else w = m === 2 ? w * 2 : m === 0 && w < th ? w * 2 : w + 1; } return { W, loss, use: use / T, dl: dl / T, cap }; };
    function draw(u) {
      const q = run(m, buf), mx = Math.max(140, ...q.W.slice(0, 200)) * 1.02, top = Math.min(mx, 250), g = svg(480, 230, { 'aria-label': t('aria') }), X = k => 36 + k * 3.65, Y = v => 200 - Math.min(v, top) / top * 180; g.append(s('rect', { x: 36, y: Y(q.cap), width: 438, height: Y(BDP) - Y(q.cap), style: 'fill:var(--accsoft)' }), line(36, Y(BDP), 474, Y(BDP), 'lnb'), line(36, Y(q.cap), 474, Y(q.cap), 'lnr'), line(36, 200, 474, 200, 'ln'), txt(472, Y(BDP) + 15, t('l0'), 'e s'), txt(472, Y(q.cap) - 6, t('l1'), 'e s'), pl(q.W.map((v, k) => [X(k), Y(v)]), 'var(--ink)', 2.5), txt(474, 220, t('x'), 'e s'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('use'), `${Math.round(q.use * 100)}%`, q.use > .9 ? 'ok' : ''), rd(t('loss'), t('ko', { n: Math.round(q.loss) }), q.loss > 60 ? 'ng' : ''), rd(t('dl'), t('bai', { n: (1 + q.dl).toFixed(2) }), q.dl > .5 ? 'ng' : '')), msg(t(m ? 's' + (m + 2) : buf < 10 ? 's0' : buf > 50 ? 's2' : 's1'))); if (!u) return; if (!m && buf === 0) api.done(0); if (!m && buf >= 70) api.done(1);
    }
    draw();
  });
})();
