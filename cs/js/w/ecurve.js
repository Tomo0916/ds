/* 講座「点と点を、足す」 */
(() => {
  const { add, h, s, svg, txt, line, path, slider, btn } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.4em' }, m);

  // なめらかな曲線 y² = x³ − 3x + 4
  const f = x => x * x * x - 3 * x + 4, R0 = (() => { let a = -3, b = -2; for (let i = 0; i < 60; i++) { const m = (a + b) / 2; f(m) < 0 ? a = m : b = m; } return b; })(), HALF = 60, PT = Array.from({ length: 2 * HALF + 1 }, (_, i) => { const d = Math.abs(i - HALF) / HALF, x = R0 + (2.9 - R0) * d ** 1.6; return [x, Math.sqrt(Math.max(0, f(x))) * (i < HALF ? -1 : 1)]; });
  add('ecadd', (el, t, api) => {
    let i = 42, j = 30, u = 0; const view = h('div'); el.append(slider('P', 0, 120, 1, i, () => '', v => { i = +v; u = 1; draw(); }).el, slider('Q', 0, 120, 1, j, () => '', v => { j = +v; u = 1; draw(); }).el, view);
    function draw() {
      const g = svg(480, 300, { 'data-fit': 1, 'aria-label': t('aria') }), X = x => 190 + x * 58, Y = y => 150 - y * 22, [x1, y1] = PT[i], [x2, y2] = PT[j], same = Math.abs(i - j) <= 1, vert = i + j === 120; let D = ''; for (let k = -70; k <= 70; k++) { const d = Math.abs(k) / 60, x = R0 + (2.9 - R0) * d ** 1.6; D += (D ? 'L' : 'M') + X(x).toFixed(1) + ' ' + Y(Math.sqrt(Math.max(0, f(x))) * Math.sign(k)).toFixed(1); } g.append(line(10, 150, 470, 150, 'ln', { opacity: .5 }), path(D, 'lnb', { style: 'fill:none;stroke-width:2.6' })); let st, x3, y3; const dot = (x, y, l, c, dx = 9, dy = -9) => g.append(s('circle', { cx: X(x), cy: Y(y), r: 6, class: c }), txt(X(x) + dx, Y(y) + dy, l, 'b'));
      if (vert) { st = 's_mugen'; g.append(line(X(x1), 6, X(x1), 294, 'lnk', { 'stroke-width': 1.6 })); } else { const m = same ? (3 * x1 * x1 - 3) / (2 * y1) : (y2 - y1) / (x2 - x1), xx = m * m - x1 - (same ? x1 : x2), yy = y1 + m * (xx - x1); x3 = xx; y3 = -yy; const at = x => y1 + m * (x - x1); let xa = -3.2, xb = 4.9; if (Math.abs(m) > .01) { const c = [(-6.6 - y1) / m + x1, (6.6 - y1) / m + x1].sort((a, b) => a - b); xa = Math.max(xa, c[0]); xb = Math.min(xb, c[1]); } g.append(line(X(xa), Y(at(xa)), X(xb), Y(at(xb)), 'lnk', { 'stroke-width': 1.6 })); const off = xx > 4.7 || Math.abs(yy) > 6.6; st = off ? 's_soto' : same ? 's_nibai' : 's_tasu'; if (!off) { g.append(line(X(xx), Y(yy), X(xx), Y(-yy), 'dash'), s('circle', { cx: X(xx), cy: Y(yy), r: 5, class: 'fs' })); dot(xx, -yy, same ? '2P' : 'P+Q', 'fg'); } }
      dot(x1, y1, 'P', 'fa', -18, -9); if (!same) dot(x2, y2, 'Q', 'fa', -20, 18); view.replaceChildren(g, msg(t(st))); view.dataset.v = [i, j, st, x3 && x3.toFixed(3), y3 && y3.toFixed(3)].join(); if (!u) return; if (st === 's_nibai') api.done(0); if (vert) api.done(1);
    }
    draw();
  });

  const p = 73, a = p - 3, N = 83, md = x => (x % p + p) % p, inv = x => { let r = 1, b = md(x), e = p - 2; while (e) { if (e & 1) r = r * b % p; b = b * b % p; e >>= 1; } return r; }, plus = (P, Q) => { if (!P) return Q; if (!Q) return P; if (P[0] === Q[0] && md(P[1] + Q[1]) === 0) return null; const m = P[0] === Q[0] ? md((3 * P[0] * P[0] + a) * inv(2 * P[1])) : md((Q[1] - P[1]) * inv(Q[0] - P[0])), x = md(m * m - P[0] - Q[0]); return [x, md(m * (P[0] - x) - P[1])]; }, G = [0, 2], K = [null]; for (let k = 1; k <= N; k++) K.push(plus(K[k - 1], G)); const eq = (A, B) => A && B && A[0] === B[0] && A[1] === B[1], fm = P => P ? `(${P[0]}, ${P[1]})` : '—';
  const field = (g, X, Y) => { g.append(s('rect', { x: X(0) - 6, y: Y(72) - 6, width: X(72) - X(0) + 12, height: Y(0) - Y(72) + 12, class: 'bx' })); K.slice(1, N).forEach(P => g.append(s('circle', { cx: X(P[0]), cy: Y(P[1]), r: 2.4, class: 'fs' }))); };

  const GO = [57, 34, 71, 22, 66];
  add('ecmod', (el, t, api) => {
    let k = 1, w = 0, u = 0, tr = new Set(); const view = h('div'), sl = slider(t('kai'), 1, N, 1, k, v => t('bai', { n: v }), v => { k = +v; u = 1; tr.add(k); draw(); }); el.append(sl.el, view);
    function draw() {
      const g = svg(480, 330, { 'data-fit': 1, 'aria-label': t('aria') }), X = x => 88 + x * 4.2, Y = y => 316 - y * 4.2, P = K[k], T = K[GO[w]]; field(g, X, Y); for (let i = Math.max(1, k - 3); i < k; i++) if (K[i + 1]) g.append(line(X(K[i][0]), Y(K[i][1]), X(K[i + 1][0]), Y(K[i + 1][1]), 'lna', { opacity: .25 + .2 * (i - k + 4), 'stroke-width': 1.5 })); g.append(s('circle', { cx: X(T[0]), cy: Y(T[1]), r: 9, class: 'lng', style: 'fill:none;stroke-width:3' }), s('circle', { cx: X(G[0]), cy: Y(G[1]), r: 5, class: 'fb' }), txt(X(G[0]) - 14, Y(G[1]) + 4, 'G', 'e b')); if (P) g.append(s('circle', { cx: X(P[0]), cy: Y(P[1]), r: 6, class: 'fa' }));
      const hit = eq(P, T), st = !P ? 's_kieru' : hit ? 's_atari' : 's_go'; view.replaceChildren(g, h('div', { class: 'read' }, rd(t('ima', { n: k }), fm(P), hit ? 'ok' : ''), rd(t('mokuteki'), fm(T))), h('div', { class: 'row' }, btn(t('tsugi'), () => { u = 1; w = (w + 1) % GO.length; tr = new Set(); draw(); })), msg(t(st, { n: k, m: tr.size }))); view.dataset.v = [k, fm(P), fm(T), st].join('|'); if (!u) return; if (hit) api.done(0); if (!P) api.done(1);
    }
    draw();
  });

  add('ecdh', (el, t, api) => {
    let A = 29, B = 50, e = 0, u = 0, ca = 0, cb = 0; const view = h('div'); el.append(slider(t('anata'), 2, 82, 1, A, v => v, v => { A = +v; e = 0; ca = u = 1; draw(); }).el, slider(t('aoi'), 2, 82, 1, B, v => v, v => { B = +v; e = 0; cb = u = 1; draw(); }).el, view);
    function draw() {
      const mul = (k, P) => { let R = null; for (let i = 0; i < k; i++) R = plus(R, P); return R; }, PA = K[A], PB = K[B], S1 = mul(A, PB), S2 = mul(B, PA), b = A.toString(2), dbl = b.length - 1, ad = b.replace(/0/g, '').length - 1, g = svg(480, 250, { 'data-fit': 1, 'aria-label': t('aria') }), bx = (x, y, w, hh, c, L) => { g.append(s('rect', { x, y, width: w, height: hh, rx: 7, class: c })); L.forEach(([q, l], i) => g.append(txt(x + w / 2, y + 20 + i * 20, l, q))); };
      bx(8, 8, 136, 90, 'bxa', [['m s', t('anatano')], ['m b', String(A)], ['m s', t('miseru')], ['m b', fm(PA)]]); bx(336, 8, 136, 90, 'bxb', [['m s', t('aoino')], ['m b', String(B)], ['m s', t('miseru')], ['m b', fm(PB)]]); bx(172, 26, 136, 52, 'bxs', [['m s', t('minna')], ['m s', `G ${fm(G)}`]]); g.append(path('M144 90C200 128 300 122 344 154', 'lna', { style: 'fill:none;stroke-width:2' }), path('M336 90C280 128 180 122 136 154', 'lnb', { style: 'fill:none;stroke-width:2' })); bx(8, 156, 180, 70, 'bxg', [['m s', t('keisan', { n: A, p: fm(PB) })], ['m b', fm(S1)]]); bx(292, 156, 180, 70, 'bxg', [['m s', t('keisan', { n: B, p: fm(PA) })], ['m b', fm(S2)]]); g.append(txt(240, 196, eq(S1, S2) || (!S1 && !S2) ? '＝' : '≠', 'm b'));
      view.replaceChildren(g, h('div', { class: 'row' }, btn(t('nusumu'), () => { u = 1; e = 1; draw(); })), h('div', { class: 'read' }, rd(t('jibun'), t('kaisu', { n: dbl + ad })), rd(t('hoka'), e ? t('kaisu', { n: A - 1 }) : '？')), msg(t(e ? 's_eve' : 's_onaji', { n: A - 1, m: dbl, k: ad }))); view.dataset.v = [A, B, fm(S1), fm(S2), dbl + ad, e].join('|'); if (!u) return; if (ca && cb) api.done(0); if (e) api.done(1);
    }
    draw();
  });
})();
