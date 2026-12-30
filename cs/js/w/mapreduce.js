/* 単元「大きすぎるデータ」 */
(() => {
  const { add, h, s, svg, txt, box, path, pick, slider, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.4em' }, m), row = (l, ...x) => h('div', { class: 'row' }, h('span', { class: 'lbl' }, l), ...x), chk = (l, f) => { const c = h('input', { type: 'checkbox', onchange: () => f(c.checked) }); return h('label', { style: 'display:flex;gap:10px;align-items:flex-start;margin:.7em 0;cursor:pointer' }, c, h('span', {}, l)); };

  add('mrflow', (el, t, api) => {
    const W = ['りんご', 'もも', 'なし', 'かき'], CO = ['--acc', '--blue', '--ok', '--sub'], D = [[0, 1, 0, 2, 0], [1, 1, 3, 0, 1], [2, 0, 2, 2, 3], [0, 3, 1, 0, 0]]; let st = 0, cb = false, R = 2, seen = 0; const view = h('div');
    const ps = pick([0, 1, 2, 3].map(i => [i, t('s' + i)]), 0, v => { st = v; draw(); }); el.append(row(t('st'), ps.el), slider(t('r'), 1, 4, 1, R, v => t('rn', { n: v }), v => { R = v; draw(); }).el, chk(t('cb'), v => { cb = v; draw(); }), view);
    function draw() {
      const S = svg(480, 304, { 'aria-label': t('aria') }), X = i => 4 + i * 120, RX = r => 240 + (r - (R - 1) / 2) * Math.min(120, 476 / R) - 56, sent = [], sum = Array(4).fill(0); D.forEach((d, i) => { const c = {}; d.forEach(w => { c[w] = (c[w] || 0) + 1; sum[w]++; }); (cb ? Object.entries(c).map(([w, n]) => [+w, n]) : d.map(w => [w, 1])).forEach(([w, n], j) => sent.push([i, j, w, n])); });
      const tag = (x, y, w, l) => { S.append(s('rect', { x, y, width: 100, height: 17, rx: 4, style: `fill:var(${CO[w]});fill-opacity:.2;stroke:var(${CO[w]})` }), txt(x + 50, y + 13, l, 'm s b')); };
      if (st >= 2) sent.forEach(([i, j, w, n]) => { const x0 = X(i) + 56, r = w % R, x1 = RX(r) + 56, p = path(`M${x0},136C${x0},166 ${x1},158 ${x1},190`, 'ln'); p.style.cssText = `stroke:var(${CO[w]});stroke-width:${n > 1 ? 4 : 2};opacity:.65`; S.append(p); });
      D.forEach((d, i) => { S.append(box(X(i), 4, 112, 132, 'bx', 8), txt(X(i) + 56, 22, t('m', { n: i + 1 }), 'm s b')); if (!st) d.forEach((w, j) => tag(X(i) + 6, 32 + j * 20, w, W[w])); else sent.filter(q => q[0] === i).forEach(([, j, w, n]) => tag(X(i) + 6, 32 + j * 20, w, `${W[w]}, ${n}`)); });
      for (let r = 0; r < R; r++) { S.append(box(RX(r), 190, 112, 108, st >= 2 ? 'bx' : 'bxs', 8), txt(RX(r) + 56, 208, t('rm', { n: r + 1 }), 'm s b')); if (st >= 2) W.map((_, w) => w).filter(w => w % R === r).forEach((w, j) => tag(RX(r) + 6, 216 + j * 20, w, st === 3 ? `${W[w]} ${sum[w]}` : W[w] + ' ' + sent.filter(q => q[2] === w).map(q => q[3]).join('+').replace(/^(.{9}).*$/, '$1…'))); }
      if (st === 3) { api.done(0); seen = 1; } if (cb && st >= 1) api.done(1); view.replaceChildren(h('div', { class: 'read' }, rd(t('tr'), t('k', { n: st >= 1 ? sent.length : 0 }))), S, msg(t('m' + st)));
    }
    draw();
  });

  add('straggler', (el, t, api) => {
    let n = 20, b = false, w = 1; const view = h('div'), R = rng(21), U = Array.from({ length: 60 }, () => [R(), R()]), base = {};
    el.append(slider(t('n'), 5, 60, 5, n, v => t('k', { n: v }), v => { n = v; draw(); }).el, slider(t('w'), 1, 8, 1, w, v => t('x', { n: v }), v => { w = v; draw(); }).el, chk(t('b'), v => { b = v; draw(); }), view);
    function draw() {
      const T = Array.from({ length: n }, (_, i) => { const [p, q] = U[i], slow = (i * 7) % 23 === 5 ? 2.1 + q : 1; return { t: (i === 0 ? w : 1) * 10 * (.85 + p * .4) * (i === 0 ? 1 : slow), job: (i === 0 ? w : 1) * 10 }; }), so = T.map(x => x.t).sort((a, c) => a - c), start = so[Math.floor(n * .8) - 1] || so[0], F = T.map(x => b && x.t > start ? Math.min(x.t, start + x.job * 1.05) : x.t), end = Math.max(...F), raw = Math.max(...so), avg = T.reduce((a, x) => a + x.t, 0) / n, mx = Math.max(40, raw * 1.05), S = svg(480, 236, { 'aria-label': t('aria') }), H = 222 / n, X = v => 6 + v / mx * 462; T.forEach((x, i) => { const y = 4 + i * H, bh = Math.max(2, H - 1.6); S.append(s('rect', { x: 6, y, width: X(F[i]) - 6, height: bh, rx: Math.min(3, bh / 3), style: `fill:var(${F[i] === end ? '--ng' : '--blue'});opacity:${F[i] === end ? .9 : .55}` })); if (F[i] < x.t - .01) S.append(s('rect', { x: X(F[i]), y, width: X(x.t) - X(F[i]), height: bh, style: 'fill:none;stroke:var(--sub);stroke-dasharray:3 3' })); }); S.append(s('line', { x1: X(end), y1: 0, x2: X(end), y2: 230, style: 'stroke:var(--ng);stroke-width:2' }));
      const k = n + '-' + w; if (!b) base[k] = end; if (n >= 40 && !b && w === 1 && raw >= 2 * avg) api.done(0); if (b && w === 1 && raw > end + 3) api.done(1); if (b && w >= 4) api.done(2); view.replaceChildren(h('div', { class: 'read' }, rd(t('e'), t('u', { n: end.toFixed(0) }), end > avg * 1.8 ? 'ng' : 'ok'), rd(t('a'), t('u', { n: avg.toFixed(0) }))), S, msg(t(w >= 3 ? 's2' : b && raw > end + 3 ? 's1' : raw > avg * 1.7 ? 's0' : 's3')));
    }
    draw();
  });
})();
