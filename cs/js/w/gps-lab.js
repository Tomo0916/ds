/* 技術の紹介「GPS」：見える空の広さと、場所のぶれ */
(() => {
  const { add, h, s, svg, txt, line, path, slider, pick, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.4em' }, m);
  /* 横・高さ・時計のずれの3つを、5機の距離から最小二乗で求める */
  const solve = (th, e) => { const M = [[0, 0, 0], [0, 0, 0], [0, 0, 0]], b = [0, 0, 0]; th.forEach((a, i) => { const v = [-Math.cos(a), -Math.sin(a), 1]; for (let p = 0; p < 3; p++) { b[p] += v[p] * e[i]; for (let q = 0; q < 3; q++) M[p][q] += v[p] * v[q]; } }); for (let p = 0; p < 3; p++) for (let q = p + 1; q < 3; q++) { const f = M[q][p] / M[p][p]; for (let k = p; k < 3; k++) M[q][k] -= f * M[p][k]; b[q] -= f * b[p]; } const x = [0, 0, 0]; for (let p = 2; p >= 0; p--) { x[p] = b[p]; for (let k = p + 1; k < 3; k++) x[p] -= M[p][k] * x[k]; x[p] /= M[p][p]; } return x; };

  add('gpssky', (el, t, api) => {
    let w = 150, rf = 0; const r = rng(23), gs = () => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(6.2832 * r()), E = [...Array(150)].map(() => [...Array(5)].map(() => gs() * 2)), view = h('div'); let base = 0;
    el.append(slider(t('sora'), 50, 160, 5, w, v => t('do', { n: v }), v => { w = +v; draw(1); }).el, h('div', { class: 'row' }, pick([[0, t('r0')], [1, t('r1')]], 0, v => { rf = +v; draw(1); }).el), view);
    const calc = (w, rf) => { const th = [0, 1, 2, 3, 4].map(i => (90 + w / 2 - w * i / 4) * Math.PI / 180), P = E.map(e => solve(th, e.map((v, i) => v + (rf && i === 4 ? 18 : 0)))); return { th, P, x: Math.sqrt(P.reduce((a, p) => a + p[0] ** 2, 0) / P.length), y: Math.sqrt(P.reduce((a, p) => a + p[1] ** 2, 0) / P.length) }; };
    function draw(u) {
      const g = svg(480, 268, { 'data-fit': 1, 'aria-label': t('aria', { n: w }) }), { th, P, x, y } = calc(w, rf), cx = 130, cy = 226, R = 196; g.append(line(8, cy, 252, cy, 'ln')); const wall = d => { const a = (90 + d * (w / 2 + 6)) * Math.PI / 180, q = 62, hx = cx + d * -q, top = Math.min(190, q * Math.abs(Math.tan(a))); g.append(s('rect', { x: d > 0 ? 8 : hx, y: cy - top, width: d > 0 ? hx - 8 : 252 - hx, height: top, class: 'bxs' })); }; wall(1); wall(-1);
      th.forEach((a, i) => { const X = cx + Math.cos(a) * R * .6, Y = cy - Math.sin(a) * R; if (rf && i === 4) { g.append(path(`M${X} ${Y}L${cx - 62} ${cy - 24}L${cx} ${cy}`, 'lnr dash')); } else g.append(line(X, Y, cx, cy, 'lna', { 'stroke-width': 1.5 })); g.append(s('circle', { cx: X, cy: Y, r: 7, class: 'fa' })); }); g.append(s('circle', { cx, cy, r: 6, class: 'fb' }), txt(130, 252, t('sumaho'), 'm s'));
      const ox = 370, oy = 128, k = 2.6; g.append(s('rect', { x: 270, y: 14, width: 200, height: 228, rx: 10, class: 'bx' }), line(270, oy, 470, oy, 'ln dash'), line(ox, 14, ox, 242, 'ln dash'), txt(464, oy - 6, t('yoko'), 'e s'), txt(ox + 6, 28, t('tate'), 's')); P.forEach(p => { const X = ox + p[0] * k, Y = oy - p[1] * k; if (X > 272 && X < 468 && Y > 16 && Y < 240) g.append(s('circle', { cx: X, cy: Y, r: 2.6, class: 'fb' })); }); g.append(s('circle', { cx: ox, cy: oy, r: 5, class: 'fr' }), line(278, 232, 278 + 10 * k, 232, 'lng'), txt(310, 236, t('m10'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('yy'), t('m', { n: x.toFixed(1) })), rd(t('tt'), t('m', { n: y.toFixed(1) }), y > 12 ? 'bad' : '')), msg(t(rf ? 's_hansya' : w >= 130 ? 's_hiroi' : w >= 85 ? 's_naka' : 's_semai'))); view.dataset.v = [x.toFixed(2), y.toFixed(2)].join(); if (!u) return; if (!rf && y > calc(160, 0).y * 5) api.done(0); if (rf) api.done(1);
    }
    draw();
  });
})();
