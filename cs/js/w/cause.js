/* 講座「いっしょに動いても、原因とはかぎらない」 */
(() => {
  const { add, h, s, svg, txt, line, arrow, box, slider, pick, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = (m, c) => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.4em' }, c ? h('b', { class: c }, m) : m), row = (l, ...x) => h('div', { class: 'row' }, h('span', { class: 'lbl' }, l), ...x), gs = r => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r()), corr = P => { const n = P.length, mx = P.reduce((a, p) => a + p[0], 0) / n, my = P.reduce((a, p) => a + p[1], 0) / n; let a = 0, b = 0, c = 0; for (const [x, y] of P) { a += (x - mx) * (y - my); b += (x - mx) ** 2; c += (y - my) ** 2; } return a / Math.sqrt(b * c); }, f2 = v => (v < -.005 ? '−' : '') + Math.abs(v).toFixed(2);

  add('mixup', (el, t, api) => {
    const S = [81 / 87, 234 / 270], L = [192 / 263, 55 / 80], sh = [75, 23], view = h('div'); let moved = false; el.append(...[0, 1].map(i => slider(t('s' + i), 0, 100, 1, sh[i], v => v + '%', v => { sh[i] = +v; moved = true; draw(1); }).el), view);
    function draw(u) {
      const g = svg(480, 236, { 'aria-label': t('aria') }), tot = [0, 1].map(i => S[i] * (1 - sh[i] / 100) + L[i] * sh[i] / 100), G = [[t('g0'), S], [t('g1'), L], [t('g2'), tot]]; G.forEach(([n, v], k) => { const y = 6 + k * 78; if (k === 2) g.append(line(4, y - 8, 476, y - 8, 'dash')); g.append(txt(4, y + 14, n, 's b')); [0, 1].forEach(i => { const yy = y + 20 + i * 25, w = v[i] * 330, win = v[i] > v[1 - i] + .0005; g.append(txt(80, yy + 16, t('t' + i), 'e s'), s('rect', { x: 88, y: yy, width: w, height: 21, rx: 3, class: i ? 'fb' : 'fa' }), txt(96 + w, yy + 16, (v[i] * 100).toFixed(1) + '%' + (win ? ' ◎' : ''), 'mono s' + (win ? ' b' : ''))); }); });
      const rev = tot[1] > tot[0]; view.replaceChildren(g, msg(t(rev ? 'rev' : sh[0] === sh[1] ? 'eq' : 'same', { d: Math.abs((tot[1] - tot[0]) * 100).toFixed(1) }), rev ? 'ng' : sh[0] === sh[1] ? 'ok' : '')); if (!u) return; if (Math.abs(sh[0] - sh[1]) <= 2) api.done(0); if (tot[1] - tot[0] > .1) api.done(1);
    }
    draw();
  });

  add('hiddencause', (el, t, api) => {
    let m = 0, T0 = 30; const r = rng(19), D = [...Array(150)].map(() => { const T = 20 + r() * 16, coin = r() < .5; return { T, coin, ice: 60 + (T - 20) * 14 + gs(r) * 22, sick: 4 + (T - 20) * 1.9 + gs(r) * 4 }; }), view = h('div'), ctl = h('div'); el.append(row(t('m'), pick([0, 1, 2].map(i => [i, t('m' + i)]), 0, v => { m = v; draw(1); }).el), ctl, view); const sl = slider(t('T'), 22, 34, 1, T0, v => t('do', { n: v }), v => { T0 = +v; draw(1); });
    function draw(u) {
      ctl.replaceChildren(...(m === 1 ? [sl.el] : [])); const P = D.map(d => ({ x: d.ice + (m === 2 && d.coin ? 110 : 0), y: Math.max(0, d.sick), on: m === 1 ? Math.abs(d.T - T0) <= 1 : true, d })), g = svg(480, 260, { 'aria-label': t('aria') }), X = v => 44 + v * .97, Y = v => 218 - v * 4.7; g.append(line(40, 220, 474, 220, 'ln'), line(40, 220, 40, 8, 'ln'), txt(474, 252, t('xl'), 'e s'), txt(46, 16, t('yl'), 's')); [100, 200, 300, 400].forEach(v => g.append(txt(X(v), 236, v, 'm s'))); [10, 20, 30, 40].forEach(v => g.append(txt(36, Y(v) + 4, v, 'e s')));
      P.forEach(p => g.append(s('circle', { cx: X(p.x), cy: Y(p.y), r: 4.5, style: m === 2 ? `fill:var(--${p.d.coin ? 'acc' : 'blue'});opacity:.8` : p.on ? `fill:var(--${m ? 'acc' : p.d.T > 28 ? 'acc' : 'blue'})` : 'fill:var(--line)' }))); const on = P.filter(p => p.on).map(p => [p.x, p.y]), c = corr(on), avg = k => { const q = P.filter(p => p.d.coin === k); return q.reduce((a, p) => a + p.y, 0) / q.length; };
      if (m === 2) [true, false].forEach(k => g.append(line(X(40), Y(avg(k)), X(440), Y(avg(k)), k ? 'lna' : 'lnb'))); view.replaceChildren(g, h('div', { class: 'read' }, ...(m === 2 ? [rd(t('a1'), t('nin', { n: avg(true).toFixed(1) })), rd(t('a0'), t('nin', { n: avg(false).toFixed(1) }))] : [rd(t('c'), f2(c), Math.abs(c) > .5 ? 'ng' : 'ok'), rd(t('n'), t('hi', { n: on.length }))])), msg(t(m === 1 && Math.abs(c) > .2 ? 'x1b' : 'x' + m))); if (!u) return; if (m === 1) api.done(0); if (m === 2) api.done(1);
    }
    draw();
  });

  add('survivors', (el, t, api) => {
    const r = rng(8), D = [...Array(220)].map(() => [r() * 100, r() * 100]), view = h('div'); let k = 0; el.append(slider(t('k'), 0, 150, 5, 0, v => v, v => { k = +v; draw(1); }).el, view);
    function draw(u) {
      const g = svg(480, 280, { 'aria-label': t('aria') }), X = v => 110 + v * 2.6, Y = v => 244 - v * 2.3, on = D.filter(d => d[0] + d[1] >= k), c = corr(on); g.append(s('rect', { x: 110, y: 14, width: 260, height: 230, class: 'bx' }), txt(370, 266, t('xl'), 'e s'), txt(104, 26, t('yl'), 'e s')); D.forEach(d => g.append(s('circle', { cx: X(d[0]), cy: Y(d[1]), r: 4, style: `fill:var(--${d[0] + d[1] >= k ? 'acc' : 'line'})` }))); if (k > 0 && k < 200) { const a = k <= 100 ? [0, k, k, 0] : [k - 100, 100, 100, k - 100]; g.append(line(X(a[0]), Y(a[1]), X(a[2]), Y(a[3]), 'lnb')); }
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('n'), t('ken', { n: on.length })), rd(t('c'), f2(c), c < -.3 ? 'ng' : '')), msg(t(c < -.45 ? 's2' : c < -.15 ? 's1' : 's0'))); if (!u) return; if (c < -.5) api.done(0); if (k === 0) api.z = 1;
    }
    draw();
  });

  add('threeshapes', (el, t, api) => {
    const E = [[[1, 0], [1, 2]], [[0, 1], [1, 2]], [[0, 1], [2, 1]]], seen = new Set(); let q = 0, a = null; const view = h('div'), ans = h('div', { class: 'row' }); el.append(row(t('q'), pick([0, 1, 2].map(i => [i, t('q' + i)]), 0, v => { q = v; a = null; draw(); }).el), view, ans);
    function draw() { const g = svg(480, 150, { 'data-fit': 1, 'aria-label': t('q' + q) }), P = [[70, 110], [240, 34], [410, 110]]; E[q].forEach(([i, j]) => { const [x1, y1] = P[i], [x2, y2] = P[j], up = y2 < y1, d = Math.sign(x2 - x1); g.append(arrow(x1 + d * 50, y1 + (up ? -22 : 16), x2 - d * 50, y2 + (up ? 18 : -22), 'lna')); }); P.forEach(([x, y], i) => g.append(box(x - 66, y - 20, 132, 40, i === 1 ? 'bxa' : 'bxb', 8), txt(x, y + 5, t('n' + q + i), 'm s b'))); view.replaceChildren(g, msg(a === null ? t('ask') : (a === (q === 0) ? t('good') : t('bad')) + t('e' + q), a === null ? '' : a === (q === 0) ? 'ok' : 'ng')); ans.replaceChildren(window.CS.btn(t('yes'), () => { a = true; hit(); }), window.CS.btn(t('no'), () => { a = false; hit(); })); }
    function hit() { if (a === (q === 0)) seen.add(q); if (seen.size === 3) api.done(0); draw(); }
    draw();
  });
})();
